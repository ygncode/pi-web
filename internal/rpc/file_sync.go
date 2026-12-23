package rpc

import (
	"context"
	"fmt"
	"os"
	"time"
)

type fileStamp struct {
	size    int64
	modTime time.Time
}

func statSessionFile(path string) fileStamp {
	info, err := os.Stat(path)
	if err != nil {
		return fileStamp{}
	}
	return fileStamp{size: info.Size(), modTime: info.ModTime()}
}

func (w *piRPCWorker) markSynced() {
	stamp := statSessionFile(w.sessionPath)
	w.mu.Lock()
	w.syncedFile = stamp
	w.mu.Unlock()
}

// syncIfFileChanged reloads the session into the worker (RPC switch_session
// on the same file) when the file changed since the worker last matched it.
// pi never re-reads a loaded session, so without this a prompt after a
// terminal run would be parented under the worker's stale leaf.
func (w *piRPCWorker) syncIfFileChanged(ctx context.Context) error {
	current := statSessionFile(w.sessionPath)
	w.mu.Lock()
	unchanged := current == w.syncedFile
	w.mu.Unlock()
	if unchanged {
		return nil
	}
	if err := w.switchSession(ctx); err != nil {
		return fmt.Errorf("reload session changed outside pi-web: %w", err)
	}
	w.mu.Lock()
	w.syncedFile = current
	w.mu.Unlock()
	return nil
}
