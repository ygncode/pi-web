package server

import (
	"net/http"
	"strings"
	"unicode"
)

// This pi-web is one workspace: it owns its machines, settings and themes, and
// whoever may open it is the owner. Only its name is stored. The piremotecontrol
// website answers the same paths with more, see WorkspaceSettings.svelte.

// In the settings table, but not a setting: /api/settings neither shows nor saves it.
const workspaceNameKey = "workspace:name"

const maxWorkspaceName = 40

func (s *Server) workspaceView() map[string]string {
	return map[string]string{"name": s.getSetting(workspaceNameKey, "")}
}

func (s *Server) handleGetWorkspace(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, s.workspaceView())
}

func (s *Server) handleSaveWorkspace(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Name *string `json:"name"`
	}
	if !decodeJSONBody(w, r, &input) {
		return
	}
	if input.Name == nil {
		writeJSONError(w, http.StatusBadRequest, "name is required")
		return
	}
	if s.db == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "this pi-web has no database to save the name in")
		return
	}
	if err := s.storeSetting(workspaceNameKey, cleanWorkspaceName(*input.Name)); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to save the name: "+err.Error())
		return
	}
	writeJSON(w, http.StatusOK, s.workspaceView())
}

// cleanWorkspaceName keeps a name on one line and as it looks: without control and
// direction characters, but with the joiner of emoji.
func cleanWorkspaceName(name string) string {
	var kept []rune
	for _, r := range strings.Join(strings.Fields(name), " ") {
		if r == '\u200d' || !unicode.In(r, unicode.C) {
			kept = append(kept, r)
		}
	}
	return strings.TrimSpace(string(kept[:min(len(kept), maxWorkspaceName)]))
}
