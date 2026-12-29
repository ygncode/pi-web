//go:build windows

package terminal

import (
	"os"
	"os/exec"
	"sync"
	"time"

	"github.com/aymanbagabas/go-pty"
)

type windowsShell struct {
	pty.Pty
	cmd *pty.Cmd

	mu     sync.Mutex
	closed bool
}

func defaultShell() string {
	for _, name := range []string{"pwsh.exe", "powershell.exe"} {
		if path, err := exec.LookPath(name); err == nil {
			return path
		}
	}
	return os.Getenv("ComSpec")
}

func startShell(dir string, env []string, cols, rows int) (shell, error) {
	console, err := pty.New()
	if err != nil {
		return nil, err
	}
	s := &windowsShell{Pty: console}
	if err := console.Resize(cols, rows); err != nil {
		_ = s.Close()
		return nil, err
	}
	s.cmd = console.Command(defaultShell())
	s.cmd.Dir = dir
	s.cmd.Env = env
	if err := s.cmd.Start(); err != nil {
		_ = s.Close()
		return nil, err
	}
	return s, nil
}

func (s *windowsShell) Wait() int {
	_ = s.cmd.Wait()
	if s.cmd.ProcessState == nil {
		return -1
	}
	return s.cmd.ProcessState.ExitCode()
}

// Closing the console ends every program attached to it.
func (s *windowsShell) Close() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.closed {
		return nil
	}
	s.closed = true
	return s.Pty.Close()
}

// Resize must not reach a closed console, whose handle is no longer valid.
func (s *windowsShell) Resize(cols, rows int) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.closed {
		return os.ErrClosed
	}
	return s.Pty.Resize(cols, rows)
}

func (s *windowsShell) End(grace time.Duration, ended <-chan struct{}) {
	_ = s.Close()
	select {
	case <-ended:
	case <-time.After(grace):
		_ = s.cmd.Process.Kill()
	}
}
