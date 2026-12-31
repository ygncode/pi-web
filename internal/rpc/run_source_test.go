package rpc

import (
	"os"
	"os/exec"
	"testing"

	"pi-web/internal/workers"
)

func TestRunSource(t *testing.T) {
	const user = `{"type":"message_end","message":{"role":"user","content":"hi"}}`
	for _, tc := range []struct {
		name string
		do   func(w *piRPCWorker)
		want string
	}{
		{"one message", func(w *piRPCWorker) { w.handleRPCLine(user) }, "this"},
		{"a second one from there", func(w *piRPCWorker) {
			w.handleRPCLine(user)
			w.noteSourceLocked("this", false)
			w.handleRPCLine(user)
		}, "this"},
		{"a second one from elsewhere", func(w *piRPCWorker) { w.noteSourceLocked("website:x", false) }, ""},
		{"and back", func(w *piRPCWorker) { w.noteSourceLocked("website:x", false); w.noteSourceLocked("this", false) }, ""},
		{"one from an extension", func(w *piRPCWorker) { w.handleRPCLine(user); w.handleRPCLine(user) }, ""},
		{"the run is over", func(w *piRPCWorker) { w.handleRPCLine(`{"type":"agent_settled"}`) }, ""},
		{"a run that an extension starts", func(w *piRPCWorker) {
			w.handleRPCLine(`{"type":"agent_settled"}`)
			w.handleRPCLine(`{"type":"agent_start"}`)
			w.handleRPCLine(user)
		}, ""},
	} {
		w := &piRPCWorker{pending: make(map[string]chan response), cmd: &exec.Cmd{Process: &os.Process{Pid: 7}}}
		w.status.State = workers.WorkerStateRunning
		w.noteSourceLocked("this", true)
		w.handleRPCLine(`{"type":"agent_start"}`)
		tc.do(w)
		run, ok := w.RunSource()
		if run.Source != tc.want || ok != (tc.want != "") || (ok && run.PID != 7) {
			t.Errorf("%s: %+v %v", tc.name, run, ok)
		}
	}
}
