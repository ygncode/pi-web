package server

import (
	"database/sql"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
	"unicode"

	"pi-web/internal/sessions"
)

// The inbox keeps, for each session, how its last run ended, so that the user can
// find it later and on any device. Each machine keeps its own.

const (
	inboxEvent = "inbox"

	inboxQuestion   = "question" // the question tool waits for the user
	inboxFailed     = "failed"
	inboxNotStarted = "not_started" // a schedule's run
	inboxFinished   = "finished"
	inboxNoAnswer   = "no_answer" // such as when pi ended in the middle
	inboxStopped    = "stopped"   // by another session

	maxInboxEntries   = 500
	maxInboxQuestions = 200
	inboxMaxAge       = 30 * 24 * time.Hour
	maxInboxTextRunes = 200
)

// A session has one row. Each end replaces it with a new id, so "read" always means
// the end that the user saw. `text` is a copy from the session and goes with it.
const inboxSchema = `CREATE TABLE IF NOT EXISTS inbox (
	id         INTEGER PRIMARY KEY AUTOINCREMENT,
	session_id TEXT NOT NULL UNIQUE,
	kind       TEXT NOT NULL,
	entry_id   TEXT NOT NULL,
	text       TEXT NOT NULL,
	schedule   TEXT NOT NULL,
	ended_at   INTEGER NOT NULL,
	read       INTEGER NOT NULL DEFAULT 0
)`

type inboxEntry struct {
	ID        int64  `json:"id"`
	SessionID string `json:"sessionId"`
	Name      string `json:"name"`
	Project   string `json:"project"`
	Kind      string `json:"kind"`
	// EntryID is the message in the session, "" when there is none.
	EntryID  string `json:"entryId"`
	Text     string `json:"text"`
	Schedule string `json:"schedule,omitempty"`
	EndedAt  int64  `json:"endedAt"` // Unix milliseconds
	Read     bool   `json:"read"`
	// Running: the session works again, so the entry is about to be replaced.
	Running bool `json:"running"`
}

// noteInInbox keeps how the run of the session ended. startError is why a schedule's
// run did not start.
func (s *Server) noteInInbox(sessionID, schedule, startError string) {
	if s.db == nil || s.cache == nil || s.isBtwSession(sessionID) {
		return
	}
	resolved, err := s.cache.Resolve(s.sessionsDir, sessionID)
	if err != nil {
		return
	}
	entry := lastRunEnd(resolved.Session.Entries)
	byUser, stopAsked := s.stopAsked.LoadAndDelete(sessionID)
	if stopAsked && entry.Kind == inboxNoAnswer {
		entry.Kind = inboxStopped // before pi has written that
	}
	// pi writes that a run was stopped, but not by whom. Without a session that asked
	// for it, it was the user, here or in a terminal.
	isNews := entry.Kind != inboxStopped || byUser == false
	if startError != "" {
		entry, isNews = inboxEntry{Kind: inboxNotStarted, Text: startError}, true
	}
	if question, isOpen := openQuestion(resolved.Session.Entries); isOpen {
		// A later run that went wrong makes it unread again. Otherwise the same question is
		// no news, however often messages of other sessions end a run.
		wentWrong := isNews && entry.Kind != inboxFinished && entry.EntryID != question.EntryID
		entry, isNews = question, true
		if !wentWrong && s.hasInboxQuestion(sessionID, question.EntryID) {
			return
		}
	}
	if isNews {
		_, err = s.db.Exec(`INSERT OR REPLACE INTO inbox (session_id, kind, entry_id, text, schedule, ended_at) VALUES (?, ?, ?, ?, ?, ?)`,
			sessionID, entry.Kind, entry.EntryID, inboxText(entry.Text), inboxText(schedule), s.now().UnixMilli())
	} else {
		// An older end is no news either.
		_, err = s.db.Exec(`DELETE FROM inbox WHERE session_id = ?`, sessionID)
	}
	if err == nil {
		// An unanswered question has no age limit. Beyond maxInboxQuestions the oldest
		// are only in their sessions.
		_, err = s.db.Exec(`DELETE FROM inbox WHERE
			(kind != ?1 AND (ended_at < ?2 OR id NOT IN (SELECT id FROM inbox WHERE kind != ?1 ORDER BY id DESC LIMIT ?3))) OR
			(kind = ?1 AND id NOT IN (SELECT id FROM inbox WHERE kind = ?1 ORDER BY id DESC LIMIT ?4))`,
			inboxQuestion, s.now().Add(-inboxMaxAge).UnixMilli(), maxInboxEntries, maxInboxQuestions)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "inbox entry of %s: %v\n", sessionID, err)
		return
	}
	s.broadcastInbox()
}

// broadcastInbox tells the pages, also those of a hub, how much there is. Only numbers:
// a page asks for the texts when it shows them.
func (s *Server) broadcastInbox() {
	entries, err := s.inboxEntries()
	if err != nil {
		fmt.Fprintf(os.Stderr, "inbox: %v\n", err)
		return
	}
	var counts struct {
		Unread    int `json:"unread"`
		Questions int `json:"questions"`
	}
	for _, entry := range entries {
		if !entry.Read {
			counts.Unread++
		}
		if entry.Kind == inboxQuestion {
			counts.Questions++
		}
	}
	if msg, err := formatSSEJSONEvent(inboxEvent, counts); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

func (s *Server) hasInboxQuestion(sessionID, entryID string) bool {
	var one int
	return s.db.QueryRow(`SELECT 1 FROM inbox WHERE session_id = ? AND entry_id = ? AND kind = ?`, sessionID, entryID, inboxQuestion).Scan(&one) == nil
}

func (s *Server) isBtwSession(sessionID string) bool {
	var one int
	return s.db.QueryRow(`SELECT 1 FROM btw_sessions WHERE btw_id = ?`, sessionID).Scan(&one) == nil
}

// lastRunEnd returns kind, text and entry id for the end of a run. Only what follows the
// last message of the user counts: an older answer belongs to an older run.
func lastRunEnd(entries []map[string]any) inboxEntry {
	for i := len(entries) - 1; i >= 0; i-- {
		id, _ := entries[i]["id"].(string)
		if messageOf(entries[i], "user") != nil {
			return inboxEntry{Kind: inboxNoAnswer, EntryID: id}
		}
		message := messageOf(entries[i], "assistant")
		if message == nil {
			continue
		}
		switch message["stopReason"] {
		case "aborted":
			return inboxEntry{Kind: inboxStopped, EntryID: id}
		case "error":
			text, _ := message["errorMessage"].(string)
			return inboxEntry{Kind: inboxFailed, EntryID: id, Text: text}
		case "toolUse":
			return inboxEntry{Kind: inboxNoAnswer, EntryID: id}
		}
		return inboxEntry{Kind: inboxFinished, EntryID: id, Text: messageText(message)}
	}
	return inboxEntry{Kind: inboxNoAnswer}
}

// openQuestion finds a question that the user has not answered. A message from another
// session is no answer of the user, so the question stays.
func openQuestion(entries []map[string]any) (inboxEntry, bool) {
	callID := ""
	for i := len(entries) - 1; i >= 0; i-- {
		if message := messageOf(entries[i], "user"); message != nil && !sessions.IsFromSession(messageText(message)) {
			return inboxEntry{}, false
		}
		if callID == "" {
			if message := messageOf(entries[i], "toolResult"); message != nil {
				details, _ := message["details"].(map[string]any)
				if details["awaitingChatReply"] == true {
					callID, _ = message["toolCallId"].(string)
				}
			}
			continue
		}
		message := messageOf(entries[i], "assistant")
		if message == nil {
			continue
		}
		blocks, _ := message["content"].([]any)
		for _, block := range blocks {
			call, _ := block.(map[string]any)
			if call["type"] != "toolCall" || call["id"] != callID {
				continue
			}
			id, _ := entries[i]["id"].(string)
			return inboxEntry{Kind: inboxQuestion, EntryID: id, Text: firstQuestion(call)}, true
		}
	}
	return inboxEntry{}, false
}

func firstQuestion(call map[string]any) string {
	arguments, _ := call["arguments"].(map[string]any)
	questions, _ := arguments["questions"].([]any)
	if len(questions) == 0 {
		return ""
	}
	first, _ := questions[0].(map[string]any)
	text, _ := first["question"].(string)
	return text
}

// messageOf returns the entry's message when it has this role, else nil.
func messageOf(entry map[string]any, role string) map[string]any {
	message, _ := entry["message"].(map[string]any)
	if entry["type"] != "message" || message["role"] != role {
		return nil
	}
	return message
}

func messageText(message map[string]any) string {
	if text, ok := message["content"].(string); ok {
		return text
	}
	blocks, _ := message["content"].([]any)
	var texts []string
	for _, block := range blocks {
		part, _ := block.(map[string]any)
		if text, _ := part["text"].(string); part["type"] == "text" && strings.TrimSpace(text) != "" {
			texts = append(texts, text)
		}
	}
	return strings.Join(texts, " ")
}

// inboxText is one short line without control characters and those that turn the
// direction of text.
func inboxText(text string) string {
	line := strings.Join(strings.Fields(strings.ToValidUTF8(text, "")), " ")
	const emojiJoiner = '\u200d'
	line = strings.Map(func(r rune) rune {
		if unicode.IsPrint(r) || r == emojiJoiner {
			return r
		}
		return -1
	}, line)
	runes := []rune(line)
	if len(runes) > maxInboxTextRunes {
		return string(runes[:maxInboxTextRunes-1]) + "…"
	}
	return line
}

// inboxEntries returns what the user can open, the newest first.
func (s *Server) inboxEntries() ([]inboxEntry, error) {
	kept, err := s.keptInboxEntries()
	if err != nil {
		return nil, err
	}
	// An archived session is not there. Its entry is back when it is. Looking for each
	// one alone would read all project folders every time.
	files, err := filepath.Glob(filepath.Join(s.sessionsDir, "*", "*.jsonl"))
	if err != nil {
		return nil, err
	}
	isThere := make(map[string]bool, len(files))
	for _, file := range files {
		isThere[filepath.Base(file)] = true
	}
	entries := make([]inboxEntry, 0, len(kept))
	for _, entry := range kept {
		if !isThere[entry.SessionID] {
			continue
		}
		resolved, err := s.resolveSummary(entry.SessionID)
		if err != nil {
			continue
		}
		entry.Name, entry.Project = inboxText(resolved.Session.Name), resolved.Session.Project
		s.lastKnownMu.Lock()
		_, entry.Running = s.lastKnown[entry.SessionID]
		s.lastKnownMu.Unlock()
		entries = append(entries, entry)
	}
	return entries, nil
}

// The connection is the only one of the database, so the rows are read to the end first.
func (s *Server) keptInboxEntries() ([]inboxEntry, error) {
	rows, err := s.db.Query(`SELECT id, session_id, kind, entry_id, text, schedule, ended_at, read FROM inbox ORDER BY id DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	entries := []inboxEntry{}
	for rows.Next() {
		var e inboxEntry
		if err := rows.Scan(&e.ID, &e.SessionID, &e.Kind, &e.EntryID, &e.Text, &e.Schedule, &e.EndedAt, &e.Read); err != nil {
			return nil, err
		}
		entries = append(entries, e)
	}
	return entries, rows.Err()
}

func (s *Server) handleGetInbox(w http.ResponseWriter, r *http.Request) {
	if s.db == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "inbox unavailable")
		return
	}
	entries, err := s.inboxEntries()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 0, map[string]any{"entries": entries})
}

// handleReadInbox marks entries read or unread. An id that a newer end has replaced
// changes nothing: the user has not seen that one.
func (s *Server) handleReadInbox(w http.ResponseWriter, r *http.Request) {
	var body struct {
		IDs  []int64 `json:"ids"`
		Read *bool   `json:"read"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if len(body.IDs) == 0 || body.Read == nil {
		writeJSONError(w, http.StatusBadRequest, "ids and read are required")
		return
	}
	if len(body.IDs) > maxInboxEntries+maxInboxQuestions {
		writeJSONError(w, http.StatusBadRequest, "too many ids")
		return
	}
	if s.db == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "inbox unavailable")
		return
	}
	if err := s.markInbox(body.IDs, *body.Read); err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	s.broadcastInbox()
	writeJSON(w, 0, map[string]any{"ok": true})
}

func (s *Server) markInbox(ids []int64, read bool) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	var update *sql.Stmt
	if update, err = tx.Prepare(`UPDATE inbox SET read = ? WHERE id = ?`); err != nil {
		return err
	}
	defer update.Close()
	for _, id := range ids {
		if _, err := update.Exec(read, id); err != nil {
			return err
		}
	}
	return tx.Commit()
}
