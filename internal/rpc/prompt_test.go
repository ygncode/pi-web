package rpc

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestExplanationPromptRPC(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the test provider is a shell script")
	}
	const answer = `"messages":[{"role":"system","content":"system prompt"},{"role":"user","content":[{"type":"text","text":"some code"}]},{"role":"assistant","content":[{"type":"thinking","thinking":"internal"},{"type":"text","text":"An "},{"type":"text","text":"explanation"}],"stopReason":"stop"}]`
	for _, tc := range []struct {
		name, events, errorText string
	}{
		{"legacy end", `{"type":"agent_end",` + answer + `}`, ""},
		{"retry then settle", `{"type":"agent_end","willRetry":true,"messages":[{"role":"assistant","content":[],"stopReason":"error","errorMessage":"private provider detail"}]}
{"type":"auto_retry_start","attempt":1}
{"type":"agent_end","willRetry":false,` + answer + `}
{"type":"agent_settled","aborted":false}`, ""},
		{"wait for aborted settle", `{"type":"agent_end","willRetry":false,` + answer + `}
{"type":"agent_settled","aborted":true}`, "pi aborted the prompt"},
		{"final model error", `{"type":"agent_end","willRetry":false,"messages":[{"role":"assistant","content":[],"stopReason":"error","errorMessage":"private provider detail"}]}
{"type":"agent_settled","aborted":false}`, "pi reported a model error"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			dir := t.TempDir()
			fake := `#!/bin/sh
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
			for _, flag := range []string{"--no-mcp", "--no-session", "--no-tools", "--no-context-files", "--no-skills", "--no-extensions"} {
				if !strings.Contains("\n"+string(raw), "\n"+flag+"\n") {
					t.Errorf("missing %s: %q", flag, raw)
				}
			}
		})
	}
}
