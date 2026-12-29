//go:build !windows

package terminal

import (
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	"github.com/creack/pty"
	"golang.org/x/sys/unix"
)

type unixShell struct {
	cmd    *exec.Cmd
	master *os.File
}

func defaultShell() string {
	for _, path := range []string{os.Getenv("SHELL"), "/bin/bash", "/bin/zsh"} {
		if info, err := os.Stat(path); err == nil && !info.IsDir() {
			return path
		}
	}
	return "/bin/sh"
}

func startShell(dir string, env []string, cols, rows int) (shell, error) {
	path := defaultShell()
	cmd := exec.Command(path)
	// A leading dash makes it a login shell, so that it reads the profile: a
	// service starts pi-web without the PATH the user has in a terminal.
	cmd.Args = []string{"-" + filepath.Base(path)}
	cmd.Dir = dir
	cmd.Env = env
	blocking, err := pty.StartWithSize(cmd, &pty.Winsize{Cols: uint16(cols), Rows: uint16(rows)})
	if err != nil {
		return nil, err
	}
	master, err := pollable(blocking)
	if err != nil {
		_ = cmd.Process.Kill()
		_ = cmd.Wait()
		return nil, err
	}
	return &unixShell{cmd: cmd, master: master}, nil
}

// pollable reopens f so that Close interrupts a Read. Otherwise a background job
// that outlives the shell would keep the reader, and the terminal, forever.
func pollable(f *os.File) (*os.File, error) {
	defer f.Close()
	fd, err := unix.FcntlInt(f.Fd(), unix.F_DUPFD_CLOEXEC, 0)
	if err != nil {
		return nil, err
	}
	if err := unix.SetNonblock(fd, true); err != nil {
		_ = unix.Close(fd)
		return nil, err
	}
	return os.NewFile(uintptr(fd), f.Name()), nil
}

func (s *unixShell) Read(p []byte) (int, error)  { return s.master.Read(p) }
func (s *unixShell) Write(p []byte) (int, error) { return s.master.Write(p) }
func (s *unixShell) Close() error                { return s.master.Close() }

// control is used instead of master.Fd(), which would make the file blocking.
func (s *unixShell) control(f func(fd int) error) error {
	conn, err := s.master.SyscallConn()
	if err != nil {
		return err
	}
	var result error
	if err := conn.Control(func(fd uintptr) { result = f(int(fd)) }); err != nil {
		return err
	}
	return result
}

func (s *unixShell) Resize(cols, rows int) error {
	return s.control(func(fd int) error {
		return unix.IoctlSetWinsize(fd, unix.TIOCSWINSZ, &unix.Winsize{Col: uint16(cols), Row: uint16(rows)})
	})
}

func (s *unixShell) Wait() int {
	err := s.cmd.Wait()
	var exit *exec.ExitError
	if err == nil || errors.As(err, &exit) {
		return s.cmd.ProcessState.ExitCode()
	}
	return -1
}

// End signals process groups: the program in front has one of its own, and it
// may outlive the shell that started it.
func (s *unixShell) End(grace time.Duration, ended <-chan struct{}) {
	shell, front := s.cmd.Process.Pid, 0
	_ = s.control(func(fd int) (err error) {
		front, err = unix.IoctlGetInt(fd, unix.TIOCGPGRP)
		return err
	})
	if front <= 1 {
		front = shell
	}
	isRunning := func() bool {
		select {
		case <-ended:
			// The shell's own group may have a new owner by now.
			return front != shell && unix.Kill(-front, 0) == nil
		default:
			return true
		}
	}
	signal := func(sig unix.Signal) {
		if front != shell {
			_ = unix.Kill(-front, sig)
		}
		select {
		case <-ended:
		default:
			_ = unix.Kill(-shell, sig)
		}
	}
	signal(unix.SIGHUP)
	for deadline := time.Now().Add(grace); isRunning(); time.Sleep(20 * time.Millisecond) {
		if time.Now().After(deadline) {
			signal(unix.SIGKILL)
			return
		}
	}
}
