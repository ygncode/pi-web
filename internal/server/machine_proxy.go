package server

import (
	"net/http"
	"strings"

	"pi-web/internal/machines"
)

// handleMachine serves /m/<id>/…: the hub's own SPA shell for pages, and the
// machine's pi-web for data.
func (s *Server) handleMachine(w http.ResponseWriter, r *http.Request) {
	_, rest, _ := strings.Cut(strings.TrimPrefix(r.URL.Path, "/m/"), "/")
	page := *r.URL
	page.Path = "/" + rest
	pageRequest := &http.Request{Method: r.Method, URL: &page}
	if s.renderAppShell != nil && (rest == "" || isSPABrowserPath(pageRequest)) && rest != "events" && rest != "share" {
		s.handleAppShell(w, r, "")
		return
	}
	machines.NewProxy(s.machines.Lookup).ServeHTTP(w, r)
}
