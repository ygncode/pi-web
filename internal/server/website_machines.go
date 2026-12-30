package server

import (
	"net/http"

	"pi-web/internal/remote"
)

type websiteView struct {
	URL      string                  `json:"url"`
	Machines []remote.WebsiteMachine `json:"machines"`
	Error    string                  `json:"error,omitempty"`
}

// handleWebsiteMachines lists the machines of the website account that this
// computer is connected to, for pi-web-ctl. website is null without a connection.
func (s *Server) handleWebsiteMachines(w http.ResponseWriter, r *http.Request) {
	if !s.fromLocalCLI(r) {
		writeJSONError(w, http.StatusForbidden, "run pi-web-ctl as the user who runs pi-web on this computer")
		return
	}
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	url, machines, err := remote.WebsiteMachines(r.Context(), remote.ConfigPath(s.agentDir))
	if url == "" && err == nil {
		writeJSON(w, http.StatusOK, map[string]any{"website": nil})
		return
	}
	view := websiteView{URL: url, Machines: machines}
	if err != nil {
		view.Error = err.Error()
	}
	writeJSON(w, http.StatusOK, map[string]any{"website": view})
}
