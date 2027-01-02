package server

import (
	"database/sql"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"sort"
	"strconv"
	"strings"

	"pi-web/internal/sessions"
)

var (
	errEmptyPath    = errors.New("path is required")
	errRelativePath = errors.New("path must be absolute")
)

// projectPrefsSchema creates the table that records which projects are shown on
// the index page. A project is "enabled" when it should appear; new projects
// discovered after the first run default to disabled (allowlist), while the
// very first run seeds every existing project as enabled so the homepage looks
// unchanged until the user starts curating.
const projectPrefsSchema = `CREATE TABLE IF NOT EXISTS project_prefs (
	project_path TEXT PRIMARY KEY,
	enabled INTEGER NOT NULL DEFAULT 1,
	source TEXT NOT NULL DEFAULT 'discovered',
	updated_at DATETIME
)`

// appSettingsSchema holds simple key/value app preferences. Currently only the
// project-filter master switch.
const appSettingsSchema = `CREATE TABLE IF NOT EXISTS app_settings (
	key TEXT PRIMARY KEY,
	value TEXT
)`

const settingProjectFilterEnabled = "project_filter_enabled"

// settingShowNewProjects is set when hiding a project turned the filter on: the user
// wanted that one gone, not every project that comes later.
const settingShowNewProjects = "project_filter_shows_new"

// projectFilterEnabled reports whether the homepage should be filtered to only
// enabled projects. Off by default: with the filter off every project (and any
// new session) shows up normally.
func (s *Server) projectFilterEnabled() bool {
	return s.appSettingOn(settingProjectFilterEnabled)
}

func (s *Server) appSettingOn(key string) bool {
	if s.db == nil {
		return false
	}
	var v string
	if err := s.db.QueryRow("SELECT value FROM app_settings WHERE key = ?", key).Scan(&v); err != nil {
		return false
	}
	return v == "1"
}

func (s *Server) setProjectFilterEnabled(enabled bool) {
	if s.db == nil {
		return
	}
	_ = setAppSetting(s.db, settingProjectFilterEnabled, enabled)
}

func setAppSetting(db interface {
	Exec(query string, args ...any) (sql.Result, error)
}, key string, on bool) error {
	v := "0"
	if on {
		v = "1"
	}
	_, err := db.Exec(`INSERT INTO app_settings (key, value) VALUES (?, ?)
		ON CONFLICT(key) DO UPDATE SET value=excluded.value`, key, v)
	return err
}

// hideProject hides one project and changes nothing else in the lists. With the filter
// off they show every project, whatever its row says, so all others are enabled first.
func (s *Server) hideProject(path string) error {
	summaries, err := s.loadSummaries()
	if err != nil {
		return err
	}
	s.syncProjectPrefs(distinctProjects(summaries))
	filterOn := s.projectFilterEnabled()
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	now := s.now()
	if !filterOn {
		if _, err := tx.Exec("UPDATE project_prefs SET enabled = 1, updated_at = ? WHERE enabled = 0", now); err != nil {
			return err
		}
		if err := setAppSetting(tx, settingShowNewProjects, true); err != nil {
			return err
		}
		if err := setAppSetting(tx, settingProjectFilterEnabled, true); err != nil {
			return err
		}
	}
	if _, err := tx.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at)
		VALUES (?, 0, 'discovered', ?)
		ON CONFLICT(project_path) DO UPDATE SET enabled=0, updated_at=excluded.updated_at`, path, now); err != nil {
		return err
	}
	return tx.Commit()
}

type projectEntry struct {
	Path              string   `json:"path"`
	Enabled           bool     `json:"enabled"`
	SessionCount      int      `json:"sessionCount"`
	Source            string   `json:"source"`
	RunningSessionIDs []string `json:"runningSessionIds,omitempty"`
}

// distinctProjects returns the unique, non-empty project paths in first-seen
// order.
func distinctProjects(summaries []sessions.SessionSummary) []string {
	seen := make(map[string]bool)
	out := make([]string, 0)
	for _, sum := range summaries {
		if sum.Project == "" || seen[sum.Project] {
			continue
		}
		seen[sum.Project] = true
		out = append(out, sum.Project)
	}
	return out
}

// syncProjectPrefs records any not-yet-tracked discovered projects. On the very
// first run (empty table) every discovered project is enabled; afterwards new
// projects are inserted disabled so they stay hidden until the user enables
// them, unless settingShowNewProjects is set. Existing rows are never modified.
func (s *Server) syncProjectPrefs(discovered []string) {
	if s.db == nil || len(discovered) == 0 {
		return
	}
	var count int
	if err := s.db.QueryRow("SELECT COUNT(*) FROM project_prefs").Scan(&count); err != nil {
		return
	}
	defaultEnabled := 0
	if count == 0 || s.appSettingOn(settingShowNewProjects) {
		defaultEnabled = 1
	}
	// In one transaction: each commit waits for the disk, and the first look at many
	// projects held up the session list for as long as all of those together.
	tx, err := s.db.Begin()
	if err != nil {
		return
	}
	defer tx.Rollback()
	now := s.now()
	for _, p := range discovered {
		if p == "" {
			continue
		}
		if _, err := tx.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at)
			VALUES (?, ?, 'discovered', ?)
			ON CONFLICT(project_path) DO NOTHING`, p, defaultEnabled, now); err != nil {
			return
		}
	}
	_ = tx.Commit()
}

// enabledProjectSet returns the set of enabled project paths. The second return
// value is false when preferences are unavailable (no database), in which case
// callers should treat every project as enabled.
func (s *Server) enabledProjectSet() (map[string]bool, bool) {
	if s.db == nil {
		return nil, false
	}
	rows, err := s.db.Query("SELECT project_path FROM project_prefs WHERE enabled = 1")
	if err != nil {
		return nil, false
	}
	defer rows.Close()
	set := make(map[string]bool)
	for rows.Next() {
		var p string
		if err := rows.Scan(&p); err != nil {
			return nil, false
		}
		set[p] = true
	}
	return set, true
}

// filterEnabledSummaries drops sessions whose project is disabled. Sessions with
// an empty project are always kept. With no database it is a no-op.
func (s *Server) filterEnabledSummaries(summaries []sessions.SessionSummary) []sessions.SessionSummary {
	if s.db == nil || !s.projectFilterEnabled() {
		return summaries
	}
	s.syncProjectPrefs(distinctProjects(summaries))
	enabled, ok := s.enabledProjectSet()
	if !ok {
		return summaries
	}
	out := make([]sessions.SessionSummary, 0, len(summaries))
	for _, sum := range summaries {
		if sum.Project == "" || enabled[sum.Project] {
			out = append(out, sum)
		}
	}
	return out
}

func (s *Server) handleApiProjects(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	summaries, err := s.loadSummaries()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}

	q := r.URL.Query()
	currentProject := q.Get("current")
	currentSessionLimit, _ := strconv.Atoi(q.Get("sessionLimit"))
	currentSessions := make([]sessions.SessionSummary, 0)
	currentSessionsTotal := 0
	if currentProject != "" && currentSessionLimit > 0 && (q.Get("offset") == "" || q.Get("offset") == "0") {
		for _, sum := range s.filterBtwSummaries(summaries) {
			if sum.Project != currentProject {
				continue
			}
			currentSessionsTotal++
			if len(currentSessions) < currentSessionLimit {
				currentSessions = append(currentSessions, sum)
			}
		}
	}

	s.lastKnownMu.Lock()
	runningSessionIDs := make(map[string]bool, len(s.lastKnown))
	for id := range s.lastKnown {
		runningSessionIDs[id] = true
	}
	s.lastKnownMu.Unlock()

	counts := make(map[string]int)
	runningByProject := make(map[string][]string)
	for _, sum := range summaries {
		if sum.Project != "" {
			counts[sum.Project]++
			if runningSessionIDs[sum.ID] {
				runningByProject[sum.Project] = append(runningByProject[sum.Project], sum.ID)
			}
		}
	}
	s.syncProjectPrefs(distinctProjects(summaries))

	enabled := make(map[string]bool)
	source := make(map[string]string)
	if s.db != nil {
		rows, err := s.db.Query("SELECT project_path, enabled, source FROM project_prefs")
		if err == nil {
			defer rows.Close()
			for rows.Next() {
				var p, src string
				var en int
				if err := rows.Scan(&p, &en, &src); err != nil {
					continue
				}
				enabled[p] = en == 1
				source[p] = src
			}
		}
	}

	// Union of projects that have sessions and projects recorded in prefs
	// (e.g. registered paths without sessions yet).
	paths := make(map[string]bool)
	for p := range counts {
		paths[p] = true
	}
	for p := range enabled {
		paths[p] = true
	}

	entries := make([]projectEntry, 0, len(paths))
	for p := range paths {
		src := source[p]
		if src == "" {
			src = "discovered"
		}
		en := enabled[p]
		// Without a database we cannot persist prefs; report everything enabled.
		if s.db == nil {
			en = true
		}
		entries = append(entries, projectEntry{
			Path:              p,
			Enabled:           en,
			SessionCount:      counts[p],
			Source:            src,
			RunningSessionIDs: runningByProject[p],
		})
	}
	// filtered=1 applies the Manage Projects allowlist (used by the session
	// sidebar). The current project is always kept so the project you are in
	// never disappears; the modal omits the param to keep seeing everything.
	if q.Get("filtered") == "1" && s.projectFilterEnabled() {
		kept := make([]projectEntry, 0, len(entries))
		for _, entry := range entries {
			if entry.Enabled || entry.Path == currentProject {
				kept = append(kept, entry)
			}
		}
		entries = kept
	}

	sort.Slice(entries, func(i, j int) bool {
		if (entries[i].Path == currentProject) != (entries[j].Path == currentProject) {
			return entries[i].Path == currentProject
		}
		if entries[i].SessionCount != entries[j].SessionCount {
			return entries[i].SessionCount > entries[j].SessionCount
		}
		return entries[i].Path < entries[j].Path
	})

	total := len(entries)
	entries = paginateProjectEntries(entries, q.Get("offset"), q.Get("limit"))

	writeJSON(w, 0, map[string]any{
		"projects":             entries,
		"total":                total,
		"currentSessions":      currentSessions,
		"currentSessionsTotal": currentSessionsTotal,
		"filterEnabled":        s.projectFilterEnabled(),
	})
}

func paginateProjectEntries(entries []projectEntry, offsetStr, limitStr string) []projectEntry {
	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit <= 0 {
		return entries
	}
	offset, err := strconv.Atoi(offsetStr)
	if err != nil || offset < 0 {
		offset = 0
	}
	if offset >= len(entries) {
		return []projectEntry{}
	}
	end := offset + limit
	if end > len(entries) {
		end = len(entries)
	}
	return entries[offset:end]
}

func (s *Server) handleUpdateProject(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct {
		Path   string `json:"path"`
		Action string `json:"action"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if s.db == nil {
		writeJSONError(w, http.StatusInternalServerError, "preferences are unavailable")
		return
	}

	if body.Action == "enable-filter" || body.Action == "disable-filter" {
		s.setProjectFilterEnabled(body.Action == "enable-filter")
		_ = setAppSetting(s.db, settingShowNewProjects, false)
		s.sendSessionIndexEvent("reset")
		writeJSON(w, 0, map[string]any{"ok": true, "filterEnabled": s.projectFilterEnabled()})
		return
	}

	if body.Action == "enable-all" || body.Action == "disable-all" {
		s.setAllProjectsEnabled(body.Action == "enable-all")
		if body.Action == "disable-all" {
			_ = setAppSetting(s.db, settingShowNewProjects, false)
		}
		s.sendSessionIndexEvent("reset")
		writeJSON(w, 0, map[string]any{"ok": true})
		return
	}

	path := body.Path
	if body.Action == "register" {
		normalized, err := normalizeProjectPath(path)
		if err != nil {
			writeJSONError(w, http.StatusBadRequest, err.Error())
			return
		}
		path = normalized
	}
	if strings.TrimSpace(path) == "" {
		writeJSONError(w, http.StatusBadRequest, "path is required")
		return
	}

	now := s.now()
	var err error
	switch body.Action {
	case "enable":
		_, err = s.db.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at)
			VALUES (?, 1, 'discovered', ?)
			ON CONFLICT(project_path) DO UPDATE SET enabled=1, updated_at=excluded.updated_at`, path, now)
	case "disable":
		_, err = s.db.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at)
			VALUES (?, 0, 'discovered', ?)
			ON CONFLICT(project_path) DO UPDATE SET enabled=0, updated_at=excluded.updated_at`, path, now)
	case "hide":
		err = s.hideProject(path)
	case "register":
		_, err = s.db.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at)
			VALUES (?, 1, 'registered', ?)
			ON CONFLICT(project_path) DO UPDATE SET enabled=1, updated_at=excluded.updated_at`, path, now)
	case "remove":
		err = s.removeProject(path)
	default:
		writeJSONError(w, http.StatusBadRequest, "unknown action")
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to update project: "+err.Error())
		return
	}
	s.sendSessionIndexEvent("reset")
	writeJSON(w, 0, map[string]any{"ok": true, "path": path})
}

// removeProject forgets a project. One that is hidden and has sessions is found again at
// the next look, and stays hidden only when its row says so.
func (s *Server) removeProject(path string) error {
	summaries, err := s.loadSummaries()
	if err != nil {
		return err
	}
	hasSessions := slices.Contains(distinctProjects(summaries), path)
	if _, err := s.db.Exec("DELETE FROM project_prefs WHERE project_path = ? AND NOT (? AND enabled = 0)", path, hasSessions); err != nil {
		return err
	}
	_, err = s.db.Exec("UPDATE project_prefs SET source = 'discovered', updated_at = ? WHERE project_path = ?", s.now(), path)
	return err
}

// setAllProjectsEnabled flips every known project (discovered ∪ registered) to
// enabled or disabled in one shot. Discovered projects are synced first so they
// exist as rows before the bulk update.
func (s *Server) setAllProjectsEnabled(enabled bool) {
	if s.db == nil {
		return
	}
	if summaries, err := s.loadSummaries(); err == nil {
		s.syncProjectPrefs(distinctProjects(summaries))
	}
	val := 0
	if enabled {
		val = 1
	}
	_, _ = s.db.Exec("UPDATE project_prefs SET enabled = ?, updated_at = ?", val, s.now())
}

// normalizeProjectPath expands a leading ~ and cleans the path so a registered
// project matches the cwd recorded in future session headers.
func normalizeProjectPath(path string) (string, error) {
	path = strings.TrimSpace(path)
	if path == "" {
		return "", errEmptyPath
	}
	if strings.HasPrefix(path, "~/") {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", err
		}
		path = filepath.Join(home, path[2:])
	}
	path = filepath.Clean(path)
	if !filepath.IsAbs(path) {
		return "", errRelativePath
	}
	return path, nil
}
