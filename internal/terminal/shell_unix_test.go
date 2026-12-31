//go:build !windows

package terminal

import (
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"time"
)

func waitFor(t *testing.T, what string, done func() bool) {
	t.Helper()
	for deadline := time.Now().Add(20 * time.Second); !done(); time.Sleep(10 * time.Millisecond) {
		if time.Now().After(deadline) {
			t.Fatalf("no %s", what)
		}
	}
}

// startWith opens a terminal and types a command that writes a process id.
func startWith(t *testing.T, command string) (*Manager, *Terminal, int) {
	t.Helper()
	t.Setenv("SHELL", "/bin/sh")
	t.Setenv("HOME", t.TempDir())
	m := NewManager(func() {})
	m.SetOn(true, 0)
	t.Cleanup(m.Close)
	dir := t.TempDir()
	term, err := m.start(t.Context(), "", dir, 80, 24)
	if err != nil {
		t.Fatal(err)
	}
	term.input <- []byte(command + "\r")
	pid := 0
	waitFor(t, "process id", func() bool {
		data, _ := os.ReadFile(filepath.Join(dir, "pid"))
		pid, _ = strconv.Atoi(strings.TrimSpace(string(data)))
		return pid > 0 && strings.HasSuffix(string(data), "\n")
	})
	return m, term, pid
}

func gone(pid int) func() bool {
	return func() bool { return syscall.Kill(pid, 0) == syscall.ESRCH }
}

func TestEndStopsAProgramThatIgnoresTheHangup(t *testing.T) {
	m, term, pid := startWith(t, `sh -c 'trap "" HUP TERM; echo $$ > pid; while :; do sleep 0.1; done'`)
	if err := m.End("", term.ID); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "end of the program", gone(pid))
	m.Close()
}

func TestABackgroundJobDoesNotKeepTheTerminal(t *testing.T) {
	m, term, pid := startWith(t, `(trap "" HUP; sleep 60 & echo $! > pid)`)
	defer syscall.Kill(pid, syscall.SIGKILL)
	term.input <- []byte("exit\r")
	waitFor(t, "end of the terminal", func() bool { return len(m.List("")) == 0 })
	if gone(pid)() {
		t.Fatal("the job ended with the shell")
	}
}
