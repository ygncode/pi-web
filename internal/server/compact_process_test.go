package server

import (
	"net/http"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chatqueue"
	"pi-web/internal/rpc"
	"pi-web/internal/rpc/rpctest"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

// The whole path with real pi processes: a message sent while the session
// compacts must still be delivered when pi stops answering and has to be
// killed. The in-memory fakes cannot show this: only a real process has the
// moment between being killed and its exit being noticed, in which the queue
// drainer used to hand the message to the dead worker and lose it.
//
// Takes a little over five seconds: that is how long pi gets to answer the
// abort before it is stopped.
func TestMessageQueuedDuringCompactionSurvivesAWedgedPi(t *testing.T) {
	prompts := rpctest.InstallWedgingPi(t)
	manager := workers.NewManagerWithTTL(func(_, sessionPath string) (workers.ChatWorker, error) {
		return rpc.NewPiWorkerWithStream(sessionPath, rpc.WorkerSinks{})
	}, 0)
	t.Cleanup(func() { _ = manager.Close() })
	db := newQueueTestDB(t)
	root := t.TempDir()
	s := &Server{
		agentDir:       root,
		sessionsDir:    root,
		db:             db,
		chatQueue:      chatqueue.NewStore(db),
		chatSender:     manager,
		lastKnown:      map[string]struct{}{},
		now:            time.Now,
		compactTimeout: 300 * time.Millisecond,
	}
	s.queueDrainer = newQueueDrainer(s)
	s.queueDrainer.tickPeriod = 50 * time.Millisecond
	s.queueDrainer.start()
	t.Cleanup(s.Shutdown)
	c := &compactServer{Server: s, id: writeQueueTestSession(t, root)}
	// The time limit above is for the compaction, not for the start of pi.
	resolved, err := sessions.ResolveByID(root, c.id)
	if err != nil {
		t.Fatal(err)
	}
	if err := manager.EnsureWorker(t.Context(), c.id, resolved.Path); err != nil {
		t.Fatal(err)
	}

	if code, body := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("compact = %d %v", code, body)
	}
	if code, body := c.chat(t, "sent while pi was wedged"); code != http.StatusAccepted || body["compacting"] != true {
		t.Fatalf("chat during the compaction = %d %v", code, body)
	}

	deadline := time.Now().Add(20 * time.Second)
	for len(prompts()) == 0 {
		if time.Now().After(deadline) {
			snap, _ := s.chatQueue.List(c.id)
			t.Fatalf("the message never reached a pi; queue = %+v, status = %+v", snap.Items, c.status(t))
		}
		time.Sleep(50 * time.Millisecond)
	}
	time.Sleep(300 * time.Millisecond)
	got := prompts()
	if len(got) != 1 || !strings.Contains(got[0], "sent while pi was wedged") {
		t.Fatalf("prompts received by pi = %q, want the message exactly once", got)
	}
	if snap, _ := s.chatQueue.List(c.id); len(snap.Items) != 0 {
		t.Fatalf("queue = %+v, want empty", snap.Items)
	}
	if outcome := c.status(t).Compaction; outcome == nil || outcome.Kind != workers.CompactionTimedOut {
		t.Fatalf("compaction outcome = %+v, want timed out", outcome)
	}
}
