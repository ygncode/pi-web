package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/chatqueue"
	"pi-web/internal/pikeeper"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

type ChatSender interface {
	// StartSend takes the message's place in line and returns the function
	// that sends it (see workers.Manager).
	StartSend(sessionID, sessionPath string, message chat.Request) (send func(ctx context.Context, unsent func(error)) error, err error)
	// StartRun reserves a new session for its first run and returns the
	// function that starts it (see workers.Manager).
	StartRun(sessionID, sessionPath string, run workers.NewRun) (start func(context.Context) error, err error)
	SetModel(ctx context.Context, sessionID, sessionPath, provider, modelID string) error
	SetThinkingLevel(ctx context.Context, sessionID, sessionPath, level string) error
	Abort(ctx context.Context, sessionID string) error
	AbortTakingSteers(ctx context.Context, sessionID string, keeper workers.SteerKeeper) error
	// StartBash reserves the session for a shell command and returns the
	// function that runs it to its end (see workers.Manager).
	StartBash(sessionID, sessionPath string, request workers.BashCommand) (started workers.BashCommand, run func(context.Context) workers.BashCommand, err error)
	StopBash(sessionID, commandID string)
	// StartCompaction reserves the session for a manual compaction and
	// returns the function that runs it to the end (see workers.Manager).
	StartCompaction(sessionID, sessionPath, customInstructions string) (run func(context.Context) workers.Compaction, err error)
	// NameSession and WriteToSession append to a session file without getting in
	// the way of its pi (see workers.Manager).
	NameSession(ctx context.Context, sessionID, name string, write func() error) error
	WriteToSession(sessionID string, write func() error) error
	// Reload makes pi read its settings again (see workers.Manager).
	Reload(ctx context.Context, sessionID, sessionPath string) error
	GetState(ctx context.Context, sessionID string) (workers.WorkerStatus, error)
	GetCommands(ctx context.Context, sessionID string) ([]workers.SlashCommand, bool, error)
	Status(sessionID string) workers.WorkerStatus
	DismissExtensionStatus(sessionID, key string) workers.WorkerStatus
	EnsureWorker(ctx context.Context, sessionID, sessionPath string) error
}

func (s *Server) handleChat(w http.ResponseWriter, r *http.Request) {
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
	chatReq, err := chat.ParseRequest(r, chat.DefaultMaxImageBytes, chat.DefaultMaxRequestBytes)
	if err != nil {
		writeChatRequestError(w, err)
		return
	}
	chatReq.Message = sessions.WithoutRuleLines(chatReq.Message)
	if chatReq.Source, err = s.noteWrites(r, resolved.Session.ID); err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, err.Error())
		return
	}
	if s.chatSender == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat unavailable")
		return
	}
	sendID := r.FormValue("sendId")
	// Once it is in line: from then on the status says what becomes of it.
	defer s.stoppedSends.noteArrived(sendID)
	sessionID := resolved.Session.ID
	sessionPath := resolved.Path
	// Looking for room can take seconds, so not under the lock that every Stop needs.
	if s.stoppedSends.unlessStopped(sendID, func() {}) {
		writeStoppedSend(w)
		return
	}
	held, isHeld, opens := pausedForAgent, s.isPaused(sessionID), false
	if !isHeld {
		var why *noRoom
		why, isHeld, opens = s.waitForRoom(r, sessionID)
		held = why.forAgent()
	}
	if isHeld {
		s.queueUntilRoom(w, r, sessionID, sendID, chatReq, held, opens)
		return
	}
	isAnswered := false
	if s.stoppedSends.unlessStopped(sendID, func() { isAnswered = s.compactOrQueueInsteadOfChat(w, sessionID, sessionPath, chatReq) }) {
		writeStoppedSend(w)
		return
	}
	if isAnswered {
		if _, isCompact := chat.CompactCommand(chatReq.Message); !isCompact {
			s.releaseReports(r, sessionID, chatReq.Message)
		}
		return
	}
	if chat.IsReloadCommand(chatReq.Message) {
		s.reloadInsteadOfChat(w, r, sessionID, sessionPath, chatReq)
		return
	}
	var send func(context.Context, func(error)) error
	var startErr error
	isStopped := s.stoppedSends.unlessStopped(sendID, func() {
		chatReq.Message = s.withSwarmRules(sessionID, chatReq.Message)
		if chatReq, err = s.addCopy(sessionID, sessionPath, chatReq); err == nil {
			if r.FormValue("quiet") == "" {
				s.noteUserMessage(sessionID, chatReq.Source)
			}
			s.noteTold(sessionID, chatReq.Message)
			// Before the answer: the browser sends the next one after it.
			startErr = s.startFrom(chatReq.Source, sessionID, func() (err error) {
				send, err = s.chatSender.StartSend(sessionID, sessionPath, chatReq)
				return err
			})
		}
	})
	if isStopped {
		writeStoppedSend(w)
		return
	}
	if err != nil {
		s.rulesDidNotGoOut(sessionID)
		fmt.Fprintf(os.Stderr, "message for %s could not be saved: %v\n", sessionID, err)
		writeJSONError(w, http.StatusInternalServerError, "the message could not be saved: "+err.Error())
		return
	}
	if startErr != nil {
		send = func(_ context.Context, unsent func(error)) error {
			unsent(startErr)
			return startErr
		}
	}
	keep := func(err error) {
		s.rulesDidNotGoOut(sessionID)
		s.messageDidNotGoOut(sessionID)
		// A compaction started between the check above and the send, or pi-web is ending:
		// the next one sends it.
		if (errors.Is(err, workers.ErrCompacting) || errors.Is(err, workers.ErrEnding)) && s.requeue(sessionID, chatReq) == nil {
			return
		}
		s.holdUnsent(sessionID, chatReq)
	}
	if !s.startTask(func(ctx context.Context) {
		err := send(ctx, keep)
		if err != nil {
			s.rulesDidNotGoOut(sessionID) // also when it was stopped before pi had it
		}
		if err != nil && !errors.Is(err, context.Canceled) && !errors.Is(err, workers.ErrStartStopped) && !errors.Is(err, workers.ErrCompacting) {
			fmt.Fprintf(os.Stderr, "chat send failed for %s: %v\n", sessionID, err)
		}
	}) {
		s.rulesDidNotGoOut(sessionID)
		// Release the place in line without asking pi.
		cancelled, cancel := context.WithCancel(context.Background())
		cancel()
		_ = send(cancelled, func(error) {}) // the browser keeps it
		if s.chatQueue != nil {
			_ = s.chatQueue.Remove(sessionID, chatReq.CopyID)
		}
		writeJSONError(w, http.StatusServiceUnavailable, "server is shutting down")
		return
	}
	s.releaseReports(r, sessionID, chatReq.Message)
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "status": "queued"})
}

func (s *Server) compactOrQueueInsteadOfChat(w http.ResponseWriter, sessionID, sessionPath string, chatReq chat.Request) (isAnswered bool) {
	if s.compactInsteadOfChat(w, sessionID, sessionPath, chatReq) {
		return true
	}
	if s.runsOutsidePiWeb(sessionID) {
		s.queueBehindExternalRun(w, sessionID, chatReq)
		return true
	}
	if !manualCompactionRunning(s.chatSender.Status(sessionID)) {
		return false
	}
	if err := s.queueBehindCompaction(sessionID, chatReq); err != nil {
		s.writeQueueAddError(w, err)
		return true
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "status": "queued", "compacting": true})
	return true
}

// reloadInsteadOfChat answers once the session runs with the new settings.
func (s *Server) reloadInsteadOfChat(w http.ResponseWriter, r *http.Request, sessionID, sessionPath string, chatReq chat.Request) {
	if len(chatReq.Images) > 0 {
		writeJSONError(w, http.StatusBadRequest, "/reload cannot carry images")
		return
	}
	// Not the request's context: a closed tab must not leave it half done.
	err := s.chatSender.Reload(context.WithoutCancel(r.Context()), sessionID, sessionPath)
	switch {
	case errors.Is(err, workers.ErrWorkerBusy), errors.Is(err, workers.ErrCompacting):
		writeJSON(w, http.StatusConflict, map[string]any{"error": err.Error(), "reason": compactBlockedRunning})
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, "reload failed: "+workers.ForBrowser(err))
	default:
		writeJSON(w, 0, map[string]any{"ok": true, "status": "reloaded"})
	}
}

// writeChatRequestError maps a chat.ParseRequest failure to its HTTP status;
// shared by /api/chat and the multipart /api/chat/queue POST.
func writeChatRequestError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, chat.ErrEmptyRequest):
		writeJSONError(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, chat.ErrImageTooLarge):
		writeJSONError(w, http.StatusRequestEntityTooLarge, err.Error())
	case errors.Is(err, chat.ErrUnsupportedImageType):
		writeJSONError(w, http.StatusUnsupportedMediaType, err.Error())
	case errors.As(err, new(*http.MaxBytesError)):
		writeJSONError(w, http.StatusRequestEntityTooLarge, err.Error())
	default:
		writeJSONError(w, http.StatusBadRequest, err.Error())
	}
}

// recentSessionActivityWindow is the grace period after a JSONL write during
// which a session is still reported as "running" even when no in-process
// chat worker and no session-status file claims it. Kept short so the
// "running" status / Cancel button doesn't linger after the assistant
// finishes streaming its final message.
const recentSessionActivityWindow = 800 * time.Millisecond
const sessionStatusTTL = 10 * time.Second

type sessionStatusFile struct {
	State     string `json:"state"`
	UpdatedAt string `json:"updatedAt"`
}

func (s *Server) readSessionStatus(sessionID string) *workers.WorkerStatus {
	if sessionID == "" {
		return nil
	}
	if pikeeper.RunsWithoutPiWeb(s.agentDir, sessionID) {
		return &workers.WorkerStatus{State: workers.WorkerStateRunning}
	}
	path := filepath.Join(s.sessionStatusDir(), sessionID)
	data, err := os.ReadFile(path)
	if err != nil {
		return nil
	}
	var status sessionStatusFile
	if err := json.Unmarshal(data, &status); err != nil {
		// The terminal rewrites this file in place every few seconds
		// (writeFileSync truncates, then writes), so a read can land on an
		// empty or half-written file. Treating that as "not running" let the
		// queue drainer send a web message into the middle of a terminal run.
		// Keep the last complete reading instead; its updatedAt still expires
		// it through the TTL below if the terminal really went away.
		s.statusReadMu.Lock()
		last, ok := s.lastStatusRead[sessionID]
		s.statusReadMu.Unlock()
		if !ok {
			return nil
		}
		status = last
	} else {
		s.statusReadMu.Lock()
		if s.lastStatusRead == nil {
			s.lastStatusRead = make(map[string]sessionStatusFile)
		}
		s.lastStatusRead[sessionID] = status
		s.statusReadMu.Unlock()
	}
	if status.State != "running" {
		return nil
	}
	updatedAt, err := time.Parse(time.RFC3339, status.UpdatedAt)
	if err != nil {
		return nil
	}
	if time.Since(updatedAt) > sessionStatusTTL {
		return nil
	}
	return &workers.WorkerStatus{State: workers.WorkerStateRunning}
}

func (s *Server) handleCancelChat(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	s.cancelChat(w, r, s.isByUser)
}

// cancelChat: a stop that is not by the user does not hold reports of a swarm back.
func (s *Server) cancelChat(w http.ResponseWriter, r *http.Request, isByUser func(*http.Request) bool) {
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	if s.chatSender == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat unavailable")
		return
	}
	unanswered := r.URL.Query()["unanswered"]
	s.stoppedSends.add(unanswered)
	// A command among them that has started already. A message has no command's id.
	for _, id := range unanswered {
		if id != "" {
			s.chatSender.StopBash(resolved.Session.ID, id)
		}
	}
	// A run pi-web does not own cannot be aborted from here. Report that
	// instead of claiming success, and leave the other process's status file.
	if s.runsOutsidePiWeb(resolved.Session.ID) {
		writeJSON(w, http.StatusConflict, map[string]any{
			"error":    "this session is running outside pi-web; stop it where it was started",
			"external": true,
		})
		return
	}
	// Without a run the mark would stay, and hide the end of a later one.
	if s.isPaused(resolved.Session.ID) && s.isResponding(resolved.Session.ID) {
		s.noteStoppedByPause(resolved.Session.ID, true)
	}
	// In a paused swarm nothing starts anyway.
	if s.isInSwarm(resolved.Session.ID) && !s.isPaused(resolved.Session.ID) && isByUser(r) {
		s.holdReports(resolved.Session.ID)
	}
	// Only for a caller that puts them back in front of the user.
	var stopped []stoppedSteer
	if r.URL.Query().Get("takeSteers") == "1" {
		held := make(chan []stoppedSteer, 1)
		err = s.chatSender.AbortTakingSteers(r.Context(), resolved.Session.ID, stoppedSteerKeeper{s, resolved.Session.ID, held})
		select {
		case stopped = <-held:
		case <-time.After(stoppedSteersNotice):
			// They go to the queue whenever pi answers.
		}
	} else {
		err = s.chatSender.Abort(r.Context(), resolved.Session.ID)
	}
	if err != nil {
		if errors.Is(err, workers.ErrCompactionNotCancelled) {
			// pi before 0.85.0: the compaction keeps running. Say so instead
			// of showing a session that looks stopped.
			writeJSON(w, http.StatusConflict, map[string]any{"error": err.Error(), "compacting": true})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]any{
			"error": workers.ForBrowser(err), "steers": stopped,
		})
		return
	}
	_ = os.Remove(filepath.Join(s.sessionStatusDir(), resolved.Session.ID))
	s.recomputeAndBroadcastStatus(resolved.Session.ID)
	s.broadcast(resolved.Session.ID, "reload")
	writeJSON(w, 0, map[string]any{"ok": true, "status": "cancelled", "steers": stopped})
}

// requeue lets the drainer send a message that pi has not got.
func (s *Server) requeue(sessionID string, message chat.Request) error {
	if message.CopyID == 0 {
		return s.queueBehindCompaction(sessionID, message)
	}
	if err := s.chatQueue.Requeue(sessionID, message.CopyID); err != nil {
		return err
	}
	s.notifyQueueChanged(sessionID)
	return nil
}

// holdUnsent puts a message that pi has not got into the session's queue, marked as
// stopped: the browser has let go of it.
func (s *Server) holdUnsent(sessionID string, message chat.Request) {
	if s.chatQueue == nil {
		return
	}
	if _, err := s.chatQueue.HoldStopped(sessionID, []chat.Request{message}); err != nil {
		fmt.Fprintf(os.Stderr, "keep unsent message of %s: %v\n", sessionID, err)
		return
	}
	s.notifyQueueChanged(sessionID)
}

// How long a browser usually needs at most to say that it has the stopped messages.
const stoppedSteersNotice = 2 * time.Second

type stoppedSteer struct {
	Message string       `json:"message"`
	Images  []chat.Image `json:"images,omitempty"`
	// Position in the queue, for the browser to delete once it has the message.
	Position int64 `json:"position,omitempty"`
}

type stoppedSteerKeeper struct {
	s         *Server
	sessionID string
	held      chan []stoppedSteer // for the answer to the Stop
}

func (k stoppedSteerKeeper) Keep(requests []chat.Request) {
	steers := k.s.holdStoppedSteers(k.sessionID, requests)
	select {
	case k.held <- steers:
	default: // too late for the answer; the open tabs are told
	}
}

func (k stoppedSteerKeeper) KeepUnsure(request chat.Request) (settle func(arrived bool)) {
	queue := k.s.chatQueue
	if queue == nil {
		return func(bool) {}
	}
	item, err := queue.HoldUnsure(k.sessionID, request)
	if err != nil {
		fmt.Fprintf(os.Stderr, "keep stopped message of %s: %v\n", k.sessionID, err)
		return func(bool) {}
	}
	k.s.notifyQueueChanged(k.sessionID)
	return func(arrived bool) {
		if arrived {
			err = queue.Remove(k.sessionID, item.Position)
		} else {
			err = queue.SettleUnsure(k.sessionID, item.Position)
		}
		if err != nil {
			fmt.Fprintf(os.Stderr, "settle stopped message of %s: %v\n", k.sessionID, err)
		}
		k.s.notifyQueueChanged(k.sessionID)
	}
}

// holdStoppedSteers returns the messages for the answer. pi has forgotten them, and
// an answer can get lost, so they stay in the session's queue, marked as stopped, until
// the browser deletes them there. If it does not soon, the open tabs are told to show them.
func (s *Server) holdStoppedSteers(sessionID string, requests []chat.Request) []stoppedSteer {
	steers := make([]stoppedSteer, 0, len(requests))
	for _, request := range requests {
		steers = append(steers, stoppedSteer{Message: request.Message, Images: request.Images})
	}
	if len(requests) == 0 || s.chatQueue == nil {
		return steers
	}
	items, err := s.chatQueue.HoldStopped(sessionID, requests)
	if err != nil {
		fmt.Fprintf(os.Stderr, "keep stopped messages of %s: %v\n", sessionID, err)
		return steers
	}
	for i, item := range items {
		steers[i].Position = item.Position
	}
	s.startTask(func(ctx context.Context) {
		select {
		case <-ctx.Done():
		case <-time.After(stoppedSteersNotice):
			s.notifyQueueChanged(sessionID)
		}
	})
	return steers
}

// workerStatusResponse adds to the worker's status. External: the session is running, but not through a
// pi-web worker (a terminal pi, reported via session-status/ or file activity),
// so pi-web can show the run but cannot cancel it.
type workerStatusResponse struct {
	workers.WorkerStatus
	External bool `json:"external,omitempty"`
	// StartError is why the scheduled run this session was created for never started.
	StartError string `json:"startError,omitempty"`
	// Arrived are those of the messages in `send` that the server has got, nil when
	// the page named none.
	Arrived []string `json:"arrived,omitzero"`
}

// runsOutsidePiWeb reports a run pi-web does not own, typically a terminal
// pi on the same session file. It needs the terminal's session-status
// heartbeat: the recent-file-activity fallback in computeRunningStatus also
// fires for a file someone just wrote or copied in (a seeded session, an
// import), and queueing the first web message behind a run that does not
// exist would leave it waiting for nothing.
func (s *Server) runsOutsidePiWeb(sessionID string) bool {
	return s.readSessionStatus(sessionID) != nil && !s.piWebRunsSession(sessionID)
}

// queueBehindExternalRun parks a web message in the chat queue while another
// process (a terminal pi) runs the session. Sending it now would have pi-web's
// worker append under a leaf the terminal is about to move, so the drainer
// sends it once that run ends, and the worker reloads the file first.
func (s *Server) queueBehindExternalRun(w http.ResponseWriter, sessionID string, chatReq chat.Request) {
	if s.chatQueue == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat queue unavailable")
		return
	}
	// Images wait in the queue with the message and go out with it.
	_, err := s.chatQueue.Add(sessionID, chatReq.Message, chatReq.Message, chatReq.Images, chatReq.Source)
	if errors.Is(err, chatqueue.ErrQueuedImagesTooLarge) {
		writeJSON(w, http.StatusRequestEntityTooLarge, map[string]any{"error": err.Error(), "external": true})
		return
	}
	if err != nil {
		s.writeQueueAddError(w, err)
		return
	}
	s.notifyQueueChanged(sessionID)
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "status": "queued", "external": true})
}

func (s *Server) writeQueueAddError(w http.ResponseWriter, err error) {
	if errors.Is(err, chatqueue.ErrQueuedImagesTooLarge) {
		writeJSONError(w, http.StatusRequestEntityTooLarge, err.Error())
		return
	}
	writeJSONError(w, http.StatusInternalServerError, "add queue item: "+err.Error())
}

func (s *Server) piWebRunsSession(sessionID string) bool {
	return s.chatSender != nil && s.chatSender.Status(sessionID).State == workers.WorkerStateRunning
}

func (s *Server) handleWorkerStatus(w http.ResponseWriter, r *http.Request) {
	sessionID := r.URL.Query().Get("id")

	status := workerStatusResponse{
		WorkerStatus: workers.WorkerStatus{State: workers.WorkerStateIdle},
		// Before the state, so that "idle" is from after it arrived.
		Arrived: s.stoppedSends.arrivedOf(r.URL.Query()["send"]),
	}
	// Read once: a run that ends in between would be both running and over.
	var workerStatus workers.WorkerStatus
	if s.chatSender != nil {
		workerStatus = s.chatSender.Status(sessionID)
	}
	if s.isRunning(sessionID, workerStatus) {
		status.State = workers.WorkerStateRunning
		status.External = workerStatus.State != workers.WorkerStateRunning
	} else if s.chatSender != nil {
		// Do not create/prewarm workers from status polling. A browser can poll
		// many visible sessions at once; if one pi RPC switch_session hangs, eager
		// prewarming accumulates stuck `pi --mode rpc` processes and starves real
		// chat requests. Only report state for an already-created worker here.
		stateCtx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
		defer cancel()
		if state, err := s.chatSender.GetState(stateCtx, sessionID); err == nil {
			status.Model = state.Model
			status.ModelName = state.ModelName
			status.ModelProvider = state.ModelProvider
			status.ThinkingLevel = state.ThinkingLevel
		}
	}
	if status.State != workers.WorkerStateRunning {
		status.StartError = s.scheduleStartError(sessionID)
	}
	status.ExtensionStatuses = workerStatus.ExtensionStatuses
	status.Compaction = workerStatus.Compaction
	status.LastCompacted = workerStatus.LastCompacted
	status.Steering = workerStatus.Steering
	status.Bash = workerStatus.Bash
	status.LastBashID = workerStatus.LastBashID
	status.SendError = workerStatus.SendError
	status.JobLeft = workerStatus.JobLeft
	status.BashOnly = workerStatus.BashOnly && !status.External
	writeJSON(w, 0, status)
}

// handleDismissExtensionStatus hides one extension status line (or all of
// them when key is empty) for every browser on the session, until the
// extension publishes different text for the key. It only hides the line:
// whatever the extension is tracking keeps running.
func (s *Server) handleDismissExtensionStatus(w http.ResponseWriter, r *http.Request) {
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
	var body struct {
		Key string `json:"key"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	status := s.chatSender.DismissExtensionStatus(resolved.Session.ID, body.Key)
	writeJSON(w, 0, map[string]any{"ok": true, "extensionStatuses": status.ExtensionStatuses})
}

// handleCommands serves the slash-command palette for a session's composer.
// By default it peeks at an existing worker and never spawns one; with
// ?load=1 it ensures a worker first (used when the user opens the palette and
// no worker exists yet). Any failure to query commands degrades to an empty
// list rather than an error — the palette is a non-critical affordance and
// must never break the composer.
func (s *Server) handleCommands(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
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
	sessionID := resolved.Session.ID
	if r.URL.Query().Get("load") == "1" {
		if err := s.chatSender.EnsureWorker(r.Context(), sessionID, resolved.Path); err != nil {
			fmt.Fprintf(os.Stderr, "commands: ensure worker failed for %s: %v\n", sessionID, err)
		}
	}
	cmds, ready, err := s.chatSender.GetCommands(r.Context(), sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "commands: query failed for %s: %v\n", sessionID, err)
		cmds = nil
	}
	if cmds == nil {
		cmds = []workers.SlashCommand{}
	}
	writeJSON(w, 0, map[string]any{"commands": cmds, "workerReady": ready})
}

func (s *Server) hasRecentSessionActivity(sessionID string) bool {
	if sessionID == "" {
		return false
	}
	s.fileModMu.RLock()
	mod, ok := s.fileMod[sessionID]
	size := s.fileSize[sessionID]
	own := s.ownWrite[sessionID]
	s.fileModMu.RUnlock()
	if !ok || mod.IsZero() {
		return false
	}
	// A later write in the same modtime tick changes the size, so it still
	// counts as activity even when the modtime matches pi-web's own write.
	if slices.ContainsFunc(own[:], func(stamp fileStamp) bool { return mod.Equal(stamp.mod) && size == stamp.size }) {
		return false
	}
	return s.now().Sub(mod) <= recentSessionActivityWindow
}

func (s *Server) handleSetModel(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	var body struct {
		Provider string `json:"provider"`
		ModelID  string `json:"modelId"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.Provider == "" || body.ModelID == "" {
		writeJSONError(w, http.StatusBadRequest, "provider and modelId required")
		return
	}
	if err := s.chatSender.SetModel(r.Context(), resolved.Session.ID, resolved.Path, body.Provider, body.ModelID); err != nil {
		writeJSONError(w, http.StatusInternalServerError, workers.ForBrowser(err))
		return
	}
	writeJSON(w, 0, map[string]any{"ok": true})
}

func (s *Server) handleSetThinkingLevel(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	var body struct {
		Level string `json:"level"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.Level == "" {
		writeJSONError(w, http.StatusBadRequest, "level required")
		return
	}
	if err := s.chatSender.SetThinkingLevel(r.Context(), resolved.Session.ID, resolved.Path, body.Level); err != nil {
		writeJSONError(w, http.StatusInternalServerError, workers.ForBrowser(err))
		return
	}
	status := s.chatSender.Status(resolved.Session.ID)
	if state, err := s.chatSender.GetState(r.Context(), resolved.Session.ID); err == nil {
		status.ThinkingLevel = state.ThinkingLevel
	}
	writeJSON(w, 0, map[string]any{"ok": true, "thinkingLevel": status.ThinkingLevel})
}
