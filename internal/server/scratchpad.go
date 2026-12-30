package server

import (
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"net/http"
	"slices"
	"strings"
	"time"
)

const (
	scratchpadsSchema = `CREATE TABLE IF NOT EXISTS scratchpads (
		project_path TEXT PRIMARY KEY,
		content TEXT,
		updated_at DATETIME
	)`
	// Texts that a save without a version replaced. See keepReplacedScratchpad.
	replacedScratchpadsSchema = `CREATE TABLE IF NOT EXISTS scratchpads_replaced (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		project_path TEXT NOT NULL,
		content TEXT NOT NULL,
		replaced_at DATETIME NOT NULL
	)`
	keptReplacedScratchpads = 20
)

// scratchpadVersion names a text of the notes. pi-web-ctl computes the same for a
// pi-web that does not send it.
func scratchpadVersion(content string) string {
	sum := sha256.Sum256([]byte(content))
	return hex.EncodeToString(sum[:8])
}

// lookupScratchpad returns the saved scratchpad content for a project path.
// An unknown project (or no database) yields an empty string, not an error, so
// callers on the page-render path can pre-fill the textarea best-effort.
func (s *Server) lookupScratchpad(project string) (string, error) {
	if project == "" || s.db == nil {
		return "", nil
	}
	var content string
	err := s.db.QueryRow("SELECT content FROM scratchpads WHERE project_path = ?", project).Scan(&content)
	if err == sql.ErrNoRows {
		return "", nil
	}
	return content, err
}

func (s *Server) handleGetScratchpad(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	project := r.URL.Query().Get("project")
	if project == "" {
		writeJSONError(w, http.StatusBadRequest, "project query parameter is required")
		return
	}

	if s.db == nil {
		writeJSONError(w, http.StatusInternalServerError, "database is unavailable")
		return
	}

	content, err := s.lookupScratchpad(project)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to query scratchpad: "+err.Error())
		return
	}

	reply := map[string]any{"content": content, "version": scratchpadVersion(content)}
	if r.URL.Query().Get("replaced") == "1" {
		if reply["replaced"], err = s.replacedScratchpads(project); err != nil {
			writeJSONError(w, http.StatusInternalServerError, "failed to query replaced texts: "+err.Error())
			return
		}
	}
	writeJSON(w, http.StatusOK, reply)
}

func (s *Server) handleSaveScratchpad(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var body struct {
		Project string `json:"project"`
		Content string `json:"content"`
		Mode    string `json:"mode"`
		// The version a replace is based on. Older pages and pi-web-ctl send none.
		Version string `json:"version"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}

	if body.Project == "" {
		writeJSONError(w, http.StatusBadRequest, "project is required")
		return
	}

	mode := strings.TrimSpace(strings.ToLower(body.Mode))
	if mode == "" {
		mode = "replace"
	}
	if mode != "replace" && mode != "append" {
		writeJSONError(w, http.StatusBadRequest, "mode must be replace or append")
		return
	}

	if s.db == nil {
		writeJSONError(w, http.StatusInternalServerError, "database is unavailable")
		return
	}

	if mode == "append" {
		_, err := s.db.Exec(`INSERT INTO scratchpads (project_path, content, updated_at)
			VALUES (?, ?, ?)
			ON CONFLICT(project_path) DO UPDATE SET
				content = scratchpads.content || excluded.content,
				updated_at = excluded.updated_at`,
			body.Project, body.Content, time.Now())
		content := body.Content
		if err == nil {
			content, err = s.lookupScratchpad(body.Project)
		}
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, "failed to save scratchpad: "+err.Error())
			return
		}
		s.notifyScratchpadChanged(body.Project, content)
		writeJSON(w, http.StatusOK, map[string]any{"ok": true, "content": content, "version": scratchpadVersion(content)})
		return
	}

	current, saved, err := s.replaceScratchpad(body.Project, body.Content, body.Version)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to save scratchpad: "+err.Error())
		return
	}
	if !saved {
		writeJSON(w, http.StatusConflict, map[string]any{
			"error":   "the notes have changed since version " + body.Version + "; nothing was saved",
			"code":    "scratchpad_changed",
			"content": current,
			"version": scratchpadVersion(current),
		})
		return
	}
	s.notifyScratchpadChanged(body.Project, body.Content)
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "content": body.Content, "version": scratchpadVersion(body.Content)})
}

// replaceScratchpad saves content unless the notes are no longer what version names.
// It then returns the present text and false. Without a version it always saves, and
// keeps what gets lost by that.
func (s *Server) replaceScratchpad(project, content, version string) (current string, saved bool, err error) {
	for {
		if current, err = s.lookupScratchpad(project); err != nil {
			return "", false, err
		}
		// Sent again because the answer was lost.
		if content == current {
			return current, true, nil
		}
		if version != "" && version != scratchpadVersion(current) {
			return current, false, nil
		}
		if version == "" {
			if err := s.keepReplacedScratchpad(project, current, content); err != nil {
				return "", false, err
			}
		}
		// Only if nobody, also no other pi-web on this database, wrote since the lookup.
		result, err := s.db.Exec(`INSERT INTO scratchpads (project_path, content, updated_at)
			VALUES (?, ?, ?)
			ON CONFLICT(project_path) DO UPDATE SET content=excluded.content, updated_at=excluded.updated_at
			WHERE COALESCE(scratchpads.content, '') = ?`,
			project, content, time.Now(), current)
		if err != nil {
			return "", false, err
		}
		if rows, err := result.RowsAffected(); err != nil || rows > 0 {
			return content, true, err
		}
	}
}

// keepReplacedScratchpad keeps a text that a save without a version replaces, unless
// all its lines go on in the new one. An older page saves after every pause in typing,
// and those steps would push out what somebody else wrote.
func (s *Server) keepReplacedScratchpad(project, replaced, content string) error {
	if goesOnIn(replaced, content) {
		return nil
	}
	if _, err := s.db.Exec(`INSERT INTO scratchpads_replaced (project_path, content, replaced_at) VALUES (?, ?, ?)`,
		project, replaced, time.Now()); err != nil {
		return err
	}
	_, err := s.db.Exec(`DELETE FROM scratchpads_replaced WHERE project_path = ? AND id NOT IN (
		SELECT id FROM scratchpads_replaced WHERE project_path = ? ORDER BY id DESC LIMIT ?)`,
		project, project, keptReplacedScratchpads)
	return err
}

// goesOnIn reports whether each line of old is part of a line of new, in the same order.
func goesOnIn(old, new string) bool {
	newLines := strings.Split(new, "\n")
	for _, line := range strings.Split(old, "\n") {
		line = strings.TrimSpace(line)
		if line == "" {
			continue
		}
		at := slices.IndexFunc(newLines, func(newLine string) bool { return strings.Contains(newLine, line) })
		if at < 0 {
			return false
		}
		newLines = newLines[at+1:]
	}
	return true
}

type replacedScratchpad struct {
	Content    string    `json:"content"`
	ReplacedAt time.Time `json:"replacedAt"`
}

// replacedScratchpads returns the kept texts, the newest first.
func (s *Server) replacedScratchpads(project string) ([]replacedScratchpad, error) {
	rows, err := s.db.Query(`SELECT content, replaced_at FROM scratchpads_replaced WHERE project_path = ? ORDER BY id DESC`, project)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	texts := []replacedScratchpad{}
	for rows.Next() {
		var text replacedScratchpad
		if err := rows.Scan(&text.Content, &text.ReplacedAt); err != nil {
			return nil, err
		}
		texts = append(texts, text)
	}
	return texts, rows.Err()
}

func (s *Server) notifyScratchpadChanged(project, content string) {
	payload := map[string]any{"project": project, "content": content, "version": scratchpadVersion(content)}
	if msg, err := formatSSEJSONEvent("scratchpad", payload); err == nil {
		s.broadcast(globalSessID, msg)
	}
}
