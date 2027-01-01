//go:build !windows

package app

import (
	"errors"
	"net"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"time"

	"pi-web/internal/pikeeper"
	"pi-web/internal/terminal"
)

func TestTheKeepersSocketIsOutsideOfTheAgentFolder(t *testing.T) {
	base := t.TempDir()
	folder := func(name string, mode os.FileMode) string {
		path := filepath.Join(base, name)
		if err := os.MkdirAll(path, 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.Chmod(path, mode); err != nil {
			t.Fatal(err)
		}
		return path
	}
	short, err := os.MkdirTemp("", "run") // t.TempDir can be too long for a socket
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(short) })
	agent := folder("home/.pi/agent", 0o755)

	t.Setenv("XDG_RUNTIME_DIR", short)
	socket, err := keeperSocket("linux", agent, "-1")
	if err != nil || !strings.HasPrefix(socket, short+"/pi-web-keeper/") {
		t.Fatalf("%q, %v", socket, err)
	}
	if other, _ := keeperSocket("linux", agent+"2", "-1"); other == socket {
		t.Error("two agent folders share a socket")
	}
	if err := filepath.WalkDir(agent, func(path string, _ os.DirEntry, err error) error {
		if path != agent {
			t.Errorf("%s is in the agent folder", path)
		}
		return err
	}); err != nil {
		t.Fatal(err)
	}

	link := filepath.Join(base, "link")
	if err := os.Symlink(short, link); err != nil {
		t.Fatal(err)
	}
	for name, runtimeDir := range map[string]string{
		"none":                 "",
		"not absolute":         "run",
		"not there":            filepath.Join(base, "missing"),
		"open to others":       folder("open", 0o755),
		"a link":               link,
		"in the agent folder":  folder("home/.pi/agent/run", 0o700),
		"above the agent's":    folder("home", 0o700),
		"the agent folder":     folder("home/.pi/agent", 0o700),
		"the folder is a link": func() string { d := folder("a", 0o700); _ = os.Symlink(short, d+"/pi-web-keeper"); return d }(),
		"the folder is open":   func() string { d := folder("b", 0o700); folder("b/pi-web-keeper", 0o777); return d }(),
		"the folder is a file": func() string { d := folder("c", 0o700); _ = os.WriteFile(d+"/pi-web-keeper", nil, 0o600); return d }(),
	} {
		t.Setenv("XDG_RUNTIME_DIR", runtimeDir)
		if socket, err := keeperSocket("linux", agent, "-1"); err == nil {
			t.Errorf("%s: %s", name, socket)
		}
	}
}

func TestTheKeepersSocketOnMacOS(t *testing.T) {
	folder, err := os.MkdirTemp("/tmp", "mac") // that of macOS is too long for a socket
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(folder) })
	if err := os.Chmod(folder, 0o755); err != nil { // as macOS makes it
		t.Fatal(err)
	}
	says := getconfSays(t)
	t.Setenv("XDG_RUNTIME_DIR", "/nowhere")
	t.Setenv("TMPDIR", "/nowhere")
	says(`[ "$1" = DARWIN_USER_DIR ] && echo ` + folder + "/")
	socket, err := keeperSocket("darwin", "/Users/me/.pi/agent", "-pi-1")
	if err != nil || filepath.Dir(socket) != folder+"/pi-web-keeper" {
		t.Fatalf("%q, %v", socket, err)
	}
	if info, err := os.Stat(filepath.Dir(socket)); err != nil || info.Mode().Perm() != 0o700 {
		t.Errorf("others can reach it: %v, %v", info, err)
	}
	if err := os.Chmod(filepath.Dir(socket), 0o755); err != nil {
		t.Fatal(err)
	}
	if _, err := keeperSocket("darwin", "/Users/me/.pi/agent", "-pi-1"); err == nil {
		t.Error("a folder that is open to others")
	}
	for script, isUnknown := range map[string]bool{"exit 1": true, "echo": false, "echo undefined": false} {
		says(script)
		if socket, err := keeperSocket("darwin", "/Users/me/.pi/agent", "-1"); err == nil || errors.Is(err, errFolderUnknown) != isUnknown {
			t.Errorf("%s: %q, %v", script, socket, err)
		}
	}
	open := filepath.Join(folder, "open")
	if err := errors.Join(os.Mkdir(open, 0o700), os.Chmod(open, 0o777)); err != nil {
		t.Fatal(err)
	}
	says("echo " + open)
	if socket, err := keeperSocket("darwin", "/Users/me/.pi/agent", "-1"); err == nil || errors.Is(err, errFolderUnknown) {
		t.Errorf("a folder that others can write to: %q, %v", socket, err)
	}
}

func getconfSays(t *testing.T) func(script string) {
	before := getconf
	t.Cleanup(func() { getconf = before })
	getconf = filepath.Join(t.TempDir(), "getconf")
	return func(script string) {
		if err := os.WriteFile(getconf, []byte("#!/bin/sh\n"+script+"\n"), 0o755); err != nil {
			t.Fatal(err)
		}
	}
}

// macOS can be too busy to name the folder when pi-web starts. A keeper may run there.
func TestAKeeperIsAskedOnceItsFolderIsKnown(t *testing.T) {
	folder, err := os.MkdirTemp("/tmp", "mac")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(folder) })
	says := getconfSays(t)
	says("exit 1")
	find, err := socketFinder("darwin", "/Users/me/.pi/agent", "-pi-1")
	if err != nil {
		t.Fatalf("gave up: %v", err)
	}
	launched := false
	keeper := &pikeeper.Client{FindSocket: find, Launch: func() error { launched = true; return pikeeper.ErrNotWanted }}
	terminals := &terminal.KeeperClient{FindSocket: find}
	if running, err := keeper.List(); err == nil {
		t.Errorf("says that %v run", running)
	}
	var notStarted *pikeeper.NotStarted
	if _, err := keeper.Start(pikeeper.Start{}); err == nil || errors.As(err, &notStarted) || launched {
		t.Errorf("a second pi for the session could start: %v", err)
	}

	before := listAgain
	listAgain = 20 * time.Millisecond
	t.Cleanup(func() { listAgain = before })
	released, taken := make(chan struct{}), make(chan []pikeeper.Pi, 1)
	takeOverPis(keeper, func() func() { return func() { close(released) } }, func(running []pikeeper.Pi) { taken <- running })
	select {
	case <-taken:
		t.Fatal("took over what it cannot know")
	case <-released:
		t.Fatal("pis may start")
	case <-time.After(100 * time.Millisecond):
	}
	listener, err := net.Listen("unix", mustSocket(t, folder))
	if err != nil {
		t.Fatal(err)
	}
	defer listener.Close()
	go func() {
		for {
			conn, err := listener.Accept()
			if err != nil {
				return
			}
			_, _ = conn.Read(make([]byte, 1024))
			_, _ = conn.Write([]byte(`{"Pis":[{"ID":"a"}]}` + "\n"))
			conn.Close()
		}
	}()
	says("echo " + folder)
	select {
	case running := <-taken:
		if len(running) != 1 {
			t.Errorf("%v", running)
		}
	case <-time.After(10 * time.Second):
		t.Fatal("the keeper is not asked again")
	}
	<-released
	if _, err := terminals.FindSocket(); err != nil {
		t.Error(err)
	}
}

func mustSocket(t *testing.T, folder string) string {
	t.Helper()
	was, _ := os.ReadFile(getconf)
	defer func() { _ = os.WriteFile(getconf, was, 0o755) }()
	_ = os.WriteFile(getconf, []byte("#!/bin/sh\necho "+folder+"\n"), 0o755)
	socket, err := keeperSocket("darwin", "/Users/me/.pi/agent", "-pi-1")
	if err != nil {
		t.Fatal(err)
	}
	return socket
}

// Without a folder there is no keeper, as on a Linux without a systemd user session.
func TestAFolderThatIsRefusedLaterCountsAsNoKeeper(t *testing.T) {
	says := getconfSays(t)
	says("exit 1")
	find, err := socketFinder("darwin", "/Users/me/.pi/agent", "-pi-1")
	if err != nil {
		t.Fatal(err)
	}
	says("echo undefined")
	if running, err := (&pikeeper.Client{FindSocket: find}).List(); err != nil || len(running) != 0 {
		t.Errorf("%v, %v", running, err)
	}
	if _, err := socketFinder("darwin", "/Users/me/.pi/agent", "-pi-1"); err == nil {
		t.Error("a folder that is refused at the start")
	}
}

// The start of macOS, which every Unix can do.
func TestAKeeperStartsInASessionOfItsOwnWithoutPiWebsToken(t *testing.T) {
	dir := t.TempDir()
	program := filepath.Join(dir, "program")
	if err := os.WriteFile(program, []byte("#!/bin/sh\nenv > "+dir+"/env\necho $$ $* > "+dir+"/said.new\nmv "+dir+"/said.new "+dir+"/said\nexec sleep 30\n"), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PI_WEB_TOKEN", "secret")
	t.Setenv("SHELL", "/bin/zsh")
	if err := startDetached(program, "/a.sock", "/agent"); err != nil {
		t.Fatal(err)
	}
	var said []byte
	if err := waitUntil(t.Context(), 10*time.Second, func() bool { said, _ = os.ReadFile(dir + "/said"); return len(said) > 0 }); err != nil {
		t.Fatal(err)
	}
	fields := strings.Fields(string(said))
	pid, err := strconv.Atoi(fields[0])
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = syscall.Kill(pid, syscall.SIGKILL) }()
	if got := strings.Join(fields[1:], " "); got != "keep /a.sock /agent" {
		t.Errorf("started with %q", got)
	}
	if group, err := syscall.Getpgid(pid); err != nil || group != pid {
		t.Errorf("group %d of process %d, %v", group, pid, err)
	}
	if env, _ := os.ReadFile(dir + "/env"); strings.Contains(string(env), "secret") || !strings.Contains(string(env), "SHELL=/bin/zsh\n") {
		t.Errorf("environment: %s", env)
	}
}

func TestHasOthersInUnit(t *testing.T) {
	root := t.TempDir()
	write := func(name, content string) string {
		path := filepath.Join(root, name)
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
		return path
	}
	write("unit/alone/cgroup.procs", "12\n")
	write("unit/job/cgroup.procs", "12\n34\n")
	for own, want := range map[string]bool{
		"0::/unit/alone\n":             false,
		"0::/unit/job\n":               true,
		"0::/unit/unknown\n":           true,
		"1:name=systemd:/unit/alone\n": true, // the older kind of cgroups
	} {
		if got := hasOthersInUnit(write("own", own), root); got != want {
			t.Errorf("%q: %v", own, got)
		}
	}
	if !hasOthersInUnit(filepath.Join(root, "none"), root) {
		t.Error("without the file: none")
	}
}
