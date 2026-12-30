// Package preview shows apps that run on this computer in the browser. Each one
// is passed through on a port of its own, so that it has its own origin.
package preview

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"maps"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"sync"
	"time"
)

const (
	portCount  = 100
	retryAfter = 30 * time.Second
)

var (
	ErrBadPort   = errors.New("enter a port between 1 and 65535")
	ErrOwnPort   = errors.New("this port belongs to pi-web")
	ErrNoPort    = errors.New("no free port for another preview")
	ErrSwitchOff = errors.New("previews are turned off")
	// ErrAddressTaken from Publish means that another port may work.
	ErrAddressTaken = errors.New("this address belongs to another program")
)

// Preview is an app the user can open. AppPort identifies it: opening the same
// port again replaces the title and session.
type Preview struct {
	AppPort   int    `json:"appPort"`
	Port      int    `json:"port"` // where the browser finds it
	Title     string `json:"title"`
	SessionID string `json:"sessionId"`
	// URL is the address inside the tailnet, empty while it is only on this computer.
	URL string `json:"url,omitempty"`
}

type Config struct {
	// Path is the file that remembers previews over a restart; empty to forget.
	Path string
	// FirstPort is the first of the ports previews are served on.
	FirstPort int
	// OwnPorts are pi-web's own ports, which are never shown.
	OwnPorts []int
	// FrameAncestors are the origins of pi-web's pages.
	FrameAncestors []string
	// SignedIn decides who may open a preview, see SignedInBy.
	SignedIn func(*http.Request) bool
	// IsToken recognizes pi-web's token, which must not reach an app, see TokenOf.
	IsToken func(string) bool
	Tailnet Tailnet
	// RetryAfter is the pause after Tailscale failed; 0 for the default.
	RetryAfter time.Duration
}

// Tailnet makes ports of this computer reachable for the user's other devices.
// Its functions may be slow or fail, so nothing waits for them that closes a
// preview.
type Tailnet struct {
	// Publish returns the address of a port. It is nil without a token: previews
	// then stay on this computer.
	Publish func(ctx context.Context, port int) (string, error)
	// Taken reports whether the port is published already, by anyone.
	Taken func(ctx context.Context, port int) (bool, error)
	// Unpublish takes an address back. It is needed without a token too, for
	// what an earlier run published.
	Unpublish func(ctx context.Context, port int) error
}

// Manager owns the open previews. It starts switched off.
//
// Opening and closing only touches this computer and happens under mu. One
// worker then brings the tailnet in line, and tries again after a failure.
type Manager struct {
	config Config

	mu      sync.Mutex
	on      bool
	running map[int]*served // by AppPort
	// ports remembers where an app was, also after it is closed: the browser
	// keeps its storage and service worker per port.
	ports map[int]int
	// published holds the ports pi-web published itself. A port is saved here
	// before it is published, and leaves only once that is taken back.
	published map[int]bool
	// final is what Shutdown leaves for the next run; nil until then.
	final *savedState

	// tailnet is held while talking to Tailscale. Never wait for it under mu.
	tailnet chan struct{}
	wake    chan struct{}
	work    context.Context // done once Shutdown is called
	endWork context.CancelFunc
}

type served struct {
	Preview
	proxy    *proxy
	server   *http.Server
	listener net.Listener
	cancel   context.CancelFunc
}

type savedState struct {
	On        bool        `json:"on"`
	Previews  []Preview   `json:"previews"`
	Ports     map[int]int `json:"ports"`
	Published []int       `json:"published"`
}

func NewManager(config Config) *Manager {
	if config.RetryAfter == 0 {
		config.RetryAfter = retryAfter
	}
	m := &Manager{
		config:    config,
		running:   make(map[int]*served),
		ports:     make(map[int]int),
		published: make(map[int]bool),
		tailnet:   make(chan struct{}, 1),
		wake:      make(chan struct{}, 1),
	}
	m.work, m.endWork = context.WithCancel(context.Background())
	go m.keepTailnetInLine()
	return m
}

// Restore brings back the switch and the previews of the last run on this
// computer. Their addresses follow. A preview that cannot come back is dropped
// and named in the error.
func (m *Manager) Restore() error {
	m.mu.Lock()
	defer m.mu.Unlock()
	state, err := m.load()
	if err != nil {
		return fmt.Errorf("%w; what an earlier run published is unknown, so check `tailscale serve status` for ports %d to %d",
			err, m.config.FirstPort, m.config.FirstPort+portCount-1)
	}
	for _, port := range state.Published {
		m.published[port] = true
	}
	if state.Ports != nil {
		m.ports = state.Ports
	}
	m.on = state.On
	var failed []error
	if m.on {
		for _, preview := range state.Previews {
			if _, err := m.start(preview, nil); err != nil {
				failed = append(failed, fmt.Errorf("preview of port %d: %w", preview.AppPort, err))
			}
		}
	}
	if !m.on && len(m.published) == 0 {
		return nil
	}
	m.wakeWorker()
	return errors.Join(append(failed, m.save())...)
}

// Switch allows previews, or closes them all and refuses new ones.
func (m *Manager) Switch(on bool) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.final != nil {
		return ErrSwitchOff
	}
	m.on = on
	if !on {
		m.closeWhere(func(Preview) bool { return true })
	}
	return m.save()
}

// ReachesTailnet reports whether other devices can open previews.
func (m *Manager) ReachesTailnet() bool { return m.config.Tailnet.Publish != nil }

func (m *Manager) IsOn() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.on
}

// Shutdown stops serving but remembers the previews for the next run. It takes
// their addresses back until ctx is done; the next run does the rest.
func (m *Manager) Shutdown(ctx context.Context) error {
	m.mu.Lock()
	if m.final == nil {
		m.final = &savedState{On: m.on, Previews: m.list(), Ports: maps.Clone(m.ports)}
	}
	m.on = false
	m.closeWhere(func(Preview) bool { return true })
	m.mu.Unlock()
	m.endWork()
	if err := m.lockTailnet(ctx); err != nil {
		return err
	}
	defer m.unlockTailnet()
	return m.takeBack(ctx)
}

// Open shows an app and returns once its address works.
func (m *Manager) Open(ctx context.Context, preview Preview) error {
	m.mu.Lock()
	if !m.on {
		m.mu.Unlock()
		return ErrSwitchOff
	}
	s := m.running[preview.AppPort]
	isNew := s == nil
	if !isNew {
		s.Title, s.SessionID = preview.Title, preview.SessionID
	} else if _, err := m.start(preview, nil); err != nil {
		m.mu.Unlock()
		return err
	}
	err := m.save()
	m.mu.Unlock()
	if err != nil || !m.ReachesTailnet() {
		return err
	}

	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	defer context.AfterFunc(m.work, cancel)()
	if err := m.lockTailnet(ctx); err != nil {
		return err
	}
	defer m.unlockTailnet()
	err = m.publish(ctx, preview.AppPort)
	if err != nil && isNew {
		err = errors.Join(err, m.Close(preview.AppPort))
	}
	return err
}

// Close closes the preview of appPort, if there is one.
func (m *Manager) Close(appPort int) error {
	return m.closeAndSave(func(p Preview) bool { return p.AppPort == appPort })
}

func (m *Manager) CloseAll() error {
	return m.closeAndSave(func(Preview) bool { return true })
}

func (m *Manager) CloseSession(sessionID string) error {
	return m.closeAndSave(func(p Preview) bool { return p.SessionID == sessionID })
}

func (m *Manager) List() []Preview {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.list()
}

// Answers reports whether a program listens on the port.
func Answers(ctx context.Context, port int) bool {
	conn, err := dialApp(ctx, port)
	if err != nil {
		return false
	}
	conn.Close()
	return true
}

func (m *Manager) list() []Preview {
	list := make([]Preview, 0, len(m.running))
	for _, s := range m.running {
		list = append(list, s.Preview)
	}
	slices.SortFunc(list, func(a, b Preview) int { return a.AppPort - b.AppPort })
	return list
}

func (m *Manager) closeAndSave(matches func(Preview) bool) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if !m.closeWhere(matches) {
		return nil
	}
	return m.save()
}

func (m *Manager) closeWhere(matches func(Preview) bool) bool {
	closed := false
	for appPort, s := range m.running {
		if matches(s.Preview) {
			delete(m.running, appPort)
			s.stop()
			closed = true
		}
	}
	m.wakeWorker()
	return closed
}

func (s *served) stop() {
	s.cancel()
	s.server.Close()
	// The server only knows its listener once Serve has started.
	s.listener.Close()
}

// start serves an app on this computer, on a port that is not in avoid.
func (m *Manager) start(preview Preview, avoid map[int]bool) (*served, error) {
	if preview.AppPort < 1 || preview.AppPort > 65535 {
		return nil, ErrBadPort
	}
	if slices.Contains(m.config.OwnPorts, preview.AppPort) || m.servesOn(preview.AppPort) {
		return nil, ErrOwnPort
	}
	listener, err := m.listen(preview.AppPort, avoid)
	if err != nil {
		return nil, err
	}
	preview.Port, preview.URL = listener.Addr().(*net.TCPAddr).Port, ""
	port := strconv.Itoa(preview.Port)
	proxy := newProxy(preview.AppPort, []string{"127.0.0.1:" + port, "localhost:" + port}, m.config.FrameAncestors, m.config.SignedIn, m.config.IsToken)

	// Ending this context also ends open WebSockets, which Server.Close leaves.
	serving, cancel := context.WithCancel(context.Background())
	s := &served{Preview: preview, proxy: proxy, listener: listener, cancel: cancel, server: &http.Server{
		Handler:           proxy,
		ReadHeaderTimeout: 10 * time.Second,
		BaseContext:       func(net.Listener) context.Context { return serving },
	}}
	go s.server.Serve(listener)
	m.running[preview.AppPort] = s
	m.ports[preview.AppPort] = preview.Port
	return s, nil
}

func (m *Manager) servesOn(port int) bool {
	return port >= m.config.FirstPort && port < m.config.FirstPort+portCount
}

// listen takes the port the app had before, or else one no app had, or else any
// that is free.
func (m *Manager) listen(appPort int, avoid map[int]bool) (net.Listener, error) {
	used := make(map[int]bool)
	for _, port := range m.ports {
		used[port] = true
	}
	var candidates, reused []int
	if port, ok := m.ports[appPort]; ok && m.servesOn(port) {
		candidates = append(candidates, port)
	}
	for port := m.config.FirstPort; m.servesOn(port); port++ {
		if used[port] {
			reused = append(reused, port)
		} else {
			candidates = append(candidates, port)
		}
	}
	for _, port := range append(candidates, reused...) {
		// Without a token, nothing may answer on an address that an earlier run
		// published and that is not taken back yet.
		if avoid[port] || (!m.ReachesTailnet() && m.published[port]) {
			continue
		}
		listener, err := net.Listen("tcp", net.JoinHostPort("127.0.0.1", strconv.Itoa(port)))
		if err == nil {
			return listener, nil
		}
	}
	return nil, ErrNoPort
}

func (m *Manager) wakeWorker() {
	select {
	case m.wake <- struct{}{}:
	default:
	}
}

func (m *Manager) lockTailnet(ctx context.Context) error {
	select {
	case m.tailnet <- struct{}{}:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (m *Manager) unlockTailnet() { <-m.tailnet }

// keepTailnetInLine is the worker: it publishes what is open, takes back what is
// not, and tries again after a failure.
func (m *Manager) keepTailnetInLine() {
	var retry <-chan time.Time
	lastFailure := ""
	for {
		select {
		case <-m.work.Done():
			return
		case <-m.wake:
		case <-retry:
		}
		retry = nil
		if m.lockTailnet(m.work) != nil {
			return
		}
		errs := []error{m.takeBack(m.work)}
		if m.ReachesTailnet() {
			for _, preview := range m.List() {
				errs = append(errs, m.publish(m.work, preview.AppPort))
			}
		}
		m.unlockTailnet()
		failure := ""
		if err := errors.Join(errs...); err != nil && m.work.Err() == nil {
			retry = time.After(m.config.RetryAfter)
			failure = err.Error()
		}
		if failure != "" && failure != lastFailure {
			fmt.Fprintf(os.Stderr, "previews: %s; trying again\n", failure)
		}
		lastFailure = failure
	}
}

// takeBack unpublishes every port of ours that no preview uses. The caller holds
// the tailnet.
func (m *Manager) takeBack(ctx context.Context) error {
	m.mu.Lock()
	ports := slices.Sorted(maps.Keys(m.published))
	m.mu.Unlock()
	var errs []error
	for _, port := range ports {
		m.mu.Lock()
		used := false
		for _, s := range m.running {
			used = used || s.Port == port
		}
		m.mu.Unlock()
		if used {
			continue
		}
		if err := m.config.Tailnet.Unpublish(ctx, port); err != nil {
			errs = append(errs, fmt.Errorf("take back port %d: %w", port, err))
			continue
		}
		errs = append(errs, m.setPublished(port, false))
	}
	return errors.Join(errs...)
}

func (m *Manager) setPublished(port int, published bool) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if published {
		m.published[port] = true
	} else {
		delete(m.published, port)
	}
	return m.save()
}

// publish gives the preview of appPort its address, on another port if a rule of
// somebody else has this one. The caller holds the tailnet.
func (m *Manager) publish(ctx context.Context, appPort int) error {
	taken := make(map[int]bool)
	for {
		m.mu.Lock()
		s := m.running[appPort]
		if s == nil || s.URL != "" {
			m.mu.Unlock()
			return nil
		}
		port, ours := s.Port, m.published[s.Port]
		m.mu.Unlock()

		address, err := m.publishPort(ctx, port, ours)
		if err != nil && !errors.Is(err, ErrAddressTaken) {
			return err
		}

		m.mu.Lock()
		if m.running[appPort] != s {
			// Closed meanwhile, maybe opened again.
			m.wakeWorker()
			m.mu.Unlock()
			continue
		}
		if err == nil {
			u, err := url.Parse(address)
			if err == nil {
				s.proxy.alsoAt(u.Host)
				s.URL = address
				err = m.save()
			}
			m.mu.Unlock()
			return err
		}
		taken[port] = true
		s.stop()
		delete(m.running, appPort)
		_, err = m.start(s.Preview, taken)
		err = errors.Join(err, m.save())
		m.mu.Unlock()
		if err != nil {
			return err
		}
	}
}

// publishPort publishes a port unless it is published already and not by us.
func (m *Manager) publishPort(ctx context.Context, port int, ours bool) (string, error) {
	if !ours {
		taken, err := m.config.Tailnet.Taken(ctx, port)
		if err != nil {
			return "", err
		}
		if taken {
			return "", ErrAddressTaken
		}
		if err := m.setPublished(port, true); err != nil {
			return "", err
		}
	}
	address, err := m.config.Tailnet.Publish(ctx, port)
	if errors.Is(err, ErrAddressTaken) {
		return "", errors.Join(err, m.setPublished(port, false))
	}
	return address, err
}

func (m *Manager) load() (savedState, error) {
	var state savedState
	if m.config.Path == "" {
		return state, nil
	}
	data, err := os.ReadFile(m.config.Path)
	if errors.Is(err, fs.ErrNotExist) {
		return state, nil
	}
	if err != nil {
		return state, err
	}
	return state, json.Unmarshal(data, &state)
}

func (m *Manager) save() error {
	if m.config.Path == "" {
		return nil
	}
	state := savedState{On: m.on, Previews: m.list(), Ports: m.ports}
	if m.final != nil {
		state = *m.final
	}
	state.Published = slices.Sorted(maps.Keys(m.published))
	data, err := json.MarshalIndent(state, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(m.config.Path), 0o755); err != nil {
		return err
	}
	next := m.config.Path + ".new"
	if err := os.WriteFile(next, data, 0o600); err != nil {
		return err
	}
	return os.Rename(next, m.config.Path)
}
