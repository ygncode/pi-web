package workers

import (
	"context"
	"testing"
	"time"

	"pi-web/internal/chat"
)

type jobWorker struct {
	reapableWorker
	hasJob    bool
	announced int
}

func (w *jobWorker) RunsBackgroundJob() bool { return w.hasJob }
func (w *jobWorker) PID() int                { return 1 }
func (w *jobWorker) StartedAt() time.Time    { return time.Time{} }
func (w *jobWorker) AnnounceIdle()           { w.announced++ }

func TestABackgroundJobKeepsAnIdleWorkerForAtMostTwoHours(t *testing.T) {
	for name, tc := range map[string]struct {
		idle           time.Duration
		hasJob         bool
		closed, isLeft bool
	}{
		"job, one hour":          {time.Hour, true, false, false},
		"job, over two hours":    {2*time.Hour + time.Minute, true, true, true},
		"no job, eleven minutes": {11 * time.Minute, false, true, false},
		"no job, over two hours": {3 * time.Hour, false, true, false},
	} {
		t.Run(name, func(t *testing.T) {
			w := &jobWorker{reapableWorker: reapableWorker{idleFor: tc.idle}, hasJob: tc.hasJob}
			manager := NewManager(func(string, string) (ChatWorker, error) { return w, nil })
			defer manager.Close()
			send := func() {
				t.Helper()
				if err := manager.Send(context.Background(), "s", "unused", chat.Request{Message: "hi"}); err != nil {
					t.Fatal(err)
				}
			}
			send()
			if got := manager.Snapshot()[0].KeptForJob; got != tc.hasJob {
				t.Errorf("kept for a job: %v", got)
			}
			manager.reapOnce(time.Now())
			if w.closed != tc.closed {
				t.Errorf("closed: %v", w.closed)
			}
			if got := manager.Status("s").JobLeft; got != tc.isLeft || (w.announced == 1) != tc.isLeft {
				t.Errorf("left a job: %v, announced %d times", got, w.announced)
			}
			send()
			if manager.Status("s").JobLeft {
				t.Error("still says so after the next message")
			}
		})
	}
}

// Between the end of a job and the run that it starts, pi has neither.
func TestAWorkerIsNotClosedRightAfterItsJobEnded(t *testing.T) {
	w := &jobWorker{reapableWorker: reapableWorker{idleFor: time.Hour}, hasJob: true}
	manager := NewManager(func(string, string) (ChatWorker, error) { return w, nil })
	defer manager.Close()
	if err := manager.EnsureWorker(context.Background(), "s", "unused"); err != nil {
		t.Fatal(err)
	}
	manager.reapOnce(time.Now())
	w.hasJob = false
	if manager.reapOnce(time.Now()); w.closed {
		t.Fatal("closed right after the job")
	}
	if manager.reapOnce(time.Now()); !w.closed {
		t.Fatal("still there one round later")
	}
	if manager.Status("s").JobLeft {
		t.Error("says that a job is left, but it had ended")
	}
}
