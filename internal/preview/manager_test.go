package preview

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"path/filepath"
	"slices"
	"testing"
	"time"
)

// Away from the previews of a pi-web on this computer.
const testPorts = 30200

type tailnet struct {
	published []int
	taken     int // belongs to another program
}

func (n *tailnet) publish(_ context.Context, port int) (string, error) {
	if port == n.taken {
		return "", ErrAddressTaken
	}
	n.published = append(n.published, port)
	return fmt.Sprintf("https://mini.example.ts.net:%d", port), nil
}

func (n *tailnet) unpublish(_ context.Context, port int) error {
	n.published = slices.DeleteFunc(n.published, func(p int) bool { return p == port })
	return nil
}

func testManager(t *testing.T, path string, n *tailnet) *Manager {
	t.Helper()
	m := NewManager(Config{
		Path: path, FirstPort: testPorts, OwnPorts: []int{31415},
		SignedIn: func(*http.Request) bool { return true },
		IsToken:  func(string) bool { return false },
		Publish:  n.publish, Unpublish: n.unpublish,
	})
	t.Cleanup(func() { m.Shutdown(context.Background()) })
	return m
}

func switchOn(t *testing.T, m *Manager) {
	t.Helper()
	if err := m.Switch(context.Background(), true); err != nil {
		t.Fatal(err)
	}
}

func open(t *testing.T, m *Manager, preview Preview) Preview {
	t.Helper()
	opened, err := m.Open(context.Background(), preview)
	if err != nil {
		t.Fatal(err)
	}
	return opened
}

func local(p Preview) string { return fmt.Sprintf("127.0.0.1:%d", p.Port) }

func listens(p Preview) bool { return Answers(context.Background(), p.Port) }

func TestSwitchedOffRefuses(t *testing.T) {
	n := &tailnet{}
	m := testManager(t, "", n)
	if _, err := m.Open(context.Background(), Preview{AppPort: 5173}); !errors.Is(err, ErrSwitchOff) {
		t.Fatalf("err = %v", err)
	}
	switchOn(t, m)
	opened := open(t, m, Preview{AppPort: 5173})
	if err := m.Switch(context.Background(), false); err != nil {
		t.Fatal(err)
	}
	if listens(opened) || len(n.published) != 0 || len(m.List()) != 0 {
		t.Fatalf("still open: %v %v", n.published, m.List())
	}
	if _, err := m.Open(context.Background(), Preview{AppPort: 5173}); !errors.Is(err, ErrSwitchOff) {
		t.Fatalf("err = %v", err)
	}
}

func TestPortsThatAreNeverShown(t *testing.T) {
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	for port, want := range map[int]error{0: ErrBadPort, 65536: ErrBadPort, 31415: ErrOwnPort, testPorts: ErrOwnPort, testPorts + portCount - 1: ErrOwnPort} {
		if _, err := m.Open(context.Background(), Preview{AppPort: port}); !errors.Is(err, want) {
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
	m.Close(context.Background(), 5173)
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
	if err := m.CloseSession(context.Background(), "a"); err != nil {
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
	m.Close(context.Background(), opened.AppPort)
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
	before.Shutdown(context.Background())
	if listens(opened) || len(n.published) != 0 {
		t.Fatal("still reachable after shutdown")
	}

	after := testManager(t, path, n)
	restore(t, after)
	if list := after.List(); len(list) != 1 || list[0] != opened || !listens(opened) {
		t.Fatalf("%+v, want %+v", list, opened)
	}
}

func restore(t *testing.T, m *Manager) {
	t.Helper()
	if err := m.Restore(context.Background()); err != nil {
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
	if err := first.Switch(context.Background(), false); err != nil {
		t.Fatal(err)
	}
	next := testManager(t, path, &tailnet{})
	restore(t, next)
	if next.IsOn() || len(next.List()) != 0 {
		t.Fatal("came back after it was switched off")
	}
}

func TestAddressOfAnotherProgramIsSkipped(t *testing.T) {
	m := testManager(t, "", &tailnet{})
	switchOn(t, m)
	first := open(t, m, Preview{AppPort: 5173}).Port
	m.Switch(context.Background(), false)

	n := &tailnet{taken: first}
	other := testManager(t, "", n)
	switchOn(t, other)
	if opened := open(t, other, Preview{AppPort: 5173}); opened.Port == first {
		t.Fatal("took the address of another program")
	}
}

// After a crash the published address still leads to the old port. When another
// program has that port now, it must not get pi-web's visitors.
func TestRestoreTakesBackAnAddressItCannotUseAgain(t *testing.T) {
	path := filepath.Join(t.TempDir(), "previews.json")
	n := &tailnet{}
	crashed := testManager(t, path, n)
	switchOn(t, crashed)
	old := open(t, crashed, Preview{AppPort: 5173}) // its port stays taken

	next := testManager(t, path, n)
	restore(t, next)
	moved := next.List()
	if len(moved) != 1 || moved[0].Port == old.Port {
		t.Fatalf("%+v", moved)
	}
	if len(n.published) != 1 || n.published[0] != moved[0].Port {
		t.Fatalf("published = %v, want only %d", n.published, moved[0].Port)
	}
}
