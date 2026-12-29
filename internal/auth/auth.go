package auth

import (
	"crypto/subtle"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"pi-web/internal/ui"
)

type Middleware struct {
	token          string
	allowedHostsMu sync.RWMutex
	allowedHosts   map[string]struct{}
	allowAnyHost   bool
	headerOnly     bool
	sessionKey     []byte
	now            func() time.Time
}

func New(token string) *Middleware {
	return &Middleware{
		token:        strings.TrimSpace(token),
		allowedHosts: make(map[string]struct{}),
		sessionKey:   newSessionKey(),
		now:          time.Now,
	}
}

func (a *Middleware) Enabled() bool {
	return a.token != ""
}

// AllowHost adds a hostname or absolute URL that tokenless requests may use.
// Loopback IPs and localhost are always allowed.
func (a *Middleware) AllowHost(hostOrURL string) {
	host := normalizeHostname(hostOrURL)
	if host == "" {
		return
	}
	a.allowedHostsMu.Lock()
	a.allowedHosts[host] = struct{}{}
	a.allowedHostsMu.Unlock()
}

// AllowAnyHost preserves the explicitly unsafe --insecure non-loopback mode.
func (a *Middleware) AllowAnyHost() {
	a.allowedHostsMu.Lock()
	a.allowAnyHost = true
	a.allowedHostsMu.Unlock()
}

// RequireHeaderToken accepts the token only from a request header and turns the
// browser login (prompt, cookie, redirects) off. Call it before serving.
func (a *Middleware) RequireHeaderToken() {
	a.headerOnly = true
}

// Wrap returns a handler that enforces the token check when auth is enabled.
//
// Token sources (checked in order): for browser POSTs, form body first;
// otherwise query parameter, Authorization header and X-Pi-Token header. When
// the token arrives via query or POST, a session cookie is set and the browser
// is redirected to the same URL without the token, so the secret never appears
// in the address bar or browser history. A request without a token is checked
// for that cookie.
//
// When auth fails and the request appears to come from a browser (Accept
// header includes text/html), the middleware serves an HTML token prompt
// instead of a bare 401. API clients (no text/html in Accept) still receive
// a plain 401.
func (a *Middleware) Wrap(h http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !a.Enabled() && isForwarded(r) && !a.allowsAnyHost() {
			http.Error(w, "This pi-web runs without a token, so it can be used only on its own computer.\n"+
				"To open it from here, set PI_WEB_TOKEN there and restart pi-web.", http.StatusForbidden)
			return
		}
		if !a.Enabled() && !a.allowsTokenlessHost(r.Host) {
			http.Error(w, "unrecognized host", http.StatusForbidden)
			return
		}
		if !allowsBrowserOrigin(r) {
			http.Error(w, "cross-origin request forbidden", http.StatusForbidden)
			return
		}
		if !a.Enabled() {
			h(w, r)
			return
		}
		if a.headerOnly {
			if !a.matches(headerToken(r)) {
				http.Error(w, "unauthorized: this pi-web is headless and is used from another pi-web", http.StatusUnauthorized)
				return
			}
			h(w, r)
			return
		}

		got := ""
		fromQuery := false
		fromPost := false

		// Browser login form submissions should prefer the submitted token over
		// any stale token that may still be present in the URL query string.
		if r.Method == http.MethodPost && strings.Contains(r.Header.Get("Accept"), "text/html") {
			// ParseForm is idempotent; safe to call even if already parsed.
			r.ParseForm()
			if t := r.PostFormValue("token"); t != "" {
				got = t
				fromPost = true
			}
		}

		if got == "" {
			got, fromQuery = extractToken(r)
		}

		signedIn, cookieHoldsToken := a.matches(got), false
		if got == "" {
			signedIn, cookieHoldsToken = a.checkCookies(r)
		}

		if !signedIn {
			if strings.Contains(r.Header.Get("Accept"), "text/html") {
				// Invalid login attempt — redirect with error flag so
				// the prompt shows "Invalid token".
				if fromPost {
					target := cleanURL(r)
					if strings.Contains(target, "?") {
						target += "&error=1"
					} else {
						target += "?error=1"
					}
					http.Redirect(w, r, target, http.StatusFound)
					return
				}
				w.Header().Set("Content-Type", "text/html; charset=utf-8")
				w.Header().Set("Content-Security-Policy", "frame-ancestors 'self'")
				w.WriteHeader(http.StatusUnauthorized)
				themeCookie := ""
				if c, err := r.Cookie("pi-web-theme"); err == nil {
					themeCookie = c.Value
				}
				ui.RenderAuthPrompt(w, themeCookie)
				return
			}
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}

		// Subsequent requests of a browser that sent the token authenticate
		// with the cookie. One from an older version is replaced.
		if fromQuery || fromPost || cookieHoldsToken {
			a.setSessionCookie(w, r)
		}

		// Redirect to a clean URL (no token in query or error flag) when
		// the token arrived via query or POST. This keeps the secret out
		// of the address bar and browser history.
		if fromQuery || fromPost {
			http.Redirect(w, r, cleanURL(r), http.StatusFound)
			return
		}

		h(w, r)
	}
}

func (a *Middleware) matches(token string) bool {
	return subtle.ConstantTimeCompare([]byte(token), []byte(a.token)) == 1
}

func (a *Middleware) allowsTokenlessHost(rawHost string) bool {
	host := normalizeHostname(rawHost)
	if host == "localhost" {
		return true
	}
	if ip := net.ParseIP(host); ip != nil && ip.IsLoopback() {
		return true
	}
	if a.allowsAnyHost() {
		return true
	}
	a.allowedHostsMu.RLock()
	_, ok := a.allowedHosts[host]
	a.allowedHostsMu.RUnlock()
	return ok
}

func (a *Middleware) allowsAnyHost() bool {
	a.allowedHostsMu.RLock()
	defer a.allowedHostsMu.RUnlock()
	return a.allowAnyHost
}

// isForwarded reports whether a proxy passed the request on, so that it may come
// from another device although the connection is local. The Host header cannot
// tell: Tailscale Serve keeps the one the client sent, which may be "localhost".
// Serve sets X-Forwarded-For itself, and a client cannot make it leave that out.
func isForwarded(r *http.Request) bool {
	for _, name := range []string{"X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto", "Forwarded"} {
		if len(r.Header.Values(name)) > 0 {
			return true
		}
	}
	return false
}

// isTLSRequest reports whether the request reached the client over HTTPS. The
// server itself always listens on loopback HTTP, so a direct connection is
// never TLS; Tailscale Serve terminates TLS and proxies with
// X-Forwarded-Proto: https, which is the only HTTPS path in practice. Marking
// the cookie Secure on that path keeps it off any cleartext request to the same
// host, while leaving plain loopback HTTP (no such header) unaffected.
func isTLSRequest(r *http.Request) bool {
	if r.TLS != nil {
		return true
	}
	return strings.EqualFold(strings.TrimSpace(r.Header.Get("X-Forwarded-Proto")), "https")
}

func normalizeHostname(hostOrURL string) string {
	value := strings.TrimSpace(hostOrURL)
	if value == "" {
		return ""
	}
	if !strings.Contains(value, "://") {
		value = "//" + value
	}
	u, err := url.Parse(value)
	if err != nil {
		return ""
	}
	return strings.TrimSuffix(strings.ToLower(u.Hostname()), ".")
}

// allowsBrowserOrigin rejects cross-origin browser mutations even when token
// auth is disabled for localhost. Browsers attach Origin to unsafe requests;
// non-browser clients such as curl generally do not, so local automation stays
// compatible. Sec-Fetch-Site covers browser requests that omit Origin.
func allowsBrowserOrigin(r *http.Request) bool {
	switch r.Method {
	case http.MethodGet, http.MethodHead, http.MethodOptions:
		return true
	}

	origin := strings.TrimSpace(r.Header.Get("Origin"))
	if origin == "" {
		return !strings.EqualFold(strings.TrimSpace(r.Header.Get("Sec-Fetch-Site")), "cross-site")
	}
	if origin == "null" {
		return false
	}
	u, err := url.Parse(origin)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return false
	}
	if normalizeHostname(u.Host) != normalizeHostname(r.Host) {
		return false
	}
	originPort := u.Port()
	requestURL, err := url.Parse("//" + r.Host)
	if err != nil {
		return false
	}
	requestPort := requestURL.Port()
	defaultPort := "80"
	if u.Scheme == "https" {
		defaultPort = "443"
	}
	if originPort == "" {
		originPort = defaultPort
	}
	if requestPort == "" {
		requestPort = defaultPort
	}
	return originPort == requestPort
}

// cleanURL returns r.URL.Path with query string intact except for "token" and
// "error" parameters, which are stripped.
func cleanURL(r *http.Request) string {
	q := r.URL.Query()
	q.Del("token")
	q.Del("error")
	if len(q) == 0 {
		return r.URL.Path
	}
	return r.URL.Path + "?" + q.Encode()
}

// extractToken returns the candidate token and whether it came from the query
// string (in which case a cookie should be set).
func extractToken(r *http.Request) (string, bool) {
	if t := r.URL.Query().Get("token"); t != "" {
		return t, true
	}
	return headerToken(r), false
}

func headerToken(r *http.Request) string {
	if h := r.Header.Get("Authorization"); strings.HasPrefix(h, "Bearer ") {
		return strings.TrimPrefix(h, "Bearer ")
	}
	return r.Header.Get("X-Pi-Token")
}
