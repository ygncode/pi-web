package rpc

import (
	"context"

	"pi-web/internal/workers"
)

// SetSessionName lets pi write the name, also during a response: only pi knows which
// entry is the last one then.
func (w *piRPCWorker) SetSessionName(ctx context.Context, name string) error {
	w.touch()
	w.treeMu.Lock()
	defer w.treeMu.Unlock()
	w.fileMu.Lock()
	defer w.fileMu.Unlock()
	if !w.isBusy() {
		if err := w.syncIfFileChanged(ctx); err != nil {
			return err
		}
	}
	fileWasSynced := w.fileIsSynced()
	id := w.nextID()
	_, err := w.sendAndAwait(ctx, map[string]any{"id": id, "type": "set_session_name", "name": name})
	if err == nil && fileWasSynced {
		w.markSynced()
	}
	return err
}

// WhileIdle calls write while pi has nothing to write to the session, and keeps new
// messages and commands from it until write is over. pi loads the file again before the
// next one.
func (w *piRPCWorker) WhileIdle(write func() error) error {
	w.treeMu.Lock()
	defer w.treeMu.Unlock()
	w.fileMu.Lock()
	defer w.fileMu.Unlock()
	if w.isBusy() {
		return workers.ErrWorkerBusy
	}
	return write()
}

func (w *piRPCWorker) isBusy() bool {
	w.mu.Lock()
	defer w.mu.Unlock()
	return w.respondingLocked() || w.bashRunningLocked() || w.compactionRunningLocked()
}
