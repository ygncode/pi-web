package rpc

import (
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"reflect"
	"sync"
	"testing"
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
		{name: "terminal-appended entries reload first", externalWrite: true, want: []string{"switch_session", "prompt"}},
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
	want := []string{"switch_session", "prompt", "prompt"}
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
