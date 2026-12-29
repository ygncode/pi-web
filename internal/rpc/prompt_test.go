package rpc

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"syscall"
	"testing"
	"time"
)

func TestOneShotPromptCancellationReapsPiAndRemovesItsDirectory(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the test provider is a shell script")
	}
	dir := t.TempDir()
	marker := filepath.Join(dir, "started")
	const fake = `#!/bin/sh
IFS= read -r prompt || exit 1
printf '%s\n' "$$" "$PWD" > "$TEST_PI_LOG"
IFS= read -r next
`
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(fake), 0755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("TEST_PI_LOG", marker)
	t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	deadline, stop := context.WithTimeout(t.Context(), 5*time.Second)
	defer stop()
	ctx, cancel := context.WithCancel(deadline)
	defer cancel()
	done := make(chan error, 1)
	go func() {
		_, err := OneShotPrompt(ctx, PromptOpts{Message: "explain"})
		done <- err
	}()

	ticker := time.NewTicker(10 * time.Millisecond)
	defer ticker.Stop()
	var pid int
	var cwd string
	for cwd == "" {
		select {
		case err := <-done:
			t.Fatalf("Pi returned before cancellation: %v", err)
		case <-deadline.Done():
			t.Fatal("Pi did not receive the prompt")
		case <-ticker.C:
			data, err := os.ReadFile(marker)
			if err != nil || len(data) == 0 || data[len(data)-1] != '\n' {
				continue
			}
			fields := strings.Split(strings.TrimSuffix(string(data), "\n"), "\n")
			if len(fields) == 2 && strings.HasPrefix(filepath.Base(fields[1]), "pi-web-prompt-") {
				pid, err = strconv.Atoi(fields[0])
				if err != nil || pid < 1 {
					t.Fatalf("invalid Pi PID: %q", fields[0])
				}
				cwd = fields[1]
			}
		}
	}
	process, err := os.FindProcess(pid)
	if err != nil {
		t.Fatal(err)
	}
	defer process.Release()
	if err := process.Signal(syscall.Signal(0)); err != nil {
		t.Fatalf("Pi was not alive before cancellation: %v", err)
	}
	if info, err := os.Stat(cwd); err != nil || !info.IsDir() {
		t.Fatalf("Pi's working directory was not present: %v", err)
	}

	cancel()
	select {
	case err := <-done:
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("prompt returned %v, want cancellation", err)
		}
	case <-deadline.Done():
		t.Fatal("the cancelled prompt did not return")
	}
	if err := process.Signal(syscall.Signal(0)); !errors.Is(err, os.ErrProcessDone) && !errors.Is(err, syscall.ESRCH) {
		t.Fatalf("Pi survived cancellation (signal result: %v)", err)
	}
	if _, err := os.Stat(cwd); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("Pi's working directory survived cancellation (stat result: %v)", err)
	}
}
