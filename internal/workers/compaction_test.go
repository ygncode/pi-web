package workers

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chat"
)

// compactingWorker is a worker whose compaction blocks until released.
type compactingWorker struct {
	fakeChatWorker
	mu           sync.Mutex
	compacting   bool
	state        State
	instructions []string
	started      chan struct{}
	release      chan Compaction
	aborts       int
	idleFor      time.Duration
}

func newCompactingWorker() *compactingWorker {
	return &compactingWorker{state: WorkerStateIdle, started: make(chan struct{}, 8), release: make(chan Compaction, 8)}
}

func (w *compactingWorker) Compact(ctx context.Context, instructions string) (Compaction, error) {
	w.mu.Lock()
	if w.compacting {
		w.mu.Unlock()
		return Compaction{}, ErrCompacting
	}
	w.compacting = true
	w.instructions = append(w.instructions, instructions)
	w.mu.Unlock()
	w.started <- struct{}{}
	var outcome Compaction
	select {
	case outcome = <-w.release:
	case <-ctx.Done():
		outcome = Compaction{State: CompactionCancelled}
	}
	w.mu.Lock()
	w.compacting = false
	w.mu.Unlock()
	return outcome, nil
}

func (w *compactingWorker) Status() WorkerStatus {
	w.mu.Lock()
	defer w.mu.Unlock()
	status := WorkerStatus{State: w.state}
	if w.compacting {
		status.State = WorkerStateRunning
		status.Compaction = &Compaction{State: CompactionRunning, Reason: CompactionReasonManual}
	}
	return status
}

func (w *compactingWorker) Prompt(ctx context.Context, req chat.Request) error {
	w.mu.Lock()
	compacting := w.compacting
	w.mu.Unlock()
	if compacting {
		return ErrCompacting
	}
	return w.fakeChatWorker.Prompt(ctx, req)
}

func (w *compactingWorker) Abort(context.Context) error {
	w.mu.Lock()
	w.aborts++
	w.mu.Unlock()
	return nil
}

func (w *compactingWorker) IdleSince(time.Time) time.Duration { return w.idleFor }

func (w *compactingWorker) setState(state State) {
	w.mu.Lock()
	w.state = state
	w.mu.Unlock()
}

func waitStarted(t *testing.T, started <-chan struct{}) {
	t.Helper()
	select {
	case <-started:
	case <-time.After(2 * time.Second):
		t.Fatal("compaction never reached the worker")
	}
}

func TestStartCompactionRunsOnTheSessionWorker(t *testing.T) {
	worker := newCompactingWorker()
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
	run, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "keep the plan")
	if err != nil {
		t.Fatal(err)
	}
	// Reserved before any worker exists: already running, so the queue
	// drainer and the terminal guard hold off.
	if status := manager.Status("a.jsonl"); status.State != WorkerStateRunning || status.Compaction == nil || status.Compaction.State != CompactionRunning {
		t.Fatalf("status after reserving = %+v", status)
	}
	done := make(chan Compaction, 1)
	go func() { done <- run(context.Background()) }()
	waitStarted(t, worker.started)
	worker.release <- Compaction{State: CompactionDone, TokensBefore: 900, EstimatedTokensAfter: 300}
	outcome := <-done
	if outcome.State != CompactionDone || outcome.Reason != CompactionReasonManual || outcome.EstimatedTokensAfter != 300 || outcome.FinishedAt == 0 {
		t.Fatalf("outcome = %+v", outcome)
	}
	if worker.instructions[0] != "keep the plan" {
		t.Fatalf("instructions = %q", worker.instructions)
	}
	status := manager.Status("a.jsonl")
	if status.State != WorkerStateIdle || status.Compaction == nil || status.Compaction.State != CompactionDone {
		t.Fatalf("status afterwards = %+v", status)
	}
	// A later failure replaces the outcome but not what is known about the context.
	run, err = manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	if err != nil {
		t.Fatal(err)
	}
	go func() { done <- run(context.Background()) }()
	waitStarted(t, worker.started)
	worker.release <- Compaction{State: CompactionFailed, Kind: CompactionAlreadyCompacted, Error: "Already compacted"}
	<-done
	status = manager.Status("a.jsonl")
	if status.Compaction.State != CompactionFailed {
		t.Fatalf("compaction = %+v, want the failure", status.Compaction)
	}
	if status.LastCompacted == nil || status.LastCompacted.EstimatedTokensAfter != 300 {
		t.Fatalf("lastCompacted = %+v, want the earlier success", status.LastCompacted)
	}
}

func TestStartCompactionRefusals(t *testing.T) {
	for _, tc := range []struct {
		name    string
		prepare func(t *testing.T, m *Manager, w *compactingWorker) (cleanup func())
		want    error
	}{
		{
			name: "a run is active",
			prepare: func(t *testing.T, m *Manager, w *compactingWorker) func() {
				_ = m.EnsureWorker(context.Background(), "a.jsonl", "/tmp/a.jsonl")
				w.setState(WorkerStateRunning)
				return func() {}
			},
			want: ErrWorkerBusy,
		},
		{
			name: "another compaction holds the session (second tab)",
			prepare: func(t *testing.T, m *Manager, w *compactingWorker) func() {
				run, err := m.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
				if err != nil {
					t.Fatal(err)
				}
				done := make(chan struct{})
				go func() { run(context.Background()); close(done) }()
				waitStarted(t, w.started)
				return func() { w.release <- Compaction{State: CompactionDone}; <-done }
			},
			want: ErrCompacting,
		},
		{
			name: "a compaction is reserved but its worker has not started",
			prepare: func(t *testing.T, m *Manager, w *compactingWorker) func() {
				if _, err := m.StartCompaction("a.jsonl", "/tmp/a.jsonl", ""); err != nil {
					t.Fatal(err)
				}
				return func() {}
			},
			want: ErrCompacting,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			worker := newCompactingWorker()
			manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
			cleanup := tc.prepare(t, manager, worker)
			defer cleanup()
			if _, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", ""); !errors.Is(err, tc.want) {
				t.Fatalf("err = %v, want %v", err, tc.want)
			}
		})
	}
}

// A message must never reach pi while the session compacts: pi rejects it,
// and it would be lost.
func TestSendRefusedFromReservationUntilCompactionEnds(t *testing.T) {
	worker := newCompactingWorker()
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
	run, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	if err != nil {
		t.Fatal(err)
	}
	send := func() error {
		return manager.Send(context.Background(), "a.jsonl", "/tmp/a.jsonl", chat.Request{Message: "hello"})
	}
	if err := send(); !errors.Is(err, ErrCompacting) {
		t.Fatalf("send before the worker started: err = %v, want ErrCompacting", err)
	}
	done := make(chan struct{})
	go func() { run(context.Background()); close(done) }()
	waitStarted(t, worker.started)
	if err := send(); !errors.Is(err, ErrCompacting) {
		t.Fatalf("send mid-compaction: err = %v, want ErrCompacting", err)
	}
	worker.release <- Compaction{State: CompactionDone}
	<-done
	if err := send(); err != nil {
		t.Fatalf("send after the compaction: %v", err)
	}
	if len(worker.prompts) != 1 {
		t.Fatalf("prompts = %v, want exactly the one sent afterwards", worker.prompts)
	}
}

func TestStartCompactionRefusedWhileASendIsStarting(t *testing.T) {
	spawn := make(chan struct{})
	worker := newCompactingWorker()
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		<-spawn
		return worker, nil
	}, 0)
	sent := make(chan error, 1)
	go func() {
		sent <- manager.Send(context.Background(), "a.jsonl", "/tmp/a.jsonl", chat.Request{Message: "first"})
	}()
	deadline := time.Now().Add(2 * time.Second)
	for manager.Status("a.jsonl").State != WorkerStateRunning {
		if time.Now().After(deadline) {
			t.Fatal("send never became pending")
		}
		time.Sleep(time.Millisecond)
	}
	if _, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", ""); !errors.Is(err, ErrWorkerBusy) {
		t.Fatalf("err = %v, want ErrWorkerBusy", err)
	}
	close(spawn)
	if err := <-sent; err != nil {
		t.Fatal(err)
	}
}

func TestCompactionOutcomeSurvivesAWorkerThatNeverStarted(t *testing.T) {
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		return nil, errors.New("pi executable not found")
	}, 0)
	run, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	if err != nil {
		t.Fatal(err)
	}
	outcome := run(context.Background())
	if outcome.State != CompactionFailed || outcome.Kind != CompactionError || outcome.Error != "pi executable not found" {
		t.Fatalf("outcome = %+v", outcome)
	}
	status := manager.Status("a.jsonl")
	if status.State != WorkerStateIdle {
		t.Fatalf("state = %q, want idle (the reservation must be released)", status.State)
	}
	if status.Compaction == nil || status.Compaction.State != CompactionFailed {
		t.Fatalf("compaction = %+v, want the failure to stay visible", status.Compaction)
	}
	if _, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", ""); err != nil {
		t.Fatalf("a second attempt must be possible: %v", err)
	}
}

func TestAbortCancelsACompactionStillWaitingForItsWorker(t *testing.T) {
	spawn := make(chan struct{})
	worker := newCompactingWorker()
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		<-spawn
		return worker, nil
	}, 0)
	run, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	if err != nil {
		t.Fatal(err)
	}
	done := make(chan Compaction, 1)
	go func() { done <- run(context.Background()) }()
	deadline := time.Now().Add(2 * time.Second)
	for {
		manager.mu.Lock()
		registered := manager.cancelCompaction["a.jsonl"] != nil
		manager.mu.Unlock()
		if registered {
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("compaction never registered")
		}
		time.Sleep(time.Millisecond)
	}
	if err := manager.Abort(context.Background(), "a.jsonl"); err != nil {
		t.Fatal(err)
	}
	close(spawn)
	select {
	case outcome := <-done:
		if outcome.State != CompactionCancelled {
			t.Fatalf("outcome = %+v, want cancelled", outcome)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("the compaction runs although it was stopped")
	}
	if status := manager.Status("a.jsonl"); status.State != WorkerStateIdle {
		t.Fatalf("status = %+v, want idle", status)
	}
}

func TestAbortDuringCompactionGoesToTheWorker(t *testing.T) {
	worker := newCompactingWorker()
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
	run, _ := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	done := make(chan struct{})
	go func() { run(context.Background()); close(done) }()
	waitStarted(t, worker.started)
	if err := manager.Abort(context.Background(), "a.jsonl"); err != nil {
		t.Fatal(err)
	}
	if worker.aborts != 1 {
		t.Fatalf("aborts = %d, want 1 (pi must be told to stop)", worker.aborts)
	}
	worker.release <- Compaction{State: CompactionCancelled}
	<-done
}

func TestCompactingWorkerIsNotReaped(t *testing.T) {
	worker := newCompactingWorker()
	worker.idleFor = time.Hour
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, time.Minute)
	defer manager.Close()
	run, _ := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	done := make(chan struct{})
	go func() { run(context.Background()); close(done) }()
	waitStarted(t, worker.started)
	manager.reapOnce(time.Now())
	manager.mu.Lock()
	_, alive := manager.workers["a.jsonl"]
	manager.mu.Unlock()
	if !alive {
		t.Fatal("worker reaped mid-compaction")
	}
	worker.release <- Compaction{State: CompactionDone}
	<-done
}

func TestAbortCancelsACompactionBeforeItsTaskRuns(t *testing.T) {
	worker := newCompactingWorker()
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
	run, err := manager.StartCompaction("a.jsonl", "/tmp/a.jsonl", "")
	if err != nil {
		t.Fatal(err)
	}
	if err := manager.Abort(context.Background(), "a.jsonl"); err != nil {
		t.Fatal(err)
	}
	done := make(chan Compaction, 1)
	go func() { done <- run(context.Background()) }()
	select {
	case outcome := <-done:
		if outcome.State != CompactionCancelled {
			t.Fatalf("outcome = %+v, want cancelled", outcome)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("the compaction runs although it was stopped")
	}
}
