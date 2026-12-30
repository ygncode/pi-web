package rpc

import (
	"time"

	"pi-web/internal/workers"
)

// noteSourceLocked is called for each message that pi is given. Of a run with messages
// from several places nobody can tell which one a command belongs to.
func (w *piRPCWorker) noteSourceLocked(source string, startsRun bool) {
	if startsRun {
		w.runSource, w.runSince, w.runMessages = source, time.Now(), 0
	} else if source != w.runSource {
		w.runSource = ""
	}
	w.runMessages++
}

// noteUserMessageSourceLocked is called for each user message that pi begins with. One
// more than pi was given here is from an extension, such as a chat bridge.
func (w *piRPCWorker) noteUserMessageSourceLocked() {
	w.runMessages--
	if w.runMessages < 0 {
		w.runSource = ""
	}
}

// RunSource implements workers.RunSources. A run that an extension started has no
// source: agent_settled and a handled message clear it.
func (w *piRPCWorker) RunSource() (workers.RunSource, bool) {
	w.mu.Lock()
	defer w.mu.Unlock()
	if !w.runActive || w.runSource == "" {
		return workers.RunSource{}, false
	}
	return workers.RunSource{PID: w.cmd.Process.Pid, Source: w.runSource, Since: w.runSince}, true
}
