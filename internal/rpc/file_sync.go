package rpc

import (
	"bufio"
	"context"
	"encoding/json"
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

// fileIsSynced reports whether the session file still matches what the worker
// last loaded or wrote. set_model and set_thinking_level append an entry of
// the worker's own; when the file was in sync before, it still is afterwards.
// Treating that entry as an outside change would reload the session, and pi
// resets a session without messages to the default model on reload, undoing
// the switch the user just made.
func (w *piRPCWorker) fileIsSynced() bool {
	current := statSessionFile(w.sessionPath)
	w.mu.Lock()
	defer w.mu.Unlock()
	return current == w.syncedFile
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

// pi restores a session's model when it loads the file, but a provider an
// extension registers as a Provider object (claude-code, pi-ai's faux) only
// counts as authenticated once an async availability check finishes, and
// pi does not wait for it. Sometimes the reloaded session therefore comes up
// with no usable model ("unknown"), and the next prompt fails with "No API
// key found". After a switch_session, poll set_model for the model the
// session used until the provider is ready.
const modelRestoreTimeout = 10 * time.Second
const modelRestorePoll = 100 * time.Millisecond

func (w *piRPCWorker) restoreModelIfLost(ctx context.Context) {
	w.mu.Lock()
	needed := w.modelCheckNeeded
	w.modelCheckNeeded = false
	previousProvider, previousModel := w.currentProvider, w.currentModel
	w.mu.Unlock()
	if !needed {
		return
	}
	state, err := w.GetState(ctx)
	if err != nil || (state.ModelProvider != "" && state.ModelProvider != "unknown") {
		return
	}
	provider, modelID := lastSessionModel(w.sessionPath)
	if provider == "" || provider == "unknown" {
		provider, modelID = previousProvider, previousModel
	}
	if provider == "" || provider == "unknown" || modelID == "" {
		return
	}
	deadline := time.Now().Add(modelRestoreTimeout)
	for {
		if err := w.SetModel(ctx, provider, modelID); err == nil {
			return
		}
		if time.Now().After(deadline) {
			return
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(modelRestorePoll):
		}
	}
}

// lastSessionModel is the model the session last used, as pi restores it:
// the latest model_change, else the latest assistant message's model.
func lastSessionModel(path string) (provider, modelID string) {
	f, err := os.Open(path)
	if err != nil {
		return "", ""
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	sc.Buffer(make([]byte, 0, 64*1024), 256*1024*1024)
	for sc.Scan() {
		var entry struct {
			Type     string `json:"type"`
			Provider string `json:"provider"`
			ModelID  string `json:"modelId"`
			Message  struct {
				Role     string `json:"role"`
				Provider string `json:"provider"`
				Model    string `json:"model"`
			} `json:"message"`
		}
		if json.Unmarshal(sc.Bytes(), &entry) != nil {
			continue
		}
		switch {
		case entry.Type == "model_change" && entry.Provider != "":
			provider, modelID = entry.Provider, entry.ModelID
		case entry.Type == "message" && entry.Message.Role == "assistant" && entry.Message.Provider != "":
			provider, modelID = entry.Message.Provider, entry.Message.Model
		}
	}
	return provider, modelID
}
