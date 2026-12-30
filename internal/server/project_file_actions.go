package server

import (
	"errors"
	"io/fs"
	"net/http"

	"pi-web/internal/files"
)

func (s *Server) handleProjectFileActions(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if r.Method != http.MethodGet && r.Method != http.MethodPost {
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	if !s.mayChangeProjectFiles(r) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "files cannot be changed from here", "code": "off"})
		return
	}
	params := r.URL.Query()
	_, cwd, err := s.resolveSessionCwd(params.Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	var entry files.ProjectEntry
	if r.Method == http.MethodGet {
		entry, err = files.ProjectEntryInfo(cwd, params.Get("path"))
	} else {
		var action files.ProjectAction
		if !decodeJSONBody(w, r, &action) {
			return
		}
		switch action.Action {
		case "create-file", "create-folder", "rename", "delete":
		default:
			writeJSONError(w, http.StatusBadRequest, "invalid file action")
			return
		}
		if !s.mayChangeProjectFiles(r) {
			writeJSON(w, http.StatusForbidden, map[string]string{"error": "files cannot be changed from here", "code": "off"})
			return
		}
		entry, err = files.ChangeProjectEntry(r.Context(), cwd, action)
	}
	if err == nil {
		writeJSON(w, http.StatusOK, entry)
		return
	}
	status, code, message := http.StatusInternalServerError, "failed", "could not complete file action"
	switch {
	case errors.Is(err, files.ErrEntryExists):
		status, code, message = http.StatusConflict, "exists", "a file or folder already has that name"
	case errors.Is(err, files.ErrDirectoryNotEmpty):
		status, code, message = http.StatusConflict, "not_empty", "the folder is not empty"
	case errors.Is(err, files.ErrFileChanged):
		status, code, message = http.StatusPreconditionFailed, "changed", "the file or folder changed on disk"
	case errors.Is(err, files.ErrProtectedTree):
		status, code, message = http.StatusUnprocessableEntity, "protected_tree", "could not verify all entries in the folder"
	case errors.Is(err, files.ErrActionUnsupported):
		status, code, message = http.StatusNotImplemented, "unsupported", "the filesystem does not support this action safely"
	case errors.Is(err, fs.ErrNotExist):
		status, code, message = http.StatusNotFound, "missing", "the file or folder is unavailable"
	case errors.Is(err, files.ErrProjectPath), errors.Is(err, fs.ErrPermission):
		status, code, message = http.StatusUnprocessableEntity, "refused", "the path or name is not allowed"
	}
	writeJSON(w, status, map[string]string{"error": message, "code": code})
}
