//go:build !windows

package app

import (
	"os/exec"
	"syscall"
)

// detachSession puts the restart command in its own session so it survives the
// service manager tearing down this process.
func detachSession(cmd *exec.Cmd) {
	cmd.SysProcAttr = &syscall.SysProcAttr{Setsid: true}
}

// killWithChildren makes the end of cmd's context stop everything it started.
func killWithChildren(cmd *exec.Cmd) {
	cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	cmd.Cancel = func() error { return syscall.Kill(-cmd.Process.Pid, syscall.SIGKILL) }
}
