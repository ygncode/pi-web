package server

import (
	"net/http"
	"net/url"
	"strings"

	"pi-web/internal/machines"
)

// handleMachine serves /m/<id>/…: the hub's own SPA shell for pages, and the
// machine's pi-web for data.
func (s *Server) handleMachine(w http.ResponseWriter, r *http.Request) {
	id, rest, _ := strings.Cut(strings.TrimPrefix(r.URL.Path, "/m/"), "/")
	if machines.ValidID(id) && r.URL.EscapedPath() == r.URL.Path && isMachinePage(r.Method, rest) {
		s.handleAppShell(w, r, "")
		return
	}
	// A registry from a previous boot must not enable remote access after
	// the hub's token has been removed.
	var lookup machines.Lookup
	if s.machines != nil && s.auth.Enabled() {
		lookup = s.machines.Lookup
	}
	proxy := machines.NewProxy(lookup).ServeHTTP
	if rest == "events" {
		proxy = s.endingStream(proxy)
	}
	if r.Method == http.MethodPost && createsSession[rest] {
		s.createAway(w, r, awayTarget{key: id, send: proxy})
		return
	}
	if rest == "api/restart" && s.machineUpdate.active() {
		writeJSONError(w, http.StatusConflict, "an update of your machines is running")
		return
	}
	if r.Method == http.MethodPost && asksWhoSent[rest] && s.swarms != nil {
		// When nobody can tell, it is not taken for the user.
		if caller, err := s.callingSession(r); err != nil || caller != "" {
			r = machines.ByAgent(r)
			defer s.lookAtMachine(id) // a session there may wait for room now
		}
	}
	proxy(w, r)
}

// asksWhoSent are the requests where it matters to a machine whether the user or a
// session of this computer sent them.
var asksWhoSent = map[string]bool{"api/chat": true, "api/chat/queue": true, "api/chat/cancel": true, "api/swarm": true, "api/swarm-rules": true}

func isMachinePage(method, rest string) bool {
	if rest == "" {
		return method == http.MethodGet || method == http.MethodHead
	}
	// Not pages, although they look like one: the proxy forwards or refuses them.
	switch first, _, _ := strings.Cut(rest, "/"); first {
	case "events", "metrics", "m", "themes", "sounds", "static", "debug":
		return false
	}
	return isSPABrowserPath(&http.Request{Method: method, URL: &url.URL{Path: "/" + rest}})
}
