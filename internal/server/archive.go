package server

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"pi-web/internal/fileinuse"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
)

// Archived sessions live in <agentDir>/archives/<project-dir>/<id>.jsonl,
// mirroring the <agentDir>/sessions layout so unarchiving is a plain move
// back. pi itself never reads the archives dir, so archived sessions vanish
// from every pi and pi-web listing until they are restored.

var errSessionRunning = errors.New("session is running; stop it first")

// archiveFailure is one session an archive action could not move or delete.
type archiveFailure struct {
	ID    string `json:"id"`
	Error string `json:"error"`
}

type archivedProject struct {
	Path         string                    `json:"path"`
	SessionCount int                       `json:"sessionCount"`
	Sessions     []sessions.SessionSummary `json:"sessions"`
}

func (s *Server) archivesDir() string {
	return filepath.Join(s.agentDir, "archives")
}

func (s *Server) loadArchivedSummaries() ([]sessions.SessionSummary, error) {
	if _, err := os.Stat(s.archivesDir()); errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	cache := s.archiveCache
	if cache == nil {
		cache = sessions.NewCache()
	}
	return cache.LoadAll(s.archivesDir())
}

func (s *Server) handleApiArchive(w http.ResponseWriter, r *http.Request) {
	summaries, err := s.loadArchivedSummaries()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	// Summaries arrive sorted by activity, so first-seen project order is
	// most-recently-active first.
	byPath := make(map[string]*archivedProject)
	projects := make([]*archivedProject, 0)
	for _, sum := range summaries {
		project := byPath[sum.Project]
		if project == nil {
			project = &archivedProject{Path: sum.Project, Sessions: []sessions.SessionSummary{}}
			byPath[sum.Project] = project
			projects = append(projects, project)
		}
		project.Sessions = append(project.Sessions, sum)
		project.SessionCount++
	}
	writeJSON(w, 0, map[string]any{"projects": projects, "total": len(summaries)})
}

// handleUpdateArchive archives, unarchives, or permanently deletes one session
// (id) or every session of one project (project). archived=true targets the
// archive side for delete; archive always reads from sessions and unarchive
// always reads from archives.
//
// A project action tries every session even when one fails: the response lists
// the ones left behind in `failed`, and only a request that changed nothing
// answers with an error.
func (s *Server) handleUpdateArchive(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Action   string `json:"action"`
		ID       string `json:"id"`
		Project  string `json:"project"`
		Archived bool   `json:"archived"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if (body.ID == "") == (body.Project == "") {
		writeJSONError(w, http.StatusBadRequest, "exactly one of id or project is required")
		return
	}

	var fromDir, toDir string
	switch body.Action {
	case "archive":
		fromDir, toDir = s.sessionsDir, s.archivesDir()
	case "unarchive":
		fromDir, toDir = s.archivesDir(), s.sessionsDir
	case "delete":
		fromDir = s.sessionsDir
		if body.Archived {
			fromDir = s.archivesDir()
		}
	default:
		writeJSONError(w, http.StatusBadRequest, "unknown action")
		return
	}

	paths, err := s.archiveTargetPaths(fromDir, body.ID, body.Project)
	if resolveOrWriteError(w, err) {
		return
	}
	if fromDir == s.sessionsDir {
		for _, path := range paths {
			if s.computeRunningStatus(filepath.Base(path)) {
				writeJSONError(w, http.StatusConflict, errSessionRunning.Error())
				return
			}
		}
	}

	// Who started a session can change for the others of its swarm.
	var swarmOfIt swarms.Swarm
	if body.ID != "" && s.swarms != nil {
		swarmOfIt, _ = s.swarms.Of(filepath.Base(paths[0]))
	}
	moved := 0
	failed := make([]archiveFailure, 0)
	for _, path := range paths {
		id := filepath.Base(path)
		s.closeSessionWorker(id)
		if toDir == "" {
			err = fileinuse.Retry(func() error { return os.Remove(path) })
		} else {
			err = moveSessionFile(path, filepath.Join(toDir, filepath.Base(filepath.Dir(path)), id))
		}
		if err != nil {
			failed = append(failed, archiveFailure{ID: id, Error: err.Error()})
			continue
		}
		// Drop the empty project dir so neither listing keeps a stale folder.
		_ = os.Remove(filepath.Dir(path))
		if s.cache != nil {
			s.cache.Forget(id)
		}
		if s.archiveCache != nil {
			s.archiveCache.Forget(id)
		}
		if body.Action != "unarchive" {
			s.closeSessionPreviews(id)
		}
		if body.Action == "delete" {
			s.deleteSessionRows(id)
		}
		moved++
	}

	if moved == 0 {
		writeJSONError(w, http.StatusInternalServerError, fmt.Sprintf("%s %s: %s", body.Action, failed[0].ID, failed[0].Error))
		return
	}
	// A project that still holds live sessions keeps its place in the sidebar.
	if len(failed) == 0 || body.Action == "unarchive" {
		s.syncArchivedProjectPrefs(body.Action, body.Project, paths)
	}
	s.broadcast(globalSessID, "reload")
	if body.Project != "" {
		// The project's own entry changes too, and it may hold many sessions.
		s.sendSessionIndexEvent("reset")
	} else {
		s.publishSession(body.ID)
		for _, node := range swarmOfIt.Nodes {
			if node.SessionID != "" && node.SessionID != body.ID {
				s.noteSessionChanged(node.SessionID)
			}
		}
	}
	s.sendSessionIndexEvent("archive")
	s.machinePushesChanged() // a machine is followed for a swarm that is there
	writeJSON(w, 0, map[string]any{"ok": true, "count": moved, "failed": failed})
}

// deleteSessionRows drops everything the app database keeps for a session whose
// file was just deleted. Archiving keeps these rows, so they come back with the
// session when it is restored.
func (s *Server) deleteSessionRows(id string) {
	s.deleteBtwRow(id)
	if s.chatQueue != nil {
		_ = s.chatQueue.Clear(id)
	}
	if s.db == nil {
		return
	}
	if s.swarms != nil {
		_ = s.swarms.Forget(id)
	}
	_, _ = s.db.Exec("DELETE FROM annotations WHERE session_id = ?", id)
	_, _ = s.db.Exec("DELETE FROM review_comments WHERE session_id = ?", id)
	_, _ = s.db.Exec("DELETE FROM auto_titles WHERE session_id = ?", id)
}

// archiveTargetPaths resolves the session file(s) an archive action touches
// inside dir.
func (s *Server) archiveTargetPaths(dir, id, project string) ([]string, error) {
	if _, err := os.Stat(dir); errors.Is(err, os.ErrNotExist) {
		return nil, sessions.ErrSessionNotFound
	}
	if id != "" {
		resolved, err := sessions.ResolveByID(dir, id)
		if err != nil {
			return nil, err
		}
		return []string{resolved.Path}, nil
	}
	summaries, err := sessions.NewCache().LoadAll(dir)
	if err != nil {
		return nil, err
	}
	paths := make([]string, 0)
	for _, sum := range summaries {
		if sum.Project != project {
			continue
		}
		resolved, err := sessions.ResolveByID(dir, sum.ID)
		if err != nil {
			return nil, err
		}
		paths = append(paths, resolved.Path)
	}
	if len(paths) == 0 {
		return nil, sessions.ErrSessionNotFound
	}
	return paths, nil
}

// moveSessionFile renames src to dst without clobbering an existing file.
func moveSessionFile(src, dst string) error {
	if _, err := os.Stat(dst); err == nil {
		return fmt.Errorf("%s already exists", dst)
	}
	if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
		return err
	}
	return fileinuse.Retry(func() error { return os.Rename(src, dst) })
}

// closeSessionWorker stops an idle chat worker for a session whose file is
// about to move, so it never appends to a path that no longer exists.
func (s *Server) closeSessionWorker(id string) {
	if closer, ok := s.chatSender.(interface{ CloseWorker(string) error }); ok {
		_ = closer.CloseWorker(id)
	}
}

// syncArchivedProjectPrefs keeps the project registry in step with whole-project
// moves: an archived or deleted project leaves the sidebar, and a restored
// project (or the project of a restored session) is shown even when the
// project filter would otherwise hide a newly rediscovered path. An existing
// pref row is left alone so a user's own hide/show choice survives.
func (s *Server) syncArchivedProjectPrefs(action, project string, paths []string) {
	if s.db == nil {
		return
	}
	if project != "" && action != "unarchive" {
		_, _ = s.db.Exec("DELETE FROM project_prefs WHERE project_path = ?", project)
		return
	}
	if action != "unarchive" {
		return
	}
	if project == "" && len(paths) == 1 {
		if resolved, err := s.resolveSummary(filepath.Base(paths[0])); err == nil {
			project = resolved.Session.Project
		}
	}
	if strings.TrimSpace(project) == "" {
		return
	}
	_, _ = s.db.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at)
		VALUES (?, 1, 'discovered', ?)
		ON CONFLICT(project_path) DO NOTHING`, project, s.now())
}
