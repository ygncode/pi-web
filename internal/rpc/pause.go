package rpc

import (
	"context"
	"encoding/json"
	"time"
)

const pauseAbortTimeout = 30 * time.Second

// StopWhenSafe ends the run when no tool is running: now, or at the end of the step. pi
// ends a step with turn_end, once the results of all its tools are in the session, and
// then asks the model. The abort hits only that answer, which pi leaves out afterwards.
// A tool that pi has not begun when it gets the abort is not run.
//
// It may be called again and again. With false the run goes on. isStopping says whether an
// abort is on its way already.
func (w *piRPCWorker) StopWhenSafe(stop bool) (isStopping bool) {
	w.mu.Lock()
	wasStopping := w.pauseAborted
	w.pauseWanted = stop
	isSafe := stop && w.runActive && !w.toolsRunning
	w.pauseAborted = isSafe || (stop && wasStopping)
	w.mu.Unlock()
	if isSafe {
		go w.abortForPause()
	}
	return wasStopping || isSafe
}

func (w *piRPCWorker) abortForPause() {
	ctx, cancel := context.WithTimeout(context.Background(), pauseAbortTimeout)
	defer cancel()
	_, _ = w.sendAndAwait(ctx, BuildAbortCommand(w.nextID())) // asked again while the pause lasts
}

// noteStepForPause is called with each line that begins or ends a step or a run.
func (w *piRPCWorker) noteStepForPause(eventType, line string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	switch eventType {
	case "tool_execution_start":
		w.toolsRunning = true
	case "turn_end":
		w.toolsRunning = false
		var end struct {
			ToolResults []json.RawMessage `json:"toolResults"`
		}
		_ = json.Unmarshal([]byte(line), &end)
		// Without tools it was the last answer, and the run ends by itself.
		if w.pauseWanted && len(end.ToolResults) > 0 {
			w.pauseAborted = true
			go w.abortForPause()
		}
	case "agent_settled":
		w.toolsRunning, w.pauseWanted, w.pauseAborted = false, false, false
	}
}
