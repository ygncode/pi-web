package server

import (
	"net/http"

	"pi-web/internal/remote"
)

// handleThisPiWeb answers Settings → This pi-web: who may use this pi-web, and
// how. It tells that there is a token or a key, never what it is.
func (s *Server) handleThisPiWeb(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, map[string]any{
		"name":    s.machineName(r.Context()),
		"token":   s.auth.Enabled(),
		"website": remote.ConnectedWebsite(remote.ConfigPath(s.agentDir)),
	})
}
