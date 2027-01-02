package server

import (
	"errors"
	"mime"
	"net/http"
	"strconv"
	"strings"

	"pi-web/internal/chat"
	"pi-web/internal/chatqueue"
	"pi-web/internal/sessions"
)

// /api/chat/queue: single endpoint that demuxes on method.
//
//   GET    /api/chat/queue?id=<sessionID>             — list items + paused
//   POST   /api/chat/queue?id=<sessionID>             — append an item (JSON
//          {message, displayText}, or multipart with the /api/chat fields
//          `message` + `images` plus `displayText`)
//   DELETE /api/chat/queue?id=<sessionID>&position=N  — remove an item
//   PATCH  /api/chat/queue?id=<sessionID>             — set paused flag
//   POST   /api/chat/queue/take?id=<sessionID>&position=N — atomically remove
//          one item and return it with its images (send-now / edit)
//
// On any state change, we broadcast a "queue" SSE event on the session topic
// so any other open tab refreshes its local view, and kick the drainer so it
// re-evaluates this session immediately rather than waiting for the periodic
// tick.

func (s *Server) handleChatQueue(w http.ResponseWriter, r *http.Request) {
	if s.chatQueue == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat queue unavailable")
		return
	}
	switch r.Method {
	case http.MethodGet:
		s.handleChatQueueGet(w, r)
	case http.MethodPost:
		s.handleChatQueuePost(w, r)
	case http.MethodDelete:
		s.handleChatQueueDelete(w, r)
	case http.MethodPatch:
		s.handleChatQueuePatch(w, r)
	default:
		w.Header().Set("Allow", "GET, POST, DELETE, PATCH")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (s *Server) resolveQueueSession(r *http.Request, w http.ResponseWriter) (string, bool) {
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return "", false
	}
	return resolved.Session.ID, true
}

func (s *Server) handleChatQueueGet(w http.ResponseWriter, r *http.Request) {
	sessionID, ok := s.resolveQueueSession(r, w)
	if !ok {
		return
	}
	snap, err := s.chatQueue.List(sessionID)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "list queue: "+err.Error())
		return
	}
	if snap.Items == nil {
		snap.Items = []chatqueue.Item{} // ensure JSON encodes [] not null
	}
	if s.chatSender != nil {
		snap.Waiting = s.chatSender.Status(sessionID).Steering
	}
	writeJSON(w, http.StatusOK, snap)
}

func (s *Server) handleChatQueuePost(w http.ResponseWriter, r *http.Request) {
	sessionID, ok := s.resolveQueueSession(r, w)
	if !ok {
		return
	}
	var message, displayText string
	var images []chat.Image
	if mediaType, _, _ := mime.ParseMediaType(r.Header.Get("Content-Type")); mediaType == "multipart/form-data" {
		parsed, err := chat.ParseRequest(r, chat.DefaultMaxImageBytes, chat.DefaultMaxRequestBytes)
		if err != nil {
			writeChatRequestError(w, err)
			return
		}
		message, images, displayText = parsed.Message, parsed.Images, r.FormValue("displayText")
	} else {
		var body struct {
			Message     string `json:"message"`
			DisplayText string `json:"displayText"`
		}
		if !decodeJSONBody(w, r, &body) {
			return
		}
		message, displayText = strings.TrimSpace(body.Message), body.DisplayText
		if message == "" {
			writeJSONError(w, http.StatusBadRequest, "message is required")
			return
		}
	}
	if strings.TrimSpace(displayText) == "" {
		displayText = message
	}
	if _, isCompact := chat.CompactCommand(message); isCompact && len(images) > 0 {
		writeJSONError(w, http.StatusBadRequest, errCompactWithImages.Error())
		return
	}
	source := s.messageSource(r)
	if !isPerson(source) { // his own takes the session over when it is sent
		var err error
		if source, err = s.noteWrites(r, sessionID); err != nil {
			writeJSONError(w, http.StatusServiceUnavailable, err.Error())
			return
		}
	}
	// Before it is added, or the queue drainer could send it first.
	held, opens := pausedForAgent, false
	if !s.isPaused(sessionID) {
		var why *noRoom
		why, _, opens = s.waitForRoom(r, sessionID)
		held = why.forAgent()
	}
	message, displayText = sessions.WithoutRuleLines(message), sessions.WithoutRuleLines(displayText)
	s.noteTold(sessionID, message)
	if queued, err := s.chatQueue.List(sessionID); err == nil && len(queued.Items) == 0 {
		message = s.withSwarmRules(sessionID, message)
		s.rulesDidNotGoOut(sessionID) // it can still be deleted here
	}
	item, err := s.chatQueue.Add(sessionID, message, displayText, images, source)
	switch {
	case errors.Is(err, chatqueue.ErrQueuedImagesTooLarge):
		writeJSONError(w, http.StatusRequestEntityTooLarge, err.Error())
		return
	case errors.Is(err, chatqueue.ErrEmptyItem):
		writeJSONError(w, http.StatusBadRequest, err.Error())
		return
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, "add queue item: "+err.Error())
		return
	}
	if opens {
		s.letIn(sessionID)
	}
	s.releaseReports(r, sessionID, message)
	s.notifyQueueChanged(sessionID)
	writeJSON(w, http.StatusCreated, struct {
		chatqueue.Item
		Held string `json:"held,omitempty"`
	}{item, held})
}

// handleChatQueueTake atomically removes one queued item and returns it with
// its images, so the browser can send it now (via /api/chat) or restore it
// into the composer for editing — even after a reload, when the browser no
// longer holds the original files. 404 means the item is gone (typically the
// drainer dispatched it first), so the caller must not act on it.
func (s *Server) handleChatQueueTake(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	if s.chatQueue == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "chat queue unavailable")
		return
	}
	sessionID, ok := s.resolveQueueSession(r, w)
	if !ok {
		return
	}
	pos, ok := parseQueuePosition(w, r)
	if !ok {
		return
	}
	item, found, err := s.chatQueue.Take(sessionID, pos)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "take queue item: "+err.Error())
		return
	}
	if !found {
		writeJSONError(w, http.StatusNotFound, "queue item not found")
		return
	}
	s.queueEmptied(sessionID)
	s.notifyQueueChanged(sessionID)
	images := item.Images
	if images == nil {
		images = []chat.Image{}
	}
	writeJSON(w, http.StatusOK, struct {
		chatqueue.Item
		Images []chat.Image `json:"images"`
	}{item, images})
}

func parseQueuePosition(w http.ResponseWriter, r *http.Request) (int64, bool) {
	posStr := r.URL.Query().Get("position")
	if posStr == "" {
		writeJSONError(w, http.StatusBadRequest, "position is required")
		return 0, false
	}
	pos, err := strconv.ParseInt(posStr, 10, 64)
	if err != nil {
		writeJSONError(w, http.StatusBadRequest, "position must be an integer")
		return 0, false
	}
	return pos, true
}

func (s *Server) handleChatQueueDelete(w http.ResponseWriter, r *http.Request) {
	sessionID, ok := s.resolveQueueSession(r, w)
	if !ok {
		return
	}
	pos, ok := parseQueuePosition(w, r)
	if !ok {
		return
	}
	if err := s.chatQueue.Remove(sessionID, pos); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "remove queue item: "+err.Error())
		return
	}
	s.queueEmptied(sessionID)
	s.notifyQueueChanged(sessionID)
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (s *Server) handleChatQueuePatch(w http.ResponseWriter, r *http.Request) {
	sessionID, ok := s.resolveQueueSession(r, w)
	if !ok {
		return
	}
	var body struct {
		Paused *bool `json:"paused"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.Paused == nil {
		writeJSONError(w, http.StatusBadRequest, "paused is required")
		return
	}
	if err := s.chatQueue.SetPaused(sessionID, *body.Paused); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "set paused: "+err.Error())
		return
	}
	s.notifyQueueChanged(sessionID)
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "paused": *body.Paused})
}

// notifyQueueChanged informs other tabs (via SSE) and the drainer that this
// session's queue state changed. The drainer kick is best-effort: a nil
// drainer (e.g. tests) is a no-op. The SSE payload is intentionally tiny —
// listeners just refetch /api/chat/queue to get the new state.
func (s *Server) notifyQueueChanged(sessionID string) {
	if msg, err := formatSSEJSONEvent("queue", map[string]any{"sessionId": sessionID}); err == nil {
		s.broadcast(sessionID, msg)
	}
	if s.queueDrainer != nil {
		s.queueDrainer.kick(sessionID)
	}
}
