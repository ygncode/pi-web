// Package preview shows apps that run on this computer in the browser. Each one
// is passed through on a port of its own, so that it has its own origin.
package preview

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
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
	// DefaultFirstPort is next to pi-web's own default ports.
	DefaultFirstPort = 31420
	portCount        = 100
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
	// URL is the address inside the tailnet, empty when it is only on this computer.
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
	// Publish makes a port of this computer reachable inside the tailnet and
	// returns its address; Unpublish takes it back. Both nil without a token.
	Publish   func(ctx context.Context, port int) (string, error)
	Unpublish func(ctx context.Context, port int) error
}

// Manager owns the open previews. It starts switched off.
type Manager struct {
	config  Config
	mu      sync.Mutex
	on      bool
	running map[int]*served // by AppPort
	// ports remembers where an app was, also after it is closed: the browser
	// keeps its storage and service worker per port.
	ports map[int]int
}

type served struct {
	Preview
	server   *http.Server
	listener net.Listener
	cancel   context.CancelFunc
}

type savedState struct {
	On       bool        `json:"on"`
	Previews []Preview   `json:"previews"`
	Ports    map[int]int `json:"ports"`
}

func NewManager(config Config) *Manager {
	return &Manager{config: config, running: make(map[int]*served), ports: make(map[int]int)}
}

// Restore brings back the switch and the previews of the last run. A preview
// that cannot come back is dropped and named in the error.
func (m *Manager) Restore(ctx context.Context) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	state, err := m.load()
	if err != nil || !state.On {
		return err
	}
	m.on = true
	if state.Ports != nil {
		m.ports = state.Ports
	}
	var failed []error
	for _, preview := range state.Previews {
		started, err := m.start(ctx, preview)
		if err != nil {
			failed = append(failed, fmt.Errorf("preview of port %d: %w", preview.AppPort, err))
		}
		// After a crash the old address may still lead to its port, which now
		// belongs to another program.
		if started.Port != preview.Port {
			failed = append(failed, m.unpublish(ctx, preview.Port))
		}
	}
	return errors.Join(append(failed, m.save())...)
}

// Switch allows previews, or closes them all and refuses new ones.
func (m *Manager) Switch(ctx context.Context, on bool) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.on = on
	if on {
		return m.save()
	}
	return errors.Join(m.closeWhere(ctx, func(Preview) bool { return true }), m.save())
}

// ReachesTailnet reports whether other devices can open previews.
func (m *Manager) ReachesTailnet() bool { return m.config.Publish != nil }

func (m *Manager) IsOn() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.on
}

// Shutdown stops serving but remembers the previews for the next run.
func (m *Manager) Shutdown(ctx context.Context) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.on = false
	var errs []error
	for _, s := range m.running {
		errs = append(errs, m.stop(ctx, s))
	}
	return errors.Join(errs...)
}

func (m *Manager) Open(ctx context.Context, preview Preview) (Preview, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if !m.on {
		return Preview{}, ErrSwitchOff
	}
	if s := m.running[preview.AppPort]; s != nil {
		s.Title, s.SessionID = preview.Title, preview.SessionID
		return s.Preview, m.save()
	}
	opened, err := m.start(ctx, preview)
	if err != nil {
		return Preview{}, err
	}
	return opened, m.save()
}

// Close closes the preview of appPort, if there is one.
func (m *Manager) Close(ctx context.Context, appPort int) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.closeWhere(ctx, func(p Preview) bool { return p.AppPort == appPort })
}

func (m *Manager) CloseAll(ctx context.Context) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.closeWhere(ctx, func(Preview) bool { return true })
}

func (m *Manager) CloseSession(ctx context.Context, sessionID string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.closeWhere(ctx, func(p Preview) bool { return p.SessionID == sessionID })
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

func (m *Manager) closeWhere(ctx context.Context, matches func(Preview) bool) error {
	var errs []error
	closed := false
	for _, s := range m.running {
		if matches(s.Preview) {
			closed = true
			errs = append(errs, m.stop(ctx, s))
		}
	}
	if closed {
		errs = append(errs, m.save())
	}
	return errors.Join(errs...)
}

func (m *Manager) start(ctx context.Context, preview Preview) (Preview, error) {
	if preview.AppPort < 1 || preview.AppPort > 65535 {
		return Preview{}, ErrBadPort
	}
	if slices.Contains(m.config.OwnPorts, preview.AppPort) || m.servesOn(preview.AppPort) {
		return Preview{}, ErrOwnPort
	}
	listener, address, err := m.listen(ctx, preview.AppPort)
	if err != nil {
		return Preview{}, err
	}
	port := listener.Addr().(*net.TCPAddr).Port
	preview.Port, preview.URL = port, address
	hosts := []string{"127.0.0.1:" + strconv.Itoa(port), "localhost:" + strconv.Itoa(port)}
	if u, err := url.Parse(address); err == nil && u.Host != "" {
		hosts = append(hosts, u.Host)
	}

	// Ending this context also ends open WebSockets, which Server.Close leaves.
	serving, cancel := context.WithCancel(context.Background())
	s := &served{Preview: preview, listener: listener, cancel: cancel, server: &http.Server{
		Handler:           newProxy(preview.AppPort, hosts, m.config.FrameAncestors, m.config.SignedIn, m.config.IsToken),
		ReadHeaderTimeout: 10 * time.Second,
		BaseContext:       func(net.Listener) context.Context { return serving },
	}}
	go s.server.Serve(listener)
	m.running[preview.AppPort] = s
	m.ports[preview.AppPort] = port
	return preview, nil
}

func (m *Manager) servesOn(port int) bool {
	return port >= m.config.FirstPort && port < m.config.FirstPort+portCount
}

// listen takes the port the app had before, or else one no app had, or else any
// that is free, and returns its address in the tailnet.
func (m *Manager) listen(ctx context.Context, appPort int) (net.Listener, string, error) {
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
		var config net.ListenConfig
		listener, err := config.Listen(ctx, "tcp", net.JoinHostPort("127.0.0.1", strconv.Itoa(port)))
		if err != nil {
			continue
		}
		if m.config.Publish == nil {
			return listener, "", nil
		}
		address, err := m.config.Publish(ctx, port)
		if err == nil {
			return listener, address, nil
		}
		listener.Close()
		if !errors.Is(err, ErrAddressTaken) {
			return nil, "", err
		}
	}
	return nil, "", ErrNoPort
}

func (m *Manager) stop(ctx context.Context, s *served) error {
	delete(m.running, s.AppPort)
	err := m.unpublish(ctx, s.Port)
	s.cancel()
	s.server.Close()
	// The server only knows its listener once Serve has started.
	s.listener.Close()
	return err
}

func (m *Manager) unpublish(ctx context.Context, port int) error {
	if m.config.Unpublish == nil {
		return nil
	}
	return m.config.Unpublish(ctx, port)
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
	data, err := json.MarshalIndent(savedState{On: m.on, Previews: m.list(), Ports: m.ports}, "", "  ")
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
