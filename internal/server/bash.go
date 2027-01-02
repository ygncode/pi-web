package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"

	"pi-web/internal/rpc"
	"pi-web/internal/workers"
)

// handleBash runs a shell command in the session's folder: 202 once accepted,
// 409 with a reason when it cannot run now.
//
// This is the only way to run one. "!command" as text, in /api/chat, the queue
// or a schedule, stays a message: only the composer knows that a person saw it
// marked as a command before sending.
func (s *Server) handleBash(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	if !resolved.Session.ChatAvailable {
		writeJSONError(w, http.StatusConflict, resolved.Session.ChatDisabledReason)
		return
	}
	if s.chatSender == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat unavailable")
		return
	}
	var body struct {
		ID                 string `json:"id"`
		Command            string `json:"command"`
		ExcludeFromContext bool   `json:"excludeFromContext"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	command := strings.TrimSpace(body.Command)
	if command == "" {
		writeJSONError(w, http.StatusBadRequest, "command required")
		return
	}
	if len(body.ID) > 100 {
		writeJSONError(w, http.StatusBadRequest, "id too long")
		return
	}
	defer s.stoppedSends.noteArrived(body.ID)
	sessionID := resolved.Session.ID
	source, err := s.noteWrites(r, sessionID)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, err.Error())
		return
	}
	// A terminal pi moves the end of the conversation while it runs, so pi-web's
	// entry would branch the session. A command cannot wait in the queue.
	if s.runsOutsidePiWeb(sessionID) {
		writeJSON(w, http.StatusConflict, map[string]any{
			"error":  "this session is running outside pi-web; run the command there, or once that run has finished",
			"reason": "external",
		})
		return
	}
	var started workers.BashCommand
	var run func(context.Context) workers.BashCommand
	isStopped := s.stoppedSends.unlessStopped(body.ID, func() {
		err = s.startFrom(source, sessionID, func() (err error) {
			started, run, err = s.chatSender.StartBash(sessionID, resolved.Path, workers.BashCommand{
				ID:                 body.ID,
				Command:            command,
				ExcludeFromContext: body.ExcludeFromContext,
			})
			return err
		})
	})
	if isStopped {
		writeStoppedSend(w)
		return
	}
	if err != nil {
		payload := map[string]any{"error": err.Error()}
		switch {
		case errors.Is(err, workers.ErrCompacting):
			payload["reason"] = "compacting"
		case errors.Is(err, workers.ErrBashRunning):
			payload["reason"] = "bash"
		}
		writeJSON(w, http.StatusConflict, payload)
		return
	}
	s.markWithoutResponse(sessionID)
	if !s.followBash(sessionID, run) {
		writeJSONError(w, http.StatusServiceUnavailable, "server is shutting down")
		return
	}
	s.recomputeAndBroadcastStatus(sessionID)
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "status": "running", "bash": started})
}

// followBash waits for the end of a command and tells the pages. It returns false when
// pi-web is shutting down.
func (s *Server) followBash(sessionID string, run func(context.Context) workers.BashCommand) bool {
	finish := func(ctx context.Context) {
		outcome := run(ctx)
		if outcome.State == workers.BashRunning {
			return // without this pi-web, see workers.Manager.Leave
		}
		if outcome.State == workers.BashFailed {
			fmt.Fprintf(os.Stderr, "command failed to run for %s; the session in the browser shows why\n", sessionID)
		}
		status := s.chatSender.Status(sessionID)
		s.BroadcastBash(sessionID, status.Bash)
		s.broadcast(sessionID, "reload")
		if status.State != workers.WorkerStateRunning {
			s.BroadcastRunEvent(sessionID, rpc.RunEvent{State: rpc.RunStateIdle})
		}
	}
	if s.startTask(finish) {
		return true
	}
	// Release the reservation without asking pi.
	cancelled, cancel := context.WithCancel(context.Background())
	cancel()
	finish(cancelled)
	return false
}

// handleStopBash stops the command only. /api/chat/cancel stops the response,
// and the command when there is no response.
func (s *Server) handleStopBash(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	if s.chatSender == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat unavailable")
		return
	}
	s.chatSender.StopBash(resolved.Session.ID, "")
	writeJSON(w, 0, map[string]any{"ok": true})
}

// BroadcastBash sends the session's open tabs its shell commands. A dropped
// event costs a poll interval: /api/worker-status has the same list.
func (s *Server) BroadcastBash(sessionID string, commands []workers.BashCommand) {
	if sessionID == "" || sessionID == globalSessID {
		return
	}
	if commands == nil {
		commands = []workers.BashCommand{}
	}
	if msg, err := formatSSEJSONEvent("bash", commands); err == nil {
		s.broadcast(sessionID, msg)
	}
	s.recomputeAndBroadcastStatus(sessionID)
}

// noteResponseEndedBesideBash announces a response that is over while a shell
// command keeps the session running. The rest of the busy period has no
// response any more.
func (s *Server) noteResponseEndedBesideBash(sessionID string) {
	if s.chatSender == nil || !s.chatSender.Status(sessionID).BashOnly {
		return
	}
	s.lastKnownMu.Lock()
	already := s.withoutResponse[sessionID]
	if s.withoutResponse == nil {
		s.withoutResponse = make(map[string]bool)
	}
	s.withoutResponse[sessionID] = true
	s.lastKnownMu.Unlock()
	if already {
		return
	}
	s.notifyResponseDone(sessionID)
	// Queued messages do not wait for the command.
	if s.queueDrainer != nil {
		s.queueDrainer.kick(sessionID)
	}
}
