package auth

import (
	"net"
	"net/http"
	"os"
	"strings"
)

// FromOwnPage reports whether a browser sent r from one of this server's own
// pages, reached by a name that leads only here. It is stricter than Wrap, for
// what only a page uses: Origin is required, which browsers send with every
// WebSocket and every write, and its scheme must be the one of this server.
func (a *Middleware) FromOwnPage(r *http.Request) bool {
	return sameOrigin(r) && a.KnownHost(r)
}

// KnownHost reports whether r was addressed to this computer. With a token it is
// always true: a browser does not send the token to another name.
func (a *Middleware) KnownHost(r *http.Request) bool {
	if a.Enabled() {
		return true
	}
	host := normalizeHostname(r.Host)
	if host == "localhost" || net.ParseIP(host) != nil {
		return true
	}
	a.allowedHostsMu.RLock()
	_, allowed := a.allowedHosts[host]
	a.allowedHostsMu.RUnlock()
	if allowed {
		return true
	}
	name, err := os.Hostname()
	name = strings.ToLower(name)
	short, _, _ := strings.Cut(name, ".")
	return err == nil && short != "" && (host == name || host == short || host == short+".local")
}

// sameOrigin also refuses a missing or "null" Origin, and one with another scheme.
func sameOrigin(r *http.Request) bool {
	origin := r.Header.Get("Origin")
	scheme := "http://"
	if isTLSRequest(r) {
		scheme = "https://"
	}
	return strings.HasPrefix(strings.ToLower(origin), scheme) && isOwnOrigin(origin, r)
}
