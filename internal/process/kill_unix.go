//go:build !windows

// Package process ends programs together with what they started.
package process

import (
	"os/exec"
	"syscall"
)

// KillWithChildren makes the end of cmd's context stop everything it started.
func KillWithChildren(cmd *exec.Cmd) {
	cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	cmd.Cancel = func() error { return syscall.Kill(-cmd.Process.Pid, syscall.SIGKILL) }
}
