package rpc

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

const (
	acceptedByOldPi = `{"type":"response","id":"ID","command":"prompt","success":true}`
	acceptedByPi    = `{"type":"response","id":"ID","command":"prompt","success":true,"data":{"disposition":"started"}}`
	systemMessage   = `{"role":"system","content":""},`
	answerMessages  = `{"role":"user","content":[{"type":"text","text":"hi"}]},{"role":"assistant","content":[{"type":"thinking","thinking":"hm"},{"type":"text","text":" A Good "},{"type":"text","text":"Title"}],"stopReason":"stop"}`
	overloaded      = `{"role":"assistant","content":[],"stopReason":"error","errorMessage":"overloaded"}`
)

// installPi puts a pi on PATH that logs each start and runs body, with the id
// of the prompt in $id.
func installPi(t *testing.T, body string) (starts func() []string) {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("the fake pi is a shell script")
	}
	dir := t.TempDir()
	log := filepath.Join(dir, "starts")
	script := "#!/bin/sh\necho \"$*\" >> '" + log + "'\n" + body
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	return func() []string {
		data, err := os.ReadFile(log)
		if err != nil {
			t.Fatal(err)
		}
		return strings.Split(strings.TrimSpace(string(data)), "\n")
	}
}

const readPromptID = `IFS= read -r line
id=$(printf '%s' "$line" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
`

func answering(events ...string) string {
	return readPromptID + "sed \"s/ID/$id/\" <<'EOF'\n" + strings.Join(events, "\n") + "\nEOF\n"
}

func TestOneShotPromptReply(t *testing.T) {
	for _, tc := range []struct {
		name      string
		events    []string
		want      string
		wantError string
	}{
		{"pi 0.80.5", []string{
			acceptedByOldPi,
			`{"type":"agent_end","willRetry":false,"messages":[` + answerMessages + `]}`,
			`{"type":"agent_settled"}`,
		}, "A Good Title", ""},
		{"pi 1.11 with a system message", []string{
			acceptedByPi,
			`{"type":"agent_end","willRetry":false,"messages":[` + systemMessage + answerMessages + `]}`,
			`{"type":"agent_settled","aborted":false}`,
		}, "A Good Title", ""},
		{"pi tries again after an overload", []string{
			acceptedByPi,
			`{"type":"agent_end","willRetry":true,"messages":[` + systemMessage + overloaded + `]}`,
			`{"type":"agent_end","willRetry":false,"messages":[` + answerMessages + `]}`,
			`{"type":"agent_settled","aborted":false}`,
		}, "A Good Title", ""},
		{"model error", []string{
			acceptedByPi,
			`{"type":"agent_end","willRetry":false,"messages":[` + systemMessage + overloaded + `]}`,
			`{"type":"agent_settled","aborted":false}`,
		}, "", "model error"},
		{"refused prompt", []string{
			`{"type":"response","id":"ID","command":"prompt","success":false,"error":"No API key"}`,
		}, "", "No API key"},
		{"pi dies while the model works", []string{acceptedByPi}, "", "before the model had answered"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			starts := installPi(t, answering(tc.events...))
			got, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "p/m"})
			if got != tc.want {
				t.Errorf("got %q (err %v), want %q", got, err, tc.want)
			}
			if tc.wantError == "" && err != nil || tc.wantError != "" && (err == nil || !strings.Contains(err.Error(), tc.wantError)) {
				t.Errorf("err = %v, want %q", err, tc.wantError)
			}
			if n := len(starts()); n != 1 {
				t.Errorf("pi started %d times: the model may be asked only once", n)
			}
		})
	}
}

func TestOneShotPromptFindsModelsOfExtensions(t *testing.T) {
	refuse := `case "$*" in *--no-extensions*) echo 'Model "ext/m" not found' >&2; exit 1;; esac
`
	starts := installPi(t, refuse+answering(acceptedByPi,
		`{"type":"agent_end","willRetry":false,"messages":[`+systemMessage+answerMessages+`]}`,
		`{"type":"agent_settled","aborted":false}`))
	got, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "ext/m"})
	if err != nil || got != "A Good Title" {
		t.Fatalf("got %q, err %v", got, err)
	}
	if n := len(starts()); n != 2 {
		t.Fatalf("pi started %d times, want 2", n)
	}
}

func TestOneShotPromptReportsWhyPiDidNotStart(t *testing.T) {
	installPi(t, "echo 'Model \"p/gone\" not found' >&2; exit 1\n")
	if _, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "p/gone"}); err == nil || !strings.Contains(err.Error(), "not found") {
		t.Fatalf("err = %v, want pi's own words", err)
	}
}

func TestOneShotPromptStopsWaitingForASlowModel(t *testing.T) {
	starts := installPi(t, answering(acceptedByPi)+"exec sleep 20\n")
	ctx, cancel := context.WithTimeout(t.Context(), 500*time.Millisecond)
	defer cancel()
	if _, err := OneShotPrompt(ctx, PromptOpts{Message: "hi"}); !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("err = %v, want a timeout", err)
	}
	if n := len(starts()); n != 1 {
		t.Fatalf("pi started %d times after a timeout", n)
	}
}
