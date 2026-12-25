package machines

import (
	"errors"
	"fmt"
	"mime"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/render"
)

// forwardedPaths are the only paths a hub sends to a machine. Everything else
// is refused: the hub's own data (themes, sounds, push, version, machines),
// controls that must stay local (update, restart, metrics, debug) and the
// remote's own /m/, so machines never chain.
var forwardedPaths = map[string]bool{
	"/events":                       true,
	"/share":                        true,
	"/api/annotations":              true,
	"/api/archive":                  true,
	"/api/btw":                      true,
	"/api/btw/new":                  true,
	"/api/chat":                     true,
	"/api/chat/cancel":              true,
	"/api/chat/queue":               true,
	"/api/chat/queue/take":          true,
	"/api/clone-session":            true,
	"/api/commands":                 true,
	"/api/compact":                  true,
	"/api/diff/reviews":             true,
	"/api/extension-status/dismiss": true,
	"/api/files":                    true,
	"/api/fork-session":             true,
	"/api/git/diff":                 true,
	"/api/git/info":                 true,
	"/api/git/rename-branch":        true,
	"/api/label-session":            true,
	"/api/mcp-servers":              true,
	"/api/models":                   true,
	"/api/new-session":              true,
	"/api/projects":                 true,
	"/api/recent-locations":         true,
	"/api/rename-session":           true,
	"/api/schedule":                 true,
	"/api/schedule/run":             true,
	"/api/schedule/runs":            true,
	"/api/schedules":                true,
	"/api/scratchpad":               true,
	"/api/session":                  true,
	"/api/session-index":            true,
	"/api/session/raw":              true,
	"/api/sessions":                 true,
	"/api/set-model":                true,
	"/api/set-thinking-level":       true,
	"/api/settings":                 true,
	"/api/worker-status":            true,
}

// Both header lists are allowlists, so the hub's credentials and the
// Tailscale-User-* headers never leave it, and a machine cannot set cookies,
// CORS or other policy on the hub's origin. Accept is left out on purpose:
// "text/html" makes the remote's auth answer with its login page.
var (
	forwardedRequestHeaders  = []string{"Content-Type", "Accept-Encoding"}
	forwardedResponseHeaders = []string{
		"Allow", "Cache-Control", "Content-Disposition", "Content-Encoding", "Content-Length", "Vary",
	}
)

// Media types a browser never runs as a page or script of the hub's origin.
var allowedResponseTypes = map[string]bool{
	"application/json":     true,
	"application/x-ndjson": true,
	"text/event-stream":    true,
	"text/plain":           true,
}

var errTokenRejected = errors.New("the machine rejected its token")

// remoteTransport is shared so connections are reused across requests. There
// is no response timeout because /events stays open and some writes are slow;
// a machine that disappears is noticed by the ping and keep-alive checks.
var remoteTransport = &http.Transport{
	DialContext: (&net.Dialer{
		Timeout:         5 * time.Second,
		KeepAliveConfig: net.KeepAliveConfig{Enable: true, Idle: 15 * time.Second, Interval: 5 * time.Second, Count: 3},
	}).DialContext,
	TLSHandshakeTimeout: 5 * time.Second,
	ForceAttemptHTTP2:   true,
	HTTP2:               &http.HTTP2Config{SendPingTimeout: 15 * time.Second, PingTimeout: 10 * time.Second},
	MaxIdleConnsPerHost: 16,
	// Below pi-web's own 120s, so a write rarely meets a connection the
	// remote is closing.
	IdleConnTimeout: 60 * time.Second,
	// Bodies pass through as the remote encoded them.
	DisableCompression: true,
}

// NewProxy serves /m/<id>/api/…, /m/<id>/events and /m/<id>/share from the
// machine's own pi-web.
func NewProxy(lookup Lookup) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id, rest, _ := strings.Cut(strings.TrimPrefix(r.URL.Path, "/m/"), "/")
		path := "/" + rest
		// Forwarded paths need no escaping, so RawPath is only set when someone
		// is disguising one.
		if r.URL.RawPath != "" || !forwardedPaths[path] || !methodForwarded(path, r.Method) {
			writeProxyError(w, http.StatusForbidden, CodePathForbidden, "this request cannot be sent to another machine")
			return
		}
		if !ValidID(id) {
			writeProxyError(w, http.StatusNotFound, CodeUnknown, "unknown machine")
			return
		}
		machine, ok := lookup(id)
		if !ok {
			writeProxyError(w, http.StatusNotFound, CodeUnknown, "unknown machine")
			return
		}
		target, err := url.Parse(machine.URL)
		if err != nil || target.Host == "" {
			writeProxyError(w, http.StatusBadGateway, CodeOffline, machine.Name+" has an invalid URL")
			return
		}
		if r.ContentLength > chat.DefaultMaxRequestBytes {
			writeRequestTooLarge(w)
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, chat.DefaultMaxRequestBytes)

		proxy := &httputil.ReverseProxy{
			Transport:     remoteTransport,
			FlushInterval: -1,
			Rewrite: func(pr *httputil.ProxyRequest) {
				query := pr.In.URL.Query()
				query.Del("token")
				pr.Out.URL = &url.URL{Scheme: target.Scheme, Host: target.Host, Path: path, RawQuery: query.Encode()}
				pr.Out.Host = target.Host
				pr.Out.Header = pickHeaders(pr.In.Header, forwardedRequestHeaders)
				pr.Out.Header.Set("Authorization", "Bearer "+machine.Token)
			},
			ModifyResponse: checkResponse,
			ErrorHandler: func(w http.ResponseWriter, _ *http.Request, err error) {
				var tooLarge *http.MaxBytesError
				switch {
				case errors.As(err, &tooLarge):
					writeRequestTooLarge(w)
				case errors.Is(err, errTokenRejected):
					writeProxyError(w, http.StatusBadGateway, CodeUnauthorized, machine.Name+" rejected its token")
				default:
					writeProxyError(w, http.StatusBadGateway, CodeOffline, fmt.Sprintf("no answer from %s: %v", machine.Name, err))
				}
			},
		}
		proxy.ServeHTTP(finalResponseWriter{w}, r)
	})
}

func methodForwarded(path, method string) bool {
	switch path {
	case "/events":
		return method == http.MethodGet
	case "/share":
		// GET is the export preview: HTML and scripts from the remote.
		return method == http.MethodPost
	}
	switch method {
	case http.MethodGet, http.MethodHead, http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete:
		return true
	}
	return false
}

// checkResponse decides whether a machine's response may reach the browser,
// and strips it to the headers the hub passes on.
func checkResponse(res *http.Response) error {
	switch {
	case res.StatusCode == http.StatusUnauthorized:
		return errTokenRejected
	case res.StatusCode == http.StatusBadGateway:
		// Tailscale Serve answers this when pi-web itself is not running.
		return errors.New("pi-web is not running there")
	case res.StatusCode < 200 || res.StatusCode >= 300 && res.StatusCode < 400:
		return fmt.Errorf("unexpected status %d", res.StatusCode)
	}
	contentType := res.Header.Get("Content-Type")
	if contentType == "" {
		// Left empty, net/http would sniff the body and could call it HTML.
		contentType = "application/octet-stream"
	} else if mediaType, _, err := mime.ParseMediaType(contentType); err != nil || !allowedResponseTypes[mediaType] {
		return fmt.Errorf("unexpected content type %q", contentType)
	}
	res.Header = pickHeaders(res.Header, forwardedResponseHeaders)
	res.Header.Set("Content-Type", contentType)
	res.Header.Set("X-Content-Type-Options", "nosniff")
	return nil
}

func pickHeaders(from http.Header, names []string) http.Header {
	picked := http.Header{}
	for _, name := range names {
		if values := from.Values(name); len(values) > 0 {
			picked[name] = values
		}
	}
	return picked
}

// finalResponseWriter drops 1xx responses, which ReverseProxy would relay with
// the machine's headers before checkResponse sees anything.
type finalResponseWriter struct{ http.ResponseWriter }

func (w finalResponseWriter) WriteHeader(status int) {
	if status >= 200 {
		w.ResponseWriter.WriteHeader(status)
	}
}

func (w finalResponseWriter) Unwrap() http.ResponseWriter { return w.ResponseWriter }

func writeProxyError(w http.ResponseWriter, status int, code, message string) {
	render.WriteJSON(w, status, map[string]any{"error": message, "code": code})
}

func writeRequestTooLarge(w http.ResponseWriter) {
	render.WriteJSONError(w, http.StatusRequestEntityTooLarge, "request body is too large")
}
