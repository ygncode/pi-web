package workers

import (
	"context"
	"errors"
	"testing"
	"time"

	"pi-web/internal/chat"
)

type startWorker struct {
	recordingWorker
	setModel  func(context.Context) error
	promptErr error
	models    []string
	levels    []string
}

func (w *startWorker) SetModel(ctx context.Context, provider, modelID string) error {
	w.models = append(w.models, provider+"/"+modelID)
	if w.setModel != nil {
		return w.setModel(ctx)
	}
	return nil
}

func (w *startWorker) SetThinkingLevel(_ context.Context, level string) error {
	w.levels = append(w.levels, level)
	return nil
}

func (w *startWorker) Prompt(ctx context.Context, req chat.Request) error {
	if w.promptErr != nil {
		return w.promptErr
	}
	return w.recordingWorker.Prompt(ctx, req)
}

var newRun = NewRun{ModelProvider: "p", ModelID: "m", ThinkingLevel: "high", Request: chat.Request{Message: "go"}}

func TestStartRunReservesTheSessionAndKeepsOrder(t *testing.T) {
	worker := &startWorker{}
	release := make(chan struct{})
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		<-release
		return worker, nil
	}, 0)
	start, err := m.StartRun("a", "/a", newRun)
	if err != nil {
		t.Fatal(err)
	}
	if state := m.Status("a").State; state != WorkerStateRunning {
		t.Fatalf("status before start = %q, want running", state)
	}
	if _, err := m.StartCompaction("a", "/a", ""); !errors.Is(err, ErrWorkerBusy) {
		t.Fatalf("StartCompaction = %v, want ErrWorkerBusy", err)
	}
	sent := make(chan error, 1)
	go func() { sent <- m.Send(context.Background(), "a", "/a", chat.Request{Message: "later"}) }()
	for {
		m.mu.Lock()
		pending := m.pendingSends["a"]
		m.mu.Unlock()
		if pending == 2 {
			break
		}
		time.Sleep(time.Millisecond)
	}
	close(release)
	if err := start(context.Background()); err != nil {
		t.Fatal(err)
	}
	if err := <-sent; err != nil {
		t.Fatal(err)
	}
	if len(worker.sent) != 2 || worker.sent[0] != "go" || worker.sent[1] != "later" {
		t.Fatalf("prompts = %v", worker.sent)
	}
	if len(worker.models) != 1 || worker.models[0] != "p/m" || len(worker.levels) != 1 || worker.levels[0] != "high" {
		t.Fatalf("settings = %v %v", worker.models, worker.levels)
	}
	if len(m.pendingSends)+len(m.lastStartingSend)+len(m.stopStart) != 0 {
		t.Fatal("reservation not cleaned up")
	}
}

func TestStartRunReportsFailureBeforeTheSessionIsIdle(t *testing.T) {
	broken := errors.New("broken")
	for name, factory := range map[string]Factory{
		"pi does not start": func(string, string) (ChatWorker, error) { return nil, broken },
		"model is missing": func(string, string) (ChatWorker, error) {
			return &startWorker{setModel: func(context.Context) error { return broken }}, nil
		},
		"prompt is refused": func(string, string) (ChatWorker, error) { return &startWorker{promptErr: broken}, nil },
	} {
		t.Run(name, func(t *testing.T) {
			m := NewManagerWithTTL(factory, 0)
			run := newRun
			var failure error
			var during State
			run.Failed = func(err error) { failure, during = err, m.Status("a").State }
			start, err := m.StartRun("a", "/a", run)
			if err != nil {
				t.Fatal(err)
			}
			if err := start(context.Background()); !errors.Is(err, broken) {
				t.Fatalf("start = %v", err)
			}
			if !errors.Is(failure, broken) || during != WorkerStateRunning {
				t.Fatalf("Failed got %v while %q, want the error while running", failure, during)
			}
			if state := m.Status("a").State; state != WorkerStateIdle {
				t.Fatalf("status afterwards = %q, want idle", state)
			}
		})
	}
}

func TestAbortStopsARunThatIsStillStarting(t *testing.T) {
	worker := &startWorker{}
	spawning, release := make(chan struct{}), make(chan struct{})
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		close(spawning)
		<-release
		return worker, nil
	}, 0)
	start, err := m.StartRun("a", "/a", newRun)
	if err != nil {
		t.Fatal(err)
	}
	done := make(chan error, 1)
	go func() { done <- start(context.Background()) }()
	<-spawning
	if err := m.Abort(context.Background(), "a"); err != nil {
		t.Fatal(err)
	}
	select {
	case err := <-done:
		if !errors.Is(err, ErrStartStopped) {
			t.Fatalf("start = %v, want ErrStartStopped", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("the stop waited for pi to start")
	}
	if state := m.Status("a").State; state != WorkerStateIdle {
		t.Fatalf("status after the stop = %q, want idle", state)
	}
	close(release)
	if err := m.Send(context.Background(), "a", "/a", chat.Request{Message: "next"}); err != nil {
		t.Fatal(err)
	}
	if len(worker.sent) != 1 || worker.sent[0] != "next" {
		t.Fatalf("prompts = %v, want only the later message", worker.sent)
	}
}

func TestShutdownDoesNotWaitForAStartingPi(t *testing.T) {
	spawning, release := make(chan struct{}), make(chan struct{})
	defer close(release)
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		close(spawning)
		<-release
		return &startWorker{}, nil
	}, 0)
	start, err := m.StartRun("a", "/a", newRun)
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- start(ctx) }()
	<-spawning
	cancel()
	select {
	case err := <-done:
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("start = %v, want context.Canceled", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("start waited for pi")
	}
}
