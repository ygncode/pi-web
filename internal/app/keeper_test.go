//go:build !windows

package app

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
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
	socket, err := keeperSocket(agent, "-1")
	if err != nil || !strings.HasPrefix(socket, short+"/pi-web-keeper/") {
		t.Fatalf("%q, %v", socket, err)
	}
	if other, _ := keeperSocket(agent + "2", "-1"); other == socket {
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
		if socket, err := keeperSocket(agent, "-1"); err == nil {
			t.Errorf("%s: %s", name, socket)
		}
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
