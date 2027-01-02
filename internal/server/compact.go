package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

// defaultCompactTimeout bounds one compaction. pi summarises with the
// session's model and retries transient provider errors itself, so a large
// context can take minutes; past this the compaction is aborted so the
// session never stays busy behind a pi that stopped answering.
const defaultCompactTimeout = 10 * time.Minute

var errSessionRunsOutsidePiWeb = errors.New("this session is running outside pi-web; compact it once that run has finished")
var errCompactWithImages = errors.New("/compact cannot carry images")

// Reasons a compaction was not started, for the browser to act on.
const (
	compactBlockedRunning    = "running"
	compactBlockedCompacting = "compacting"
	compactBlockedExternal   = "external"
)

// startCompaction reserves the session and compacts it in the background.
// A nil error means the compaction was accepted; how it ends is reported
// through /api/worker-status and the `compaction` SSE event.
func (s *Server) startCompaction(sessionID, sessionPath, customInstructions string) error {
	if s.chatSender == nil {
		return errors.New("chat unavailable")
	}
	// A terminal pi holds its own copy of the session tree; compacting from
	// pi-web's worker at the same time would branch the session.
	if s.runsOutsidePiWeb(sessionID) {
		return errSessionRunsOutsidePiWeb
	}
	run, err := s.chatSender.StartCompaction(sessionID, sessionPath, customInstructions)
	if err != nil {
		return err
	}
	s.markWithoutResponse(sessionID)
	if !s.followCompaction(sessionID, run) {
		return errors.New("server is shutting down")
	}
	s.recomputeAndBroadcastStatus(sessionID)
	return nil
}

// followCompaction waits for its end and tells the pages. It returns false when pi-web is
// shutting down.
func (s *Server) followCompaction(sessionID string, run func(context.Context) workers.Compaction) bool {
	timeout := s.compactTimeout
	if timeout <= 0 {
		timeout = defaultCompactTimeout
	}
	finish := func(ctx context.Context) {
		outcome := run(ctx)
		if outcome.State == workers.CompactionRunning {
			return // without this pi-web, see workers.Manager.Leave
		}
		if outcome.State == workers.CompactionFailed {
			fmt.Fprintf(os.Stderr, "compact failed for %s; the session in the browser shows why\n", sessionID)
		}
		// The running-to-idle change this reports also wakes the queue
		// drainer for the messages that were sent while it ran.
		s.BroadcastCompaction(sessionID, outcome)
		s.broadcast(sessionID, "reload")
	}
	if s.startTask(func(taskCtx context.Context) {
		ctx, cancel := context.WithTimeout(taskCtx, timeout)
		defer cancel()
		finish(ctx)
	}) {
		return true
	}
	// Release the reservation without asking pi.
	cancelled, cancel := context.WithCancel(context.Background())
	cancel()
	finish(cancelled)
	return false
}

// BroadcastCompaction tells the session's open tabs that its compaction
// state changed, so they refresh /api/worker-status now instead of on the
// next poll. The event is only a nudge: a dropped one costs a poll interval.
func (s *Server) BroadcastCompaction(sessionID string, compaction workers.Compaction) {
	if sessionID == "" || sessionID == globalSessID {
		return
	}
	if msg, err := formatSSEJSONEvent("compaction", compaction); err == nil {
		s.broadcast(sessionID, msg)
	}
	s.recomputeAndBroadcastStatus(sessionID)
}

func manualCompactionRunning(status workers.WorkerStatus) bool {
	return status.Compaction != nil &&
		status.Compaction.State == workers.CompactionRunning &&
		status.Compaction.Reason == workers.CompactionReasonManual
}

// markWithoutResponse notes that the session's current busy period began as a
// manual compaction or a shell command. noteRunningKind clears it once anything else runs. A
// session still counted as running from a response that just finished keeps
// that response's notification.
func (s *Server) markWithoutResponse(sessionID string) {
	s.lastKnownMu.Lock()
	defer s.lastKnownMu.Unlock()
	if _, alreadyRunning := s.lastKnown[sessionID]; alreadyRunning {
		return
	}
	if s.withoutResponse == nil {
		s.withoutResponse = make(map[string]bool)
	}
	s.withoutResponse[sessionID] = true
}

// noteRunningKind is called whenever a session is seen running. A busy
// period stays "without response" while a manual compaction or a shell command
// is all that runs.
func (s *Server) noteRunningKind(sessionID string) {
	if s.chatSender != nil {
		if status := s.chatSender.Status(sessionID); manualCompactionRunning(status) || status.BashOnly {
			return
		}
	}
	s.lastKnownMu.Lock()
	delete(s.withoutResponse, sessionID)
	s.lastKnownMu.Unlock()
}

// endedWithoutResponse reports, once, whether the busy period that just ended
// was only a manual compaction or a shell command: no response became ready, so there is
// nothing to notify about.
func (s *Server) endedWithoutResponse(sessionID string) bool {
	s.lastKnownMu.Lock()
	defer s.lastKnownMu.Unlock()
	only := s.withoutResponse[sessionID]
	delete(s.withoutResponse, sessionID)
	return only
}

func writeCompactRefused(w http.ResponseWriter, err error) {
	payload := map[string]any{"error": err.Error()}
	status := http.StatusConflict
	switch {
	case errors.Is(err, workers.ErrCompacting):
		payload["reason"] = compactBlockedCompacting
	case errors.Is(err, workers.ErrWorkerBusy):
		payload["reason"] = compactBlockedRunning
	case errors.Is(err, errSessionRunsOutsidePiWeb):
		payload["reason"] = compactBlockedExternal
	default:
		status = http.StatusServiceUnavailable
	}
	writeJSON(w, status, payload)
}

// handleCompact starts a manual compaction: 202 once accepted, 409 with a
// reason when the session is busy.
func (s *Server) handleCompact(w http.ResponseWriter, r *http.Request) {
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
	var body struct {
		CustomInstructions string `json:"customInstructions"`
		ID                 string `json:"id"`
	}
	// The body is optional: a plain POST compacts without instructions.
	if r.ContentLength != 0 && !decodeJSONBody(w, r, &body) {
		return
	}
	defer s.stoppedSends.noteArrived(body.ID)
	source, err := s.noteWrites(r, resolved.Session.ID)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, err.Error())
		return
	}
	isStopped := s.stoppedSends.unlessStopped(body.ID, func() {
		err = s.startFrom(source, resolved.Session.ID, func() error {
			return s.startCompaction(resolved.Session.ID, resolved.Path, strings.TrimSpace(body.CustomInstructions))
		})
	})
	if isStopped {
		writeStoppedSend(w)
		return
	}
	if err != nil {
		writeCompactRefused(w, err)
		return
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "status": "compacting"})
}

// compactInsteadOfChat handles a chat message that is the /compact command.
// Reports whether it wrote the response.
func (s *Server) compactInsteadOfChat(w http.ResponseWriter, sessionID, sessionPath string, chatReq chat.Request) bool {
	instructions, ok := chat.CompactCommand(chatReq.Message)
	if !ok {
		return false
	}
	if len(chatReq.Images) > 0 {
		writeJSONError(w, http.StatusBadRequest, errCompactWithImages.Error())
		return true
	}
	if err := s.startFrom(chatReq.Source, sessionID, func() error { return s.startCompaction(sessionID, sessionPath, instructions) }); err != nil {
		writeCompactRefused(w, err)
		return true
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "status": "compacting"})
	return true
}

// queueBehindCompaction parks a message in the chat queue while the session
// compacts; pi rejects prompts until it is done. The drainer sends it then.
func (s *Server) queueBehindCompaction(sessionID string, chatReq chat.Request) error {
	if s.chatQueue == nil {
		return errors.New("chat queue unavailable")
	}
	if _, err := s.chatQueue.Add(sessionID, chatReq.Message, chatReq.Message, chatReq.Images, chatReq.Source); err != nil {
		return err
	}
	s.notifyQueueChanged(sessionID)
	return nil
}
