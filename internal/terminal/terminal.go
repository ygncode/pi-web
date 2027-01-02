// Package terminal runs shells that belong to the server and not to a page: a
// page attaches to one, shows its recent output, and may leave and come back.
package terminal

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"maps"
	"os"
	"slices"
	"sort"
	"strings"
	"sync"
	"time"
)

const (
	// Limit is how many terminals may run at once.
	Limit = 8
	// WebsiteLimit is how many of them the piremotecontrol website may start, so
	// that it cannot take every place from this computer's own pages.
	WebsiteLimit = 4

	maxCols, maxRows = 500, 300
	// hangupGrace is how long programs may take to end before they are killed.
	hangupGrace = 2 * time.Second
	// drainTime is how long output may still arrive after the shell ended while
	// a background job keeps the terminal open.
	drainTime = 250 * time.Millisecond
	// A shell that ends this fast did not start properly. The page keeps its
	// output, which says why.
	earlyExit = 2 * time.Second
	// inputQueue is how many keystrokes or pieces of a paste may wait for a
	// program that does not read.
	inputQueue = 1024
)

var (
	ErrOff     = errors.New("the terminal is turned off")
	ErrLimit   = errors.New("too many terminals are open")
	ErrUnknown = errors.New("no such terminal")
	ErrFolder  = errors.New("the folder does not exist")
)

type shell interface {
	Read(p []byte) (int, error)
	Write(p []byte) (int, error)
	Resize(cols, rows int) error
	// End asks the shell and the program in front to end, and kills what is
	// left after grace. ended is closed once the shell itself has ended.
	End(grace time.Duration, ended <-chan struct{})
	// Wait returns the exit code once the shell has ended.
	Wait() int
	Close() error
}

// Info describes a running terminal.
type Info struct {
	ID string `json:"id"`
	// Number tells the terminals of one folder apart.
	Number  int       `json:"number"`
	Dir     string    `json:"dir"`
	Started time.Time `json:"started"`
	// Owner is set for a terminal that was started through the piremotecontrol
	// website: it names the signed-in browser. The website reaches only these.
	Owner string `json:"-"`
}

// Manager owns the terminals. It starts turned off.
type Manager struct {
	mu sync.Mutex
	on bool
	// isDecided: SetOn was called. Before that nobody knows whether shells may go on.
	isDecided bool
	closed    bool
	terminals map[string]*Terminal
	// starting are those whose shell is not there yet. They have their place already.
	starting map[string]Info
	onChange func()
	running  sync.WaitGroup
	// keeper holds the shells, so that they survive a restart of pi-web. Without one
	// they are children of pi-web.
	keeper *keeperView

	// offRevision comes from the settings database and survives pi-web's restart.
	offRevision int64
	// website: the piremotecontrol website may use terminals here.
	website bool
	// signedOut are owners that may start nothing any more. A request of theirs
	// can still be on its way when the sign-out arrives.
	signedOut map[string]bool
	kept      keptForWebsite
}

// NewManager calls onChange, without a lock held, when the list changes.
func NewManager(onChange func()) *Manager {
	return &Manager{terminals: map[string]*Terminal{}, starting: map[string]Info{}, signedOut: map[string]bool{}, onChange: onChange}
}

// SetOn applies the terminal setting and the persisted revision of its last off.
func (m *Manager) SetOn(on bool, offRevision int64) {
	m.mu.Lock()
	if on && offRevision < m.offRevision {
		m.mu.Unlock()
		return // An older read may turn it off, but cannot turn it on.
	}
	revoked := m.isDecided && offRevision > m.offRevision
	isNew := !m.isDecided || m.on != (on && !m.closed) || revoked
	m.on, m.isDecided = on && !m.closed, true
	keeper := m.keeper
	var ending []*Terminal
	if m.closed {
		// Kept shells go on when only pi-web ends.
		ending = m.takeLocked(func(t *Terminal) bool { return !t.isKept() })
	} else {
		m.offRevision = max(m.offRevision, offRevision)
		if !on || revoked {
			ending = m.takeLocked(func(*Terminal) bool { return true })
			m.noneReturnsLocked()
		}
	}
	m.mu.Unlock()
	m.endAll(ending)
	if keeper != nil && isNew {
		keeper.look() // for what else it holds
	}
}

// AllowWebsite lets the piremotecontrol website use terminals, or not. Not
// allowed ends those it started.
func (m *Manager) AllowWebsite(allowed bool) {
	m.mu.Lock()
	m.website = allowed
	keeper := m.keeper
	var ending []*Terminal
	if !allowed {
		ending = m.takeLocked(func(t *Terminal) bool { return t.Owner != "" })
		m.noneReturnsLocked()
	}
	m.mu.Unlock()
	m.endAll(ending)
	if keeper != nil && !allowed {
		keeper.look()
	}
}

// EndOwned ends the terminals of an owner. One that signed out starts no more.
func (m *Manager) EndOwned(owner string, signedOut bool) {
	if owner == "" {
		return // This computer's own.
	}
	m.mu.Lock()
	if signedOut {
		m.signedOut[owner] = true
	}
	delete(m.kept.signIns, owner)
	ending := m.takeLocked(func(t *Terminal) bool { return t.Owner == owner })
	m.dropWaitingLocked(func(kept Kept) bool { return kept.Website.Owner == owner })
	keeper := m.keeper
	m.mu.Unlock()
	m.endAll(ending)
	if keeper != nil {
		keeper.look()
	}
}

// Owners lists who has terminals started through the website, also those that wait.
func (m *Manager) Owners() []string {
	m.mu.Lock()
	defer m.mu.Unlock()
	var owners []string
	add := func(owner string) {
		if owner != "" && !slices.Contains(owners, owner) {
			owners = append(owners, owner)
		}
	}
	for _, t := range m.terminals {
		add(t.Owner)
	}
	for _, kept := range m.kept.waiting {
		add(kept.Website.Owner)
	}
	return owners
}

// takeLocked removes terminals from the list. The caller ends them.
func (m *Manager) takeLocked(which func(*Terminal) bool) []*Terminal {
	var taken []*Terminal
	for id, t := range m.terminals {
		if which(t) {
			taken = append(taken, t)
			m.running.Add(1)
			delete(m.terminals, id)
			if m.keeper != nil && t.isKept() {
				m.keeper.ended[id] = true
			}
		}
	}
	return taken
}

func (m *Manager) endAll(ending []*Terminal) {
	for _, t := range ending {
		m.end(t)
	}
	if len(ending) > 0 {
		m.onChange()
	}
}

// OnFor reports whether owner may use terminals; "" is this computer's own page.
func (m *Manager) OnFor(owner string) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.onForLocked(owner)
}

func (m *Manager) onForLocked(owner string) bool {
	return m.on && (owner == "" || m.website && !m.signedOut[owner])
}

// visible: this computer's own page sees every terminal, the website only those
// started through it. One of this computer may have more rights by now, such as
// after sudo.
// One that came back after a restart of pi-web is shown only to its own browser there.
func visible(t *Terminal, owner string) bool {
	return owner == "" || t.Owner == owner || t.Owner != "" && !t.hasReturned
}

func (t *Terminal) isKept() bool {
	_, isKept := t.shell.(*keptShell)
	return isKept
}

// EndingWithPiWeb lists the terminals that a restart of pi-web ends.
func (m *Manager) EndingWithPiWeb() []string {
	m.mu.Lock()
	defer m.mu.Unlock()
	ids := []string{}
	for id, t := range m.terminals {
		// Without a word of the website nobody gets its terminals back.
		if !t.isKept() || t.Owner != "" && !m.kept.confirms {
			ids = append(ids, id)
		}
	}
	sort.Strings(ids)
	return ids
}

// Close ends the terminals that no keeper holds, and waits for them.
func (m *Manager) Close() {
	m.mu.Lock()
	m.closed = true
	keeper := m.keeper
	m.mu.Unlock()
	m.SetOn(false, 0)
	if keeper != nil {
		keeper.stop()
	}
	m.running.Wait()
}

// List returns the terminals that owner may see.
func (m *Manager) List(owner string) []Info {
	m.mu.Lock()
	defer m.mu.Unlock()
	list := make([]Info, 0, len(m.terminals))
	for _, t := range m.terminals {
		if visible(t, owner) {
			list = append(list, t.Info)
		}
	}
	sort.Slice(list, func(i, j int) bool { return list[i].Started.Before(list[j].Started) })
	return list
}

// Start opens a shell in dir.
func (m *Manager) Start(ctx context.Context, owner, dir string, cols, rows int) (Info, error) {
	t, err := m.start(ctx, owner, dir, cols, rows)
	if err != nil {
		return Info{}, err
	}
	m.onChange()
	return t.Info, nil
}

func (m *Manager) start(ctx context.Context, owner, dir string, cols, rows int) (*Terminal, error) {
	info, offRevision, err := m.reserve(owner, dir)
	if err != nil {
		return nil, err
	}
	cols, rows = clampSize(cols, rows)
	// Without the lock: a keeper may have to start first.
	sh, err := m.startShell(info, cols, rows, offRevision)

	m.mu.Lock()
	delete(m.starting, info.ID)
	if err != nil {
		m.mu.Unlock()
		return nil, err
	}
	t := newTerminal(info, sh, cols, rows)
	m.runLocked(t)
	var ending []*Terminal
	// Turned off meanwhile, or the website's line that asked has ended: whoever has the
	// next one could be somebody else, and the website was not asked about this browser.
	if !m.onForLocked(owner) || offRevision != m.offRevision || owner != "" && ctx.Err() != nil {
		ending = m.takeLocked(func(other *Terminal) bool { return other == t })
	}
	m.mu.Unlock()
	if len(ending) > 0 {
		m.endAll(ending)
		return nil, ErrOff
	}
	return t, nil
}

// reserve takes a place and a number for a new terminal.
func (m *Manager) reserve(owner, dir string) (Info, int64, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if !m.onForLocked(owner) {
		return Info{}, 0, ErrOff
	}
	others := slices.Collect(maps.Values(m.starting))
	for _, t := range m.terminals {
		others = append(others, t.Info)
	}
	for _, kept := range m.kept.waiting {
		others = append(others, kept.ownedInfo())
	}
	if len(others) >= Limit {
		return Info{}, 0, ErrLimit
	}
	fromWebsite, used := 0, map[int]bool{}
	for _, other := range others {
		if other.Owner != "" {
			fromWebsite++
		}
		if other.Dir == dir {
			used[other.Number] = true
		}
	}
	if owner != "" && fromWebsite >= WebsiteLimit {
		return Info{}, 0, ErrLimit
	}
	if info, err := os.Stat(dir); err != nil || !info.IsDir() {
		return Info{}, 0, ErrFolder
	}
	number := 1
	for used[number] {
		number++
	}
	info := Info{ID: rand.Text(), Number: number, Dir: dir, Started: time.Now(), Owner: owner}
	m.starting[info.ID] = info
	return info, m.offRevision, nil
}

func (m *Manager) startShell(info Info, cols, rows int, offRevision int64) (shell, error) {
	env := environment(os.Environ())
	m.mu.Lock()
	keeper := m.keeper
	m.mu.Unlock()
	website, isKept := m.websiteToKeep(info.Owner, offRevision)
	if keeper != nil && isKept && (keeper.client.MayKeep == nil || keeper.client.MayKeep(info.Dir)) {
		kept := Kept{Info: info, Kind: keptOwn, Cols: cols, Rows: rows, LocalOffRevision: offRevision}
		if website != nil {
			kept.Kind, kept.Website, kept.LocalOffRevision = keptWebsite, website, 0
		}
		sh, err := keeper.client.startSupported(kept, env)
		keeper.look()
		if err == nil {
			return sh, nil
		}
		fmt.Fprintf(os.Stderr, "terminal: this one ends with pi-web: %v\n", err)
	}
	return startShell(info.Dir, env, cols, rows)
}

func newTerminal(info Info, sh shell, cols, rows int) *Terminal {
	return &Terminal{
		Info:    info,
		shell:   sh,
		cols:    cols,
		rows:    rows,
		viewers: map[*viewer]bool{},
		input:   make(chan []byte, inputQueue),
		done:    make(chan struct{}),
	}
}

func (m *Manager) runLocked(t *Terminal) {
	m.terminals[t.ID] = t
	run := func() {
		t.run()
		m.forget(t)
	}
	if t.isKept() {
		go run() // Close does not wait for it
		return
	}
	m.running.Go(run)
}

func (m *Manager) forget(t *Terminal) {
	m.mu.Lock()
	known := m.terminals[t.ID] == t
	delete(m.terminals, t.ID)
	m.mu.Unlock()
	keeper := m.keeper
	if known {
		m.onChange()
	}
	if keeper != nil && t.isKept() {
		keeper.look() // its connection can have broken, and the shell goes on
	}
}

// End ends a terminal and everything that runs in front in it.
func (m *Manager) End(owner, id string) error {
	t, err := m.get(owner, id)
	if err != nil {
		return err
	}
	m.mu.Lock()
	ending := m.takeLocked(func(other *Terminal) bool { return other == t })
	m.mu.Unlock()
	if len(ending) == 0 {
		return ErrUnknown
	}
	m.endAll(ending)
	return nil
}

// end is called after running.Add, so that Close also waits for it.
func (m *Manager) end(t *Terminal) {
	t.mu.Lock()
	t.stopped = true
	t.mu.Unlock()
	go func() {
		defer m.running.Done()
		t.shell.End(hangupGrace, t.done)
	}()
}

func (m *Manager) get(owner, id string) (*Terminal, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if !m.onForLocked(owner) {
		return nil, ErrOff
	}
	t := m.terminals[id]
	if t == nil || !visible(t, owner) {
		return nil, ErrUnknown
	}
	return t, nil
}

// environment is pi-web's own without its token, which would otherwise show up
// in the output of `env`.
func environment(own []string) []string {
	env := make([]string, 0, len(own)+2)
	for _, entry := range own {
		name, _, _ := strings.Cut(entry, "=")
		switch strings.ToUpper(name) {
		case "PI_WEB_TOKEN", "TERM", "COLORTERM":
		default:
			env = append(env, entry)
		}
	}
	return append(env, "TERM=xterm-256color", "COLORTERM=truecolor")
}

func clampSize(cols, rows int) (int, int) {
	return min(max(cols, 2), maxCols), min(max(rows, 1), maxRows)
}

// Terminal is one shell and the pages that show it.
type Terminal struct {
	Info
	shell shell
	input chan []byte
	done  chan struct{} // closed once the shell has ended

	mu         sync.Mutex
	history    history
	cols, rows int
	viewers    map[*viewer]bool
	// active is the viewer whose size the terminal has: the one that typed last.
	active      *viewer
	hasReturned bool // after a restart of pi-web
	// stopped: ended from outside, by a page, the setting or pi-web itself.
	stopped bool
	exited  bool
	ended   time.Time
	code    int
}

func (t *Terminal) run() {
	code := runShell(t.shell, t.input, t.done, func(output []byte) {
		t.mu.Lock()
		t.history.write(output)
		t.wakeAll()
		t.mu.Unlock()
	})
	t.mu.Lock()
	t.exited, t.ended, t.code = true, time.Now(), code
	t.wakeAll()
	t.mu.Unlock()
}

// runShell passes input on to a shell, and its output to write, until the shell has ended
// and everything it wrote was passed on. done is closed once the shell itself has ended.
func runShell(sh shell, input <-chan []byte, done chan struct{}, write func(output []byte)) (code int) {
	drained := make(chan struct{})
	go func() {
		defer close(drained)
		buf := make([]byte, 32<<10)
		for {
			n, err := sh.Read(buf)
			if n > 0 {
				write(buf[:n])
			}
			if err != nil {
				return
			}
		}
	}()
	go func() {
		for {
			select {
			case data := <-input:
				_, _ = sh.Write(data)
			case <-done:
				return
			}
		}
	}()

	code = sh.Wait()
	close(done)
	select {
	case <-drained:
	case <-time.After(drainTime):
	}
	_ = sh.Close()
	<-drained
	return code
}

func (t *Terminal) wakeAll() {
	for v := range t.viewers {
		v.wake()
	}
}
