package rpc

import (
	"context"
	"encoding/json"
	"io"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/chat"
	"pi-web/internal/rpc/rpctest"
	"pi-web/internal/workers"
)

func TestRequestIDsAreNotUsedAgainByTheNextWorker(t *testing.T) {
	rpctest.InstallWedgingPi(t)
	first, second := startRealWorker(t), startRealWorker(t)
	if a, b := first.nextID(), second.nextID(); a == b {
		t.Fatalf("both workers use %q", a)
	}
}

func TestAPromptNamesItsCopy(t *testing.T) {
	for _, tc := range []struct {
		name       string
		copyID     int64
		wantSuffix string
	}{
		{"with a copy on disk", 12, "-copy-12"},
		{"without one", 0, "req-1"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			stdin, toPi := io.Pipe()
			w := &piRPCWorker{
				sessionPath: filepath.Join(t.TempDir(), "s.jsonl"),
				stdin:       toPi,
				status:      workers.WorkerStatus{State: workers.WorkerStateRunning},
				runActive:   true,
				pending:     make(map[string]chan response),
			}
			ids := make(chan string, 1)
			go func() {
				id := readCommandID(stdin)
				ids <- id
				w.handleRPCLine(`{"id":"` + id + `","type":"response","command":"prompt","success":true,"data":{"disposition":"queued"}}`)
			}()
			if err := w.Prompt(context.Background(), chat.Request{Message: "hello", CopyID: tc.copyID}); err != nil {
				t.Fatal(err)
			}
			if id := <-ids; !strings.HasSuffix(id, tc.wantSuffix) {
				t.Fatalf("id = %q, want it to end in %q", id, tc.wantSuffix)
			}
		})
	}
}

func readCommandID(stdin io.Reader) string {
	var cmd struct{ ID string }
	_ = json.NewDecoder(stdin).Decode(&cmd)
	return cmd.ID
}
