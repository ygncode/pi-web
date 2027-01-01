package rpc

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"time"

	"pi-web/internal/workers"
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
	if err := w.reload(ctx); err != nil {
		return fmt.Errorf("reload session changed outside pi-web: %w", err)
	}
	return nil
}

func (w *piRPCWorker) reload(ctx context.Context) error {
	loaded := statSessionFile(w.sessionPath)
	if err := w.switchSession(ctx); err != nil {
		return err
	}
	w.mu.Lock()
	w.syncedFile = loaded
	w.mu.Unlock()
	return nil
}

// pi restores a session's model when it loads the file, but a provider an
// extension registers as a Provider object (claude-code, pi-ai's faux) only
// counts as authenticated once an async availability check finishes. The
// reloaded session comes up with no usable model ("unknown"), and the next
// prompt fails with "No API key found", in two cases:
//   - The check is late. set_model works as soon as it is done, so poll it.
//   - The check failed, for example because the program it asks did not answer
//     well once. pi checks again only when it loads the session, so reload it.
const (
	modelRestoreTimeout = 10 * time.Second
	modelRestorePoll    = 100 * time.Millisecond
	modelReloadAfter    = 2 * time.Second
)

// restoreModelIfLost returns an error when the session has no usable model after all.
func (w *piRPCWorker) restoreModelIfLost(ctx context.Context) error {
	w.mu.Lock()
	needed := w.modelCheckNeeded
	w.modelCheckNeeded = false
	previousProvider, previousModel := w.currentProvider, w.currentModel
	w.mu.Unlock()
	if !needed {
		return nil
	}
	state, err := w.GetState(ctx)
	if err != nil || (state.ModelProvider != "" && state.ModelProvider != "unknown") {
		return nil
	}
	provider, modelID := lastSessionModel(w.sessionPath)
	if provider == "" || provider == "unknown" {
		provider, modelID = previousProvider, previousModel
	}
	if provider == "" || provider == "unknown" || modelID == "" {
		return nil
	}
	deadline := time.Now().Add(modelRestoreTimeout)
	reloadAt := time.Now().Add(modelReloadAfter)
	for {
		reloadNow := time.Now().After(reloadAt) && !w.shellCommandRuns()
		if reloadNow {
			reloadAt = time.Now().Add(modelReloadAfter)
		}
		if ready, err := w.tryModel(ctx, provider, modelID, reloadNow); ready || err != nil {
			return err
		}
		if time.Now().After(deadline) {
			w.mu.Lock()
			w.modelCheckNeeded = true
			w.mu.Unlock()
			return w.modelLostError(provider, modelID)
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(modelRestorePoll):
		}
	}
}

// tryModel reports whether the session has a usable model. That can be another one,
// which the user picked during the wait: holding fileMu keeps his choice from coming
// between the check and the commands that would undo it.
func (w *piRPCWorker) tryModel(ctx context.Context, provider, modelID string, reloadFirst bool) (bool, error) {
	w.fileMu.Lock()
	defer w.fileMu.Unlock()
	if w.hasUsableModel(ctx) {
		return true, nil
	}
	if reloadFirst {
		err := w.reload(ctx)
		w.mu.Lock()
		w.modelCheckNeeded = false
		w.mu.Unlock()
		if err != nil || w.hasUsableModel(ctx) {
			return true, err
		}
	}
	return w.setModelHoldingFile(ctx, provider, modelID) == nil, nil
}

func (w *piRPCWorker) hasUsableModel(ctx context.Context) bool {
	state, err := w.GetState(ctx)
	return err == nil && state.ModelProvider != "" && state.ModelProvider != "unknown"
}

// modelLostError tells why the session has no model. pi's own answer to a prompt
// would be "No API key found", whatever the reason.
func (w *piRPCWorker) modelLostError(provider, modelID string) error {
	problem := fmt.Sprintf("pi cannot use the model %s/%s: its provider %q is not ready", provider, modelID, provider)
	words := problem + ". Check that you are logged in to it. If it needs a program, such as claude, that must be in a folder of the PATH in ~/.config/pi-web/env; restart pi-web after a change there. To see whether an extension failed to load, start pi in a terminal."
	if w.stderrBuf != nil {
		for line := range strings.Lines(w.stderrBuf.String()) {
			if _, failure, found := strings.Cut(line, "Failed to load extension "); found {
				words = problem + ", and pi failed to load the extension " + strings.TrimSpace(failure)
			}
		}
	}
	return &workers.PiError{Problem: problem, Words: words}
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
