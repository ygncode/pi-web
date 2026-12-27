package rpc

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"reflect"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

// piReply is what the fake pi does with one command: answer with data, fail
// with an error message, or (silent) never answer at all.
type piReply struct {
	data   string
	err    string
	silent bool
}

type fakePi struct {
	w      *piRPCWorker
	mu     sync.Mutex
	sent   []map[string]any
	closed bool
	runs   []RunEvent
	seen   []workers.Compaction
}

func (p *fakePi) Close() error {
	p.mu.Lock()
	p.closed = true
	p.mu.Unlock()
	return nil
}

func (p *fakePi) commands() []string {
	p.mu.Lock()
	defer p.mu.Unlock()
	kinds := make([]string, 0, len(p.sent))
	for _, cmd := range p.sent {
		kinds = append(kinds, cmd["type"].(string))
	}
	return kinds
}

func (p *fakePi) wasClosed() bool {
	p.mu.Lock()
	defer p.mu.Unlock()
	return p.closed
}

func (p *fakePi) compactionStates() []workers.CompactionState {
	p.mu.Lock()
	defer p.mu.Unlock()
	states := make([]workers.CompactionState, 0, len(p.seen))
	for _, c := range p.seen {
		states = append(states, c.State)
	}
	return states
}

type fakePiStdin struct {
	io.Writer
	io.Closer
}

// newFakePi builds a worker whose pi is the reply function. Replies are
// delivered on another goroutine, as pi's stdout is.
func newFakePi(t *testing.T, reply func(cmd map[string]any) piReply) *fakePi {
	t.Helper()
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	p := &fakePi{}
	p.w = &piRPCWorker{
		sessionPath: path,
		status:      workers.WorkerStatus{State: workers.WorkerStateIdle},
		pending:     make(map[string]chan response),
		runSink: func(event RunEvent) {
			p.mu.Lock()
			p.runs = append(p.runs, event)
			p.mu.Unlock()
		},
		compactionSink: func(c workers.Compaction) {
			p.mu.Lock()
			p.seen = append(p.seen, c)
			p.mu.Unlock()
		},
	}
	p.w.stdin = fakePiStdin{Closer: p, Writer: callbackWriter(func(b []byte) (int, error) {
		var cmd map[string]any
		if err := json.Unmarshal(b, &cmd); err != nil {
			return 0, err
		}
		p.mu.Lock()
		p.sent = append(p.sent, cmd)
		p.mu.Unlock()
		go func() {
			r := reply(cmd)
			if r.silent {
				return
			}
			line := map[string]any{"id": cmd["id"], "type": "response", "command": cmd["type"], "success": r.err == ""}
			if r.err != "" {
				line["error"] = r.err
			} else if r.data != "" {
				line["data"] = json.RawMessage(r.data)
			}
			encoded, _ := json.Marshal(line)
			p.w.handleRPCLine(string(encoded))
		}()
		return len(b), nil
	})}
	p.w.markSynced()
	return p
}

func withAbortAckTimeout(t *testing.T, d time.Duration) {
	t.Helper()
	previous := abortAckTimeout
	abortAckTimeout = d
	t.Cleanup(func() { abortAckTimeout = previous })
}

const compactResultJSON = `{"summary":"S","firstKeptEntryId":"k1","tokensBefore":150000,"estimatedTokensAfter":32000}`

func TestClassifyCompactionFailure(t *testing.T) {
	for _, tc := range []struct {
		name      string
		message   string
		wantState workers.CompactionState
		wantKind  workers.CompactionKind
		wantError string
	}{
		{name: "session too small", message: "Nothing to compact (session too small)", wantState: workers.CompactionFailed, wantKind: workers.CompactionNothingToCompact, wantError: "Nothing to compact (session too small)"},
		{name: "event wording carries a prefix", message: "Compaction failed: Nothing to compact (session too small)", wantState: workers.CompactionFailed, wantKind: workers.CompactionNothingToCompact, wantError: "Nothing to compact (session too small)"},
		{name: "automatic compaction wording carries its own prefix", message: "Auto-compaction failed: 529 overloaded", wantState: workers.CompactionFailed, wantKind: workers.CompactionError, wantError: "529 overloaded"},
		{name: "already compacted", message: "Already compacted", wantState: workers.CompactionFailed, wantKind: workers.CompactionAlreadyCompacted, wantError: "Already compacted"},
		{name: "wording drift in case is tolerated", message: "already COMPACTED.", wantState: workers.CompactionFailed, wantKind: workers.CompactionAlreadyCompacted, wantError: "already COMPACTED."},
		{name: "cancelled is not a failure", message: "Compaction cancelled", wantState: workers.CompactionCancelled},
		{name: "provider error is shown as pi wrote it", message: "529 overloaded", wantState: workers.CompactionFailed, wantKind: workers.CompactionError, wantError: "529 overloaded"},
		{name: "no model selected is an ordinary failure", message: "No model selected. Use /model to select one.", wantState: workers.CompactionFailed, wantKind: workers.CompactionError, wantError: "No model selected. Use /model to select one."},
		{name: "reworded message falls back to an ordinary failure", message: "There is nothing worth summarising yet", wantState: workers.CompactionFailed, wantKind: workers.CompactionError, wantError: "There is nothing worth summarising yet"},
		{name: "empty message", message: "", wantState: workers.CompactionFailed, wantKind: workers.CompactionError},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got := compactionFailure(tc.message)
			want := workers.Compaction{State: tc.wantState, Kind: tc.wantKind, Error: tc.wantError}
			if got != want {
				t.Fatalf("compactionFailure(%q) = %+v, want %+v", tc.message, got, want)
			}
		})
	}
}

func TestCompactReportsRunningUntilPiAnswers(t *testing.T) {
	var during workers.WorkerStatus
	var p *fakePi
	p = newFakePi(t, func(cmd map[string]any) piReply {
		during = p.w.Status()
		// pi appends the compaction entry before it answers.
		f, _ := os.OpenFile(p.w.sessionPath, os.O_APPEND|os.O_WRONLY, 0)
		_, _ = f.WriteString(`{"type":"compaction","id":"c1"}` + "\n")
		_ = f.Close()
		return piReply{data: compactResultJSON}
	})
	got, err := p.w.Compact(context.Background(), "focus on the API")
	if err != nil {
		t.Fatal(err)
	}
	if got.State != workers.CompactionDone || got.TokensBefore != 150000 || got.EstimatedTokensAfter != 32000 || got.FirstKeptEntryID != "k1" || got.Reason != "manual" || got.FinishedAt == 0 {
		t.Fatalf("outcome = %+v", got)
	}
	if during.State != workers.WorkerStateRunning || during.Compaction == nil || during.Compaction.State != workers.CompactionRunning {
		t.Fatalf("status while compacting = %+v", during)
	}
	after := p.w.Status()
	if after.State != workers.WorkerStateIdle || after.Compaction == nil || after.Compaction.State != workers.CompactionDone {
		t.Fatalf("status afterwards = %+v", after)
	}
	if sent := p.sent[0]; sent["type"] != "compact" || sent["customInstructions"] != "focus on the API" {
		t.Fatalf("command = %v", sent)
	}
	if want := []RunEvent{{State: RunStateRunning}, {State: RunStateIdle}}; !reflect.DeepEqual(p.runs, want) {
		t.Fatalf("run events = %v, want %v", p.runs, want)
	}
	if want := []workers.CompactionState{workers.CompactionRunning, workers.CompactionDone}; !reflect.DeepEqual(p.compactionStates(), want) {
		t.Fatalf("compaction events = %v, want %v", p.compactionStates(), want)
	}
	// The compaction entry was the worker's own write: the next prompt must
	// not reload the session for it.
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "next"}); err != nil {
		t.Fatal(err)
	}
	if want := []string{"compact", "prompt"}; !reflect.DeepEqual(p.commands(), want) {
		t.Fatalf("commands = %v, want %v", p.commands(), want)
	}
}

func TestCompactReloadsSessionChangedOutsidePiWeb(t *testing.T) {
	p := newFakePi(t, func(cmd map[string]any) piReply {
		if cmd["type"] == "compact" {
			return piReply{data: compactResultJSON}
		}
		return piReply{data: `{"model":{"id":"m","provider":"p"}}`}
	})
	f, _ := os.OpenFile(p.w.sessionPath, os.O_APPEND|os.O_WRONLY, 0)
	_, _ = f.WriteString(`{"type":"message","id":"from-terminal"}` + "\n")
	_ = f.Close()
	if _, err := p.w.Compact(context.Background(), ""); err != nil {
		t.Fatal(err)
	}
	if want := []string{"switch_session", "get_state", "compact"}; !reflect.DeepEqual(p.commands(), want) {
		t.Fatalf("commands = %v, want %v", p.commands(), want)
	}
}

// A failed compaction is an answer, not a broken worker: the worker must stay
// usable, or the manager would kill pi for saying "nothing to compact".
func TestCompactFailureLeavesWorkerUsable(t *testing.T) {
	for _, tc := range []struct {
		name      string
		piError   string
		wantState workers.CompactionState
		wantKind  workers.CompactionKind
	}{
		{name: "nothing to compact", piError: "Nothing to compact (session too small)", wantState: workers.CompactionFailed, wantKind: workers.CompactionNothingToCompact},
		{name: "already compacted", piError: "Already compacted", wantState: workers.CompactionFailed, wantKind: workers.CompactionAlreadyCompacted},
		{name: "provider failure", piError: "401 invalid api key", wantState: workers.CompactionFailed, wantKind: workers.CompactionError},
		{name: "cancelled by an extension", piError: "Compaction cancelled", wantState: workers.CompactionCancelled},
	} {
		t.Run(tc.name, func(t *testing.T) {
			compactions := 0
			p := newFakePi(t, func(cmd map[string]any) piReply {
				if cmd["type"] == "compact" {
					if compactions++; compactions == 1 {
						return piReply{data: compactResultJSON}
					}
					return piReply{err: tc.piError}
				}
				return piReply{data: `{"disposition":"started"}`}
			})
			if first, err := p.w.Compact(context.Background(), ""); err != nil || first.State != workers.CompactionDone {
				t.Fatalf("first compaction = %+v, %v", first, err)
			}
			got, err := p.w.Compact(context.Background(), "")
			if err != nil {
				t.Fatal(err)
			}
			if got.State != tc.wantState || got.Kind != tc.wantKind {
				t.Fatalf("outcome = %+v", got)
			}
			if status := p.w.Status(); status.State != workers.WorkerStateIdle {
				t.Fatalf("status = %+v, want idle", status)
			}
			// The estimate from the compaction that did succeed is still the
			// best description of the context.
			if last := p.w.Status().LastCompacted; last == nil || last.EstimatedTokensAfter != 32000 {
				t.Fatalf("lastCompacted = %+v, want the earlier success kept", last)
			}
			if err := p.w.Prompt(context.Background(), chat.Request{Message: "still works"}); err != nil {
				t.Fatalf("prompt after a failed compaction: %v", err)
			}
		})
	}
}

func TestCompactRefusedWhileSessionIsBusy(t *testing.T) {
	t.Run("a run is active", func(t *testing.T) {
		p := newFakePi(t, func(map[string]any) piReply { return piReply{} })
		p.w.handleRPCLine(`{"type":"agent_start"}`)
		if _, err := p.w.Compact(context.Background(), ""); !errors.Is(err, workers.ErrWorkerBusy) {
			t.Fatalf("err = %v, want ErrWorkerBusy", err)
		}
		if len(p.commands()) != 0 {
			t.Fatalf("pi was sent %v; compacting would abort the run", p.commands())
		}
	})
	t.Run("pi is auto-compacting", func(t *testing.T) {
		p := newFakePi(t, func(map[string]any) piReply { return piReply{} })
		p.w.handleRPCLine(`{"type":"compaction_start","reason":"threshold"}`)
		if _, err := p.w.Compact(context.Background(), ""); !errors.Is(err, workers.ErrWorkerBusy) {
			t.Fatalf("err = %v, want ErrWorkerBusy", err)
		}
	})
	t.Run("a compaction is already running", func(t *testing.T) {
		release := make(chan struct{})
		p := newFakePi(t, func(map[string]any) piReply {
			<-release
			return piReply{data: compactResultJSON}
		})
		first := make(chan workers.Compaction, 1)
		go func() {
			outcome, _ := p.w.Compact(context.Background(), "")
			first <- outcome
		}()
		waitForPending(t, p.w, "req-1")
		// pi would cancel the first compaction to start the second.
		if _, err := p.w.Compact(context.Background(), ""); !errors.Is(err, workers.ErrCompacting) {
			t.Fatalf("err = %v, want ErrCompacting", err)
		}
		close(release)
		if outcome := <-first; outcome.State != workers.CompactionDone {
			t.Fatalf("first compaction = %+v, want done", outcome)
		}
		if want := []string{"compact"}; !reflect.DeepEqual(p.commands(), want) {
			t.Fatalf("commands = %v, want %v", p.commands(), want)
		}
	})
}

// pi answers a prompt sent during a manual compaction with an error, which
// would mark the worker broken. The prompt must never be written.
func TestPromptDuringCompactionIsRefusedBeforeReachingPi(t *testing.T) {
	release := make(chan struct{})
	p := newFakePi(t, func(cmd map[string]any) piReply {
		if cmd["type"] == "compact" {
			<-release
			return piReply{data: compactResultJSON}
		}
		return piReply{data: `{"disposition":"started"}`}
	})
	done := make(chan struct{})
	go func() {
		_, _ = p.w.Compact(context.Background(), "")
		close(done)
	}()
	waitForPending(t, p.w, "req-1")
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "hello"}); !errors.Is(err, workers.ErrCompacting) {
		t.Fatalf("err = %v, want ErrCompacting", err)
	}
	if want := []string{"compact"}; !reflect.DeepEqual(p.commands(), want) {
		t.Fatalf("commands = %v, want %v", p.commands(), want)
	}
	close(release)
	<-done
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "hello"}); err != nil {
		t.Fatalf("prompt after the compaction: %v", err)
	}
}

// The "must not hang" cases: whatever pi does with the compact command, the
// worker ends up either usable or marked broken (which the manager replaces).
func TestCompactNeverLeavesTheSessionStuck(t *testing.T) {
	t.Run("pi never answers: aborted, worker kept", func(t *testing.T) {
		p := newFakePi(t, func(cmd map[string]any) piReply {
			switch cmd["type"] {
			case "compact":
				return piReply{silent: true}
			case "get_state":
				return piReply{data: `{"isCompacting":false}`}
			}
			return piReply{}
		})
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Millisecond)
		defer cancel()
		got, err := p.w.Compact(ctx, "")
		if err != nil {
			t.Fatal(err)
		}
		if got.State != workers.CompactionFailed || got.Kind != workers.CompactionTimedOut {
			t.Fatalf("outcome = %+v, want timed out", got)
		}
		if want := []string{"compact", "abort", "get_state"}; !reflect.DeepEqual(p.commands(), want) {
			t.Fatalf("commands = %v, want %v", p.commands(), want)
		}
		if p.wasClosed() {
			t.Fatal("worker was stopped although pi confirmed the abort")
		}
		if status := p.w.Status(); status.State != workers.WorkerStateIdle {
			t.Fatalf("status = %+v, want idle", status)
		}
		if err := p.w.Prompt(context.Background(), chat.Request{Message: "usable"}); err != nil {
			t.Fatalf("prompt afterwards: %v", err)
		}
	})
	t.Run("pi answers nothing at all: process stopped", func(t *testing.T) {
		withAbortAckTimeout(t, 30*time.Millisecond)
		p := newFakePi(t, func(map[string]any) piReply { return piReply{silent: true} })
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Millisecond)
		defer cancel()
		got, _ := p.w.Compact(ctx, "")
		if got.State != workers.CompactionFailed || got.Kind != workers.CompactionTimedOut {
			t.Fatalf("outcome = %+v, want timed out", got)
		}
		if !p.wasClosed() {
			t.Fatal("an unresponsive pi must be stopped so the session gets a fresh worker")
		}
		if status := p.w.Status(); status.State == workers.WorkerStateRunning {
			t.Fatalf("status = %+v, must not stay running", status)
		}
	})
	t.Run("pi acknowledges the abort but keeps compacting: process stopped", func(t *testing.T) {
		p := newFakePi(t, func(cmd map[string]any) piReply {
			switch cmd["type"] {
			case "compact":
				return piReply{silent: true}
			case "get_state":
				return piReply{data: `{"isCompacting":true}`}
			}
			return piReply{}
		})
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Millisecond)
		defer cancel()
		_, _ = p.w.Compact(ctx, "")
		if !p.wasClosed() {
			t.Fatal("a pi still compacting after the abort must be stopped")
		}
	})
	t.Run("server shutdown cancels the compaction", func(t *testing.T) {
		p := newFakePi(t, func(cmd map[string]any) piReply {
			if cmd["type"] == "compact" {
				return piReply{silent: true}
			}
			return piReply{data: `{"isCompacting":false}`}
		})
		ctx, cancel := context.WithCancel(context.Background())
		go func() {
			waitForPending(t, p.w, "req-1")
			cancel()
		}()
		got, _ := p.w.Compact(ctx, "")
		if got.State != workers.CompactionCancelled {
			t.Fatalf("outcome = %+v, want cancelled", got)
		}
	})
	t.Run("pi dies mid-compaction", func(t *testing.T) {
		p := newFakePi(t, func(map[string]any) piReply { return piReply{silent: true} })
		go func() {
			waitForPending(t, p.w, "req-1")
			p.w.setError(io.ErrUnexpectedEOF)
		}()
		got, err := p.w.Compact(context.Background(), "")
		if err != nil {
			t.Fatal(err)
		}
		if got.State != workers.CompactionFailed || got.Kind != workers.CompactionError || got.Error == "" {
			t.Fatalf("outcome = %+v, want a plain failure", got)
		}
		// Error state is what makes the manager replace the worker.
		status := p.w.Status()
		if status.State != workers.WorkerStateError {
			t.Fatalf("status = %+v, want error", status)
		}
		if status.Compaction == nil || status.Compaction.State != workers.CompactionFailed {
			t.Fatalf("compaction = %+v, want failed", status.Compaction)
		}
	})
}

func TestAbortDuringCompaction(t *testing.T) {
	t.Run("pi cancels it", func(t *testing.T) {
		cancelled := make(chan struct{})
		p := newFakePi(t, func(cmd map[string]any) piReply {
			switch cmd["type"] {
			case "compact":
				<-cancelled
				return piReply{err: "Compaction cancelled"}
			case "abort":
				close(cancelled)
				time.Sleep(5 * time.Millisecond)
				return piReply{}
			}
			return piReply{data: `{"isCompacting":false}`}
		})
		outcome := make(chan workers.Compaction, 1)
		go func() {
			got, _ := p.w.Compact(context.Background(), "")
			outcome <- got
		}()
		waitForPending(t, p.w, "req-1")
		if err := p.w.Abort(context.Background()); err != nil {
			t.Fatalf("abort: %v", err)
		}
		if got := <-outcome; got.State != workers.CompactionCancelled || got.Error != "" {
			t.Fatalf("outcome = %+v, want cancelled", got)
		}
		if p.wasClosed() {
			t.Fatal("worker stopped although pi cancelled the compaction")
		}
	})
	t.Run("pi before 0.85.0 keeps compacting: reported, compaction finishes", func(t *testing.T) {
		release := make(chan struct{})
		p := newFakePi(t, func(cmd map[string]any) piReply {
			switch cmd["type"] {
			case "compact":
				<-release
				return piReply{data: compactResultJSON}
			case "get_state":
				return piReply{data: `{"isCompacting":true}`}
			}
			return piReply{}
		})
		outcome := make(chan workers.Compaction, 1)
		go func() {
			got, _ := p.w.Compact(context.Background(), "")
			outcome <- got
		}()
		waitForPending(t, p.w, "req-1")
		if err := p.w.Abort(context.Background()); !errors.Is(err, workers.ErrCompactionNotCancelled) {
			t.Fatalf("abort err = %v, want ErrCompactionNotCancelled", err)
		}
		if status := p.w.Status(); status.State != workers.WorkerStateRunning {
			t.Fatalf("status = %+v, want still running", status)
		}
		close(release)
		if got := <-outcome; got.State != workers.CompactionDone {
			t.Fatalf("outcome = %+v, want done", got)
		}
		if p.wasClosed() {
			t.Fatal("a compaction that cannot be cancelled must be left to finish")
		}
	})
	t.Run("pi does not answer the abort: process stopped, reported cancelled", func(t *testing.T) {
		withAbortAckTimeout(t, 30*time.Millisecond)
		p := newFakePi(t, func(map[string]any) piReply { return piReply{silent: true} })
		outcome := make(chan workers.Compaction, 1)
		go func() {
			got, _ := p.w.Compact(context.Background(), "")
			outcome <- got
		}()
		waitForPending(t, p.w, "req-1")
		if err := p.w.Abort(context.Background()); err != nil {
			t.Fatalf("abort: %v", err)
		}
		if !p.wasClosed() {
			t.Fatal("worker was not stopped")
		}
		// Stopping the process is what fails the pending compact command.
		p.w.setError(io.ErrUnexpectedEOF)
		if got := <-outcome; got.State != workers.CompactionCancelled {
			t.Fatalf("outcome = %+v, want cancelled", got)
		}
	})
}

// Compactions pi starts by itself are reported through events only.
func TestCompactionEventsFromPi(t *testing.T) {
	for _, tc := range []struct {
		name      string
		lines     []string
		want      []workers.Compaction
		wantState workers.State
	}{
		{
			name: "threshold compaction inside a run",
			lines: []string{
				`{"type":"agent_start"}`,
				`{"type":"compaction_start","reason":"threshold"}`,
				`{"type":"compaction_end","reason":"threshold","result":{"firstKeptEntryId":"k","tokensBefore":900,"estimatedTokensAfter":300},"aborted":false,"willRetry":false}`,
			},
			want: []workers.Compaction{
				{State: workers.CompactionRunning, Reason: "threshold"},
				{State: workers.CompactionDone, Reason: "threshold", TokensBefore: 900, EstimatedTokensAfter: 300, FirstKeptEntryID: "k"},
			},
			wantState: workers.WorkerStateRunning,
		},
		{
			name: "overflow recovery fails",
			lines: []string{
				`{"type":"agent_start"}`,
				`{"type":"compaction_start","reason":"overflow"}`,
				`{"type":"compaction_end","reason":"overflow","aborted":false,"willRetry":false,"errorMessage":"Context overflow recovery failed: 500"}`,
				`{"type":"agent_settled"}`,
			},
			want: []workers.Compaction{
				{State: workers.CompactionRunning, Reason: "overflow"},
				{State: workers.CompactionFailed, Reason: "overflow", Kind: workers.CompactionError, Error: "Context overflow recovery failed: 500"},
			},
			wantState: workers.WorkerStateIdle,
		},
		{
			name: "aborted with the run",
			lines: []string{
				`{"type":"agent_start"}`,
				`{"type":"compaction_start","reason":"threshold"}`,
				`{"type":"compaction_end","reason":"threshold","aborted":true,"willRetry":false}`,
				`{"type":"agent_settled","aborted":true}`,
			},
			want: []workers.Compaction{
				{State: workers.CompactionRunning, Reason: "threshold"},
				{State: workers.CompactionCancelled, Reason: "threshold"},
			},
			wantState: workers.WorkerStateIdle,
		},
		{
			name: "an extension compacts an idle session: busy without a run",
			lines: []string{
				`{"type":"compaction_start","reason":"manual"}`,
			},
			want:      []workers.Compaction{{State: workers.CompactionRunning, Reason: "manual"}},
			wantState: workers.WorkerStateRunning,
		},
		{
			name: "a start that never ends is dropped when the run settles",
			lines: []string{
				`{"type":"agent_start"}`,
				`{"type":"compaction_start","reason":"threshold"}`,
				`{"type":"agent_settled"}`,
			},
			want:      []workers.Compaction{{State: workers.CompactionRunning, Reason: "threshold"}, {}},
			wantState: workers.WorkerStateIdle,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			p := newFakePi(t, func(map[string]any) piReply { return piReply{} })
			for _, line := range tc.lines {
				p.w.handleRPCLine(line)
			}
			got := append([]workers.Compaction(nil), p.seen...)
			for i := range got {
				got[i].StartedAt, got[i].FinishedAt = 0, 0
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("compactions = %+v\nwant %+v", got, tc.want)
			}
			if state := p.w.Status().State; state != tc.wantState {
				t.Fatalf("state = %q, want %q", state, tc.wantState)
			}
		})
	}
}

func TestPromptRefusedWhileAnExtensionCompacts(t *testing.T) {
	p := newFakePi(t, func(map[string]any) piReply { return piReply{data: `{"disposition":"started"}`} })
	p.w.handleRPCLine(`{"type":"compaction_start","reason":"manual"}`)
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "hi"}); !errors.Is(err, workers.ErrCompacting) {
		t.Fatalf("err = %v, want ErrCompacting", err)
	}
	p.w.handleRPCLine(`{"type":"compaction_end","reason":"manual","result":{"tokensBefore":10},"aborted":false}`)
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "hi"}); err != nil {
		t.Fatalf("prompt after the compaction: %v", err)
	}
}

// A steer during an automatic compaction is fine for pi: it queues into the run.
func TestPromptAllowedDuringAutomaticCompaction(t *testing.T) {
	p := newFakePi(t, func(map[string]any) piReply { return piReply{data: `{"disposition":"queued"}`} })
	p.w.handleRPCLine(`{"type":"agent_start"}`)
	p.w.handleRPCLine(`{"type":"compaction_start","reason":"threshold"}`)
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "steer"}); err != nil {
		t.Fatalf("steer during automatic compaction: %v", err)
	}
}

// The last line of defence for every caller of Prompt (chat, queue drainer,
// schedules): pi would hand "/compact" to the model as text.
func TestCompactCommandIsNeverWrittenAsAPrompt(t *testing.T) {
	for _, message := range []string{"/compact", "  /compact  ", "/compact keep the plan", "/compact\nkeep the plan"} {
		p := newFakePi(t, func(map[string]any) piReply { return piReply{data: `{"disposition":"started"}`} })
		if err := p.w.Prompt(context.Background(), chat.Request{Message: message}); !errors.Is(err, ErrCompactAsPrompt) {
			t.Fatalf("Prompt(%q) err = %v, want ErrCompactAsPrompt", message, err)
		}
		if sent := p.commands(); len(sent) != 0 {
			t.Fatalf("Prompt(%q) wrote %v to pi", message, sent)
		}
		if state := p.w.Status().State; state != workers.WorkerStateIdle {
			t.Fatalf("Prompt(%q) left the worker %q", message, state)
		}
	}
	p := newFakePi(t, func(map[string]any) piReply { return piReply{data: `{"disposition":"started"}`} })
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "/compactor is a word"}); err != nil {
		t.Fatalf("an ordinary message was refused: %v", err)
	}
}

// Before it sends `compact`, Compact may reload a session that changed
// outside pi-web and restore its model, which can take seconds. A stop in
// that window must stop the compaction, not be acknowledged and then ignored.
func TestAbortBeforeCompactIsSentCancelsIt(t *testing.T) {
	reloading := make(chan struct{})
	release := make(chan struct{})
	p := newFakePi(t, func(cmd map[string]any) piReply {
		if cmd["type"] == "switch_session" {
			close(reloading)
			<-release
		}
		if cmd["type"] == "compact" {
			return piReply{data: compactResultJSON}
		}
		return piReply{data: `{"model":{"id":"m","provider":"p"},"isCompacting":false}`}
	})
	f, _ := os.OpenFile(p.w.sessionPath, os.O_APPEND|os.O_WRONLY, 0)
	_, _ = f.WriteString(`{"type":"message","id":"from-terminal"}` + "\n")
	_ = f.Close()
	outcome := make(chan workers.Compaction, 1)
	go func() {
		got, _ := p.w.Compact(context.Background(), "")
		outcome <- got
	}()
	<-reloading
	if err := p.w.Abort(context.Background()); err != nil {
		t.Fatalf("abort: %v", err)
	}
	close(release)
	select {
	case got := <-outcome:
		if got.State != workers.CompactionCancelled {
			t.Fatalf("outcome = %+v, want cancelled", got)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("the compaction did not end after the stop")
	}
	for _, sent := range p.commands() {
		if sent == "compact" {
			t.Fatalf("commands = %v: compact was sent after the stop", p.commands())
		}
	}
	if state := p.w.Status().State; state != workers.WorkerStateIdle {
		t.Fatalf("state = %q, want idle", state)
	}
}
