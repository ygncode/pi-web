package git

import (
	"context"
	"os/exec"
)

// Command prepares git for reading in dir. The configuration of a project can
// name a command as core.fsmonitor, which git would start whenever it reads the
// index, so that is off. Git also does not write the index as a side effect.
func Command(ctx context.Context, dir string, args ...string) *exec.Cmd {
	cmd := exec.CommandContext(ctx, "git", append([]string{"--no-optional-locks", "-c", "core.fsmonitor=false"}, args...)...)
	cmd.Dir = dir
	return cmd
}
