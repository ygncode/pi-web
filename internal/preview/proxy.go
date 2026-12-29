package preview

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"time"

	"pi-web/internal/auth"
)

// proxy passes one app on this computer through on an address of its own. The
// app shares its hostname, and so its cookies, with pi-web: nothing that signs
// in to pi-web may reach the app, and the app may not change it.
type proxy struct {
	appPort        int
	hosts          map[string]bool // the Host headers that lead here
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
	if !p.hosts[strings.ToLower(r.Host)] {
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
	p.forward.ServeHTTP(w, r)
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
	if query := r.In.URL.Query(); slices.ContainsFunc(query["token"], p.isToken) {
		query.Del("token")
		r.Out.URL.RawQuery = query.Encode()
	}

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

func (p *proxy) rewriteResponse(res *http.Response) error {
	header := res.Header
	// Both apply to the whole hostname: the first would sign the user out of
	// pi-web, the second forces HTTPS on every other port.
	header.Del("Clear-Site-Data")
	header.Del("Strict-Transport-Security")

	cookies := header.Values("Set-Cookie")
	header.Del("Set-Cookie")
	for _, cookie := range cookies {
		if cookie, ok := appCookie(cookie); ok {
			header.Add("Set-Cookie", cookie)
		}
	}

	// A redirect to the app's own localhost address must stay on this one.
	if location, err := url.Parse(header.Get("Location")); err == nil && p.isApp(location) {
		location.Scheme, location.Host, location.User = "", "", nil
		if location.Path == "" {
			location.Path = "/"
		}
		// "//elsewhere" would be another host once ours is gone.
		if path := "/" + strings.TrimLeft(location.Path, "/"); path != location.Path {
			location.Path, location.RawPath = path, ""
		}
		header.Set("Location", location.String())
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

// appCookie returns a Set-Cookie value of the app without its Domain, so that it
// stays on this hostname, and false for one that would replace pi-web's.
func appCookie(cookie string) (string, bool) {
	parts := strings.Split(cookie, ";")
	name, _, hasName := strings.Cut(parts[0], "=")
	if name = strings.TrimSpace(name); !hasName || name == "" || name == auth.TokenCookieName {
		return "", false
	}
	kept := parts[:1]
	for _, attribute := range parts[1:] {
		if key, _, _ := strings.Cut(attribute, "="); !strings.EqualFold(strings.TrimSpace(key), "domain") {
			kept = append(kept, attribute)
		}
	}
	return strings.Join(kept, ";"), true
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
