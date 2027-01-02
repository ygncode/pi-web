package server

import (
	"database/sql"
	"encoding/hex"
	"errors"
	"io"
	"io/fs"
	"mime"
	"net/http"
	"slices"
	"strings"

	"pi-web/internal/auth"
	"pi-web/internal/files"
	"pi-web/internal/git"
)

func (s *Server) handleProjectFiles(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if r.Method == http.MethodPut {
		s.handleSaveProjectFile(w, r)
		return
	}
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET, PUT")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	params := r.URL.Query()
	resolved, cwd, err := s.resolveSessionCwd(params.Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	var response any
	switch {
	case params.Has("file"):
		var preview files.Preview
		preview, err = files.PreviewFile(cwd, params.Get("file"))
		if !s.mayChangeProjectFiles(r) {
			preview.Revision, preview.NotEditable = "", ""
		}
		// The website's page asks for this: a pi-web before it sends a revision there
		// too, but cannot save.
		response = struct {
			files.Preview
			WebsiteSaves bool `json:"websiteSaves,omitempty"`
		}{preview, preview.Revision != "" && auth.WebsitePassesFiles(r.Context())}
	case params.Get("changes") == "1":
		var changes git.ChangedFiles
		changes, err = git.ListChanges(r.Context(), cwd)
		changes.Files = slices.DeleteFunc(changes.Files, func(change git.FileChange) bool {
			_, err := files.ProjectPath(change.Path)
			return err != nil
		})
		response = markEdited(changes, resolved.Session.Entries, cwd)
	default:
		folder := params.Get("dir")
		if folder == "" {
			folder = "."
		}
		query := strings.TrimSpace(params.Get("q"))
		if len(query) > 512 {
			writeJSONError(w, http.StatusBadRequest, "search query is too long")
			return
		}
		response, err = files.BrowseProject(r.Context(), cwd, folder, query, params.Get("ignored") == "1")
	}
	switch {
	case errors.Is(err, files.ErrProjectPath) || errors.Is(err, fs.ErrNotExist) || errors.Is(err, fs.ErrPermission):
		writeJSONError(w, http.StatusNotFound, "file or folder unavailable")
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, "could not read project files")
	default:
		writeJSON(w, http.StatusOK, response)
	}
}

// mayChangeProjectFiles also decides what the page offers: without it a preview
// has no revision for Edit, and no entry can be managed. An older website does not
// pass on what saving needs, so it gets neither.
func (s *Server) mayChangeProjectFiles(r *http.Request) bool {
	return (!auth.FromRemoteLine(r.Context()) || auth.WebsitePassesFiles(r.Context())) && s.projectFileEditingEnabled()
}

func (s *Server) projectFileEditingEnabled() bool {
	if s.db == nil {
		return false
	}
	var value string
	err := s.db.QueryRow("SELECT value FROM settings WHERE key = ?", settingProjectFilesEdit).Scan(&value)
	return errors.Is(err, sql.ErrNoRows) || err == nil && value == "true"
}

func (s *Server) handleSaveProjectFile(w http.ResponseWriter, r *http.Request) {
	if !s.mayChangeProjectFiles(r) {
		writeJSONError(w, http.StatusForbidden, "files cannot be changed from here")
		return
	}
	params := r.URL.Query()
	_, cwd, err := s.resolveSessionCwd(params.Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	match := r.Header.Get("If-Match")
	if len(match) != 66 || match[0] != '"' || match[len(match)-1] != '"' {
		writeJSONError(w, http.StatusPreconditionRequired, "a file revision is required")
		return
	}
	revision := match[1 : len(match)-1]
	if _, err := hex.DecodeString(revision); err != nil {
		writeJSONError(w, http.StatusBadRequest, "invalid file revision")
		return
	}
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "text/plain" {
		writeJSONError(w, http.StatusUnsupportedMediaType, "content type must be text/plain")
		return
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, files.MaxPreviewBytes))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			writeJSONError(w, http.StatusRequestEntityTooLarge, "edited file is too large")
		} else {
			writeJSONError(w, http.StatusBadRequest, "could not read edited file")
		}
		return
	}
	// net/http notices this itself; the website's line does not.
	if r.ContentLength >= 0 && r.ContentLength != int64(len(body)) {
		writeJSONError(w, http.StatusBadRequest, "could not read edited file")
		return
	}
	if !s.mayChangeProjectFiles(r) {
		writeJSONError(w, http.StatusForbidden, "files cannot be changed from here")
		return
	}
	preview, err := files.SaveProjectFile(r.Context(), cwd, params.Get("file"), revision, body)
	switch {
	case errors.Is(err, files.ErrFileChanged), errors.Is(err, fs.ErrNotExist), errors.Is(err, fs.ErrInvalid):
		writeJSONError(w, http.StatusPreconditionFailed, "file changed on disk")
	case errors.Is(err, files.ErrProjectPath), errors.Is(err, fs.ErrPermission), errors.Is(err, files.ErrNotEditable):
		writeJSONError(w, http.StatusUnprocessableEntity, "file is not editable")
	case errors.Is(err, files.ErrEditTooLarge):
		writeJSONError(w, http.StatusRequestEntityTooLarge, "edited file is too large")
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, "could not save file")
	default:
		writeJSON(w, http.StatusOK, preview)
	}
}
