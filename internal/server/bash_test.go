package server

import (
	"context"
	"net/http"
	"os"
	"path/filepath"
	"reflect"
	"testing"
	"time"

	"pi-web/internal/workers"
)

// Bash runs until it is stopped.
func (p *stubPi) Bash(ctx context.Context, command workers.BashCommand) workers.BashCommand {
	_ = workers.HandOver(ctx, func() error {
		p.mu.Lock()
		defer p.mu.Unlock()
		p.commands = append(p.commands, command.Command)
		p.bashRunning = &command
		return nil
	})
	<-ctx.Done()
	p.mu.Lock()
	p.bashRunning = nil
	p.mu.Unlock()
	command.State = workers.BashCancelled
	return command
}

func (p *stubPi) seenCommands() []string {
	p.mu.Lock()
	defer p.mu.Unlock()
	return append([]string(nil), p.commands...)
}

func TestBashRunsUntilStopped(t *testing.T) {
	for _, stopPath := range []string{"/api/bash/stop", "/api/chat/cancel"} {
		t.Run(stopPath, func(t *testing.T) {
			c := newCompactServer(t)
			if code, got := c.post(t, "/api/bash", `{"id":"browser-1","command":" npm run dev "}`); code != http.StatusAccepted {
				t.Fatalf("start = %d %v", code, got)
			}
			if id := c.status(t).LastBashID; id != "browser-1" {
				t.Fatalf("worker-status names %q", id)
			}
			if status := c.chatSender.Status(c.id); status.State != workers.WorkerStateRunning || !status.BashOnly {
				t.Fatalf("status = %+v", status)
			}
			eventually(t, "the command runs", func() bool { return reflect.DeepEqual(c.pi.seenCommands(), []string{"npm run dev"}) })
			if code, got := c.post(t, "/api/bash", `{"command":"ls"}`); code != http.StatusConflict || got["reason"] != "bash" {
				t.Fatalf("second command = %d %v", code, got)
			}
			if code, got := c.post(t, "/api/compact", ""); code != http.StatusConflict || got["reason"] != "running" {
				t.Fatalf("compact = %d %v", code, got)
			}
			if code, _ := c.post(t, stopPath, ""); code != http.StatusOK {
				t.Fatalf("stop = %d", code)
			}
			eventually(t, "the session is idle", func() bool { return c.chatSender.Status(c.id).State == workers.WorkerStateIdle })
		})
	}
}

func TestBashRefused(t *testing.T) {
	c := newCompactServer(t)
	if code, _ := c.post(t, "/api/bash", `{"command":"  "}`); code != http.StatusBadRequest {
		t.Errorf("empty command = %d", code)
	}
	if code, _ := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("compact = %d", code)
	}
	if code, got := c.post(t, "/api/bash", `{"command":"ls"}`); code != http.StatusConflict || got["reason"] != "compacting" {
		t.Errorf("while compacting = %d %v", code, got)
	}
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
	eventually(t, "the compaction ends", func() bool { return c.chatSender.Status(c.id).State == workers.WorkerStateIdle })

	dir := c.sessionStatusDir()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	status := `{"state":"running","updatedAt":"` + time.Now().UTC().Format(time.RFC3339) + `"}`
	if err := os.WriteFile(filepath.Join(dir, c.id), []byte(status), 0o644); err != nil {
		t.Fatal(err)
	}
	if code, got := c.post(t, "/api/bash", `{"command":"ls"}`); code != http.StatusConflict || got["reason"] != "external" {
		t.Errorf("while a terminal runs = %d %v", code, got)
	}
	if ran := c.pi.seenCommands(); len(ran) != 0 {
		t.Errorf("ran %v", ran)
	}
}

// Text that looks like a command stays text wherever no person saw it marked.
func TestExclamationMarkIsAMessageOutsideTheComposer(t *testing.T) {
	c := newCompactServer(t)
	if code, got := c.chat(t, "!touch /tmp/from-chat"); code != http.StatusAccepted {
		t.Fatalf("chat = %d %v", code, got)
	}
	if code, got := c.post(t, "/api/chat/queue", `{"message":"!touch /tmp/from-queue"}`); code >= 300 {
		t.Fatalf("queue = %d %v", code, got)
	}
	eventually(t, "both reach the model as text", func() bool { return len(c.pi.seenPrompts()) == 2 })
	if ran := c.pi.seenCommands(); len(ran) != 0 {
		t.Fatalf("ran %v", ran)
	}
}

func TestQueueDoesNotWaitForACommand(t *testing.T) {
	c := newCompactServer(t)
	c.post(t, "/api/bash", `{"command":"npm run dev"}`)
	eventually(t, "the command runs", func() bool { return len(c.pi.seenCommands()) == 1 })
	c.post(t, "/api/chat/queue", `{"message":"next"}`)
	eventually(t, "the message is sent", func() bool { return reflect.DeepEqual(c.pi.seenPrompts(), []string{"next"}) })
	c.post(t, "/api/bash/stop", "")
}

func TestOnlyResponsesAreAnnounced(t *testing.T) {
	c := newCompactServer(t)
	c.post(t, "/api/bash", `{"command":"npm run dev"}`)
	c.recomputeAndBroadcastStatus(c.id)
	withoutResponse := func() bool {
		c.lastKnownMu.Lock()
		defer c.lastKnownMu.Unlock()
		return c.withoutResponse[c.id]
	}
	eventually(t, "the command runs", func() bool { return len(c.pi.seenCommands()) == 1 })
	// Its output and the file watcher look again and again.
	c.noteRunningKind(c.id)
	if !withoutResponse() {
		t.Fatal("a command alone counts as a response")
	}
	c.pi.setRunning(true)
	c.recomputeAndBroadcastStatus(c.id)
	if withoutResponse() {
		t.Fatal("a response beside the command is not noticed")
	}
	c.pi.setRunning(false)
	c.recomputeAndBroadcastStatus(c.id)
	if !withoutResponse() {
		t.Fatal("the end of the response beside the command is not noticed")
	}
	c.post(t, "/api/bash/stop", "")
}
