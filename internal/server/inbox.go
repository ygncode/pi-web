package server

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"maps"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
	"unicode"

	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

// The inbox keeps, for each session, how its last run ended, so that the user can
// find it later and on any device. Each machine keeps its own.

const (
	inboxEvent = "inbox"

	inboxQuestion   = "question" // the question tool waits for the user
	inboxFailed     = "failed"
	inboxNotStarted = "not_started" // a schedule's run, or a message that pi did not get
	inboxFinished   = "finished"
	inboxNoAnswer   = "no_answer" // such as when pi ended in the middle
	inboxStopped    = "stopped"   // by another session
	// About a whole restart of pi-web, with its sessions, see cut_off.go. `text` says how
	// pi-web ended.
	inboxCutOff    = "cut_off"
	inboxRestarted = "restarted" // the user did it himself, so it is only news

	maxInboxCutOffs = 50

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
	// Sessions of an entry about a restart, which has no session of its own.
	Sessions []cutOffSession `json:"sessions,omitempty"`
}

// sessionRun is a run that goes on.
type sessionRun struct {
	beganAt int64 // Unix milliseconds, of the clock that pi writes its times with
	// outside: it is not pi-web's own. A terminal's pi tells no more than that it runs,
	// and one without pi-web's extension only that its file changes.
	outside bool
	row     int64 // in inbox_runs, 0 without one
}

// How much later than the first line of an outside run pi-web may see that it runs.
const outsideRunDelay = 2 * time.Second

// noteRun notes when the session's run began, once. Call it before pi gets the message, and
// whenever the session is seen responding: extensions start runs too.
func (s *Server) noteRun(sessionID string) {
	run := sessionRun{beganAt: time.Now().UnixMilli()}
	if !s.piWebRunsSession(sessionID) {
		run = sessionRun{beganAt: time.Now().Add(-outsideRunDelay).UnixMilli(), outside: true}
	}
	s.runsMu.Lock()
	defer s.runsMu.Unlock()
	if known, ok := s.runs[sessionID]; ok && (!known.outside || run.outside) {
		return
	}
	if s.runs == nil {
		s.runs = make(map[string]sessionRun)
	}
	run.row = s.addRunRow(sessionID, run)
	s.runs[sessionID] = run
}

// takeRun returns the run that has ended, once.
func (s *Server) takeRun(sessionID string) (run sessionRun, ok bool) {
	s.runsMu.Lock()
	defer s.runsMu.Unlock()
	run, ok = s.runs[sessionID]
	delete(s.runs, sessionID)
	return run, ok
}

// sweepRuns forgets runs of pi-web that never became one, such as when the user stopped
// the message before pi had started: no end is told of them. idle has those that were idle
// in the sweep before; it returns the new ones.
func (s *Server) sweepRuns(idle map[string]sessionRun) map[string]sessionRun {
	s.runsMu.Lock()
	runs := maps.Clone(s.runs)
	s.runsMu.Unlock()
	next := map[string]sessionRun{}
	for sessionID, run := range runs {
		s.lastKnownMu.Lock()
		_, isRunning := s.lastKnown[sessionID]
		s.lastKnownMu.Unlock()
		if isRunning || s.piWebRunsSession(sessionID) || s.isEnding() {
			continue
		}
		if before, wasIdle := idle[sessionID]; !wasIdle || before != run {
			next[sessionID] = run
			continue
		}
		s.runsMu.Lock()
		if s.runs[sessionID] == run {
			delete(s.runs, sessionID)
			s.removeRunRow(run)
		}
		s.runsMu.Unlock()
	}
	return next
}

// noteSendFailed is for a message that pi-web accepted and pi did not answer. When no run
// began, nothing else tells of its end.
func (s *Server) noteSendFailed(ctx context.Context, sessionID string, err error) {
	if s.disableBackgroundJobs || errors.Is(err, context.Canceled) || errors.Is(err, workers.ErrStartStopped) ||
		errors.Is(err, workers.ErrCompacting) || s.piWebRunsSession(sessionID) {
		return
	}
	run, isOpen := s.takeRun(sessionID)
	end := s.endOfRun(sessionID, run)
	if isOpen && s.isCutOff(ctx, end) {
		return
	}
	defer s.removeRunRow(run)
	var unsent *workers.NotHandedOver
	switch {
	case errors.As(err, &unsent):
		s.noteInInbox(end, "", workers.ForBrowser(err))
	case isOpen:
		s.noteInInbox(end, "", "")
	}
}

// endedRun is what the session said when its run ended. The next message can be in the
// session a moment later, so read it at once, before any waiting.
type endedRun struct {
	sessionRun
	sessionID string
	entries   []map[string]any
	number    int64 // of later ends it is higher
	stopAsked bool
	byUser    bool // who asked for the stop
}

func (s *Server) endOfRun(sessionID string, run sessionRun) endedRun {
	end := endedRun{sessionRun: run, sessionID: sessionID, number: s.lastEndNumber.Add(1)}
	if byUser, asked := s.stopAsked.LoadAndDelete(sessionID); asked {
		end.stopAsked, end.byUser = true, byUser.(bool)
	}
	if s.cache != nil {
		if resolved, err := s.cache.Resolve(s.sessionsDir, sessionID); err == nil {
			end.entries = resolved.Session.Entries
		}
	}
	return end
}

// noteInInbox keeps how the run of the session ended. startError is why a schedule's
// run did not start, or why pi did not get the message.
func (s *Server) noteInInbox(end endedRun, schedule, startError string) {
	sessionID := end.sessionID
	if s.db == nil || end.entries == nil || s.isBtwSession(sessionID) {
		return
	}
	s.inboxMu.Lock()
	defer s.inboxMu.Unlock()
	if s.notedEnds[sessionID] > end.number {
		return // a later run has ended meanwhile
	}
	var err error
	entry := lastRunEnd(end.entries, end.beganAt)
	if end.stopAsked && entry.Kind == inboxNoAnswer {
		entry.Kind = inboxStopped // before pi has written that
	}
	// pi writes that a run was stopped, but not by whom. Without a session that asked
	// for it, it was the user, here or in a terminal.
	isNews := entry.Kind != inboxStopped || end.stopAsked && !end.byUser
	if startError != "" {
		entry, isNews = inboxEntry{Kind: inboxNotStarted, Text: startError}, true
	}
	if end.outside && entry.Kind == inboxNoAnswer {
		return // It may just think or wait for a tool.
	}
	// Only now: an end that says nothing must not hide the one that noteSendFailed tells.
	if s.notedEnds == nil {
		s.notedEnds = make(map[string]int64)
	}
	s.notedEnds[sessionID] = end.number
	if question, isOpen := openQuestion(end.entries); isOpen {
		// A later run that went wrong makes it unread again. Otherwise the same question is
		// no news, however often messages of other sessions end a run.
		wentWrong := isNews && entry.Kind != inboxFinished && entry.EntryID != question.EntryID
		entry, isNews = question, true
		if !wentWrong && s.isInInbox(sessionID, question) {
			return
		}
	} else if entry.EntryID != "" && s.isInInbox(sessionID, entry) {
		return // told before, such as by the pi-web before a restart
	}
	if isNews {
		_, err = s.db.Exec(`INSERT OR REPLACE INTO inbox (session_id, kind, entry_id, text, schedule, ended_at) VALUES (?, ?, ?, ?, ?, ?)`,
			sessionID, entry.Kind, entry.EntryID, inboxText(entry.Text), inboxText(schedule), s.now().UnixMilli())
	} else {
		// An older end is no news either.
		_, err = s.db.Exec(`DELETE FROM inbox WHERE session_id = ?`, sessionID)
	}
	if err == nil {
		// What needs the user has no age limit, only a number: beyond it the oldest
		// questions are only in their sessions.
		for _, limit := range []struct {
			kind string
			most int
		}{{inboxQuestion, maxInboxQuestions}, {inboxCutOff, maxInboxCutOffs}} {
			if err == nil {
				_, err = s.db.Exec(`DELETE FROM inbox WHERE kind = ?1 AND id NOT IN (SELECT id FROM inbox WHERE kind = ?1 ORDER BY id DESC LIMIT ?2)`, limit.kind, limit.most)
			}
		}
		if err == nil {
			_, err = s.db.Exec(`DELETE FROM inbox WHERE kind NOT IN (?1, ?2) AND
				(ended_at < ?3 OR id NOT IN (SELECT id FROM inbox WHERE kind NOT IN (?1, ?2) ORDER BY id DESC LIMIT ?4))`,
				inboxQuestion, inboxCutOff, s.now().Add(-inboxMaxAge).UnixMilli(), maxInboxEntries)
		}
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
		CutOff    int `json:"cutOff"`
	}
	for _, entry := range entries {
		if !entry.Read {
			counts.Unread++
		}
		switch entry.Kind {
		case inboxQuestion:
			counts.Questions++
		case inboxCutOff:
			counts.CutOff++
		}
	}
	if msg, err := formatSSEJSONEvent(inboxEvent, counts); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

func (s *Server) isInInbox(sessionID string, entry inboxEntry) bool {
	var one int
	return s.db.QueryRow(`SELECT 1 FROM inbox WHERE session_id = ? AND entry_id = ? AND kind = ?`, sessionID, entry.EntryID, entry.Kind).Scan(&one) == nil
}

func (s *Server) isBtwSession(sessionID string) bool {
	var one int
	return s.db.QueryRow(`SELECT 1 FROM btw_sessions WHERE btw_id = ?`, sessionID).Scan(&one) == nil
}

// lastRunEnd returns kind, text and entry id for the end of a run. Only what follows the
// last message of the user, and is not older than the run, counts: an older answer belongs
// to an older run. pi can end before it has written even the message.
func lastRunEnd(entries []map[string]any, beganAt int64) inboxEntry {
	for i := len(entries) - 1; i >= 0; i-- {
		// Only messages: pi-web writes its own lines, such as a title, with whole seconds.
		if entries[i]["type"] == "message" && isOlder(entries[i], beganAt) {
			break
		}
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

// isOlder is false for an entry without a time.
func isOlder(entry map[string]any, than int64) bool {
	text, _ := entry["timestamp"].(string)
	at, err := time.Parse(time.RFC3339, text)
	return err == nil && at.UnixMilli() < than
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
	cutOff, err := s.cutOffSessions()
	if err != nil {
		return nil, err
	}
	entries := make([]inboxEntry, 0, len(kept))
	for _, entry := range kept {
		if entry.Kind == inboxCutOff || entry.Kind == inboxRestarted {
			for _, session := range cutOff[entry.SessionID] {
				if resolved, err := s.resolveSummary(session.SessionID); isThere[session.SessionID] && err == nil {
					session.Name, session.Project = inboxText(resolved.Session.Name), resolved.Session.Project
					entry.Sessions = append(entry.Sessions, session)
				}
			}
			if entry.SessionID = ""; len(entry.Sessions) > 0 {
				entries = append(entries, entry)
			}
			continue
		}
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
	if len(body.IDs) > maxInboxEntries+maxInboxQuestions+maxInboxCutOffs {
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
