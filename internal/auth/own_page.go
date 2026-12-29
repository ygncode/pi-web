package auth

import (
	"net"
	"net/http"
	"os"
	"strings"
)

// FromOwnPage reports whether a browser sent r from one of this server's own
// pages, reached by a name that leads only here. Wrap is not enough for what
// must stay out of reach of every other website even without a token:
//   - it lets each GET through, and a WebSocket starts as one, without CORS;
//   - its origin check does not tell http from https;
//   - with --insecure it accepts any Host, so a website whose name was pointed
//     at this server (DNS rebinding) counts as the same origin.
//
// Origin is required: browsers send it with every WebSocket and every write.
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
	name = strings.TrimSuffix(strings.ToLower(name), ".local")
	return err == nil && name != "" && (host == name || host == name+".local")
}

// sameOrigin is allowsBrowserOrigin without its exception for GET, and with the
// scheme, which also refuses a missing or "null" Origin: a page over plain HTTP
// is not ours when this server is used over HTTPS.
func sameOrigin(r *http.Request) bool {
	scheme := "http://"
	if isTLSRequest(r) {
		scheme = "https://"
	}
	if !strings.HasPrefix(strings.ToLower(r.Header.Get("Origin")), scheme) {
		return false
	}
	write := *r
	write.Method = http.MethodPost
	return allowsBrowserOrigin(&write)
}
