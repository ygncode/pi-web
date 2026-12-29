package preview

import (
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"sync/atomic"
	"time"

	"pi-web/internal/auth"
)

// maxAppCookies is far below the 150 or more that browsers keep per hostname.
// Beyond that they drop old ones, and pi-web's would be among them.
const maxAppCookies = 60

// proxy passes one app on this computer through on an address of its own. The
// app shares its hostname, and so its cookies, with pi-web: nothing that signs
// in to pi-web may reach the app, and the app may not change it.
type proxy struct {
	appPort        int
	hosts          map[string]bool // the Host headers that lead here
	tailnetHost    atomic.Pointer[string]
	frameAncestors string
	signedIn       func(*http.Request) bool
	isToken        func(string) bool
	forward        *httputil.ReverseProxy
}

func newProxy(appPort int, hosts []string, frameAncestors []string, signedIn func(*http.Request) bool, isToken func(string) bool) *proxy {
	p := &proxy{
		appPort:        appPort,
		hosts:          make(map[string]bool),
		frameAncestors: strings.Join(append([]string{"frame-ancestors 'self'"}, frameAncestors...), " "),
		signedIn:       signedIn,
		isToken:        isToken,
	}
	for _, host := range hosts {
		p.hosts[strings.ToLower(host)] = true
	}
	p.forward = &httputil.ReverseProxy{
		Rewrite:        p.rewriteRequest,
		ModifyResponse: p.rewriteResponse,
		// No Proxy: the app is on this computer, whatever the environment says.
		Transport: &http.Transport{
			DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
				return dialApp(ctx, appPort)
			},
			DisableCompression: true,
			IdleConnTimeout:    30 * time.Second,
		},
		ErrorHandler: func(w http.ResponseWriter, _ *http.Request, _ error) {
			http.Error(w, fmt.Sprintf("Nothing answers on port %d.", appPort), http.StatusBadGateway)
		},
	}
	return p
}

// alsoAt adds the address in the tailnet, which is known only later.
func (p *proxy) alsoAt(host string) {
	host = strings.ToLower(host)
	p.tailnetHost.Store(&host)
}

// dialApp tries both loopback addresses, because dev servers that listen on
// "localhost" may have only one of them.
func dialApp(ctx context.Context, port int) (net.Conn, error) {
	dialer := net.Dialer{Timeout: 2 * time.Second}
	conn, err := dialer.DialContext(ctx, "tcp", net.JoinHostPort("127.0.0.1", strconv.Itoa(port)))
	if err == nil {
		return conn, nil
	}
	if conn, err6 := dialer.DialContext(ctx, "tcp", net.JoinHostPort("::1", strconv.Itoa(port))); err6 == nil {
		return conn, nil
	}
	return nil, err
}

func (p *proxy) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// Also stops DNS rebinding, which matters when there is no token.
	host := strings.ToLower(r.Host)
	if tailnet := p.tailnetHost.Load(); !p.hosts[host] && (tailnet == nil || *tailnet != host) {
		http.Error(w, "unrecognized host", http.StatusForbidden)
		return
	}
	if !fromOwnPage(r) {
		http.Error(w, "cross-origin request forbidden", http.StatusForbidden)
		return
	}
	if !p.signedIn(r) {
		http.Error(w, "Sign in to pi-web first, then open this page again.", http.StatusUnauthorized)
		return
	}
	// The page's own scripts and its Referer would show the token to the app.
	if clean, ok := p.withoutToken(r.URL); ok && r.Method == http.MethodGet {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Location", onThisHost(clean))
		w.WriteHeader(http.StatusFound)
		return
	}
	p.forward.ServeHTTP(finalOnly{w}, r)
}

// withoutToken returns u without pi-web's token, and whether it was there.
func (p *proxy) withoutToken(u *url.URL) (*url.URL, bool) {
	// Not url.Values: it skips what it cannot parse, and the app would still get it.
	parameters := strings.Split(u.RawQuery, "&")
	kept := slices.DeleteFunc(slices.Clone(parameters), func(parameter string) bool {
		return slices.ContainsFunc(strings.Split(parameter, ";"), func(part string) bool {
			_, value, _ := strings.Cut(part, "=")
			decoded, err := url.QueryUnescape(value)
			return p.isToken(value) || (err == nil && p.isToken(decoded))
		})
	})
	clean := *u
	clean.RawQuery = strings.Join(kept, "&")
	return &clean, len(kept) < len(parameters)
}

// finalOnly drops 1xx responses. rewriteResponse does not see them, so the app
// could change pi-web's cookie with one.
type finalOnly struct{ http.ResponseWriter }

func (w finalOnly) WriteHeader(status int) {
	if status >= 200 || status == http.StatusSwitchingProtocols {
		w.ResponseWriter.WriteHeader(status)
	}
}

func (w finalOnly) Unwrap() http.ResponseWriter { return w.ResponseWriter }

// onThisHost returns u without its host. A path such as "//elsewhere" would
// then name another host.
func onThisHost(u *url.URL) string {
	local := *u
	local.Scheme, local.Host, local.User = "", "", nil
	if path := "/" + strings.TrimLeft(local.Path, "/"); path != local.Path {
		local.Path, local.RawPath = path, ""
	}
	return local.String()
}

// fromOwnPage refuses requests of pages from another origin. Other ports and
// other machines of the tailnet are "same-site", so their requests carry the
// cookie. Opening the page itself is allowed from anywhere; the
// frame-ancestors policy decides who may frame it.
func fromOwnPage(r *http.Request) bool {
	if origin := r.Header.Get("Origin"); origin != "" {
		u, err := url.Parse(origin)
		return err == nil && u.Host != "" && strings.EqualFold(u.Host, r.Host)
	}
	switch r.Header.Get("Sec-Fetch-Site") {
	case "", "none", "same-origin":
		return true
	}
	return r.Method == http.MethodGet && r.Header.Get("Sec-Fetch-Mode") == "navigate"
}

func (p *proxy) appHost() string { return "localhost:" + strconv.Itoa(p.appPort) }

// rewriteRequest makes the request look like one from this computer, which is
// what dev servers accept. ReverseProxy already removed X-Forwarded-*.
func (p *proxy) rewriteRequest(r *httputil.ProxyRequest) {
	r.Out.URL.Scheme = "http"
	r.Out.URL.Host = p.appHost()
	r.Out.Host = p.appHost()
	if r.In.Header.Get("Origin") != "" {
		r.Out.Header.Set("Origin", "http://"+p.appHost())
	}
	if referer, err := url.Parse(r.In.Header.Get("Referer")); err == nil && strings.EqualFold(referer.Host, r.In.Host) {
		referer, _ = p.withoutToken(referer)
		referer.Scheme, referer.Host = "http", p.appHost()
		r.Out.Header.Set("Referer", referer.String())
	} else {
		r.Out.Header.Del("Referer")
	}
	for name := range r.Out.Header {
		if strings.HasPrefix(name, "Tailscale-") {
			delete(r.Out.Header, name)
		}
	}
	// Apps use Authorization and ?token= for themselves, as Vite's live reload
	// does, so only pi-web's own token is removed from those.
	r.Out.Header.Del("X-Pi-Token")
	if _, credentials, _ := strings.Cut(r.In.Header.Get("Authorization"), " "); p.isToken(strings.TrimSpace(credentials)) {
		r.Out.Header.Del("Authorization")
	}
	clean, _ := p.withoutToken(r.In.URL)
	r.Out.URL.RawQuery = clean.RawQuery

	var cookies []string
	for _, line := range r.In.Header.Values("Cookie") {
		for _, cookie := range strings.Split(line, ";") {
			cookie = strings.TrimSpace(cookie)
			if name, _, _ := strings.Cut(cookie, "="); cookie != "" && strings.TrimSpace(name) != auth.TokenCookieName {
				cookies = append(cookies, cookie)
			}
		}
	}
	r.Out.Header.Del("Cookie")
	if len(cookies) > 0 {
		r.Out.Header.Set("Cookie", strings.Join(cookies, "; "))
	}
}

// bodyOnly drops the trailers, which arrive after rewriteResponse. No browser
// shows them to a page.
type bodyOnly struct {
	io.ReadCloser
	res *http.Response
}

func (b bodyOnly) Close() error {
	defer func() { b.res.Trailer = nil }()
	return b.ReadCloser.Close()
}

func (p *proxy) rewriteResponse(res *http.Response) error {
	if res.StatusCode != http.StatusSwitchingProtocols { // else it is the socket
		res.Body = bodyOnly{res.Body, res}
	}
	header := res.Header
	// Both apply to the whole hostname: the first would sign the user out of
	// pi-web, the second forces HTTPS on every other port.
	header.Del("Clear-Site-Data")
	header.Del("Strict-Transport-Security")

	cookies := header.Values("Set-Cookie")
	header.Del("Set-Cookie")
	known := make(map[string]bool)
	for _, cookie := range res.Request.Cookies() {
		known[cookie.Name] = true
	}
	for _, cookie := range cookies {
		name, cookie, ok := appCookie(cookie)
		if !ok || (!known[name] && len(known) >= maxAppCookies) {
			continue
		}
		known[name] = true
		header.Add("Set-Cookie", cookie)
	}

	// A redirect to the app's own localhost address must stay on this one.
	if location, err := url.Parse(header.Get("Location")); err == nil && p.isApp(location) {
		header.Set("Location", onThisHost(location))
	}

	policies := header.Values("Content-Security-Policy")
	header.Del("Content-Security-Policy")
	for _, policy := range policies {
		if policy = withoutFrameAncestors(policy); policy != "" {
			header.Add("Content-Security-Policy", policy)
		}
	}
	header.Add("Content-Security-Policy", p.frameAncestors)
	header.Del("X-Frame-Options")
	return nil
}

func (p *proxy) isApp(u *url.URL) bool {
	if u.Port() != strconv.Itoa(p.appPort) {
		return false
	}
	ip := net.ParseIP(u.Hostname())
	return u.Hostname() == "localhost" || (ip != nil && (ip.IsLoopback() || ip.IsUnspecified()))
}

// appCookie returns the name and value of an app's Set-Cookie header without its
// Domain, so that it stays on this hostname. It returns false for pi-web's cookie:
// the app would sign the user out. A nameless cookie could pass for it.
func appCookie(cookie string) (string, string, bool) {
	parts := strings.Split(cookie, ";")
	name, _, hasName := strings.Cut(parts[0], "=")
	if name = strings.TrimSpace(name); !hasName || name == "" || name == auth.TokenCookieName {
		return "", "", false
	}
	kept := parts[:1]
	for _, attribute := range parts[1:] {
		if key, _, _ := strings.Cut(attribute, "="); !strings.EqualFold(strings.TrimSpace(key), "domain") {
			kept = append(kept, attribute)
		}
	}
	return name, strings.Join(kept, ";"), true
}

// withoutFrameAncestors removes the app's own rule about who may frame it: pi-web
// must be able to, and the proxy adds a rule that allows nobody else.
func withoutFrameAncestors(header string) string {
	var policies []string
	for _, policy := range strings.Split(header, ",") {
		var kept []string
		for _, directive := range strings.Split(policy, ";") {
			directive = strings.TrimSpace(directive)
			if name, _, _ := strings.Cut(directive, " "); directive != "" && !strings.EqualFold(name, "frame-ancestors") {
				kept = append(kept, directive)
			}
		}
		if len(kept) > 0 {
			policies = append(policies, strings.Join(kept, "; "))
		}
	}
	return strings.Join(policies, ", ")
}
