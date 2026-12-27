//go:build !windows

package app

import (
	"context"
	"os"
	"path/filepath"
	"testing"
	"time"
)

// npm is a child of pi and inherits its output, so it must end with the limit too.
func TestRunInstallEndsWithItsChildrenAtTheLimit(t *testing.T) {
	dir := t.TempDir()
	finished := filepath.Join(dir, "finished")
	script := "#!/bin/sh\n(sleep 3; touch " + finished + ") &\nwait\n"
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", dir+":"+os.Getenv("PATH"))
	t.Setenv("PI_CODING_AGENT_DIR", dir)
	ctx, cancel := context.WithTimeout(context.Background(), 300*time.Millisecond)
	defer cancel()
	started := time.Now()
	if err := runInstall(ctx); err == nil {
		t.Error("an install that was stopped reported success")
	}
	if took := time.Since(started); took > 2500*time.Millisecond {
		t.Errorf("returned after %v", took)
	}
	time.Sleep(time.Until(started.Add(4 * time.Second)))
	if _, err := os.Stat(finished); err == nil {
		t.Error("the child went on after the limit")
	}
}
