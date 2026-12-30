package server

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"time"

	"pi-web/internal/files"
	"pi-web/internal/git"
	"pi-web/internal/sessions"
)

// Review comments are GitHub-style notes a reviewer attaches to a line range of
// the session's working-tree diff. Like annotations they are NOT session data —
// they live in the app database keyed by session id and never touch the
// append-only JSONL.
const reviewCommentsSchema = `CREATE TABLE IF NOT EXISTS review_comments (
	id          TEXT PRIMARY KEY,
	session_id  TEXT NOT NULL,
	file        TEXT NOT NULL,
	start_line  INTEGER NOT NULL,
	end_line    INTEGER NOT NULL,
	side        TEXT NOT NULL,
	body        TEXT,
	created_at  INTEGER
)`

const reviewCommentsIndex = `CREATE INDEX IF NOT EXISTS idx_review_comments_session ON review_comments (session_id)`

type reviewComment struct {
	ID        string `json:"id"`
	SessionID string `json:"sessionId"`
	File      string `json:"file"`
	StartLine int    `json:"startLine"`
	EndLine   int    `json:"endLine"`
	Side      string `json:"side"`
	Body      string `json:"body"`
	CreatedAt int64  `json:"createdAt"`
}

func newReviewCommentID() string {
	b := make([]byte, 12)
	if _, err := rand.Read(b); err != nil {
		return fmt.Sprintf("rc-%d", time.Now().UnixNano())
	}
	return "rc-" + hex.EncodeToString(b)
}

// handleGitDiff returns the uncommitted working-tree diff (tracked changes plus
// untracked files) of the repository the session works in, along with the
// current branch. Paths start at the repository root; when the session works in
// a folder below it, root says where that is.
func (s *Server) handleGitDiff(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	_, cwd, err := s.resolveSessionCwd(r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	if r.URL.Query().Has("file") {
		s.writeFileDiff(w, r, cwd)
		return
	}
	diff, truncated, err := git.WorkingTreeDiff(cwd)
	if err != nil && !errors.Is(err, git.ErrNotRepo) {
		writeJSONError(w, http.StatusInternalServerError, "git could not compare the files: "+err.Error())
		return
	}
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]any{"isRepo": false, "diff": ""})
		return
	}
	branch, _ := git.CurrentBranch(cwd)
	response := map[string]any{"isRepo": true, "diff": diff, "branch": branch, "truncated": truncated}
	if root, isSubfolder, err := git.RepoRoot(cwd); err == nil && isSubfolder {
		response["root"] = root
	}
	writeJSON(w, http.StatusOK, response)
}

// writeFileDiff answers with the diff of one file including its unchanged lines,
// for unfolding them. The rest of a file that usually holds secrets is not shown.
func (s *Server) writeFileDiff(w http.ResponseWriter, r *http.Request, cwd string) {
	w.Header().Set("Cache-Control", "no-store")
	file, previous := r.URL.Query().Get("file"), r.URL.Query().Get("previous")
	for _, name := range []string{file, previous} {
		if name == "" && name != file {
			continue
		}
		if _, err := files.ProjectPath(name); err != nil || name == "." || files.SensitivePath(name) {
			writeJSONError(w, http.StatusNotFound, "file unavailable")
			return
		}
	}
	diff, err := git.FileDiff(r.Context(), cwd, file, previous)
	switch {
	case errors.Is(err, git.ErrDiffTooLarge):
		writeJSONError(w, http.StatusRequestEntityTooLarge, err.Error())
	case errors.Is(err, git.ErrNotRepo):
		writeJSONError(w, http.StatusNotFound, "file unavailable")
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, "git could not compare the file")
	default:
		writeJSON(w, http.StatusOK, map[string]any{"isRepo": true, "diff": diff})
	}
}

func (s *Server) listReviewComments(sessionID string) ([]reviewComment, error) {
	out := []reviewComment{}
	if s.db == nil || sessionID == "" {
		return out, nil
	}
	rows, err := s.db.Query(`SELECT id, session_id, file, start_line, end_line, side, body, created_at
		FROM review_comments WHERE session_id = ? ORDER BY created_at, id`, sessionID)
	if err != nil {
		return out, err
	}
	defer rows.Close()
	for rows.Next() {
		var c reviewComment
		if err := rows.Scan(&c.ID, &c.SessionID, &c.File, &c.StartLine, &c.EndLine,
			&c.Side, &c.Body, &c.CreatedAt); err != nil {
			return out, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// reapOrphanedReviewComments deletes review comments whose session no longer
// exists. Comments live in the app DB keyed by session id and are never part of
// the append-only JSONL, so a deleted session would otherwise leave them behind
// forever. `all` must be the full, unfiltered session list. Archived sessions
// still exist, so their comments are kept for when they are restored.
func (s *Server) reapOrphanedReviewComments(all []sessions.SessionSummary) {
	if s.db == nil {
		return
	}
	archived, err := s.loadArchivedSummaries()
	if err != nil {
		return
	}
	existing := make(map[string]bool, len(all)+len(archived))
	for _, sum := range all {
		existing[sum.ID] = true
	}
	for _, sum := range archived {
		existing[sum.ID] = true
	}
	rows, err := s.db.Query("SELECT DISTINCT session_id FROM review_comments")
	if err != nil {
		return
	}
	var orphans []string
	for rows.Next() {
		var sessionID string
		if err := rows.Scan(&sessionID); err != nil {
			continue
		}
		if !existing[sessionID] {
			orphans = append(orphans, sessionID)
		}
	}
	rows.Close()
	for _, sessionID := range orphans {
		_, _ = s.db.Exec("DELETE FROM review_comments WHERE session_id = ?", sessionID)
	}
}

func (s *Server) handleReviewComments(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		s.handleListReviewComments(w, r)
	case http.MethodPost:
		s.handleCreateReviewComment(w, r)
	case http.MethodDelete:
		s.handleDeleteReviewComment(w, r)
	default:
		w.Header().Set("Allow", "GET, POST, DELETE")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (s *Server) handleListReviewComments(w http.ResponseWriter, r *http.Request) {
	session := r.URL.Query().Get("session")
	if session == "" {
		writeJSONError(w, http.StatusBadRequest, "session query parameter is required")
		return
	}
	if s.db == nil {
		writeJSONError(w, http.StatusInternalServerError, "database is unavailable")
		return
	}
	comments, err := s.listReviewComments(session)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to query review comments: "+err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"comments": comments})
}

func (s *Server) handleCreateReviewComment(w http.ResponseWriter, r *http.Request) {
	session := r.URL.Query().Get("session")
	if session == "" {
		writeJSONError(w, http.StatusBadRequest, "session query parameter is required")
		return
	}
	if s.db == nil {
		writeJSONError(w, http.StatusInternalServerError, "database is unavailable")
		return
	}

	var c reviewComment
	if !decodeJSONBody(w, r, &c) {
		return
	}
	if c.File == "" {
		writeJSONError(w, http.StatusBadRequest, "file is required")
		return
	}
	if c.StartLine < 1 || c.EndLine < c.StartLine {
		writeJSONError(w, http.StatusBadRequest, "invalid line range")
		return
	}

	c.SessionID = session
	if c.ID == "" {
		c.ID = newReviewCommentID()
	}
	if c.Side != "old" {
		c.Side = "new"
	}
	if c.CreatedAt == 0 {
		c.CreatedAt = time.Now().UnixMilli()
	}

	_, err := s.db.Exec(`INSERT INTO review_comments
		(id, session_id, file, start_line, end_line, side, body, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(id) DO UPDATE SET
			file=excluded.file, start_line=excluded.start_line, end_line=excluded.end_line,
			side=excluded.side, body=excluded.body`,
		c.ID, c.SessionID, c.File, c.StartLine, c.EndLine, c.Side, c.Body, c.CreatedAt)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to save review comment: "+err.Error())
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"comment": c})
}

func (s *Server) handleDeleteReviewComment(w http.ResponseWriter, r *http.Request) {
	session := r.URL.Query().Get("session")
	id := r.URL.Query().Get("id")
	if session == "" || id == "" {
		writeJSONError(w, http.StatusBadRequest, "session and id query parameters are required")
		return
	}
	if s.db == nil {
		writeJSONError(w, http.StatusInternalServerError, "database is unavailable")
		return
	}
	if _, err := s.db.Exec(`DELETE FROM review_comments WHERE id = ? AND session_id = ?`, id, session); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to delete review comment: "+err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}
