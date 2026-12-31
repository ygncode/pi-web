package server

import (
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"log"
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
		replaced_at DATETIME NOT NULL,
		own_step INTEGER NOT NULL -- 1: whoever replaced it had written it too
	)`
	// Of the own steps, and as many again of the others.
	keptReplacedScratchpads = 20
)

// Who saved the notes, as far as a request tells. Older pages send no mode, an older
// pi-web-ctl does.
const (
	savedWithVersion = "version"
	savedByOldPage   = "page"
	savedByOldCtl    = "pi-web-ctl"
)

// scratchpadWriter is who wrote the version of a project's notes. Only in memory: when
// it is not known, a replaced text counts as somebody else's.
type scratchpadWriter struct{ version, by string }

func (s *Server) rememberScratchpadWriter(project, content, by string) {
	s.scratchpadWritersMu.Lock()
	defer s.scratchpadWritersMu.Unlock()
	if s.scratchpadWriters == nil {
		s.scratchpadWriters = map[string]scratchpadWriter{}
	}
	s.scratchpadWriters[project] = scratchpadWriter{scratchpadVersion(content), by}
}

func (s *Server) wroteScratchpad(project, content, by string) bool {
	s.scratchpadWritersMu.Lock()
	defer s.scratchpadWritersMu.Unlock()
	return s.scratchpadWriters[project] == scratchpadWriter{scratchpadVersion(content), by}
}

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

	reply := s.scratchpadReply(project, content)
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
		s.rememberScratchpadWriter(body.Project, content, savedWithVersion)
		s.notifyScratchpadChanged(body.Project, content)
		reply := s.scratchpadReply(body.Project, content)
		reply["ok"] = true
		writeJSON(w, http.StatusOK, reply)
		return
	}

	by := savedWithVersion
	if body.Version == "" {
		by = savedByOldCtl
		if body.Mode == "" {
			by = savedByOldPage
		}
	}
	before := s.lastReplacedScratchpad(body.Project)
	current, saved, err := s.replaceScratchpad(body.Project, body.Content, body.Version, by)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to save scratchpad: "+err.Error())
		return
	}
	if !saved {
		reply := s.scratchpadReply(body.Project, current)
		reply["error"] = "the notes have changed since version " + body.Version + "; nothing was saved"
		reply["code"] = "scratchpad_changed"
		writeJSON(w, http.StatusConflict, reply)
		return
	}
	s.notifyScratchpadChanged(body.Project, body.Content)
	reply := s.scratchpadReply(body.Project, body.Content)
	reply["ok"] = true
	if by != savedWithVersion && reply["lastReplaced"] != before {
		// An older pi-web-ctl prints the whole answer, so pi reads this.
		reply["warning"] = "this save named no version and removed text from the notes; the text was kept: " +
			"a newer pi-web-ctl prints it with `notes read --replaced`"
	}
	writeJSON(w, http.StatusOK, reply)
}

// scratchpadReply is what every answer and event about the notes has. lastReplaced is
// the newest kept text, 0 without one: the page tells the user when it changes.
func (s *Server) scratchpadReply(project, content string) map[string]any {
	return map[string]any{
		"content":      content,
		"version":      scratchpadVersion(content),
		"lastReplaced": s.lastReplacedScratchpad(project),
	}
}

func (s *Server) lastReplacedScratchpad(project string) int64 {
	var id int64
	if err := s.db.QueryRow(`SELECT COALESCE(MAX(id), 0) FROM scratchpads_replaced WHERE project_path = ?`, project).Scan(&id); err != nil {
		log.Printf("scratchpad: look for replaced texts: %v", err)
	}
	return id
}

// replaceScratchpad saves content unless the notes are no longer what version names.
// It then returns the present text and false. Without a version it always saves, and
// keeps what gets lost by that.
func (s *Server) replaceScratchpad(project, content, version, by string) (current string, saved bool, err error) {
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
		saved, err := s.writeScratchpad(project, content, current, version == "", by)
		if err != nil {
			return "", false, err
		}
		if saved {
			s.rememberScratchpadWriter(project, content, by)
			return content, true, nil
		}
	}
}

// writeScratchpad saves content if the notes still are current: nobody, also no other
// pi-web on this database, may have written since the lookup.
func (s *Server) writeScratchpad(project, content, current string, keepsReplaced bool, by string) (bool, error) {
	ownStep := s.wroteScratchpad(project, current, by)
	tx, err := s.db.Begin()
	if err != nil {
		return false, err
	}
	defer tx.Rollback()
	result, err := tx.Exec(`INSERT INTO scratchpads (project_path, content, updated_at)
			VALUES (?, ?, ?)
			ON CONFLICT(project_path) DO UPDATE SET content=excluded.content, updated_at=excluded.updated_at
			WHERE COALESCE(scratchpads.content, '') = ?`,
			project, content, time.Now(), current)
	if err != nil {
		return false, err
	}
	if rows, err := result.RowsAffected(); err != nil || rows == 0 {
		return false, err
	}
	if keepsReplaced && !goesOnIn(current, content) {
		if err := keepReplacedScratchpad(tx, project, current, ownStep); err != nil {
			return false, err
		}
	}
	return true, tx.Commit()
}

// keepReplacedScratchpad keeps a text that a save without a version replaced. An older
// page saves after every pause in typing, so its own steps are counted apart: they never
// push out what somebody else wrote.
func keepReplacedScratchpad(tx *sql.Tx, project, replaced string, ownStep bool) error {
	if _, err := tx.Exec(`INSERT INTO scratchpads_replaced (project_path, content, replaced_at, own_step) VALUES (?, ?, ?, ?)`,
		project, replaced, time.Now(), ownStep); err != nil {
		return err
	}
	_, err := tx.Exec(`DELETE FROM scratchpads_replaced WHERE project_path = ? AND own_step = ? AND id NOT IN (
		SELECT id FROM scratchpads_replaced WHERE project_path = ? AND own_step = ? ORDER BY id DESC LIMIT ?)`,
		project, ownStep, project, ownStep, keptReplacedScratchpads)
	return err
}

// goesOnIn reports whether new has each line of old, in the same order. Empty lines and
// spaces around a line do not count.
func goesOnIn(old, new string) bool {
	newLines := strings.Split(new, "\n")
	for _, line := range strings.Split(old, "\n") {
		line = strings.TrimSpace(line)
		if line == "" {
			continue
		}
		at := slices.IndexFunc(newLines, func(newLine string) bool { return strings.TrimSpace(newLine) == line })
		if at < 0 {
			return false
		}
		newLines = newLines[at+1:]
	}
	return true
}

type replacedScratchpad struct {
	ID         int64     `json:"id"`
	Content    string    `json:"content"`
	ReplacedAt time.Time `json:"replacedAt"`
}

// replacedScratchpads returns the kept texts, the newest first.
func (s *Server) replacedScratchpads(project string) ([]replacedScratchpad, error) {
	rows, err := s.db.Query(`SELECT id, content, replaced_at FROM scratchpads_replaced WHERE project_path = ? ORDER BY id DESC`, project)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	texts := []replacedScratchpad{}
	for rows.Next() {
		var text replacedScratchpad
		if err := rows.Scan(&text.ID, &text.Content, &text.ReplacedAt); err != nil {
			return nil, err
		}
		texts = append(texts, text)
	}
	return texts, rows.Err()
}

func (s *Server) notifyScratchpadChanged(project, content string) {
	payload := s.scratchpadReply(project, content)
	payload["project"] = project
	if msg, err := formatSSEJSONEvent("scratchpad", payload); err == nil {
		s.broadcast(globalSessID, msg)
	}
}
