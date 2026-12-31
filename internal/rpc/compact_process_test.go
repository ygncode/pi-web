package rpc

import (
	"context"
	"os"
	"path/filepath"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/rpc/rpctest"
	"pi-web/internal/workers"
)

func startRealWorker(t *testing.T) *piRPCWorker {
	t.Helper()
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s","cwd":`+"\""+t.TempDir()+"\""+`}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	worker, err := NewPiWorkerWithStream(path, WorkerSinks{})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = worker.Close() })
	return worker.(*piRPCWorker)
}

// With a real process there is a moment between killing pi and noticing that
// it has exited. A worker that still calls itself idle in that moment is
// handed the next message, which is then written to a closed pipe and lost.
// The worker must be unusable from the instant it stops its process.
func TestWorkerIsBrokenTheMomentItStopsAWedgedPi(t *testing.T) {
	for _, tc := range []struct {
		name string
		stop func(t *testing.T, w *piRPCWorker) workers.Compaction
		want workers.CompactionState
	}{
		{
			name: "the time limit expires",
			stop: func(t *testing.T, w *piRPCWorker) workers.Compaction {
				ctx, cancel := context.WithTimeout(context.Background(), 200*time.Millisecond)
				defer cancel()
				outcome, err := w.Compact(ctx, "")
				if err != nil {
					t.Fatal(err)
				}
				return outcome
			},
			want: workers.CompactionFailed,
		},
		{
			name: "the user presses stop",
			stop: func(t *testing.T, w *piRPCWorker) workers.Compaction {
				done := make(chan workers.Compaction, 1)
				go func() {
					outcome, _ := w.Compact(context.Background(), "")
					done <- outcome
				}()
				waitForPending(t, w, "req-"+w.idPrefix+"4") // after switch_session, get_state, get_state: compact
				if err := w.Abort(context.Background()); err != nil {
					t.Fatalf("abort: %v", err)
				}
				return <-done
			},
			want: workers.CompactionCancelled,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			withAbortAckTimeout(t, 200*time.Millisecond)
			prompts := rpctest.InstallWedgingPi(t)
			w := startRealWorker(t)

			outcome := tc.stop(t, w)

			if outcome.State != tc.want {
				t.Fatalf("outcome = %+v, want %s", outcome, tc.want)
			}
			// No sleep: this is the window in which the exit is not yet noticed.
			if state := w.Status().State; state != workers.WorkerStateError {
				t.Fatalf("worker state right after stopping pi = %q, want error (so the manager replaces it)", state)
			}
			if err := w.Prompt(context.Background(), chat.Request{Message: "must not be written to a dead pi"}); err == nil {
				t.Fatal("a prompt to the stopped worker was accepted")
			}
			if got := prompts(); len(got) != 0 {
				t.Fatalf("pi received %q", got)
			}
		})
	}
}
