package rpc

import (
	"context"
	"encoding/json"
	"testing"
	"testing/synctest"
	"time"

	"pi-web/internal/workers"
)

// The ten minutes until a worker is closed count from the end of its work, however long
// that took.
func TestAnIdleWorkerIsClosedTenMinutesAfterItsWork(t *testing.T) {
	const work = 30 * time.Minute
	events := func(start, end string) func(*piRPCWorker) {
		return func(w *piRPCWorker) {
			w.handleRPCLine(start)
			time.Sleep(work)
			w.handleRPCLine(end)
		}
	}
	for name, do := range map[string]func(*piRPCWorker){
		"a response": events(`{"type":"agent_start"}`, `{"type":"agent_settled"}`),
		"a compaction that an extension asked for": events(
			`{"type":"compaction_start","reason":"manual"}`, `{"type":"compaction_end","reason":"manual","result":{}}`),
		"a compaction": func(w *piRPCWorker) { _, _ = w.Compact(context.Background(), "") },
		"a shell command": func(w *piRPCWorker) {
			w.Bash(context.Background(), workers.BashCommand{Command: "make", State: workers.BashRunning})
		},
	} {
		t.Run(name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				closed := make(chan struct{})
				w := &piRPCWorker{
					status:  workers.WorkerStatus{State: workers.WorkerStateIdle},
					pending: make(map[string]chan response),
				}
				w.stdin = &lateAnswers{worker: w, work: work, closeTrackingWriter: closeTrackingWriter{closed: closed}}
				w.touch()
				manager := workers.NewManager(func(string, string) (workers.ChatWorker, error) { return w, nil })
				defer manager.Close()
				if err := manager.EnsureWorker(context.Background(), "s", "unused"); err != nil {
					t.Fatal(err)
				}
				isClosed := func() bool {
					synctest.Wait()
					select {
					case <-closed:
						return true
					default:
						return false
					}
				}

				before := time.Now()
				do(w)
				if took := time.Since(before); took < work {
					t.Fatalf("it took only %v", took)
				}
				time.Sleep(9 * time.Minute)
				if isClosed() {
					t.Fatal("closed within ten minutes after its work")
				}
				time.Sleep(4 * time.Minute)
				if !isClosed() {
					t.Fatal("still there long after its work")
				}
			})
		})
	}
}

// lateAnswers answers every command after the time work.
type lateAnswers struct {
	closeTrackingWriter
	worker *piRPCWorker
	work   time.Duration
}

func (p *lateAnswers) Write(line []byte) (int, error) {
	var command struct{ ID, Type string }
	if err := json.Unmarshal(line, &command); err != nil {
		return 0, err
	}
	answer, _ := json.Marshal(map[string]any{"type": "response", "id": command.ID, "command": command.Type, "success": true, "data": map[string]any{}})
	time.AfterFunc(p.work, func() { p.worker.handleRPCLine(string(answer)) })
	return len(line), nil
}
