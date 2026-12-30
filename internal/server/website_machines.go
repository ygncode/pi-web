package server

import (
	"net"
	"net/http"

	"pi-web/internal/auth"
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
	if !isFromThisComputer(r) {
		writeJSONError(w, http.StatusForbidden, "this can be asked only on this computer")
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

// isFromThisComputer is false for the website's line, and for a hub or another
// device, which come through Tailscale Serve or another proxy.
func isFromThisComputer(r *http.Request) bool {
	if auth.FromRemoteLine(r.Context()) || auth.IsForwarded(r) {
		return false
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	ip := net.ParseIP(host)
	return err == nil && ip != nil && ip.IsLoopback()
}
