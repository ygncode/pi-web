package workers

import (
	"context"
	"errors"
	"testing"
	"time"

	"pi-web/internal/chat"
)

type namingWorker struct {
	fakeChatWorker
	names []string
	busy  bool
}

func (w *namingWorker) SetSessionName(_ context.Context, name string) error {
	w.names = append(w.names, name)
	return nil
}

func (w *namingWorker) WhileIdle(write func() error) error {
	if w.busy {
		return ErrWorkerBusy
	}
	return write()
}

func TestSessionFileIsWrittenByPiOrWhileItCannot(t *testing.T) {
	worker := &namingWorker{}
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
	written := 0
	write := func() error { written++; return nil }

	// Without a pi: pi-web writes, and none starts meanwhile.
	started := make(chan error, 1)
	err := m.NameSession(t.Context(), "a", "one", func() error {
		go func() { started <- m.EnsureWorker(context.Background(), "a", "/a") }()
		select {
		case <-started:
			t.Error("a pi started during the write")
		case <-time.After(50 * time.Millisecond):
		}
		return write()
	})
	if err != nil || written != 1 {
		t.Fatalf("without a pi: %v, %d writes", err, written)
	}
	if err := <-started; err != nil {
		t.Fatal(err)
	}

	if err := m.NameSession(t.Context(), "a", "two", write); err != nil || written != 1 || len(worker.names) != 1 {
		t.Fatalf("with a pi: %v, %d writes, pi got %q", err, written, worker.names)
	}
	if err := m.WriteToSession("a", write); err != nil || written != 2 {
		t.Fatalf("idle pi: %v, %d writes", err, written)
	}
	worker.busy = true
	if err := m.WriteToSession("a", write); !errors.Is(err, ErrWorkerBusy) || written != 2 {
		t.Fatalf("busy pi: %v, %d writes", err, written)
	}
	if err := m.Send(t.Context(), "a", "/a", chat.Request{Message: "hi"}); err != nil {
		t.Fatal(err)
	}
}
