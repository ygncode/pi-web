//go:build windows

// Package process ends programs together with what they started.
package process

import (
	"os/exec"
	"strconv"
)

// KillWithChildren makes the end of cmd's context stop everything it started.
func KillWithChildren(cmd *exec.Cmd) {
	cmd.Cancel = func() error {
		return exec.Command("taskkill", "/T", "/F", "/PID", strconv.Itoa(cmd.Process.Pid)).Run()
	}
}
