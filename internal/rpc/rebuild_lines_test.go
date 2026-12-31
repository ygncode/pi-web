package rpc

import (
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"testing"
)

// A type that is missing in isKnownFromPi makes every rebuild doubtful in which it occurs.
// With another pi: PI_DOCS=<its docs folder> go test ./internal/rpc -run InstalledPi
func TestKnowsTheLineTypesOfTheInstalledPi(t *testing.T) {
	docs := os.Getenv("PI_DOCS")
	if docs == "" {
		pi, err := exec.LookPath("pi")
		if err != nil {
			t.Skip("no pi here")
		}
		if pi, err = filepath.EvalSymlinks(pi); err != nil {
			t.Skip(err)
		}
		docs = filepath.Join(filepath.Dir(pi), "..", "docs")
		// pi's own installer puts a script in the PATH, beside its releases.
		install := filepath.Join(filepath.Dir(pi), "..", "install")
		if version, err := os.ReadFile(filepath.Join(install, "current-version")); err == nil {
			docs = filepath.Join(install, "releases", strings.TrimSpace(string(version)),
				"node_modules", "@earendil-works", "pi-coding-agent", "docs")
		}
	}
	text, err := os.ReadFile(filepath.Join(docs, "json.md"))
	if err != nil {
		t.Skipf("no list of its events: %v", err)
	}
	source, err := os.ReadFile("rebuild_lines.go")
	if err != nil {
		t.Fatal(err)
	}
	var known []string
	for _, match := range regexp.MustCompile(`"([a-z_]+)"`).FindAllSubmatch(source, -1) {
		known = append(known, string(match[1]))
	}
	found := regexp.MustCompile("(?m)^\\| `([a-z_]+)` \\||\"type\": ?\"([a-z_]+)\"").FindAllSubmatch(text, -1)
	if len(found) < 30 {
		t.Fatalf("read only %d types: has the document another form?", len(found))
	}
	for _, match := range found {
		name := string(match[1]) + string(match[2])
		// The header of a session file and parts of messages, no lines of their own.
		if !slices.Contains(known, name) && !slices.Contains([]string{"session", "text", "toolCall", "thinking"}, name) {
			t.Errorf("pi can write %q, and isKnownFromPi does not know it", name)
		}
	}
}

func TestALineFromPiWithAMissingField(t *testing.T) {
	answer := func(command, rest string) string {
		return `{"type":"response","id":"req-AAAA-5","command":"` + command + `",` + rest + `}`
	}
	message := func(content string) string {
		return `{"type":"message_end","message":{"role":"user"` + content + `}}`
	}
	for _, tc := range []struct {
		line string
		want bool
	}{
		{answer("clear_queue", `"success":true,"data":{"steering":[],"followUp":[]}`), true},
		{answer("clear_queue", `"success":true,"data":{"followUp":[]}`), false},
		{answer("clear_queue", `"success":true,"data":{"steering":[]}`), false},
		{answer("clear_queue", `"success":true,"data":null`), false},
		{answer("clear_queue", `"success":true`), false},
		{answer("clear_queue", `"success":false,"error":"x"`), true},
		{answer("clear_queue", `"success":false`), false},
		{answer("", `"success":true`), false},

		{answer("bash", `"success":true,"data":{"output":"","cancelled":true}`), true},
		{answer("bash", `"success":true,"data":{"cancelled":false}`), false},
		{answer("bash", `"success":true,"data":{"output":""}`), false},
		{answer("bash", `"success":true`), false},

		{answer("compact", `"success":true,"data":{"firstKeptEntryId":"a","tokensBefore":1}`), true},
		{answer("compact", `"success":true,"data":{"tokensBefore":1}`), false},
		{answer("compact", `"success":true,"data":{"firstKeptEntryId":"a"}`), false},
		{answer("compact", `"success":true`), false},

		{answer("prompt", `"success":true`), true},
		{answer("set_session_name", `"success":true`), true},

		{message(`,"content":"hi"`), true},
		{message(`,"content":[{"type":"text","text":"hi"},{"type":"image","data":"QUJD"}]`), true},
		{message(`,"content":[]`), true},
		{message(``), false},
		{message(`,"content":null`), false},
		{message(`,"content":5`), false},
		{message(`,"content":[{"type":"text"}]`), false},
		{message(`,"content":[{"text":"hi"}]`), false},
		{`{"type":"message_end","message":{"content":"hi"}}`, false},

		{`{"type":"compaction_end","reason":"threshold","aborted":false,"result":{"firstKeptEntryId":"a","tokensBefore":1}}`, true},
		{`{"type":"compaction_end","reason":"threshold","aborted":false,"result":{"tokensBefore":1}}`, false},
		{`{"type":"compaction_end","reason":"threshold","aborted":true}`, true},
		{`{"type":"compaction_end","reason":"threshold","aborted":false,"errorMessage":"x"}`, true},
		{`{"type":"compaction_end","reason":"threshold","aborted":false}`, false},
		{`{"type":"compaction_end","reason":"threshold","errorMessage":"x"}`, false},

		{`{"type":"extension_ui_request","method":"setStatus","statusKey":"a"}`, true},
		{`{"type":"extension_ui_request","method":"setStatus","statusText":"x"}`, false},
		{`{"type":"extension_ui_request","method":"setWidget","widgetKey":"a"}`, true},
		{`{"type":"extension_ui_request","method":"setWidget","widgetLines":[]}`, false},
		{`{"type":"bash_execution_update","delta":"x"}`, true},
	} {
		if got := isKnownFromPi(tc.line); got != tc.want {
			t.Errorf("%s: %v, want %v", tc.line, got, tc.want)
		}
	}
}
