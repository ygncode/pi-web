//go:build !windows

package app

import (
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"time"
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
	bin := t.TempDir()
	t.Setenv("PATH", bin)
	t.Setenv("XDG_RUNTIME_DIR", "/nowhere")
	t.Setenv("TMPDIR", "/nowhere")
	says := func(script string) {
		if err := os.WriteFile(filepath.Join(bin, "getconf"), []byte("#!/bin/sh\n"+script+"\n"), 0o755); err != nil {
			t.Fatal(err)
		}
	}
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
	for _, script := range []string{"exit 1", "echo", "echo undefined"} {
		says(script)
		if socket, err := keeperSocket("darwin", "/Users/me/.pi/agent", "-1"); err == nil {
			t.Errorf("%s: %s", script, socket)
		}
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
