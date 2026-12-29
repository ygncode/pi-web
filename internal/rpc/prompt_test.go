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

func TestExplanationCancellationReapsPiAndRemovesItsDirectory(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the test provider is a shell script")
	}
	dir := t.TempDir()
	marker := filepath.Join(dir, "started")
	const fake = `#!/bin/sh
if [ "$1" = --version ]; then printf '1.11.0\n'; exit; fi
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
		_, err := OneShotPrompt(ctx, PromptOpts{Message: "explain", Isolated: true})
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
			if len(fields) == 2 && strings.HasPrefix(filepath.Base(fields[1]), "pi-web-explain-") {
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

func TestExplanationPromptRPC(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the test provider is a shell script")
	}
	const answer = `"messages":[{"role":"system","content":"system prompt"},{"role":"user","content":[{"type":"text","text":"some code"}]},{"role":"assistant","content":[{"type":"thinking","thinking":"internal"},{"type":"text","text":"An "},{"type":"text","text":"explanation"}],"stopReason":"stop"}]`
	for _, tc := range []struct {
		name, version, events, errorText string
		wantNoMCP                        bool
	}{
		{"legacy end", "0.80.5", `{"type":"agent_end",` + answer + `}`, "", false},
		{"retry then settle", "1.0.4", `{"type":"agent_end","willRetry":true,"messages":[{"role":"assistant","content":[],"stopReason":"error","errorMessage":"private provider detail"}]}
{"type":"auto_retry_start","attempt":1}
{"type":"agent_end","willRetry":false,` + answer + `}
{"type":"agent_settled","aborted":false}`, "", true},
		{"wait for aborted settle", "1.0.3", `{"type":"agent_end","willRetry":false,` + answer + `}
{"type":"agent_settled","aborted":true}`, "pi aborted the prompt", false},
		{"final model error", "1.11.0", `{"type":"agent_end","willRetry":false,"messages":[{"role":"assistant","content":[],"stopReason":"error","errorMessage":"private provider detail"}]}
{"type":"agent_settled","aborted":false}`, "pi reported a model error", true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			dir := t.TempDir()
			fake := `#!/bin/sh
if [ "$1" = --version ]; then printf '%s\n' "$TEST_PI_VERSION"; exit; fi
printf '%s\n' "$PWD" "$@" > "$TEST_PI_LOG"
IFS= read -r line
id=$(printf '%s' "$line" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
printf '{"type":"response","id":"%s","success":true,"data":{"disposition":"started"}}\n' "$id"
cat <<'EOF'
` + tc.events + `
EOF
`
			if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(fake), 0755); err != nil {
				t.Fatal(err)
			}
			log := filepath.Join(dir, "log")
			t.Setenv("TEST_PI_LOG", log)
			t.Setenv("TEST_PI_VERSION", tc.version)
			t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
			text, err := OneShotPrompt(t.Context(), PromptOpts{Model: "provider/id", Message: "explain", Isolated: true})
			if tc.errorText == "" {
				if err != nil || text != "An explanation" {
					t.Fatalf("got %q, err=%v", text, err)
				}
			} else if err == nil || err.Error() != tc.errorText || text != "" {
				t.Fatalf("got %q, err=%v; want %q", text, err, tc.errorText)
			}
			raw, err := os.ReadFile(log)
			if err != nil {
				t.Fatal(err)
			}
			args := strings.Fields(string(raw))
			if len(args) == 0 || !strings.HasPrefix(filepath.Base(args[0]), "pi-web-explain-") {
				t.Fatalf("pi not run from isolated directory: %q", raw)
			}
			if hasNoMCP := strings.Contains("\n"+string(raw), "\n--no-mcp\n"); hasNoMCP != tc.wantNoMCP {
				t.Errorf("Pi %s: got --no-mcp=%v; want %v", tc.version, hasNoMCP, tc.wantNoMCP)
			}
			for _, flag := range []string{"--no-session", "--no-tools", "--no-context-files", "--no-skills", "--no-extensions"} {
				if !strings.Contains("\n"+string(raw), "\n"+flag+"\n") {
					t.Errorf("missing %s: %q", flag, raw)
				}
			}
		})
	}
}
