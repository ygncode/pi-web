package rpc

import (
	"context"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestExplanationPromptWaitsPastTheAcknowledgment(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the test provider is a shell script")
	}
	dir := t.TempDir()
	const fake = `#!/bin/sh
printf '%s\n' "$PWD" "$@" > "$TEST_PI_LOG"
IFS= read -r line
id=$(printf '%s' "$line" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
printf '{"type":"response","id":"%s","success":true}\n' "$id"
printf '{"type":"agent_end","messages":[{"role":"assistant","content":[{"type":"text","text":"An explanation"}]}]}\n'
`
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(fake), 0755); err != nil {
		t.Fatal(err)
	}
	log := filepath.Join(dir, "log")
	t.Setenv("TEST_PI_LOG", log)
	t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	text, err := OneShotPrompt(ctx, PromptOpts{Model: "provider/id", Message: "explain", GlobalProviders: true})
	if err != nil || text != "An explanation" {
		t.Fatalf("got %q, err=%v", text, err)
	}
	raw, err := os.ReadFile(log)
	if err != nil {
		t.Fatal(err)
	}
	args := strings.Fields(string(raw))
	if len(args) == 0 || !strings.HasPrefix(filepath.Base(args[0]), "pi-web-explain-") {
		t.Fatalf("pi not run from isolated directory: %q", raw)
	}
	for _, flag := range []string{"--no-mcp", "--no-session", "--no-tools", "--no-context-files", "--no-skills"} {
		if !strings.Contains("\n"+string(raw), "\n"+flag+"\n") {
			t.Errorf("missing %s: %q", flag, raw)
		}
	}
	if strings.Contains(string(raw), "--no-extensions") {
		t.Fatal("global providers were disabled")
	}
}
