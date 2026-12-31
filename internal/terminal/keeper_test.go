//go:build !windows

package terminal

import (
	"context"
	"errors"
	"net"
	"os"
	"path/filepath"
	"slices"
	"strings"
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
	k := NewKeeper()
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
	if err := m.UseKeeper(keeper); err != nil {
		t.Fatal(err)
	}
	m.SetOn(true)
	return m
}

// dies is what the keeper sees when pi-web is killed.
func dies(m *Manager) {
	m.mu.Lock()
	defer m.mu.Unlock()
	for _, t := range m.terminals {
		t.shell.Close()
	}
}

func startIn(t *testing.T, m *Manager, owner string) *Terminal {
	t.Helper()
	term, err := m.start(owner, t.TempDir(), 90, 30)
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
	before := startIn(t, piWeb(t, keeper), "")
	before.input <- []byte("X=kept; echo first-$X\r")
	waitFor(t, "output", shows(before, "first-kept"))
	before.input <- []byte("sleep 0.5; echo mean''while; stty size\r")
	time.Sleep(100 * time.Millisecond)
	before.shell.Close()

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
	if kept, err := keeper.list(); err != nil || len(kept) != 0 {
		t.Errorf("the keeper has %v, %v", kept, err)
	}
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
		"by the setting": func(m *Manager, _ string) { m.SetOn(false) },
	} {
		t.Run(name, func(t *testing.T) {
			keeper, _ := startKeeper(t, nil)
			m := piWeb(t, keeper)
			term := startIn(t, m, "")
			term.input <- []byte("trap '' HUP TERM; echo ready''now\r")
			waitFor(t, "output", shows(term, "readynow"))
			end(m, term.ID)
			waitFor(t, "end in the keeper", func() bool { kept, err := keeper.list(); return err == nil && len(kept) == 0 })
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
	waitFor(t, "end", func() bool { kept, err := keeper.list(); return err == nil && len(kept) == 0 })
}

func TestAKeeperEndsWhenNobodyNeedsIt(t *testing.T) {
	t.Run("without shells", func(t *testing.T) {
		_, ended := startKeeper(t, func(k *Keeper) { k.empty = 50 * time.Millisecond })
		waitFor(t, "end of the keeper", closed(ended))
	})
	t.Run("without pi-web", func(t *testing.T) {
		keeper, ended := startKeeper(t, func(k *Keeper) { k.empty, k.alone = 50*time.Millisecond, 700*time.Millisecond })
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
	conn, _, err := keeper.ask(keeperRequest{Op: "start", Kept: Kept{Info: Info{ID: id, Dir: t.TempDir()}, Cols: 80, Rows: 24}, Env: os.Environ()})
	if err != nil {
		t.Fatal(err)
	}
	sh := newKeptShell(conn)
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
