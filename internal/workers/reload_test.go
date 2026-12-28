package workers

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chat"
)

// modelWorker starts on pi's default model, like pi in a session without messages.
type modelWorker struct {
	fakeChatWorker
	mu      sync.Mutex
	status  WorkerStatus
	closed  bool
	prompts []string
}

func (w *modelWorker) Status() WorkerStatus {
	w.mu.Lock()
	defer w.mu.Unlock()
	return w.status
}

func (w *modelWorker) set(change func()) error {
	w.mu.Lock()
	defer w.mu.Unlock()
	change()
	return nil
}

func (w *modelWorker) SetModel(_ context.Context, provider, id string) error {
	return w.set(func() { w.status.ModelProvider, w.status.Model, w.status.ThinkingLevel = provider, id, "off" })
}

func (w *modelWorker) SetThinkingLevel(_ context.Context, level string) error {
	return w.set(func() { w.status.ThinkingLevel = level })
}

func (w *modelWorker) Prompt(_ context.Context, req chat.Request) error {
	return w.set(func() { w.prompts = append(w.prompts, req.Message) })
}

func (w *modelWorker) Close() error { return w.set(func() { w.closed = true }) }

func newReloadManager(t *testing.T) (*Manager, *[]*modelWorker, chan struct{}) {
	t.Helper()
	var started []*modelWorker
	gate := make(chan struct{}, 8)
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		<-gate
		w := &modelWorker{status: WorkerStatus{State: WorkerStateIdle, ModelProvider: "p", Model: "default", ThinkingLevel: "off"}}
		started = append(started, w)
		return w, nil
	}, 0)
	return m, &started, gate
}

func TestReloadReplacesTheWorkerAndKeepsItsModel(t *testing.T) {
	m, started, gate := newReloadManager(t)
	ctx := context.Background()
	if err := m.Reload(ctx, "a", "/a"); err != nil || len(*started) != 0 {
		t.Fatalf("without a worker: err = %v, started = %d, want nothing to do", err, len(*started))
	}
	gate <- struct{}{}
	_ = m.SetModel(ctx, "a", "/a", "p", "chosen")
	_ = m.SetThinkingLevel(ctx, "a", "/a", "high")
	gate <- struct{}{}
	if err := m.Reload(ctx, "a", "/a"); err != nil {
		t.Fatal(err)
	}
	if len(*started) != 2 || !(*started)[0].closed {
		t.Fatalf("started = %d, old closed = %v", len(*started), (*started)[0].closed)
	}
	if got := m.Status("a"); got.Model != "chosen" || got.ThinkingLevel != "high" {
		t.Fatalf("status = %+v, want the model and level from before", got)
	}
}

func TestReloadRefusedWhileBusy(t *testing.T) {
	m, started, gate := newReloadManager(t)
	ctx := context.Background()
	gate <- struct{}{}
	_ = m.EnsureWorker(ctx, "a", "/a")
	worker := (*started)[0]

	_ = worker.set(func() { worker.status.State = WorkerStateRunning })
	if err := m.Reload(ctx, "a", "/a"); !errors.Is(err, ErrWorkerBusy) {
		t.Fatalf("during a run: %v", err)
	}
	_ = worker.set(func() { worker.status.State = WorkerStateIdle })
	if _, err := m.StartCompaction("a", "/a", ""); err != nil {
		t.Fatal(err)
	}
	if err := m.Reload(ctx, "a", "/a"); !errors.Is(err, ErrCompacting) {
		t.Fatalf("during a compaction: %v", err)
	}
	if worker.closed {
		t.Fatal("a refused reload stopped pi")
	}
}

func TestSendDuringReloadReachesTheNewWorker(t *testing.T) {
	m, started, gate := newReloadManager(t)
	ctx := context.Background()
	gate <- struct{}{}
	_ = m.EnsureWorker(ctx, "a", "/a")

	reloaded, sent := make(chan error, 1), make(chan error, 1)
	go func() { reloaded <- m.Reload(ctx, "a", "/a") }()
	for deadline := time.Now().Add(5 * time.Second); ; time.Sleep(time.Millisecond) {
		m.mu.Lock()
		starting := m.creating["a"] != nil
		m.mu.Unlock()
		if starting {
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("the new worker never started")
		}
	}
	go func() { sent <- m.Send(ctx, "a", "/a", chat.Request{Message: "hi"}) }()
	gate <- struct{}{}
	if err := errors.Join(<-reloaded, <-sent); err != nil {
		t.Fatal(err)
	}
	if len((*started)[0].prompts) != 0 || len((*started)[1].prompts) != 1 {
		t.Fatalf("prompts: old %v, new %v", (*started)[0].prompts, (*started)[1].prompts)
	}
}
