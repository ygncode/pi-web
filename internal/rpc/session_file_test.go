package rpc

import (
	"errors"
	"os"
	"path/filepath"
	"slices"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

func TestWhileIdleKeepsPiFromWriting(t *testing.T) {
	path := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	w, sent := recordingWorker(t, path)
	w.markSynced()
	ended := make(chan error, 2)
	if err := w.WhileIdle(func() error {
		go func() { ended <- w.Prompt(t.Context(), chat.Request{Message: "hi"}) }()
		go func() { ended <- w.SetThinkingLevel(t.Context(), "high") }()
		time.Sleep(50 * time.Millisecond)
		if got := sent(); len(got) != 0 {
			t.Errorf("pi was given %q during the write", got)
		}
		return os.WriteFile(path, []byte(`{"type":"session","id":"s"}`+"\n"+`{"type":"label","id":"l"}`+"\n"), 0o644)
	}); err != nil {
		t.Fatal(err)
	}
	for range 2 {
		if err := <-ended; err != nil {
			t.Fatal(err)
		}
	}
	// pi loads the file again before the message, so that it knows the new line.
	got := sent()
	if load, prompt := slices.Index(got, "switch_session"), slices.Index(got, "prompt"); load < 0 || load > prompt {
		t.Fatalf("pi was given %q", got)
	}

	w.mu.Lock()
	w.status.State = workers.WorkerStateRunning
	w.mu.Unlock()
	if err := w.WhileIdle(func() error { t.Error("written during a response"); return nil }); !errors.Is(err, workers.ErrWorkerBusy) {
		t.Fatalf("during a response: %v", err)
	}
	if err := w.SetSessionName(t.Context(), "A name"); err != nil {
		t.Fatal(err)
	}
	if got := sent(); got[len(got)-1] != "set_session_name" {
		t.Fatalf("pi was given %q", got)
	}
}
