package preview

import (
	"context"
	"errors"
	"fmt"
	"io"
	"maps"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"
)

// Away from the previews of a pi-web on this computer.
const testPorts = 30200

// tailnet stands in for Tailscale. It outlives managers, as Tailscale does.
type tailnet struct {
	mu    sync.Mutex
	rules map[int]string // port to whoever made the rule
	fails bool           // to take back
	calls int
	// hold makes every call wait until it is closed or cancelled.
	hold chan struct{}
}

func (n *tailnet) call(ctx context.Context) error {
	n.mu.Lock()
	n.calls++
	hold := n.hold
	n.mu.Unlock()
	if hold != nil {
		select {
		case <-hold:
		case <-ctx.Done():
		}
	}
	return ctx.Err()
}

func (n *tailnet) set(change func()) {
	n.mu.Lock()
	defer n.mu.Unlock()
	change()
}

func (n *tailnet) published() []int {
	n.mu.Lock()
	defer n.mu.Unlock()
	return slices.Sorted(maps.Keys(n.rules))
}

func (n *tailnet) functions() Tailnet {
	return Tailnet{
		Publish: func(ctx context.Context, port int) (string, error) {
			if err := n.call(ctx); err != nil {
				return "", err
			}
			n.set(func() {
				if n.rules == nil {
					n.rules = make(map[int]string)
				}
				n.rules[port] = "pi-web"
			})
			return fmt.Sprintf("https://mini.example.ts.net:%d", port), nil
		},
		Taken: func(ctx context.Context, port int) (bool, error) {
			err := n.call(ctx)
			return slices.Contains(n.published(), port), err
		},
		Unpublish: func(ctx context.Context, port int) error {
			if err := n.call(ctx); err != nil {
				return err
			}
			n.mu.Lock()
			defer n.mu.Unlock()
			if n.fails {
				return errors.New("tailscale is not well")
			}
			delete(n.rules, port)
			return nil
		},
	}
}

func newTestManager(t *testing.T, path string, functions Tailnet) *Manager {
	t.Helper()
	m := NewManager(Config{
		Path: path, FirstPort: testPorts, OwnPorts: []int{31415},
		SignedIn:   func(*http.Request) bool { return true },
		IsToken:    func(string) bool { return false },
		Tailnet:    functions,
		RetryAfter: 10 * time.Millisecond,
	})
	t.Cleanup(func() { shutdown(m) })
	return m
}

func testManager(t *testing.T, path string, n *tailnet) *Manager {
	t.Helper()
	return newTestManager(t, path, n.functions())
}

func shutdown(m *Manager) error {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	return m.Shutdown(ctx)
}

// crash ends a manager as SIGKILL does: nothing is taken back or saved.
func crash(m *Manager) {
	m.endWork()
	m.tailnet <- struct{}{} // the worker is done with Tailscale
	m.mu.Lock()
	defer m.mu.Unlock()
	m.config.Path = ""
	m.config.Tailnet.Unpublish = func(context.Context, int) error { return nil }
	for _, s := range m.running {
		s.stop()
	}
	<-m.tailnet
}

func eventually(t *testing.T, what string, is func() bool) {
	t.Helper()
	for end := time.Now().Add(5 * time.Second); !is(); time.Sleep(2 * time.Millisecond) {
		if time.Now().After(end) {
			t.Fatalf("still not: %s", what)
		}
	}
}

// quickly fails when a step waits for Tailscale, which the test holds up.
func quickly(t *testing.T, what string, step func()) {
	t.Helper()
	done := make(chan struct{})
	go func() { defer close(done); step() }()
	select {
	case <-done:
	case <-time.After(3 * time.Second):
		t.Fatalf("%s waits for Tailscale", what)
	}
}

func switchOn(t *testing.T, m *Manager) {
	t.Helper()
	if err := m.Switch(true); err != nil {
		t.Fatal(err)
	}
}

func open(t *testing.T, m *Manager, preview Preview) Preview {
	t.Helper()
	if err := m.Open(context.Background(), preview); err != nil {
		t.Fatal(err)
	}
	return find(t, m, preview.AppPort)
}

func find(t *testing.T, m *Manager, appPort int) Preview {
	t.Helper()
	list := m.List()
	i := slices.IndexFunc(list, func(p Preview) bool { return p.AppPort == appPort })
	if i < 0 {
		t.Fatalf("no preview of %d in %+v", appPort, list)
	}
	return list[i]
}

func local(p Preview) string { return fmt.Sprintf("127.0.0.1:%d", p.Port) }

func listens(p Preview) bool { return Answers(context.Background(), p.Port) }

func TestSwitchedOffRefuses(t *testing.T) {
	n := &tailnet{}
	m := testManager(t, "", n)
	if err := m.Open(context.Background(), Preview{AppPort: 5173}); !errors.Is(err, ErrSwitchOff) {
		t.Fatalf("err = %v", err)
	}
	switchOn(t, m)
	opened := open(t, m, Preview{AppPort: 5173})
	if err := m.Switch(false); err != nil {
		t.Fatal(err)
	}
	if listens(opened) || len(m.List()) != 0 {
		t.Fatalf("still open: %v", m.List())
	}
	eventually(t, "taken back", func() bool { return len(n.published()) == 0 })
	if err := m.Open(context.Background(), Preview{AppPort: 5173}); !errors.Is(err, ErrSwitchOff) {
		t.Fatalf("err = %v", err)
	}
}

func TestPortsThatAreNeverShown(t *testing.T) {
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	for port, want := range map[int]error{0: ErrBadPort, 65536: ErrBadPort, 31415: ErrOwnPort, testPorts: ErrOwnPort, testPorts + portCount - 1: ErrOwnPort} {
		if err := m.Open(context.Background(), Preview{AppPort: port}); !errors.Is(err, want) {
			t.Errorf("port %d: %v, want %v", port, err, want)
		}
	}
}

func TestOpenPassesTheAppThroughOnThisComputerOnly(t *testing.T) {
	app := startApp(t, func(w http.ResponseWriter, _ *http.Request) { io.WriteString(w, "trails") })
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	opened := open(t, m, Preview{AppPort: app, Title: "Trail app"})
	if opened.URL != fmt.Sprintf("https://mini.example.ts.net:%d", opened.Port) {
		t.Errorf("URL = %q", opened.URL)
	}
	res, err := http.Get("http://" + local(opened))
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if body, _ := io.ReadAll(res.Body); string(body) != "trails" {
		t.Errorf("body = %q", body)
	}
	// It listens on 127.0.0.1 only, so another loopback address finds nothing.
	if conn, err := net.DialTimeout("tcp", fmt.Sprintf("127.0.0.2:%d", opened.Port), time.Second); err == nil {
		conn.Close()
		t.Error("listens on more than 127.0.0.1")
	}
}

func TestOpenAgainKeepsTheAddress(t *testing.T) {
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	first := open(t, m, Preview{AppPort: 5173, Title: "Old"})
	again := open(t, m, Preview{AppPort: 5173, Title: "New"})
	if again.Port != first.Port || again.Title != "New" || len(m.List()) != 1 {
		t.Fatalf("%+v, %+v", again, m.List())
	}
	// The browser keeps an app's data per port: no other app may inherit it.
	m.Close(5173)
	if other := open(t, m, Preview{AppPort: 3000}); other.Port == first.Port {
		t.Error("another app got the same address")
	}
	if back := open(t, m, Preview{AppPort: 5173}); back.Port != first.Port {
		t.Errorf("port = %d, want %d", back.Port, first.Port)
	}
}

func TestCloseSession(t *testing.T) {
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	open(t, m, Preview{AppPort: 5173, SessionID: "a"})
	open(t, m, Preview{AppPort: 3000, SessionID: "b"})
	if err := m.CloseSession("a"); err != nil {
		t.Fatal(err)
	}
	if list := m.List(); len(list) != 1 || list[0].AppPort != 3000 {
		t.Fatalf("%+v", list)
	}
}

func TestCloseEndsOpenWebSockets(t *testing.T) {
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	opened := open(t, m, Preview{AppPort: startApp(t, echoUpgrade)})
	conn, reader := openSocket(t, local(opened))
	m.Close(opened.AppPort)
	conn.SetReadDeadline(time.Now().Add(5 * time.Second))
	if _, err := reader.ReadByte(); err == nil || errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("the socket is still open: %v", err)
	} else if timeout, ok := err.(net.Error); ok && timeout.Timeout() {
		t.Fatal("the socket is still open")
	}
}

func TestRestartBringsPreviewsBack(t *testing.T) {
	path := filepath.Join(t.TempDir(), "pi-web", "previews.json")
	n := &tailnet{}
	before := testManager(t, path, n)
	switchOn(t, before)
	opened := open(t, before, Preview{AppPort: 5173, Title: "Trail app", SessionID: "a"})
	shutdown(before)
	if listens(opened) || len(n.published()) != 0 {
		t.Fatal("still reachable after shutdown")
	}

	after := testManager(t, path, n)
	restore(t, after)
	eventually(t, "back at its address", func() bool { return find(t, after, 5173) == opened })
	if !listens(opened) || len(after.List()) != 1 {
		t.Fatalf("%+v", after.List())
	}
}

func restore(t *testing.T, m *Manager) {
	t.Helper()
	if err := m.Restore(); err != nil {
		t.Fatal(err)
	}
}

func TestStaysOffUntilSwitchedOn(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	first := testManager(t, path, &tailnet{})
	restore(t, first)
	if first.IsOn() {
		t.Fatal("on by default")
	}
	switchOn(t, first)
	open(t, first, Preview{AppPort: 5173})
	if err := first.Switch(false); err != nil {
		t.Fatal(err)
	}
	shutdown(first)
	next := testManager(t, path, &tailnet{})
	restore(t, next)
	if next.IsOn() || len(next.List()) != 0 {
		t.Fatal("came back after it was switched off")
	}
}

// Whoever has a rule on a port of the range keeps it, also with the same target.
func TestRuleOfSomebodyElseIsLeftAlone(t *testing.T) {
	n := &tailnet{rules: map[int]string{testPorts: "the user"}}
	m := testManager(t, "", n)
	switchOn(t, m)
	if opened := open(t, m, Preview{AppPort: 5173}); opened.Port == testPorts || opened.URL == "" {
		t.Fatalf("%+v", opened)
	}
	m.CloseAll()
	eventually(t, "only the user's rule is left", func() bool { return len(n.published()) == 1 })
	if err := shutdown(m); err != nil {
		t.Fatal(err)
	}
	if n.rules[testPorts] != "the user" {
		t.Fatalf("rules = %v", n.rules)
	}
}

func TestFailedTakeBackIsTriedAgain(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{fails: true}
	m := testManager(t, path, n)
	switchOn(t, m)
	open(t, m, Preview{AppPort: 5173})
	m.Close(5173)
	calls := func() (calls int) { n.set(func() { calls = n.calls }); return }
	before := calls()
	eventually(t, "tried again", func() bool { return calls() > before+3 })
	m.Switch(false)
	if err := shutdown(m); err == nil {
		t.Error("shutdown hides that an address is still published")
	}

	// The next run knows it too, even switched off.
	next := testManager(t, path, n)
	restore(t, next)
	n.set(func() { n.fails = false })
	eventually(t, "taken back", func() bool { return len(n.published()) == 0 })
	shutdown(next)
	if state, err := next.load(); err != nil || len(state.Published) != 0 {
		t.Fatalf("still remembered: %+v, %v", state, err)
	}
}

// Killed while Tailscale publishes: the address may exist, so it must be known.
func TestAddressIsRememberedBeforeItIsPublished(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	functions := n.functions()
	publish := functions.Publish
	var m *Manager
	var saved []int
	functions.Publish = func(ctx context.Context, port int) (string, error) {
		state, _ := m.load()
		saved = state.Published
		return publish(ctx, port)
	}
	m = newTestManager(t, path, functions)
	switchOn(t, m)
	if opened := open(t, m, Preview{AppPort: 5173}); !slices.Equal(saved, []int{opened.Port}) {
		t.Fatalf("saved %v before publishing %d", saved, opened.Port)
	}
}

func TestNothingWaitsForTailscale(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	m := testManager(t, path, n)
	switchOn(t, m)
	var opened []Preview
	for _, port := range []int{5173, 3000, 8000} {
		opened = append(opened, open(t, m, Preview{AppPort: port, SessionID: strconv.Itoa(port)}))
	}
	hold := make(chan struct{})
	n.set(func() { n.hold = hold })

	quickly(t, "archiving a session", func() { m.CloseSession("5173") })
	quickly(t, "the list", func() { m.List() })
	quickly(t, "switching off", func() { m.Switch(false) })
	for _, p := range opened {
		if listens(p) {
			t.Errorf("port %d still answers after Off", p.Port)
		}
	}
	// Killed now, it stays off.
	if state, err := m.load(); err != nil || state.On || len(state.Previews) != 0 || len(state.Published) != 3 {
		t.Errorf("%+v, %v", state, err)
	}
	close(hold)
	eventually(t, "all taken back", func() bool { return len(n.published()) == 0 })
}

func TestStartDoesNotWaitForTailscale(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	before := testManager(t, path, n)
	switchOn(t, before)
	opened := open(t, before, Preview{AppPort: 5173})
	shutdown(before)

	n.set(func() { n.hold = make(chan struct{}) })
	after := testManager(t, path, n)
	quickly(t, "starting", func() { restore(t, after) })
	if got := find(t, after, 5173); got.Port != opened.Port || got.URL != "" || !listens(got) {
		t.Errorf("%+v", got)
	}
}

func TestShutdownHasALimitAndLeavesTheRestToTheNextRun(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	m := testManager(t, path, n)
	switchOn(t, m)
	opened := open(t, m, Preview{AppPort: 5173})
	n.set(func() { n.hold = make(chan struct{}) })
	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()
	quickly(t, "shutdown", func() {
		if m.Shutdown(ctx) == nil {
			t.Error("hides that an address is still published")
		}
	})
	if listens(opened) {
		t.Error("still answers")
	}
	state, err := m.load()
	if err != nil || !state.On || len(state.Previews) != 1 || !slices.Equal(state.Published, []int{opened.Port}) {
		t.Errorf("%+v, %v", state, err)
	}
}

func TestFailedOpenLeavesNothing(t *testing.T) {
	n := &tailnet{}
	functions := n.functions()
	publish := functions.Publish
	functions.Publish = func(ctx context.Context, port int) (string, error) {
		publish(ctx, port)
		return "", errors.New("no answer from tailscale")
	}
	m := newTestManager(t, "", functions)
	switchOn(t, m)
	if err := m.Open(context.Background(), Preview{AppPort: 5173}); err == nil || len(m.List()) != 0 {
		t.Fatalf("err = %v, list = %+v", err, m.List())
	}
	eventually(t, "taken back", func() bool { return len(n.published()) == 0 })
}

// After a crash the published address still leads to the old port. When another
// program has that port now, it must not get pi-web's visitors.
func TestRestoreTakesBackAnAddressItCannotUseAgain(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	crashed := testManager(t, path, n)
	switchOn(t, crashed)
	old := open(t, crashed, Preview{AppPort: 5173})
	crash(crashed)
	other, err := net.Listen("tcp", local(old))
	if err != nil {
		t.Fatal(err)
	}
	defer other.Close()

	next := testManager(t, path, n)
	restore(t, next)
	moved := find(t, next, 5173)
	if moved.Port == old.Port {
		t.Fatalf("%+v", moved)
	}
	eventually(t, "only the new address is published", func() bool { return slices.Equal(n.published(), []int{moved.Port}) })
}

// Without a token everybody who reaches a preview may use it, so it must not
// answer where an earlier run published one.
func TestStartWithoutATokenAfterACrash(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	crashed := testManager(t, path, n)
	switchOn(t, crashed)
	old := open(t, crashed, Preview{AppPort: 5173})
	crash(crashed)

	hold := make(chan struct{})
	n.set(func() { n.hold = hold })
	functions := n.functions()
	functions.Publish = nil
	next := newTestManager(t, path, functions)
	restore(t, next)
	if got := find(t, next, 5173); listens(old) || got.URL != "" || !listens(got) {
		t.Errorf("old address answers: %v, %+v", listens(old), got)
	}
	close(hold)
	eventually(t, "taken back", func() bool { return len(n.published()) == 0 })
}

func TestDamagedFileSaysWhereToLook(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	if err := os.WriteFile(path, []byte(`{"on":tr`), 0o600); err != nil {
		t.Fatal(err)
	}
	err := testManager(t, path, &tailnet{}).Restore()
	if err == nil || !strings.Contains(err.Error(), "tailscale serve status") {
		t.Fatalf("err = %v", err)
	}
}
