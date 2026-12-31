package server

import (
	"context"
	"encoding/json"
	"time"

	"pi-web/internal/workers"
)

// computeRunningStatus is the single source of truth for "is this session
// running right now". Both the HTTP handler (handleWorkerStatus) and the SSE
// broadcaster (recomputeAndBroadcastStatus) call this; that is what keeps
// terminal sessions, chat workers, and the recent-activity fallback from
// drifting apart.
//
// Order matches the historical behaviour of handleWorkerStatus:
//  1. session-status/<id> file (terminal sessions)
//  2. in-process chat worker status
//  3. recent jsonl mtime within recentSessionActivityWindow
func (s *Server) computeRunningStatus(sessionID string) bool {
	var workerStatus workers.WorkerStatus
	if s.chatSender != nil {
		workerStatus = s.chatSender.Status(sessionID)
	}
	return s.isRunning(sessionID, workerStatus)
}

// isRunning is computeRunningStatus for a caller that has the worker's status.
func (s *Server) isRunning(sessionID string, workerStatus workers.WorkerStatus) bool {
	if sessionID == "" {
		return false
	}
	if status := s.readSessionStatus(sessionID); status != nil && status.State == workers.WorkerStateRunning {
		return true
	}
	if s.chatSender != nil {
		if workerStatus.State == workers.WorkerStateRunning {
			return true
		}
		// Authoritative: if we have an in-process chat worker for this
		// session (Model set ⇒ EnsureWorker has resolved it) and it
		// reports idle, trust it and skip the activity-window fallback.
		// Without this short-circuit the JSONL write that records the
		// assistant's final message keeps the session "running" for up
		// to recentSessionActivityWindow, making the Cancel button
		// linger after the response is clearly done.
		if workerStatus.Model != "" {
			return false
		}
	}
	return s.hasRecentSessionActivity(sessionID)
}

func (s *Server) runningStatusPayload(sessionID string, running bool) map[string]any {
	payload := map[string]any{"id": sessionID, "running": running}
	if s.cache != nil {
		if project, ok := s.cache.ProjectForID(sessionID); ok && project != "" {
			payload["project"] = project
		}
	}
	if !running || s.chatSender == nil {
		return payload
	}
	status := s.chatSender.Status(sessionID)
	if status.Model != "" {
		payload["model"] = status.Model
	}
	if status.ModelName != "" {
		payload["modelName"] = status.ModelName
	}
	if status.ModelProvider != "" {
		payload["modelProvider"] = status.ModelProvider
	}
	return payload
}

// recomputeAndBroadcastStatus recomputes the running state for sessionID and,
// if it changed since the last broadcast, sends a status-delta SSE event to
// every __all__ subscriber.
//
// `lastKnown` is the set of session ids currently broadcast as running.
// Absence == idle. We only emit when (now == running) != (id ∈ lastKnown).
// First-touch idle is therefore silent (no spurious running:false flood when
// the sweeper rescans).
func (s *Server) recomputeAndBroadcastStatus(sessionID string) {
	if sessionID == "" {
		return
	}
	now := s.computeRunningStatus(sessionID)
	if now {
		s.noteRunningKind(sessionID)
	}

	s.lastKnownMu.Lock()
	_, was := s.lastKnown[sessionID]
	if now == was {
		s.lastKnownMu.Unlock()
		if now {
			s.noteResponseEndedBesideBash(sessionID)
		}
		return
	}
	if now {
		s.stopAsked.Delete(sessionID) // it was for something before
		s.lastKnown[sessionID] = struct{}{}
	} else {
		delete(s.lastKnown, sessionID)
	}
	s.lastKnownMu.Unlock()

	data, _ := json.Marshal(s.runningStatusPayload(sessionID, now))
	s.broadcast(globalSessID, "event: status-delta\ndata: "+string(data))

	// Transition running → idle: fire a push notification so subscribed
	// clients learn the response is ready even when the tab is closed
	// or the device is locked. Scheduled runs get a schedule-specific push
	// (shown even in the foreground) instead of the generic one.
	// A busy period that was only a manual compaction or a shell command
	// produced no response.
	if was && !now && !s.endedWithoutResponse(sessionID) {
		s.notifyResponseDone(sessionID)
	}

	// Transition running → idle is also the cue for the autonomous queue
	// drainer: if items are waiting, dispatch the next one now instead of
	// waiting for the 5-second tick.
	if was && !now && s.queueDrainer != nil {
		s.queueDrainer.kick(sessionID)
	}
}

// notifyResponseDone tells this pi-web's subscribed browsers, and its hubs, also
// from a headless pi-web, which has no push itself.
func (s *Server) notifyResponseDone(sessionID string) {
	if s.disableBackgroundJobs {
		return
	}
	run, isKnown := s.takeRun(sessionID)
	if !isKnown {
		run = sessionRun{beganAt: time.Now().UnixMilli(), outside: true} // told by noteSendFailed
	}
	if name, ok := s.scheduleNameForSession(sessionID); ok {
		s.startTask(func(ctx context.Context) {
			if s.isCutOff(ctx, sessionID, run) {
				return
			}
			startError := s.scheduleStartError(sessionID)
			neverStarted := startError != ""
			s.noteInInbox(sessionID, name, startError, run)
			s.removeRunRow(run)
			s.runEnds.add(runEnd{SessionID: sessionID, Schedule: name, NeverStarted: neverStarted})
			s.push.NotifyScheduleDone(name, sessionID, neverStarted)
		})
		return
	}
	s.startTask(func(ctx context.Context) {
		// Writing the file of a new session counts as running for a moment.
		if s.cache != nil {
			if resolved, err := s.cache.Resolve(s.sessionsDir, sessionID); err == nil && !hasMessage(resolved.Session) {
				if !s.isCutOff(ctx, sessionID, run) {
					s.removeRunRow(run)
				}
				return
			}
		}
		if s.isCutOff(ctx, sessionID, run) {
			return
		}
		s.noteInInbox(sessionID, "", "", run)
		s.removeRunRow(run)
		s.runEnds.add(runEnd{SessionID: sessionID})
		s.push.NotifyDone(sessionID)
	})
}
