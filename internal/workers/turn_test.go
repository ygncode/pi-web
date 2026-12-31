package workers

import (
	"context"
	"errors"
	"slices"
	"testing"
	"time"

	"pi-web/internal/chat"
)

// orderWorker records what it is given. Its commands never end by themselves.
type orderWorker struct{ recordingWorker }

func (w *orderWorker) Prompt(ctx context.Context, req chat.Request) error {
	return HandOver(ctx, func() error { return w.recordingWorker.Prompt(ctx, req) })
}

func (w *orderWorker) Bash(ctx context.Context, command BashCommand) BashCommand {
	_ = HandOver(ctx, func() error {
		return w.recordingWorker.Prompt(ctx, chat.Request{Message: "!" + command.Command})
	})
	<-ctx.Done()
	command.State = BashCancelled
	return command
}

func (w *orderWorker) got() []string {
	w.mu.Lock()
	defer w.mu.Unlock()
	return slices.Clone(w.sent)
}

// start takes the places in line in the given order, and runs the last one first.
func startInLine(t *testing.T, m *Manager, texts []string) (ended chan error) {
	t.Helper()
	ended = make(chan error, len(texts))
	var runs []func()
	for _, text := range texts {
		if text[0] == '!' {
			_, run, err := m.StartBash("a", "/a", BashCommand{Command: text[1:]})
			if err != nil {
				t.Fatal(err)
			}
			runs = append(runs, func() { run(t.Context()) })
			continue
		}
		send, err := m.StartSend("a", "/a", chat.Request{Message: text})
		if err != nil {
			t.Fatal(err)
		}
		runs = append(runs, func() { ended <- send(t.Context(), nil) })
	}
	for _, run := range slices.Backward(runs) {
		go run()
		time.Sleep(time.Millisecond)
	}
	return ended
}

func waitFor(t *testing.T, what string, done func() bool) {
	t.Helper()
	for end := time.Now().Add(5 * time.Second); !done(); time.Sleep(time.Millisecond) {
		if time.Now().After(end) {
			t.Fatalf("timed out: %s", what)
		}
	}
}

func TestPiGetsThingsInTheOrderTheyArrived(t *testing.T) {
	for _, texts := range [][]string{
		{"one", "two"},
		{"!serve", "one"},
		{"one", "!serve"},
		{"one", "!serve", "two"},
		{"!serve", "one", "two", "three"},
	} {
		worker, spawn := &orderWorker{}, make(chan struct{})
		m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
			<-spawn
			return worker, nil
		}, 0)
		startInLine(t, m, texts)
		close(spawn)
		waitFor(t, "all of it reaches pi", func() bool { return len(worker.got()) == len(texts) })
		if got := worker.got(); !slices.Equal(got, texts) {
			t.Errorf("pi got %q, want %q", got, texts)
		}
		m.StopBash("a", "")
		waitFor(t, "the line is empty", func() bool { m.mu.Lock(); defer m.mu.Unlock(); return len(m.line) == 0 })
	}
}

type keepTexts struct{ kept *[]string }

func (k keepTexts) Keep(requests []chat.Request) {
	for _, request := range requests {
		*k.kept = append(*k.kept, request.Message)
	}
}

func (k keepTexts) KeepUnsure(chat.Request) func(bool) { panic("pi has none of them") }

func TestStopHoldsBackWhatPiHasNotGot(t *testing.T) {
	worker, spawn := &orderWorker{}, make(chan struct{})
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		<-spawn
		return worker, nil
	}, 0)
	ended := startInLine(t, m, []string{"one", "!serve", "two"})
	var kept []string
	if err := m.AbortTakingSteers(t.Context(), "a", keepTexts{&kept}); err != nil {
		t.Fatal(err)
	}
	for range 2 {
		if err := <-ended; !errors.Is(err, ErrStartStopped) {
			t.Fatalf("send = %v", err)
		}
	}
	close(spawn)
	if !slices.Equal(kept, []string{"one", "two"}) {
		t.Fatalf("Stop gave back %q", kept)
	}
	if err := m.Send(t.Context(), "a", "/a", chat.Request{Message: "next"}); err != nil {
		t.Fatal(err)
	}
	if got := worker.got(); !slices.Equal(got, []string{"next"}) {
		t.Fatalf("pi got %q", got)
	}
}

func TestAStartThatFailsSaysThatPiHasNothing(t *testing.T) {
	broken := errors.New("broken")
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return nil, broken }, 0)
	ended := startInLine(t, m, []string{"one", "two"})
	for range 2 {
		var notHandedOver *NotHandedOver
		if err := <-ended; !errors.As(err, &notHandedOver) || !errors.Is(err, broken) {
			t.Fatalf("send = %v", err)
		}
	}
}

// As when pi-web is stopped: all of them give up at the same moment.
func TestUnsentMessagesAreKeptInTheOrderTheyArrived(t *testing.T) {
	want := []string{"0", "1", "2", "3", "4", "5"}
	for range 20 {
		spawn := make(chan struct{})
		m := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
			<-spawn
			return nil, errors.New("too late")
		}, 0)
		ctx, shutDown := context.WithCancel(t.Context())
		kept, ended := make(chan string, len(want)), make(chan error, len(want))
		for _, text := range want {
			send, err := m.StartSend("a", "/a", chat.Request{Message: text})
			if err != nil {
				t.Fatal(err)
			}
			go func() { ended <- send(ctx, func(error) { kept <- text }) }()
		}
		shutDown()
		for range want {
			<-ended
		}
		close(spawn)
		close(kept)
		if got := slices.Collect(func(yield func(string) bool) {
			for text := range kept {
				if !yield(text) {
					return
				}
			}
		}); !slices.Equal(got, want) {
			t.Fatalf("kept %q, want %q", got, want)
		}
	}
}
