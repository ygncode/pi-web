package rpc

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strconv"
	"strings"
	"sync"
	"testing"
	"testing/synctest"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

func TestHandleRPCLineEmitsRunEvents(t *testing.T) {
	for _, tc := range []struct {
		name  string
		lines []string
		want  []RunEvent
	}{
		{
			name:  "start then settle",
			lines: []string{`{"type":"agent_start"}`, `{"type":"agent_end"}`, `{"type":"agent_settled"}`},
			want:  []RunEvent{{State: RunStateRunning}, {State: RunStateIdle}},
		},
		{
			name: "tool names are reported while running",
			lines: []string{
				`{"type":"agent_start"}`,
				`{"type":"tool_execution_start","toolCallId":"c1","toolName":"bash","args":{"command":"ls"}}`,
				`{"type":"tool_execution_start","toolCallId":"c2","toolName":"read"}`,
				`{"type":"agent_settled"}`,
			},
			want: []RunEvent{
				{State: RunStateRunning},
				{State: RunStateRunning, Tool: "bash"},
				{State: RunStateRunning, Tool: "read"},
				{State: RunStateIdle},
			},
		},
		{
			name:  "stream and response lines emit no run event",
			lines: []string{`{"type":"message_update","assistantMessageEvent":{"type":"text_delta","delta":"x"}}`, `{"type":"response","id":"r1","success":true}`},
			want:  nil,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var got []RunEvent
			w := &piRPCWorker{
				status:  workers.WorkerStatus{State: workers.WorkerStateIdle},
				pending: make(map[string]chan response),
				runSink: func(event RunEvent) { got = append(got, event) },
			}
			for _, line := range tc.lines {
				w.handleRPCLine(line)
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("run events = %#v, want %#v", got, tc.want)
			}
		})
	}
}

func TestStatusListsSteersThatWaitInPi(t *testing.T) {
	w := &piRPCWorker{status: workers.WorkerStatus{State: workers.WorkerStateRunning}}
	for _, step := range []struct {
		line string
		want []string
	}{
		{`{"type":"queue_update","steering":["one"],"followUp":["later"]}`, []string{"one"}},
		{`{"type":"queue_update","steering":["one","two"],"followUp":[]}`, []string{"one", "two"}},
		{`{"type":"tool_execution_start","toolName":"bash"}`, []string{"one", "two"}},
		{`{"type":"queue_update","steering":[],"followUp":[]}`, []string{}},
	} {
		w.handleRPCLine(step.line)
		if got := w.Status().Steering; !reflect.DeepEqual(got, step.want) {
			t.Errorf("after %s: steering = %#v, want %#v", step.line, got, step.want)
		}
	}

	w.handleRPCLine(`{"type":"queue_update","steering":["lost"]}`)
	w.setError(errors.New("pi died"))
	if got := w.Status().Steering; got != nil {
		t.Errorf("a pi that died still holds %#v", got)
	}
}

func TestTakeSteersGivesWaitingMessagesBackAsTheyWereSent(t *testing.T) {
	withImage := func(message string) chat.Request {
		return chat.Request{Message: message, Images: []chat.Image{{Type: "image", Data: "aW1n", MimeType: "image/png"}}}
	}
	for _, tc := range []struct {
		name   string
		sent   []chat.Request
		answer string
		want   []chat.Request
	}{
		{"with images, and only those pi still has",
			[]chat.Request{{Message: "used already"}, {Message: "plain"}, withImage("look")},
			`"success":true,"data":{"steering":["plain","look"],"followUp":[]}`,
			[]chat.Request{{Message: "plain"}, withImage("look")}},
		{"a template that pi has expanded",
			[]chat.Request{{Message: "first"}, withImage("/tidy the kitchen")},
			`"success":true,"data":{"steering":["first","A long text about the kitchen."],"followUp":[]}`,
			[]chat.Request{{Message: "first"}, withImage("/tidy the kitchen")}},
		{"beside one that an extension has added",
			[]chat.Request{withImage("mine")},
			`"success":true,"data":{"steering":["mine","from an extension"],"followUp":[]}`,
			[]chat.Request{withImage("mine"), {Message: "from an extension"}}},
		{"pi has none", nil, `"success":true,"data":{"steering":[],"followUp":[]}`, nil},
		{"an old pi does not know the command", []chat.Request{{Message: "kept by pi"}},
			`"success":false,"error":"Unknown command: clear_queue"`, nil},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := &piRPCWorker{
				status:     workers.WorkerStatus{State: workers.WorkerStateRunning},
				pending:    make(map[string]chan response),
				steersSent: tc.sent,
			}
			w.stdin = nopWriteCloser{w: callbackWriter(func(p []byte) (int, error) {
				var request struct{ ID, Type string }
				if err := json.Unmarshal(p, &request); err != nil {
					return 0, err
				}
				go w.handleRPCLine(`{"id":"` + request.ID + `","type":"response","command":"` + request.Type + `",` + tc.answer + `}`)
				return len(p), nil
			})}
			keeper := &recordingKeeper{}
			w.TakeSteers()(keeper)
			if got := keeper.kept; len(got) != len(tc.want) || len(got) > 0 && !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("steers = %#v, want %#v", got, tc.want)
			}
		})
	}
}

// recordingWorker answers every RPC command successfully and records the
// command types it was sent, in order.
func recordingWorker(t *testing.T, sessionPath string) (*piRPCWorker, func() []string) {
	t.Helper()
	var mu sync.Mutex
	var sent []string
	w := &piRPCWorker{
		sessionPath: sessionPath,
		status:      workers.WorkerStatus{State: workers.WorkerStateIdle},
		pending:     make(map[string]chan response),
	}
	w.stdin = nopWriteCloser{w: callbackWriter(func(p []byte) (int, error) {
		var request struct{ ID, Type string }
		if err := json.Unmarshal(p, &request); err != nil {
			return 0, err
		}
		mu.Lock()
		sent = append(sent, request.Type)
		mu.Unlock()
		go w.handleRPCLine(`{"id":"` + request.ID + `","type":"response","command":"` + request.Type + `","success":true,"data":{"disposition":"started"}}`)
		return len(p), nil
	})}
	return w, func() []string {
		mu.Lock()
		defer mu.Unlock()
		return append([]string(nil), sent...)
	}
}

func TestPromptReloadsSessionChangedOutsidePiWeb(t *testing.T) {
	for _, tc := range []struct {
		name          string
		externalWrite bool
		streaming     bool
		want          []string
	}{
		{name: "unchanged file prompts directly", want: []string{"prompt"}},
		{name: "terminal-appended entries reload first", externalWrite: true, want: []string{"switch_session", "get_state", "prompt"}},
		{name: "steer into a running pi-web run never reloads", externalWrite: true, streaming: true, want: []string{"prompt"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "s.jsonl")
			if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"), 0o644); err != nil {
				t.Fatal(err)
			}
			w, sent := recordingWorker(t, path)
			w.markSynced()
			if tc.externalWrite {
				f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
				if err != nil {
					t.Fatal(err)
				}
				_, _ = f.WriteString(`{"type":"message","id":"t1","parentId":null}` + "\n")
				_ = f.Close()
			}
			if tc.streaming {
				w.status.State = workers.WorkerStateRunning
			}
			ctx, cancel := context.WithTimeout(context.Background(), time.Second)
			defer cancel()
			if err := w.Prompt(ctx, chat.Request{Message: "hi"}); err != nil {
				t.Fatal(err)
			}
			if got := sent(); !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("commands = %v, want %v", got, tc.want)
			}
		})
	}
}

func TestPromptReloadsOnlyOncePerExternalChange(t *testing.T) {
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	w, sent := recordingWorker(t, path)
	w.markSynced()
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"+`{"type":"message","id":"t1"}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	for range 2 {
		if err := w.Prompt(ctx, chat.Request{Message: "hi"}); err != nil {
			t.Fatal(err)
		}
		w.handleRPCLine(`{"type":"agent_settled"}`)
	}
	want := []string{"switch_session", "get_state", "prompt", "prompt"}
	if got := sent(); !reflect.DeepEqual(got, want) {
		t.Fatalf("commands = %v, want %v", got, want)
	}
}

func TestSettledRunMarksOwnWritesAsSynced(t *testing.T) {
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	w, sent := recordingWorker(t, path)
	w.markSynced()
	// The worker's own run appends entries, then settles.
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"+`{"type":"message","id":"own"}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	w.handleRPCLine(`{"type":"agent_settled"}`)
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	if err := w.Prompt(ctx, chat.Request{Message: "next"}); err != nil {
		t.Fatal(err)
	}
	if got := sent(); !reflect.DeepEqual(got, []string{"prompt"}) {
		t.Fatalf("commands = %v, want only prompt", got)
	}
}

func TestOwnSettingChangesDoNotReloadSession(t *testing.T) {
	const header = `{"type":"session","id":"s"}` + "\n"
	for _, tc := range []struct {
		name          string
		externalWrite bool
		want          []string
	}{
		{name: "own entries keep the file synced", want: []string{"set_model", "get_state", "set_thinking_level", "prompt"}},
		{name: "an earlier outside change still reloads", externalWrite: true, want: []string{"set_model", "get_state", "set_thinking_level", "switch_session", "get_state", "prompt"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "s.jsonl")
			if err := os.WriteFile(path, []byte(header), 0o644); err != nil {
				t.Fatal(err)
			}
			appendEntry := func(line string) {
				f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
				if err != nil {
					t.Error(err)
					return
				}
				_, _ = f.WriteString(line + "\n")
				_ = f.Close()
			}
			w, sent := scriptedWorker(t, path, func(cmd map[string]any) (string, bool) {
				switch cmd["type"] {
				case "set_model":
					appendEntry(`{"type":"model_change","id":"m1","provider":"p","modelId":"m"}`)
					return `{"provider":"p","id":"m"}`, true
				case "set_thinking_level":
					appendEntry(`{"type":"thinking_level_change","id":"t1","thinkingLevel":"high"}`)
				case "get_state":
					return `{"model":{"provider":"p","id":"m"}}`, true
				}
				return `{"disposition":"started"}`, true
			})
			w.markSynced()
			if tc.externalWrite {
				appendEntry(`{"type":"message","id":"outside"}`)
			}
			ctx, cancel := context.WithTimeout(context.Background(), time.Second)
			defer cancel()
			if err := w.SetModel(ctx, "p", "m"); err != nil {
				t.Fatal(err)
			}
			if err := w.SetThinkingLevel(ctx, "high"); err != nil {
				t.Fatal(err)
			}
			if err := w.Prompt(ctx, chat.Request{Message: "hi"}); err != nil {
				t.Fatal(err)
			}
			if got := sent(); !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("commands = %v, want %v", got, tc.want)
			}
		})
	}
}

// scriptedWorker answers RPC commands with per-type responses and records the
// commands it was sent. reply returns the "data" JSON and whether it succeeds.
func scriptedWorker(t *testing.T, sessionPath string, reply func(cmd map[string]any) (string, bool)) (*piRPCWorker, func() []string) {
	t.Helper()
	var mu sync.Mutex
	var sent []string
	w := &piRPCWorker{
		sessionPath: sessionPath,
		status:      workers.WorkerStatus{State: workers.WorkerStateIdle},
		pending:     make(map[string]chan response),
	}
	w.stdin = nopWriteCloser{w: callbackWriter(func(p []byte) (int, error) {
		var cmd map[string]any
		if err := json.Unmarshal(p, &cmd); err != nil {
			return 0, err
		}
		kind, _ := cmd["type"].(string)
		id, _ := cmd["id"].(string)
		mu.Lock()
		sent = append(sent, kind)
		mu.Unlock()
		data, ok := reply(cmd)
		line := `{"id":"` + id + `","type":"response","command":"` + kind + `","success":` + strconv.FormatBool(ok) + `,"data":` + data
		if !ok {
			line += `,"error":"not ready"`
		}
		go w.handleRPCLine(line + "}")
		return len(p), nil
	})}
	return w, func() []string {
		mu.Lock()
		defer mu.Unlock()
		return append([]string(nil), sent...)
	}
}

func writeSessionWithModel(t *testing.T) string {
	t.Helper()
	path := filepath.Join(t.TempDir(), "s.jsonl")
	body := `{"type":"session","id":"s"}` + "\n" +
		`{"type":"message","id":"u1","message":{"role":"user","content":"hi"}}` + "\n" +
		`{"type":"message","id":"a1","message":{"role":"assistant","provider":"faux","model":"faux-1","content":[]}}` + "\n"
	if err := os.WriteFile(path, []byte(body), 0o644); err != nil {
		t.Fatal(err)
	}
	return path
}

// After switch_session, pi can come up without the session's model when that
// model's provider is registered by an extension and its availability check
// has not landed yet. The worker must put the model back before prompting.
func TestSwitchSessionRestoresModelAnExtensionProviderLost(t *testing.T) {
	for _, tc := range []struct {
		name        string
		stateModel  string // provider get_state reports after the switch
		readyAfter  int    // set_model calls that fail before the provider is ready
		wantSetCall bool
	}{
		{name: "model restored by pi: nothing to do", stateModel: "faux"},
		{name: "fell back to unknown: set_model puts it back", stateModel: "unknown", wantSetCall: true},
		{name: "provider not ready yet: retried until it is", stateModel: "unknown", readyAfter: 3, wantSetCall: true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			path := writeSessionWithModel(t)
			setCalls := 0
			var setArgs []string
			w, sent := scriptedWorker(t, path, func(cmd map[string]any) (string, bool) {
				switch cmd["type"] {
				case "get_state":
					if setCalls > tc.readyAfter {
						return `{"model":{"id":"faux-1","provider":"faux"}}`, true
					}
					return `{"model":{"id":"x","provider":"` + tc.stateModel + `"}}`, true
				case "set_model":
					setCalls++
					setArgs = append(setArgs, cmd["provider"].(string)+"/"+cmd["modelId"].(string))
					if setCalls <= tc.readyAfter {
						return `null`, false
					}
					return `{"id":"faux-1","provider":"faux"}`, true
				}
				return `{}`, true
			})
			ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			if err := w.switchSession(ctx); err != nil {
				t.Fatal(err)
			}
			w.markSynced()
			if got := sent(); !reflect.DeepEqual(got, []string{"switch_session"}) {
				t.Fatalf("the switch itself must not write (set_model appends a model_change): %v", got)
			}
			if err := w.Prompt(ctx, chat.Request{Message: "hi"}); err != nil {
				t.Fatal(err)
			}
			want := []string{"switch_session", "get_state"}
			if tc.wantSetCall {
				for range tc.readyAfter + 1 {
					want = append(want, "get_state", "set_model")
				}
				want = append(want, "get_state")
			}
			want = append(want, "prompt")
			if got := sent(); !reflect.DeepEqual(got, want) {
				t.Fatalf("commands = %v, want %v", got, want)
			}
			if got := setCalls > 0; got != tc.wantSetCall {
				t.Fatalf("set_model called = %v, want %v (commands %v)", got, tc.wantSetCall, sent())
			}
			if tc.wantSetCall {
				if setCalls != tc.readyAfter+1 {
					t.Fatalf("set_model calls = %d, want %d", setCalls, tc.readyAfter+1)
				}
				if setArgs[len(setArgs)-1] != "faux/faux-1" {
					t.Fatalf("restored %q, want the session's faux/faux-1", setArgs[len(setArgs)-1])
				}
				if w.Status().ModelProvider != "faux" {
					t.Fatalf("worker model provider = %q", w.Status().ModelProvider)
				}
			}
		})
	}
}

// pi asks the provider only when it loads a session, so one failed check loses the
// model until the next load.
func TestReloadsWhenTheProviderCheckFailed(t *testing.T) {
	const extensionFailure = `extension "C:\\ext\\index.ts": no such module`
	for name, tc := range map[string]struct {
		goodLoad   int // the switch_session after which the provider is ready, 0 for never
		stderr     string
		shell      bool
		userPicks  bool // another model, during the wait
		wantLoads  int
		wantErrors []string
	}{
		"ready after a reload":          {goodLoad: 2, wantLoads: 2},
		"never ready":                   {wantLoads: 5, wantErrors: []string{"faux/faux-1", "not ready", "logged in"}},
		"its extension does not load":   {stderr: "Error: Failed to load " + extensionFailure + "\n", wantLoads: 5, wantErrors: []string{"faux/faux-1", extensionFailure}},
		"a reload would stop a command": {goodLoad: 2, shell: true, wantLoads: 1, wantErrors: []string{"not ready"}},
		"the user picks another model":  {userPicks: true, wantLoads: 2},
	} {
		t.Run(name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				loads := 0
				picked := false
				w, sent := scriptedWorker(t, writeSessionWithModel(t), func(cmd map[string]any) (string, bool) {
					switch cmd["type"] {
					case "switch_session":
						loads++
					case "get_state":
						if picked {
							return `{"model":{"id":"o1","provider":"other"}}`, true
						}
						if loads != tc.goodLoad {
							return `{"model":{"id":"unknown","provider":"unknown"}}`, true
						}
						return `{"model":{"id":"faux-1","provider":"faux"}}`, true
					case "set_model":
						if cmd["provider"] == "other" {
							picked = true
							return `{"id":"o1","provider":"other"}`, true
						}
						if picked {
							t.Error("the choice of the user is overwritten")
						}
						return `{"id":"faux-1","provider":"faux"}`, loads == tc.goodLoad
					}
					return `{}`, true
				})
				w.stderrBuf = &stderrText{}
				if err := w.switchSession(t.Context()); err != nil {
					t.Fatal(err)
				}
				w.markSynced()
				if tc.shell {
					w.bash = []*bashRun{{id: "b", BashCommand: workers.BashCommand{State: workers.BashRunning}}}
				}
				_, _ = w.stderrBuf.Write([]byte(tc.stderr))

				if tc.userPicks {
					time.AfterFunc(3*time.Second, func() {
						if err := w.SetModel(t.Context(), "other", "o1"); err != nil {
							t.Error(err)
						}
					})
				}

				err := w.Prompt(t.Context(), chat.Request{Message: "hi"})
				if loads != tc.wantLoads {
					t.Errorf("loads = %d, want %d", loads, tc.wantLoads)
				}
				if prompted := slices.Contains(sent(), "prompt"); prompted != (tc.wantErrors == nil) {
					t.Errorf("pi got the prompt: %v (error %v)", prompted, err)
				}
				if tc.wantErrors == nil {
					if err != nil {
						t.Fatal(err)
					}
					return
				}
				if err == nil {
					t.Fatal("no error")
				}
				for _, want := range tc.wantErrors {
					if !strings.Contains(workers.ForBrowser(err), want) {
						t.Errorf("error = %q, want %q in it", workers.ForBrowser(err), want)
					}
				}
				if broken := w.Status().State == workers.WorkerStateError; broken == tc.shell {
					t.Errorf("the next message starts a new pi: %v, while a shell command runs: %v", broken, tc.shell)
				}
			})
		})
	}
}

func TestLastSessionModel(t *testing.T) {
	for _, tc := range []struct {
		name  string
		lines []string
		want  string
	}{
		{name: "assistant message", lines: []string{`{"type":"message","message":{"role":"assistant","provider":"faux","model":"faux-1"}}`}, want: "faux/faux-1"},
		{name: "later model_change wins", lines: []string{
			`{"type":"message","message":{"role":"assistant","provider":"faux","model":"faux-1"}}`,
			`{"type":"model_change","provider":"claude-code","modelId":"opus"}`,
		}, want: "claude-code/opus"},
		{name: "user messages and titles ignored", lines: []string{
			`{"type":"message","message":{"role":"user","content":"hi"}}`,
			`{"type":"session_info","id":"i","name":"T"}`,
		}, want: "/"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "s.jsonl")
			if err := os.WriteFile(path, []byte(strings.Join(tc.lines, "\n")+"\n"), 0o644); err != nil {
				t.Fatal(err)
			}
			provider, id := lastSessionModel(path)
			if got := provider + "/" + id; got != tc.want {
				t.Fatalf("got %q, want %q", got, tc.want)
			}
		})
	}
}
