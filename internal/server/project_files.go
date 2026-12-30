package server

import (
	"errors"
	"io/fs"
	"net/http"
	"slices"
	"strings"

	"pi-web/internal/files"
	"pi-web/internal/git"
)

func (s *Server) handleProjectFiles(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	params := r.URL.Query()
	_, cwd, err := s.resolveSessionCwd(params.Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}
	var response any
	switch {
	case params.Has("file"):
		response, err = files.PreviewFile(cwd, params.Get("file"))
	case params.Get("changes") == "1":
		var changes git.ChangedFiles
		changes, err = git.ListChanges(r.Context(), cwd)
		changes.Files = slices.DeleteFunc(changes.Files, func(change git.FileChange) bool {
			_, err := files.ProjectPath(change.Path)
			return err != nil
		})
		response = changes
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
