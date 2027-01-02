//go:build !windows

package terminal

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

// startKeeper returns a client of a keeper that runs in this test, and a channel that is
// closed once the keeper has ended.
func startKeeper(t *testing.T, change func(*Keeper)) (*KeeperClient, <-chan struct{}) {
	t.Helper()
	t.Setenv("SHELL", "/bin/sh")
	t.Setenv("HOME", t.TempDir())
	// t.TempDir can be too long for a socket.
	dir, err := os.MkdirTemp("", "keeper")
	if err != nil {
		t.Fatal(err)
	}
	socket := filepath.Join(dir, "s")
	listener, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	k := NewKeeper(func() bool { return false })
	if change != nil {
		change(k)
	}
	ctx, cancel := context.WithCancel(context.Background())
	ended := make(chan struct{})
	go func() { defer close(ended); k.Serve(ctx, listener) }()
	t.Cleanup(func() { cancel(); <-ended; os.RemoveAll(dir) })
	return &KeeperClient{Socket: socket, Launch: func() error { return errors.New("no launch in this test") }}, ended
}

// piWeb is a manager as after a start of pi-web.
func piWeb(t *testing.T, keeper *KeeperClient) *Manager {
	t.Helper()
	m := NewManager(func() {})
	m.UseKeeper(keeper)
	m.SetOn(true, 0)
	if err := m.TakeBack(); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(m.Close)
	return m
}

// dies is what the keeper sees when pi-web is killed.
func dies(m *Manager) {
	m.Close()
	cut(m)
}

// cut breaks the connections of the shells.
func cut(m *Manager) {
	m.mu.Lock()
	defer m.mu.Unlock()
	for _, t := range m.terminals {
		t.shell.Close()
	}
}

func holds(t *testing.T, keeper *KeeperClient, want int) func() bool {
	return func() bool {
		kept, err := keeper.list()
		return err == nil && len(kept) == want
	}
}

func startIn(t *testing.T, m *Manager, owner string) *Terminal {
	t.Helper()
	term, err := m.start(t.Context(), owner, t.TempDir(), 90, 30)
	if err != nil {
		t.Fatal(err)
	}
	return term
}

func (t *Terminal) text() string {
	t.mu.Lock()
	defer t.mu.Unlock()
	return string(t.history.data)
}

func shows(term *Terminal, text string) func() bool {
	return func() bool { return strings.Contains(term.text(), text) }
}

func only(t *testing.T, m *Manager) *Terminal {
	t.Helper()
	m.mu.Lock()
	defer m.mu.Unlock()
	if len(m.terminals) != 1 {
		t.Fatalf("%d terminals", len(m.terminals))
	}
	for _, term := range m.terminals {
		return term
	}
	return nil
}

func TestAShellGoesOnWithoutPiWeb(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	first := piWeb(t, keeper)
	before := startIn(t, first, "")
	before.input <- []byte("X=kept; echo first-$X\r")
	waitFor(t, "output", shows(before, "first-kept"))
	before.input <- []byte("sleep 0.5; echo mean''while; stty size\r")
	time.Sleep(100 * time.Millisecond)
	dies(first)

	time.Sleep(time.Second)
	next := piWeb(t, keeper)
	after := only(t, next)
	if after.Info.ID != before.ID || after.Dir != before.Dir || after.Number != 1 || !after.Started.Equal(before.Started) {
		t.Errorf("shows %+v, was %+v", after.Info, before.Info)
	}
	// All of it is there before a page can connect.
	for _, want := range []string{"first-kept", "meanwhile", "30 90"} {
		if !strings.Contains(after.text(), want) {
			t.Errorf("%q is missing in %q", want, after.text())
		}
	}
	page := after.attach("page", 90, 30, func() {})
	page.next()
	if after.mu.Lock(); page.replayUntil == 0 {
		t.Error("the page takes old output for new, and would answer what a program asked then")
	}
	after.mu.Unlock()

	page.resize(100, 40)
	page.write([]byte("echo again-$X; stty size; exit 7\r"))
	waitFor(t, "end", func() bool { return len(next.List("")) == 0 })
	if text := after.text(); !strings.Contains(text, "again-kept") || !strings.Contains(text, "40 100") || after.code != 7 {
		t.Errorf("code %d, %q", after.code, text)
	}
	waitFor(t, "end in the keeper", holds(t, keeper, 0))
}

func TestPiWebLetsGoWhenItStops(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	m := piWeb(t, keeper)
	kept, website := startIn(t, m, ""), &Terminal{}
	m.AllowWebsite(true)
	website = startIn(t, m, "somebody")
	if got := m.EndingWithPiWeb(); !slices.Equal(got, []string{website.ID}) {
		t.Errorf("a restart ends %v, not %s", got, website.ID)
	}
	page := kept.attach("page", 90, 30, func() {})
	m.Close()
	if frames, last := page.next(); last {
		t.Errorf("the page hears of an end: %s", frames)
	}
	if !website.exited {
		t.Error("the website's terminal goes on without pi-web")
	}
	dies(m)
	if term := only(t, piWeb(t, keeper)); term.ID != kept.ID {
		t.Error("another terminal")
	}
}

func TestEndingAKeptTerminal(t *testing.T) {
	for name, end := range map[string]func(m *Manager, id string){
		"by the page":    func(m *Manager, id string) { _ = m.End("", id) },
		"by the setting": func(m *Manager, _ string) { m.SetOn(false, 0) },
	} {
		t.Run(name, func(t *testing.T) {
			keeper, _ := startKeeper(t, nil)
			m := piWeb(t, keeper)
			term := startIn(t, m, "")
			term.input <- []byte("trap '' HUP TERM; echo ready''now\r")
			waitFor(t, "output", shows(term, "readynow"))
			end(m, term.ID)
			waitFor(t, "end in the keeper", holds(t, keeper, 0))
		})
	}
}

func TestAShellThatEndsMeanwhileIsGone(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	m := piWeb(t, keeper)
	term := startIn(t, m, "")
	term.input <- []byte("sleep 0.3; exit\r")
	time.Sleep(100 * time.Millisecond)
	dies(m)
	waitFor(t, "end", holds(t, keeper, 0))
}

func TestAKeeperEndsWhenNobodyNeedsIt(t *testing.T) {
	t.Run("without shells", func(t *testing.T) {
		_, ended := startKeeper(t, func(k *Keeper) { k.emptyLimit = 50 * time.Millisecond })
		waitFor(t, "end of the keeper", closed(ended))
	})
	t.Run("without pi-web", func(t *testing.T) {
		keeper, ended := startKeeper(t, func(k *Keeper) { k.emptyLimit, k.aloneLimit = 50*time.Millisecond, 700*time.Millisecond })
		m := piWeb(t, keeper)
		term := startIn(t, m, "")
		term.input <- []byte("echo $$ > pid\r")
		file := filepath.Join(term.Dir, "pid")
		waitFor(t, "process id", func() bool { data, _ := os.ReadFile(file); return len(data) > 1 })
		time.Sleep(time.Second)
		if closed(ended)() {
			t.Fatal("ended although pi-web shows the shell")
		}
		dies(m)
		waitFor(t, "end of the keeper", closed(ended))
		if command, err := os.ReadFile("/proc/" + strings.TrimSpace(readFile(t, file)) + "/comm"); err == nil {
			t.Errorf("the shell %s still runs", command)
		}
	})
}

func closed(c <-chan struct{}) func() bool {
	return func() bool {
		select {
		case <-c:
			return true
		default:
			return false
		}
	}
}

func readFile(t *testing.T, path string) string {
	t.Helper()
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	return string(data)
}

func TestWithoutAKeeperATerminalStartsAsBefore(t *testing.T) {
	t.Setenv("SHELL", "/bin/sh")
	launched := 0
	keeper := &KeeperClient{Socket: filepath.Join(t.TempDir(), "none"), Launch: func() error { launched++; return errors.New("no systemd") }}
	m := piWeb(t, keeper)
	t.Cleanup(m.Close)
	term := startIn(t, m, "")
	if term.isKept() || launched != 1 {
		t.Errorf("kept %v, launched %d times", term.isKept(), launched)
	}
	if got := m.EndingWithPiWeb(); !slices.Equal(got, []string{term.ID}) {
		t.Errorf("a restart ends %v", got)
	}
}

// The keeper reads on while pi-web does not, or the program would stop.
func TestAPiWebThatDoesNotReadMissesOutputButSeesTheEnd(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	id := "slow"
	conn, _, err := keeper.ask(keeperRequest{Op: "start", Kept: Kept{Info: Info{ID: id, Dir: t.TempDir()}, Kind: keptOwn, Cols: 80, Rows: 24}, Env: os.Environ()})
	if err != nil {
		t.Fatal(err)
	}
	sh := newKeptShell(keeper, id, conn)
	if _, err := sh.Write([]byte("yes 0123456789 | head -c 6000000; echo; echo the''end; touch written\r")); err != nil {
		t.Fatal(err)
	}
	dir := func() string { kept, _ := keeper.list(); return kept[0].Dir }()
	waitFor(t, "end of the program", func() bool { _, err := os.Stat(filepath.Join(dir, "written")); return err == nil })
	var got strings.Builder
	buf := make([]byte, 64<<10)
	for !strings.Contains(got.String(), "theend") {
		n, err := sh.Read(buf)
		if err != nil {
			t.Fatal(err)
		}
		got.Write(buf[:n])
	}
	if got.Len() > 4<<20 || !strings.Contains(got.String(), "\x1bc") {
		t.Errorf("%d bytes, begins anew: %v", got.Len(), strings.Contains(got.String(), "\x1bc"))
	}
	sh.End(time.Second, sh.exited)
}

const relayTimeout = 300 * time.Millisecond

// relay stands between pi-web and the keeper. While held it takes connections and passes
// nothing on.
type relay struct {
	mu     sync.Mutex
	held   bool
	freed  *sync.Cond
	socket string
}

func startRelay(t *testing.T, to *KeeperClient) (*relay, *KeeperClient) {
	t.Helper()
	r := &relay{socket: to.Socket + "r"}
	r.freed = sync.NewCond(&r.mu)
	listener, err := net.Listen("unix", r.socket)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { listener.Close(); r.hold(false) })
	go func() {
		for {
			conn, err := listener.Accept()
			if err != nil {
				return
			}
			go func() {
				defer conn.Close()
				keeper, err := net.Dial("unix", to.Socket)
				if err != nil {
					return
				}
				defer keeper.Close()
				go func() { _, _ = io.Copy(keeper, conn); keeper.Close() }()
				// Requests arrive, answers wait.
				r.mu.Lock()
				for r.held {
					r.freed.Wait()
				}
				r.mu.Unlock()
				_, _ = io.Copy(conn, keeper)
			}()
		}
	}()
	return r, &KeeperClient{Socket: r.socket, Launch: to.Launch, timeout: relayTimeout}
}

func (r *relay) hold(held bool) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.held = held
	r.freed.Broadcast()
}

func TestAShellWhoseConnectionBreaksIsShownAgain(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	m := piWeb(t, keeper)
	term := startIn(t, m, "")
	other := startIn(t, m, "")
	time.Sleep(500 * time.Millisecond) // both starts were compared
	term.shell.Close()
	waitFor(t, "the terminal again", func() bool {
		m.mu.Lock()
		defer m.mu.Unlock()
		return m.terminals[term.ID] != nil && m.terminals[term.ID] != term && m.terminals[other.ID] == other
	})
	m.SetOn(false, 0)
	waitFor(t, "end of all", holds(t, keeper, 0))
}

func TestOffEndsWhatPiWebDoesNotShow(t *testing.T) {
	for name, whatHappens := range map[string]func(m *Manager, r *relay){
		"the connections break first": func(m *Manager, r *relay) { cut(m); m.SetOn(false, 0) },
		"the keeper answers only later": func(m *Manager, r *relay) {
			r.hold(true)
			m.SetOn(false, 0)
			time.Sleep(3 * relayTimeout)
			r.hold(false)
		},
	} {
		t.Run(name, func(t *testing.T) {
			keeper, _ := startKeeper(t, nil)
			r, slow := startRelay(t, keeper)
			m := piWeb(t, slow)
			startIn(t, m, "")
			startIn(t, m, "")
			whatHappens(m, r)
			waitFor(t, "end of all", holds(t, keeper, 0))
		})
	}
}

func TestTurnedOffWhilePiWebWasDownOrTheKeeperIsSlow(t *testing.T) {
	for _, isSlow := range []bool{false, true} {
		for _, on := range []bool{false, true} {
			t.Run(fmt.Sprintf("slow=%v on=%v", isSlow, on), func(t *testing.T) {
				keeper, _ := startKeeper(t, nil)
				r, client := startRelay(t, keeper)
				before := piWeb(t, client)
				startIn(t, before, "")
				dies(before)

				r.hold(isSlow)
				m := NewManager(func() {})
				t.Cleanup(m.Close)
				m.UseKeeper(client)
				m.SetOn(on, 0)
				if err := m.TakeBack(); (err != nil) != isSlow {
					t.Fatal(err)
				}
				r.hold(false)
				if on {
					waitFor(t, "the terminal", func() bool { return len(m.List("")) == 1 })
				} else {
					waitFor(t, "end", holds(t, keeper, 0))
				}
			})
		}
	}
}

// Nobody knows yet whether it may go on: pi-web neither shows nor ends it.
func TestAKeptShellWaitsForTheSetting(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	before := piWeb(t, keeper)
	startIn(t, before, "")
	dies(before)
	m := NewManager(func() {})
	t.Cleanup(m.Close)
	m.UseKeeper(keeper)
	if err := m.TakeBack(); err != nil {
		t.Fatal(err)
	}
	time.Sleep(200 * time.Millisecond)
	if m.mu.Lock(); len(m.terminals) != 0 {
		t.Error("shown before the setting is known")
	}
	m.mu.Unlock()
	if !holds(t, keeper, 1)() {
		t.Fatal("ended before the setting is known")
	}
	m.SetOn(true, 0)
	waitFor(t, "the terminal", func() bool { return len(m.List("")) == 1 })
}

func TestAStartThatPiWebGaveUpLeavesNoShell(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	r, slow := startRelay(t, keeper)
	m := piWeb(t, slow)
	startIn(t, m, "")
	r.hold(true)
	term := startIn(t, m, "")
	if term.isKept() {
		t.Fatal("took an answer that never came")
	}
	waitFor(t, "start in the keeper", holds(t, keeper, 1))
	r.hold(false)
	waitFor(t, "one shell in the keeper", func() bool {
		time.Sleep(300 * time.Millisecond)
		return holds(t, keeper, 1)() && len(m.List("")) == 2
	})
}

func TestAnUnseenShellEndsAlsoWhileAnotherIsShown(t *testing.T) {
	keeper, ended := startKeeper(t, func(k *Keeper) { k.aloneLimit, k.emptyLimit = 500*time.Millisecond, 100*time.Millisecond })
	conn, _, err := keeper.ask(keeperRequest{Op: "start", Kept: Kept{Info: Info{ID: "shown", Dir: t.TempDir()}, Kind: keptOwn}, Env: os.Environ()})
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	_ = writeFrame(conn, frameKnown, nil)
	unseen, err := keeper.start(Kept{Info: Info{ID: "unseen", Dir: t.TempDir()}, Kind: keptOwn}, os.Environ())
	if err != nil {
		t.Fatal(err)
	}
	time.Sleep(100 * time.Millisecond)
	unseen.Close()
	waitFor(t, "end of the unseen one", holds(t, keeper, 1))
	time.Sleep(700 * time.Millisecond)
	if closed(ended)() || !holds(t, keeper, 1)() {
		t.Error("the shown one ended too")
	}
}

func TestPiWebEndsAKindThatItDoesNotKnow(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	for _, kind := range []string{"later", "own2"} {
		sh, err := keeper.start(Kept{Info: Info{ID: kind, Dir: t.TempDir()}, Kind: kind}, os.Environ())
		if err != nil {
			t.Fatal(err)
		}
		time.Sleep(50 * time.Millisecond)
		sh.Close()
	}
	if _, err := keeper.start(Kept{Info: Info{ID: "none", Dir: t.TempDir()}}, os.Environ()); err == nil {
		t.Error("the keeper took a shell without a kind")
	}
	m := piWeb(t, keeper)
	if list := m.List(""); len(list) != 0 {
		t.Errorf("shows %v", list)
	}
	waitFor(t, "end", holds(t, keeper, 0))
}

func TestAJobThatAShellLeftKeepsTheKeeper(t *testing.T) {
	var hasJobs atomic.Bool
	hasJobs.Store(true)
	keeper, ended := startKeeper(t, func(k *Keeper) {
		k.hasJobs, k.emptyLimit, k.aloneLimit = hasJobs.Load, 50*time.Millisecond, 1500*time.Millisecond
	})
	m := piWeb(t, keeper)
	term := startIn(t, m, "")
	if err := m.End("", term.ID); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "end of the shell", holds(t, keeper, 0))
	time.Sleep(2 * time.Second) // longer than without pi-web
	if closed(ended)() {
		t.Fatal("the keeper ended, and with it the job")
	}
	dies(m)
	waitFor(t, "end without pi-web", closed(ended))

	hasJobs.Store(false)
	_, ended = startKeeper(t, func(k *Keeper) { k.hasJobs, k.emptyLimit = hasJobs.Load, 50*time.Millisecond })
	waitFor(t, "end without a job", closed(ended))
}

func TestTheKeeperHasLimitsOfItsOwn(t *testing.T) {
	keeper, ended := startKeeper(t, func(k *Keeper) { k.firstWord, k.emptyLimit = 200*time.Millisecond, 600*time.Millisecond })
	silent, err := net.Dial("unix", keeper.Socket)
	if err != nil {
		t.Fatal(err)
	}
	defer silent.Close()
	for i := range Limit + 1 {
		sh, err := keeper.start(Kept{Info: Info{ID: fmt.Sprint(i), Dir: t.TempDir()}, Kind: keptOwn}, os.Environ())
		if (err != nil) != (i == Limit) {
			t.Fatalf("shell %d: %v", i, err)
		}
		if err == nil {
			defer sh.Close()
		}
	}
	if err := keeper.end("0", "1", "2", "3", "4", "5", "6", "7"); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "end although somebody says nothing", closed(ended))
}

func TestTheListAnswersWhileAKeeperStarts(t *testing.T) {
	launching, launched := make(chan struct{}), make(chan struct{})
	keeper := &KeeperClient{Socket: filepath.Join(t.TempDir(), "none"), Launch: func() error {
		close(launching)
		<-launched
		return errors.New("no systemd")
	}}
	m := piWeb(t, keeper)
	done := make(chan *Terminal)
	dir := t.TempDir()
	go func() { term, _ := m.start(t.Context(), "", dir, 80, 24); done <- term }()
	<-launching
	listed := make(chan struct{})
	go func() { m.List(""); m.EndingWithPiWeb(); close(listed) }()
	select {
	case <-listed:
	case <-time.After(5 * time.Second):
		t.Error("the list waits for the keeper")
	}
	m.SetOn(false, 0)
	close(launched)
	if term := <-done; term != nil {
		t.Error("started although it was turned off meanwhile")
	}
	if list := m.EndingWithPiWeb(); len(list) != 0 {
		t.Errorf("left: %v", list)
	}
}

// slowConn is a connection of pi-web on which the keeper is slow to read: what arrived is
// there only after a moment, and not once the keeper has closed it.
type slowConn struct {
	net.Conn
	arrives   time.Duration
	frames    bytes.Reader
	closed    chan struct{}
	closeOnce sync.Once
	writeErr  error
	writes    atomic.Int32 // that still work
}

func newSlowConn(arrives time.Duration, writeErr error, kinds ...byte) *slowConn {
	var frames bytes.Buffer
	for _, kind := range kinds {
		_ = writeFrame(&frames, kind, nil)
	}
	return &slowConn{arrives: arrives, frames: *bytes.NewReader(frames.Bytes()), closed: make(chan struct{}), writeErr: writeErr}
}

func (c *slowConn) Read(p []byte) (int, error) {
	select {
	case <-c.closed:
		return 0, net.ErrClosed
	case <-time.After(c.arrives):
	}
	return c.frames.Read(p)
}
func (c *slowConn) Write(p []byte) (int, error) {
	if c.writes.Add(-1) >= 0 {
		return len(p), nil
	}
	return len(p), c.writeErr
}
func (c *slowConn) Close() error { c.closeOnce.Do(func() { close(c.closed) }); return nil }

// The start of a terminal and the end of pi-web can come so close together that the keeper
// has not read yet that pi-web knows the terminal.
func TestATerminalOpenedRightBeforeARestartIsNotLost(t *testing.T) {
	broken := errors.New("broken pipe")
	afterTheAnswer := newSlowConn(300*time.Millisecond, broken, frameKnown)
	afterTheAnswer.writes.Store(1) // the answer
	for name, tc := range map[string]struct {
		first *slowConn
		next  bool // the next pi-web takes it at once
		lives bool
	}{
		"the next pi-web is faster":            {newSlowConn(time.Hour, nil, frameKnown), true, true},
		"the shell writes when pi-web is gone": {newSlowConn(100*time.Millisecond, broken, frameKnown), false, true},
		"the shell writes after the answer":    {afterTheAnswer, false, true},
		"pi-web gave up its start":             {newSlowConn(50*time.Millisecond, nil), false, false},
		"it gave up while the shell writes":    {newSlowConn(50*time.Millisecond, broken), false, false},
	} {
		t.Run(name, func(t *testing.T) {
			t.Setenv("SHELL", "/bin/sh")
			t.Setenv("HOME", t.TempDir())
			k := NewKeeper(func() bool { return false })
			held, err := k.held(keeperRequest{Op: "start", Kept: Kept{Info: Info{ID: "x", Dir: t.TempDir()}, Kind: keptOwn, Cols: 80, Rows: 24}, Env: os.Environ()})
			if err != nil {
				t.Fatal(err)
			}
			t.Cleanup(func() { k.mu.Lock(); k.endLocked(held); k.mu.Unlock(); k.running.Wait() })
			serve := func(conn *slowConn, isAttached bool) {
				defer conn.Close() // as Serve does
				k.show(held, conn, isAttached)
			}
			go serve(tc.first, false)
			time.Sleep(20 * time.Millisecond)
			if tc.next {
				go serve(newSlowConn(time.Hour, nil), true)
			}
			isEnding := func() bool { held.mu.Lock(); defer held.mu.Unlock(); return held.ending }
			if !tc.lives {
				waitFor(t, "its end", isEnding)
				return
			}
			time.Sleep(700 * time.Millisecond)
			if isEnding() {
				t.Error("the keeper ended a terminal that pi-web knows")
			}
		})
	}
}

// On macOS nothing is kept in a folder that needs the user's consent.
func TestAShellThatMayNotBeKeptEndsWithPiWebAndIsNamed(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	refused := t.TempDir()
	keeper.MayKeep = func(dir string) bool { return dir != refused }
	m := piWeb(t, keeper)
	kept := startIn(t, m, "")
	ends, err := m.start(t.Context(), "", refused, 90, 30)
	if err != nil {
		t.Fatal(err)
	}
	if !kept.isKept() || ends.isKept() {
		t.Errorf("kept %v, in the other folder %v", kept.isKept(), ends.isKept())
	}
	if named := m.EndingWithPiWeb(); len(named) != 1 || named[0] != ends.ID {
		t.Errorf("a restart would end %v", named)
	}
	waitFor(t, "one shell in the keeper", holds(t, keeper, 1))
}
