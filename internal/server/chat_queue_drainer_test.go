package server

import (
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chatqueue"
	"pi-web/internal/rpc"
	"pi-web/internal/workers"
)

func newDrainerServer(t *testing.T, sender ChatSender) (*Server, *queueDrainer, string) {
	t.Helper()
	db := newQueueTestDB(t)
	s := &Server{
		sessionsDir: t.TempDir(),
		db:          db,
		chatQueue:   chatqueue.NewStore(db),
		chatSender:  sender,
	}
	d := newQueueDrainer(s)
	s.queueDrainer = d
	id := writeQueueTestSession(t, s.sessionsDir)
	return s, d, id
}

func TestDrainerDispatchesNextItem(t *testing.T) {
	fake := &fakeSender{sendCh: make(chan struct{}, 1)}
	s, d, id := newDrainerServer(t, fake)

	if _, err := s.chatQueue.Add(id, "first prompt", "first prompt", nil, ""); err != nil {
		t.Fatalf("Add: %v", err)
	}

	d.drainSession(id)

	select {
	case <-fake.sendCh:
	case <-time.After(2 * time.Second):
		t.Fatalf("expected Send within 2s")
	}

	sentID, _, req := fake.sentInfo()
	if sentID != id {
		t.Fatalf("Send sessionID=%q want %q", sentID, id)
	}
	if req.Message != "first prompt" {
		t.Fatalf("Send message=%q want %q", req.Message, "first prompt")
	}

	// PopHead removed the item, so the queue is now empty.
	snap, _ := s.chatQueue.List(id)
	if len(snap.Items) != 0 {
		t.Fatalf("queue should be empty after dispatch, got %#v", snap.Items)
	}
}

func TestDrainerSkipsWhenPaused(t *testing.T) {
	fake := &fakeSender{sendCh: make(chan struct{}, 1)}
	s, d, id := newDrainerServer(t, fake)
	s.chatQueue.SetPaused(id, true)
	s.chatQueue.Add(id, "should not dispatch", "should not dispatch", nil, "")

	d.drainSession(id)

	select {
	case <-fake.sendCh:
		t.Fatalf("Send should not have fired while paused")
	case <-time.After(150 * time.Millisecond):
	}

	// Item is still in the queue.
	snap, _ := s.chatQueue.List(id)
	if len(snap.Items) != 1 {
		t.Fatalf("expected item to remain, got %#v", snap.Items)
	}
}

func TestDrainerSkipsWhenWorkerBusy(t *testing.T) {
	fake := &fakeSender{
		status: workers.WorkerStatus{State: workers.WorkerStateRunning},
		sendCh: make(chan struct{}, 1),
	}
	s, d, id := newDrainerServer(t, fake)
	s.chatQueue.Add(id, "wait your turn", "wait your turn", nil, "")

	d.drainSession(id)

	select {
	case <-fake.sendCh:
		t.Fatalf("Send should not fire while worker is running")
	case <-time.After(150 * time.Millisecond):
	}

	// Item must remain queued, waiting for the next idle transition.
	snap, _ := s.chatQueue.List(id)
	if len(snap.Items) != 1 {
		t.Fatalf("expected item to remain queued, got %#v", snap.Items)
	}
}

func TestDrainerDrainAllScansEveryActiveSession(t *testing.T) {
	fake := &fakeSender{sendCh: make(chan struct{}, 4)}
	s, d, id := newDrainerServer(t, fake)
	// Same session, two items. drainAll calls drainSession once, which pops
	// one item; the next idle kick handles the rest.
	s.chatQueue.Add(id, "alpha", "alpha", nil, "")
	s.chatQueue.Add(id, "beta", "beta", nil, "")

	d.drainAll()
	select {
	case <-fake.sendCh:
	case <-time.After(2 * time.Second):
		t.Fatalf("expected first Send")
	}

	// Second item still queued (waiting for next idle).
	snap, _ := s.chatQueue.List(id)
	if len(snap.Items) != 1 || snap.Items[0].Message != "beta" {
		t.Fatalf("after first drain, queue should hold beta: %#v", snap.Items)
	}
}

func TestDrainerKickIsNonBlocking(t *testing.T) {
	d := newQueueDrainer(&Server{})
	var wg sync.WaitGroup
	for i := 0; i < 200; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			d.kick("any")
		}()
	}
	done := make(chan struct{})
	go func() {
		wg.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatalf("kick should never block")
	}
}

// The sweeper and the drainer's tick are not running here: only the run event
// can wake the drainer.
func TestRunEventsWakeTheDrainerWhenTheRunSettles(t *testing.T) {
	fake := &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m"}}
	s, d, id := newDrainerServer(t, fake)
	s.lastKnown = make(map[string]struct{})

	s.BroadcastRunEvent(id, rpc.RunEvent{State: rpc.RunStateRunning})
	if len(d.kickCh) != 0 {
		t.Fatal("a starting run must not wake the drainer")
	}

	fake.status.State = workers.WorkerStateIdle
	s.BroadcastRunEvent(id, rpc.RunEvent{State: rpc.RunStateIdle})
	select {
	case kicked := <-d.kickCh:
		if kicked != id {
			t.Fatalf("kicked %q, want %q", kicked, id)
		}
	default:
		t.Fatal("a settled run must wake the drainer")
	}
}

func TestDrainerLooksAgainAfterDispatch(t *testing.T) {
	fake := &fakeSender{sendCh: make(chan struct{}, 2)}
	s, d, id := newDrainerServer(t, fake)
	s.chatQueue.Add(id, "alpha", "alpha", nil, "")

	d.drainSession(id)

	select {
	case <-d.kickCh:
	case <-time.After(2 * time.Second):
		t.Fatal("expected a wake-up once the item was handed over")
	}
	if d.isDispatching(id) {
		t.Fatal("still dispatching: the wake-up would be skipped")
	}
}

// A run that writes nothing until its end has no file change to announce it:
// only its run events tell the sidebars that it started and ended.
func TestRunEventsAnnounceASilentRunToEveryTab(t *testing.T) {
	fake := &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateRunning}}
	s, _, id := newDrainerServer(t, fake)
	s.lastKnown = make(map[string]struct{})
	client := s.addClient(globalSessID)
	defer s.removeClient(client)

	expectDelta := func(running string) {
		t.Helper()
		select {
		case msg := <-client.ch:
			if !strings.HasPrefix(msg, "event: status-delta\n") || !strings.Contains(msg, `"running":`+running) {
				t.Fatalf("got %q, want a status-delta with running %s", msg, running)
			}
		default:
			t.Fatalf("no status-delta with running %s", running)
		}
	}
	s.BroadcastRunEvent(id, rpc.RunEvent{State: rpc.RunStateRunning})
	expectDelta("true")
	fake.status.State = workers.WorkerStateIdle
	s.BroadcastRunEvent(id, rpc.RunEvent{State: rpc.RunStateIdle})
	expectDelta("false")
}
