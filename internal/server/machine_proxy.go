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
	_, rest, _ := strings.Cut(strings.TrimPrefix(r.URL.Path, "/m/"), "/")
	if isMachinePage(r.Method, rest) {
		s.handleAppShell(w, r, "")
		return
	}
	machines.NewProxy(s.machines.Lookup).ServeHTTP(w, r)
}

func isMachinePage(method, rest string) bool {
	if rest == "" {
		return method == http.MethodGet || method == http.MethodHead
	}
	// Not pages, although they look like one: the proxy forwards or refuses them.
	switch first, _, _ := strings.Cut(rest, "/"); first {
	case "events", "share", "metrics", "m":
		return false
	}
	return isSPABrowserPath(&http.Request{Method: method, URL: &url.URL{Path: "/" + rest}})
}
