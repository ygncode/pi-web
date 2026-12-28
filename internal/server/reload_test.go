package server

import (
	"net/http"
	"testing"
)

// The text "/reload" must never reach the model. It starts pi again instead.
func TestReloadCommandNeverReachesTheModel(t *testing.T) {
	c := newCompactServer(t)
	c.chat(t, "hello")
	eventually(t, "the first message", func() bool { return len(c.pi.seenPrompts()) == 1 })

	c.pi.setRunning(true)
	if code, body := c.chat(t, "/reload"); code != http.StatusConflict || body["reason"] != "running" {
		t.Fatalf("during a run: %d %v", code, body)
	}
	c.post(t, "/api/chat/queue", `{"message":"/reload"}`)
	if got := c.spawned.Load(); got != 1 {
		t.Fatalf("pi was started %d times during a run, want 1", got)
	}
	c.pi.setRunning(false)
	eventually(t, "the queued /reload", func() bool { return c.spawned.Load() == 2 })

	eventually(t, "a typed /reload", func() bool {
		code, body := c.chat(t, " /reload ")
		return code == http.StatusOK && body["status"] == "reloaded"
	})
	if got := c.spawned.Load(); got != 3 {
		t.Fatalf("pi was started %d times, want 3", got)
	}
	if got := c.pi.seenPrompts(); len(got) != 1 {
		t.Fatalf("the model received %q", got)
	}
}
