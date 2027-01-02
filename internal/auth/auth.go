package auth

import (
	"crypto/rand"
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
	otherDevices   bool
	refusedHosts   refusedHosts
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

// AllowOtherDevices is --insecure: without a token, other devices and proxies may
// use this server too, by its IP addresses and own names. Any other name could be
// a website's that was pointed here (DNS rebinding). Call it before serving.
func (a *Middleware) AllowOtherDevices() {
	a.otherDevices = true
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
		if FromRemoteLine(r.Context()) {
			h(w, r)
			return
		}
		// The website checked its key, and internal/remote the switch and the path.
		if _, ok := FromOtherComputer(r.Context()); ok {
			h(w, r)
			return
		}
		if !a.Enabled() && IsForwarded(r) && !a.otherDevices {
			http.Error(w, "This pi-web runs without a token, so it can be used only on its own computer.\n"+
				"To open it from here, set PI_WEB_TOKEN there and restart pi-web.", http.StatusForbidden)
			return
		}
		if !a.Enabled() && !a.allowsTokenlessHost(r) {
			a.refuseHost(w, r)
			return
		}
		if !allowsBrowserOrigin(r) {
			http.Error(w, "cross-origin request forbidden: pi-web accepts this only from its own pages.\n"+
				"Behind a reverse proxy, the proxy must pass on the Host header with the port.", http.StatusForbidden)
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
				w.Header().Set("Cache-Control", "no-store")
				nonce := rand.Text()
				w.Header().Set("Content-Security-Policy", tokenPagePolicy(nonce))
				w.WriteHeader(http.StatusUnauthorized)
				themeCookie := ""
				if c, err := r.Cookie("pi-web-theme"); err == nil {
					themeCookie = c.Value
				}
				failed := got != "" || r.URL.Query().Get("error") == "1"
				ui.RenderTokenPage(w, themeCookie, failed, nonce)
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

// tokenPagePolicy lets the page that asks for the token run only its own script and
// send the token only here. Themes of the user may load styles, fonts and pictures
// from elsewhere, as on every page of pi-web.
//
// Do not add a Referrer-Policy of no-referrer: browsers then send "Origin: null"
// with the form, which allowsBrowserOrigin refuses.
func tokenPagePolicy(nonce string) string {
	return "default-src 'none'; script-src 'nonce-" + nonce + "'; style-src 'self' https: 'nonce-" + nonce + "'; " +
		"font-src 'self' https: data:; img-src 'self' https: data:; form-action 'self'; base-uri 'none'; frame-ancestors 'self'"
}

func (a *Middleware) matches(token string) bool {
	return subtle.ConstantTimeCompare([]byte(token), []byte(a.token)) == 1
}

func (a *Middleware) allowsTokenlessHost(r *http.Request) bool {
	host := normalizeHostname(r.Host)
	if host == "localhost" {
		return true
	}
	if ip := net.ParseIP(host); ip != nil && ip.IsLoopback() {
		return true
	}
	if a.otherDevices {
		return a.KnownHost(r)
	}
	a.allowedHostsMu.RLock()
	_, ok := a.allowedHosts[host]
	a.allowedHostsMu.RUnlock()
	return ok
}

// IsForwarded reports whether a proxy passed the request on, so that it may come
// from another device although the connection is local. The Host header cannot
// tell: Tailscale Serve keeps the one the client sent, which may be "localhost".
// Serve sets X-Forwarded-For itself, and a client cannot make it leave that out.
func IsForwarded(r *http.Request) bool {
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

// allowsBrowserOrigin refuses what pages of other origins send, with and without
// a token: cookies reach every port of a hostname. Clients that are not browsers
// send none of these headers and pass.
func allowsBrowserOrigin(r *http.Request) bool {
	origin := strings.TrimSpace(r.Header.Get("Origin"))
	if origin != "" {
		return isOwnOrigin(origin, r)
	}
	read := r.Method == http.MethodGet || r.Method == http.MethodHead
	switch strings.ToLower(strings.TrimSpace(r.Header.Get("Sec-Fetch-Site"))) {
	case "none", "same-origin":
		return true
	case "":
		// Browsers leave it out over plain HTTP, except for localhost. A write
		// has an Origin there, a read at most a Referer.
		return !read || !runsSomething(r.URL.Path) || !isBrowser(r) || isOwnOrigin(r.Header.Get("Referer"), r)
	}
	// Links on other websites may open a page.
	return read && r.Header.Get("Sec-Fetch-Mode") == "navigate" && !servesData(r.URL.Path)
}

// servesData reports whether path is not a page.
func servesData(path string) bool {
	path = withoutMachine(path)
	return path == "/events" || strings.HasPrefix(path, "/api/")
}

// runsSomething names the reads that start pi, here or on other machines, git or
// the profiler, or look at files anywhere on the computer. An image on another website
// can send them, although it cannot read the answer.
func runsSomething(path string) bool {
	path = withoutMachine(path)
	switch path {
	case "/api/models", "/api/commands", "/api/machine-info", "/api/machines", "/api/project-files", "/api/project-file-actions",
		"/api/shown-files", "/api/shown-file", "/api/page-file":
		return true
	}
	return strings.HasPrefix(path, "/api/git/") || strings.HasPrefix(path, "/api/debug/pprof/")
}

// withoutMachine returns the path on another machine for /m/<id>/….
func withoutMachine(path string) string {
	if machinePath, ok := strings.CutPrefix(path, "/m/"); ok {
		_, rest, _ := strings.Cut(machinePath, "/")
		return "/" + rest
	}
	return path
}

// isBrowser relies on a page being unable to change the header: that needs a
// preflight, which is refused.
func isBrowser(r *http.Request) bool {
	return strings.HasPrefix(r.UserAgent(), "Mozilla/")
}

// isOwnOrigin reports whether origin, a URL, has the host and port of r.
func isOwnOrigin(origin string, r *http.Request) bool {
	u, err := url.Parse(origin)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		return false
	}
	// The other way round is fine: a proxy may not say that it uses HTTPS.
	if u.Scheme == "http" && isTLSRequest(r) {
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
