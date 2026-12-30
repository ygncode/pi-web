package rpc

import (
	"context"
	"errors"
	"io"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

const madeUpKey = "sk-made-up-0123456789"

// installFailingPi puts a shell script first on PATH as pi. In it, "answer" replies to
// the command that was read.
func installFailingPi(t *testing.T, onCommand string) {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("the fake pi is a shell script")
	}
	dir := t.TempDir()
	script := `#!/bin/sh
echo "extension: bad key ` + madeUpKey + `" >&2
answer() { printf '{"type":"response","id":"%s","command":"%s",%s}\n' "$id" "$type" "$1"; }
while IFS= read -r line; do
  id=$(printf '%s' "$line" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
  type=$(printf '%s' "$line" | sed -n 's/.*"type":"\([^"]*\)".*/\1/p')
  ` + onCommand + `
done
`
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
}

const refuses = `"success":false,"error":"extension: bad key ` + madeUpKey + `"`

func checkSafe(t *testing.T, err error, want string) {
	t.Helper()
	if err == nil {
		t.Fatal("no error")
	}
	if strings.Contains(err.Error(), madeUpKey) {
		t.Errorf("the error for the log has the key: %v", err)
	}
	for _, part := range []string{want, "start pi in a terminal"} {
		if !strings.Contains(err.Error(), part) {
			t.Errorf("error = %v, want %q in it", err, part)
		}
	}
}

func TestOneShotErrorsHaveNoKey(t *testing.T) {
	for name, tc := range map[string]struct{ onCommand, want string }{
		"refused": {`answer '` + refuses + `'`, "pi refused get_available_models"},
		"exited":  {`exit 1`, "pi exited"},
	} {
		t.Run(name, func(t *testing.T) {
			installFailingPi(t, tc.onCommand)
			_, err := OneShot(t.Context(), "get_available_models", nil)
			checkSafe(t, err, tc.want)
			if !strings.Contains(workers.ForBrowser(err), madeUpKey) {
				t.Errorf("the browser does not get pi's own words: %q", workers.ForBrowser(err))
			}
		})
	}
}

func TestWorkerErrorsHaveTheKeyOnlyForTheBrowser(t *testing.T) {
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session"}`+"\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	start := func(t *testing.T, onCommand string) *piRPCWorker {
		installFailingPi(t, `case "$type" in switch_session|get_state) answer '"success":true,"data":{}' ;; *) `+onCommand+` ;; esac`)
		worker, err := NewPiWorkerWithStream(path, WorkerSinks{})
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { worker.Close() })
		return worker.(*piRPCWorker)
	}
	forBrowser := func(t *testing.T, text string) {
		t.Helper()
		if !strings.Contains(text, madeUpKey) {
			t.Errorf("the browser does not get pi's own words: %q", text)
		}
	}
	for name, tc := range map[string]struct{ onCommand, prompt, model string }{
		"refused": {`answer '` + refuses + `'`, "pi refused prompt", "pi refused the model p/m"},
		"exited":  {`exit 1`, "exit", "exit"},
	} {
		t.Run("prompt "+name, func(t *testing.T) {
			worker := start(t, tc.onCommand)
			err := worker.Prompt(t.Context(), chat.Request{Message: "hi"})
			checkSafe(t, err, tc.prompt)
			forBrowser(t, workers.ForBrowser(err))
			forBrowser(t, worker.Status().Error)
			_, err = worker.Compact(t.Context(), "")
			checkSafe(t, err, "pi has failed")
		})
		t.Run("model "+name, func(t *testing.T) {
			err := start(t, tc.onCommand).SetModel(t.Context(), "p", "m")
			checkSafe(t, err, tc.model)
			forBrowser(t, workers.ForBrowser(err))
		})
		t.Run("commands "+name, func(t *testing.T) {
			_, err := start(t, tc.onCommand).GetCommands(t.Context())
			checkSafe(t, err, "")
		})
		t.Run("compaction "+name, func(t *testing.T) {
			outcome, err := start(t, tc.onCommand).Compact(t.Context(), "")
			if err != nil {
				t.Fatal(err)
			}
			forBrowser(t, outcome.Error)
		})
		t.Run("shell command "+name, func(t *testing.T) {
			outcome := start(t, tc.onCommand).Bash(t.Context(), workers.BashCommand{Command: "ls", State: workers.BashRunning, StartedAt: time.Now().UnixMilli()})
			forBrowser(t, outcome.Error)
		})
	}
	t.Run("start", func(t *testing.T) {
		installFailingPi(t, `answer '`+refuses+`'`)
		_, err := NewPiWorkerWithStream(path, WorkerSinks{})
		checkSafe(t, err, "pi refused switch_session")
	})
}

func TestErrorsOfAPiThatIsGoneSayWhereToLook(t *testing.T) {
	reader, writer := io.Pipe()
	reader.Close()
	checkSafe(t, WriteCommand(writer, map[string]any{"type": "prompt"}), "pi exited")

	silent := &piRPCWorker{stderrBuf: &stderrText{}}
	file, err := os.Open(os.DevNull)
	if err != nil {
		t.Fatal(err)
	}
	file.Close() // as wait does with pi's output
	silent.consume(file)
	checkSafe(t, errors.New(silent.Status().Error), "pi exited")
}

// pi can close its output before it has written why it fails.
const failsSlowly = `exec 1>&-; sleep 0.2; echo "the last words" >&2; exit 1`

// A program that pi started can keep pi's error output open after pi is gone.
const leavesAChild = `sleep 20 >/dev/null & echo "the last words" >&2; exit 1`

func TestErrorsHaveAllOfPisWordsAndDoNotWaitForItsChildren(t *testing.T) {
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session"}`+"\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	check := func(t *testing.T, run func() error) {
		t.Helper()
		done := make(chan error, 1)
		go func() { done <- run() }()
		select {
		case err := <-done:
			if err == nil || !strings.Contains(workers.ForBrowser(err), "the last words") {
				t.Errorf("for the browser: %v", workers.ForBrowser(err))
			}
			if strings.Contains(err.Error(), "the last words") {
				t.Errorf("for the log: %v", err)
			}
		case <-time.After(10 * time.Second):
			t.Fatal("still waiting")
		}
	}
	for name, onCommand := range map[string]string{"fails slowly": failsSlowly, "leaves a child": leavesAChild} {
		t.Run("one shot "+name, func(t *testing.T) {
			installFailingPi(t, onCommand)
			check(t, func() error {
				_, err := OneShot(context.Background(), "get_available_models", nil)
				return err
			})
		})
		t.Run("worker "+name, func(t *testing.T) {
			installFailingPi(t, `case "$type" in switch_session|get_state) answer '"success":true,"data":{}' ;; *) `+onCommand+` ;; esac`)
			worker, err := NewPiWorkerWithStream(path, WorkerSinks{})
			if err != nil {
				t.Fatal(err)
			}
			t.Cleanup(func() { worker.Close() })
			check(t, func() error { return worker.Prompt(context.Background(), chat.Request{Message: "hi"}) })
			if got := worker.Status(); got.State != workers.WorkerStateError || !strings.Contains(got.Error, "the last words") {
				t.Errorf("status = %+v", got)
			}
		})
	}
}
