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
		}, "", "refused the prompt"},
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

func TestOneShotPromptLoadsOnlyTheModelsOfExtensions(t *testing.T) {
	where := filepath.Join(t.TempDir(), "where")
	starts := installPi(t, "{ pwd; ls; } > '"+where+"'\n"+answering(acceptedByPi,
		`{"type":"agent_end","willRetry":false,"messages":[`+systemMessage+answerMessages+`]}`,
		`{"type":"agent_settled","aborted":false}`))
	if _, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "ext/m"}); err != nil {
		t.Fatal(err)
	}
	data, err := os.ReadFile(where)
	if err != nil {
		t.Fatal(err)
	}
	dir, files, _ := strings.Cut(strings.TrimSpace(string(data)), "\n")
	if files != "models-only.ts" {
		t.Errorf("pi ran in a folder with %q", files)
	}
	if _, err := os.Stat(dir); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("the folder is still there: %v", err)
	}
	args := " " + starts()[0] + " "
	for _, want := range []string{"--no-session", "--no-tools", "--no-extensions", "--no-context-files", "--no-skills", "--no-prompt-templates", "--extension"} {
		if strings.Count(args, " "+want+" ") != 1 {
			t.Errorf("want %s once in %q", want, args)
		}
	}
}

func TestOneShotPromptErrorsLeaveOutWhatExtensionsWrote(t *testing.T) {
	const secret = "sk-made-up-secret"
	for _, tc := range []struct{ name, body, want string }{
		{"pi exits", "echo 'ext.ts: Error: bad key " + secret + "' >&2; exit 1\n", "exited before"},
		{"pi refuses", answering(`{"type":"response","id":"ID","command":"prompt","success":false,"error":"bad key ` + secret + `"}`), "refused"},
		{"the model fails", answering(acceptedByPi,
			`{"type":"agent_end","willRetry":false,"messages":[{"role":"assistant","content":[],"stopReason":"error","errorMessage":"bad key `+secret+`"}]}`,
			`{"type":"agent_settled","aborted":false}`), "model error"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			installPi(t, tc.body)
			_, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "ext/m"})
			if err == nil || !strings.Contains(err.Error(), tc.want) || strings.Contains(err.Error(), secret) {
				t.Fatalf("err = %v, want %q without the secret", err, tc.want)
			}
		})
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

// refusing answers like a provider that takes only the given thinking levels.
func refusing(message, accepted string) string {
	end := func(messages string) string {
		return answering(acceptedByPi, `{"type":"agent_end","willRetry":false,"messages":[`+messages+`]}`, `{"type":"agent_settled","aborted":false}`)
	}
	return "case \"$*\" in\n*'--thinking " + accepted + " '*)\n" + end(answerMessages) + ";;\n*)\n" +
		end(`{"role":"assistant","content":[],"model":"some-thinking","stopReason":"error","errorMessage":"`+message+`"}`) + ";;\nesac\n"
}

func TestOneShotPromptRaisesARefusedThinkingLevelOnce(t *testing.T) {
	starts := installPi(t, refusing("400 thinking.type.disabled is not supported for this model", "low"))
	opts := PromptOpts{Message: "hi", Model: "test/must-think"}
	for range 2 {
		if got, err := OneShotPrompt(t.Context(), opts); err != nil || got != "A Good Title" {
			t.Fatalf("got %q, %v", got, err)
		}
	}
	var levels []string
	for _, start := range starts() {
		_, rest, _ := strings.Cut(start, "--thinking ")
		levels = append(levels, strings.Fields(rest)[0])
	}
	if got := strings.Join(levels, " "); got != "off minimal low low" {
		t.Fatalf("asked with %q; the second call should start at the level that worked", got)
	}
}

func TestOneShotPromptAsksOnceAfterOtherErrors(t *testing.T) {
	for _, message := range []string{
		"529 some-thinking is overloaded",
		"429 too many reasoning tokens",
		"Rate limit reached for reasoning tokens",
		"rate_limit_error: thinking tokens per minute",
	} {
		t.Run(message, func(t *testing.T) {
			starts := installPi(t, refusing(message, "none"))
			if _, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "test/overloaded"}); err == nil {
				t.Fatal("want an error")
			}
			if n := len(starts()); n != 1 {
				t.Fatalf("pi started %d times", n)
			}
		})
	}
}

func TestOneShotPromptGivesUpWhenEveryThinkingLevelIsRefused(t *testing.T) {
	starts := installPi(t, refusing("400 reasoning is not supported", "none"))
	_, err := OneShotPrompt(t.Context(), PromptOpts{Message: "hi", Model: "test/refuses-all"})
	if !errors.Is(err, errThinkingRefused) || len(starts()) != len(thinkingLevels) {
		t.Fatalf("err = %v after %d starts", err, len(starts()))
	}
}
