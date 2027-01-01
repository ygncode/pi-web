package workers

import (
	"context"
	"errors"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/chat"
)

// leavingWorker has something to do if it is busy.
type leavingWorker struct {
	ChatWorker
	busy     bool
	left     chan struct{}
	isClosed atomic.Bool
}

func newLeavingWorker(busy bool) *leavingWorker {
	return &leavingWorker{busy: busy, left: make(chan struct{})}
}

func (w *leavingWorker) Leave() bool {
	if w.busy {
		close(w.left)
	}
	return w.busy
}
func (w *leavingWorker) Status() WorkerStatus {
	if w.busy {
		return WorkerStatus{State: WorkerStateRunning}
	}
	return WorkerStatus{State: WorkerStateIdle}
}
func (w *leavingWorker) Close() error { w.isClosed.Store(true); return nil }
func (w *leavingWorker) Bash(ctx context.Context, command BashCommand) BashCommand {
	select {
	case <-w.left: // as when nobody can ask pi any more
	case <-ctx.Done():
	}
	command.State = BashFailed
	return command
}
func (w *leavingWorker) Compact(context.Context, string) (Compaction, error) {
	<-w.left
	return Compaction{State: CompactionFailed}, nil
}

func managerOf(t *testing.T, worker ChatWorker) *Manager {
	t.Helper()
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return worker, nil }, 0)
	if err := m.EnsureWorker(t.Context(), "s", "/s"); err != nil {
		t.Fatal(err)
	}
	return m
}

func TestWhatRunsGoesOnWithoutPiWeb(t *testing.T) {
	busy := newLeavingWorker(true)
	m := managerOf(t, busy)
	m.Leave()
	if state := m.Status("s").State; state != WorkerStateRunning {
		t.Errorf("shown as %q: somebody would be told that it has ended", state)
	}
	// Neither a second pi nor pi-web itself may write to the session now.
	if err := m.Send(t.Context(), "s", "/s", chat.Request{Message: "late"}); !errors.Is(err, ErrEnding) {
		t.Errorf("a message: %v", err)
	}
	wrote := false
	write := func() error { wrote = true; return nil }
	if err := m.WriteToSession("s", write); err == nil || wrote {
		t.Errorf("pi-web wrote beside pi: %v", err)
	}
	if err := m.NameSession(t.Context(), "s", "name", write); err == nil || wrote {
		t.Errorf("pi-web wrote a name beside pi: %v", err)
	}
	if err := m.Close(); err != nil || busy.isClosed.Load() {
		t.Errorf("ended: %v", err)
	}
}

func TestNoPiStartsBeforeItIsKnownWhatRuns(t *testing.T) {
	var started atomic.Int32
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) { started.Add(1); return newLeavingWorker(false), nil }, 0)
	release := m.HoldStarts()
	over := make(chan error, 2)
	go func() { over <- m.EnsureWorker(t.Context(), "taken over", "/a") }()
	go func() { over <- m.EnsureWorker(t.Context(), "new", "/b") }()
	time.Sleep(50 * time.Millisecond)
	if n := started.Load(); n != 0 {
		t.Fatalf("%d pis started", n)
	}
	m.Expect([]string{"taken over"})
	kept := newLeavingWorker(true)
	m.Adopt("taken over", Adoption{Worker: kept})
	release()
	for range 2 {
		if err := <-over; err != nil {
			t.Error(err)
		}
	}
	if n := started.Load(); n != 1 || m.workers["taken over"] != ChatWorker(kept) {
		t.Errorf("%d pis started, %v", n, m.workers)
	}
}

func TestStartsWaitForEverybodyWhoHoldsThem(t *testing.T) {
	var started atomic.Int32
	m := NewManagerWithTTL(func(string, string) (ChatWorker, error) { started.Add(1); return newLeavingWorker(false), nil }, 0)
	first, second := m.HoldStarts(), m.HoldStarts()
	over := make(chan error, 1)
	go func() { over <- m.EnsureWorker(t.Context(), "s", "/s") }()
	first()
	first() // twice counts once
	time.Sleep(50 * time.Millisecond)
	if n := started.Load(); n != 0 {
		t.Fatalf("%d pis started", n)
	}
	second()
	if err := <-over; err != nil || started.Load() != 1 {
		t.Errorf("%d started, %v", started.Load(), err)
	}
}

func TestWhatIsIdleEndsWithPiWeb(t *testing.T) {
	idle := newLeavingWorker(false)
	m := managerOf(t, idle)
	m.Leave()
	if state := m.Status("s").State; state != WorkerStateIdle {
		t.Errorf("shown as %q", state)
	}
	if err := m.Close(); err != nil || !idle.isClosed.Load() {
		t.Errorf("goes on: %v", err)
	}
}

func TestACommandThatGoesOnHasNotFailed(t *testing.T) {
	m := managerOf(t, newLeavingWorker(true))
	_, run, err := m.StartBash("s", "/s", BashCommand{Command: "make"})
	if err != nil {
		t.Fatal(err)
	}
	outcome := make(chan BashCommand)
	go func() { outcome <- run(context.Background()) }()
	time.Sleep(20 * time.Millisecond)
	m.Leave()
	if got := <-outcome; got.State != BashRunning {
		t.Errorf("%+v", got)
	}
	if status := m.Status("s"); len(status.Bash) != 0 {
		t.Errorf("%+v", status.Bash)
	}
}

func TestACompactionThatGoesOnHasNotFailed(t *testing.T) {
	worker := newLeavingWorker(false)
	m := managerOf(t, worker)
	run, err := m.StartCompaction("s", "/s", "")
	if err != nil {
		t.Fatal(err)
	}
	worker.busy = true
	outcome := make(chan Compaction)
	go func() { outcome <- run(context.Background()) }()
	time.Sleep(20 * time.Millisecond)
	m.Leave()
	if got := <-outcome; got.State != CompactionRunning {
		t.Errorf("%+v", got)
	}
}
