package machines

import (
	"context"
	"errors"
	"mime"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"regexp"
	"slices"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/files"
	"pi-web/internal/render"
)

// forwardedPaths may be sent to a machine by a hub and by the piremotecontrol website.
// What only a hub may send is in hubOnlyPaths. Everything else is refused, also the
// remote's own /m/, so machines never chain.
var forwardedPaths = map[string]bool{
	"/events":                       true,
	"/api/annotations":              true,
	"/api/archive":                  true,
	"/api/bash":                     true,
	"/api/bash/stop":                true,
	"/api/btw":                      true,
	"/api/btw/new":                  true,
	"/api/chat":                     true,
	"/api/chat/cancel":              true,
	"/api/chat/queue":               true,
	"/api/chat/queue/take":          true,
	"/api/clone-session":            true,
	"/api/commands":                 true,
	"/api/compact":                  true,
	"/api/default-model":            true,
	"/api/diff/explain":             true,
	"/api/diff/reviews":             true,
	"/api/extension-status/dismiss": true,
	"/api/files":                    true,
	"/api/fork-session":             true,
	"/api/git/diff":                 true,
	"/api/git/info":                 true,
	"/api/git/rename-branch":        true,
	"/api/insights/totals":          true,
	"/api/label-session":            true,
	"/api/machine-info":             true,
	"/api/mcp-servers":              true,
	"/api/models":                   true,
	"/api/new-session":              true,
	"/api/page-file":                true,
	"/api/project-files":            true,
	"/api/project-file-actions":     true,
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
	"/api/swarm":                    true,
	"/api/swarm-rules":              true,
	"/api/session/raw":              true,
	"/api/sessions":                 true,
	"/api/set-model":                true,
	"/api/set-thinking-level":       true,
	"/api/settings":                 true,
	"/api/shown-file":               true,
	"/api/shown-files":              true,
	"/api/system-usage":             true,
	"/api/worker-status":            true,
}

// hubOnlyPaths are about the pi-web of a machine itself. Never for the website, which
// takes its list from ForwardedPath and ProxyContract. Each has its methods: through a
// hub nobody changes which machines another one may use, or starts an update of them.
var hubOnlyPaths = map[string][]string{
	"/api/auto-update":     {http.MethodGet, http.MethodPost},
	"/api/machines":        {http.MethodGet},
	"/api/machines/update": {http.MethodGet},
	"/api/metrics":         {http.MethodGet},
	"/api/restart":         {http.MethodPost},
	"/api/sounds":          {http.MethodGet},
	"/api/themes":          {http.MethodGet, http.MethodPost},
	"/api/version":         {http.MethodGet},
}

// Both header lists are allowlists, so the hub's credentials and the
// Tailscale-User-* headers never leave it, and a machine cannot set cookies,
// CORS or other policy on the hub's origin. Accept is left out on purpose:
// "text/html" makes the remote's auth answer with its login page.
var (
	forwardedRequestHeaders  = []string{"Content-Type", "Accept-Encoding"}
	forwardedResponseHeaders = []string{
		"Allow", "Content-Disposition", "Content-Encoding", "Content-Length", "Vary",
	}
)

// Media types a browser never runs as a page or script of the hub's origin.
var allowedResponseTypes = map[string]bool{
	"application/json":     true,
	"application/x-ndjson": true,
	"text/event-stream":    true,
	"text/plain":           true,
}

// SendsFiles reports whether path sends files as they are: more types, and in pieces.
func SendsFiles(path string) bool {
	return path == "/api/shown-file" || path == "/api/page-file"
}

var (
	fileResponseHeaders = []string{"Accept-Ranges", "Content-Range"}
	// Pictures, video and sound. HTML and SVG are not among them.
	fileResponseTypes = append(files.MediaTypes(), "application/octet-stream")
	singleRange       = regexp.MustCompile(`^bytes=\d*-\d*$`)
)

// HubHeader says that a request comes through a hub. No browser or program can add it
// on the way: a hub passes on only the headers above.
const HubHeader = "X-Pi-Web-Hub"

// AgentHeader says that a session of the hub sent the request, not the user.
const AgentHeader = "X-Pi-Web-Agent"

type agentKey struct{}

// ByAgent marks a request for the proxy, which then adds AgentHeader.
func ByAgent(r *http.Request) *http.Request {
	return r.WithContext(context.WithValue(r.Context(), agentKey{}, true))
}

var errTokenRejected = errors.New("the machine rejected its token")

// There is no overall timeout because /events stays open and some writes are
// slow; a machine that disappears is noticed by the ping and keep-alive checks.
var remoteDialer = &net.Dialer{
	Timeout:         5 * time.Second,
	KeepAliveConfig: net.KeepAliveConfig{Enable: true, Idle: 15 * time.Second, Interval: 5 * time.Second, Count: 3},
}

var remoteTransport = &http.Transport{
	DialContext:         remoteDialer.DialContext,
	TLSHandshakeTimeout: 5 * time.Second,
	ForceAttemptHTTP2:   true,
	HTTP2:               &http.HTTP2Config{SendPingTimeout: 15 * time.Second, PingTimeout: 10 * time.Second},
	MaxIdleConnsPerHost: 16,
	IdleConnTimeout:     60 * time.Second,
	// Bodies pass through as the remote encoded them.
	DisableCompression: true,
}

// The HTTP/1 transport won't retry a failed request on a fresh connection.
// Use a separate non-pooled transport for writes, since replaying a mutation
// (especially a chat prompt) would be worse than reporting a network error.
var remoteWriteTransport = &http.Transport{
	DialContext:         remoteDialer.DialContext,
	TLSHandshakeTimeout: 5 * time.Second,
	DisableKeepAlives:   true,
	DisableCompression:  true,
}

type machineRoundTripper struct{}

func (machineRoundTripper) RoundTrip(req *http.Request) (*http.Response, error) {
	transport := remoteTransport
	if req.Method != http.MethodGet && req.Method != http.MethodHead {
		transport = remoteWriteTransport
	}
	res, err := transport.RoundTrip(req)
	if err != nil {
		return nil, err
	}
	// The transport can fill in trailers while reading the body. Only the
	// transport's own response sees them, not the browser's copy.
	return &http.Response{
		StatusCode: res.StatusCode, Header: res.Header, Body: res.Body,
		ContentLength: res.ContentLength,
	}, nil
}

// NewProxy serves /m/<id>/api/… and /m/<id>/events from the
// machine's own pi-web.
func NewProxy(lookup Lookup) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		machinePath, hasPrefix := strings.CutPrefix(r.URL.Path, "/m/")
		id, rest, _ := strings.Cut(machinePath, "/")
		path := "/" + rest
		// Forwarded paths need no escaping, so RawPath is only set when someone
		// is disguising one.
		if !hasPrefix || r.URL.RawPath != "" || !HubMaySend(path, r.Method) {
			writeProxyError(w, http.StatusForbidden, CodePathForbidden, "this request cannot be sent to another machine")
			return
		}
		if lookup == nil || !ValidID(id) {
			writeProxyError(w, http.StatusNotFound, CodeUnknown, "unknown machine")
			return
		}
		machine, ok := lookup(id)
		if !ok {
			writeProxyError(w, http.StatusNotFound, CodeUnknown, "unknown machine")
			return
		}
		target, err := url.Parse(machine.URL)
		if err != nil || !eligibleProxyTarget(target) {
			writeProxyError(w, http.StatusBadGateway, CodeOffline, "machine URL is invalid")
			return
		}
		if r.ContentLength > chat.DefaultMaxRequestBytes {
			writeRequestTooLarge(w)
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, chat.DefaultMaxRequestBytes)

		// ReverseProxy already flushes SSE and length-unknown responses immediately.
		proxy := &httputil.ReverseProxy{
			Transport: machineRoundTripper{},
			Rewrite: func(pr *httputil.ProxyRequest) {
				query := pr.In.URL.Query()
				query.Del("token")
				pr.Out.URL = &url.URL{Scheme: target.Scheme, Host: target.Host, Path: path, RawQuery: query.Encode()}
				pr.Out.Host = target.Host
				pr.Out.Header = PickRequestHeaders(path, pr.In.Method, pr.Out.Header)
				pr.Out.Trailer = nil
				pr.Out.Header.Set(HubHeader, "1")
				if pr.In.Context().Value(agentKey{}) != nil {
					pr.Out.Header.Set(AgentHeader, "1")
				}
				pr.Out.Header.Set("Authorization", "Bearer "+machine.Token)
			},
			ModifyResponse: func(res *http.Response) error { return checkResponse(path, res) },
			ErrorHandler: func(w http.ResponseWriter, req *http.Request, err error) {
				if req.Context().Err() != nil {
					return
				}
				var tooLarge *http.MaxBytesError
				switch {
				case errors.As(err, &tooLarge):
					writeRequestTooLarge(w)
				case errors.Is(err, errTokenRejected):
					writeProxyError(w, http.StatusBadGateway, CodeUnauthorized, "machine token rejected")
				default:
					writeProxyError(w, http.StatusBadGateway, CodeOffline, "could not reach machine or its response was invalid")
				}
			},
		}
		proxy.ServeHTTP(finalResponseWriter{w}, r)
	})
}

// Only ever send tokens to TLS tailnet hosts, or to the opt-in loopback
// test fixture. This also covers registry entries edited outside the API.
func eligibleProxyTarget(target *url.URL) bool {
	if target.User != nil || target.Hostname() == "" || target.Opaque != "" {
		return false
	}
	host := strings.ToLower(target.Hostname())
	return target.Scheme == "https" && strings.HasSuffix(host, ".ts.net") ||
		target.Scheme == "http" && host == "127.0.0.1" && os.Getenv(AllowLoopbackEnv) == "1"
}

func methodForwarded(path, method string) bool {
	switch path {
	case "/events":
		return method == http.MethodGet
	case "/api/shown-files", "/api/shown-file", "/api/page-file":
		return method == http.MethodGet || method == http.MethodHead
	case "/api/project-files":
		return method == http.MethodGet || method == http.MethodPut
	case "/api/project-file-actions":
		return method == http.MethodGet || method == http.MethodPost
	}
	switch method {
	case http.MethodGet, http.MethodHead, http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete:
		return true
	}
	return false
}

// checkResponse decides whether a machine's response may reach the browser,
// and strips it to the headers the hub passes on.
func checkResponse(path string, res *http.Response) error {
	switch {
	case res.StatusCode == http.StatusUnauthorized:
		return errTokenRejected
	case res.StatusCode < 200 || res.StatusCode >= 300 && res.StatusCode < 400 || res.StatusCode == http.StatusBadGateway:
		// Tailscale Serve gives a 502 when pi-web isn't running. Forwarded
		// pi-web handlers must not use 502 for application-level failures.
		return errors.New("unexpected remote status")
	}
	contentType := res.Header.Get("Content-Type")
	if contentType == "" {
		// Left empty, net/http would sniff the body and could call it HTML.
		contentType = "application/octet-stream"
	} else {
		mediaType, _, err := mime.ParseMediaType(contentType)
		if err != nil || !allowedResponseTypes[mediaType] && !(SendsFiles(path) && slices.Contains(fileResponseTypes, mediaType)) {
			return errors.New("unexpected remote content type")
		}
		contentType = mediaType
		if mediaType == "text/plain" {
			contentType += "; charset=utf-8"
		}
	}
	names := forwardedResponseHeaders
	if SendsFiles(path) {
		names = slices.Concat(names, fileResponseHeaders)
	}
	res.Header = pickHeaders(res.Header, names)
	res.Header.Set("Content-Type", contentType)
	res.Header.Set("X-Content-Type-Options", "nosniff")
	res.Header.Set("Cache-Control", "no-store")
	res.Header.Set("Content-Security-Policy", "sandbox allow-downloads; default-src 'none'")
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
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-store")
	render.WriteJSON(w, status, map[string]any{"error": message, "code": code})
}

func writeRequestTooLarge(w http.ResponseWriter) {
	w.Header().Set("X-Content-Type-Options", "nosniff")
	render.WriteJSONError(w, http.StatusRequestEntityTooLarge, "request body is too large")
}

// ForwardedPath reports whether both a hub and the piremotecontrol website may send
// method on path to a machine.
func ForwardedPath(path, method string) bool {
	return forwardedPaths[path] && methodForwarded(path, method)
}

// leadOnlyPaths are for the pi-web of a swarm's lead itself. Through the proxy a program
// of a session could resume what the user paused.
var leadOnlyPaths = map[string][]string{
	PausePath: {http.MethodGet, http.MethodPost},
	StartPath: {http.MethodPost},
}

// IsLeadOnly reports whether only pi-web itself may send path, never a program for it.
func IsLeadOnly(path string) bool { return leadOnlyPaths[path] != nil }

// SelfUpdatePath is the update that a machine makes of itself, with the checks of a
// watched update. The website's button uses it, and so does another computer of the
// account. Never a hub: it has its own way, /api/machines/update.
const SelfUpdatePath = "/api/self-update"

// otherComputerOnlyPaths are for another computer of the account and for nobody else that
// passes requests on. Not DELETE of SelfUpdatePath: that computer starts no wait that it
// would have to end.
var otherComputerOnlyPaths = map[string][]string{
	SelfUpdatePath: {http.MethodGet, http.MethodPost},
}

// OtherComputerMaySend is for another computer of the piremotecontrol account.
func OtherComputerMaySend(path, method string) bool {
	return path != "/events" && (HubMaySend(path, method) || slices.Contains(leadOnlyPaths[path], method) ||
		slices.Contains(otherComputerOnlyPaths[path], method))
}

// HubMaySend reports whether a hub may send method on path to a machine.
func HubMaySend(path, method string) bool {
	return ForwardedPath(path, method) || slices.Contains(hubOnlyPaths[path], method)
}

// Contract is what a hub passes on, without hubOnlyPaths, for the piremotecontrol
// website's build.
type Contract struct {
	ForwardedPaths           []string `json:"forwardedPaths"`
	ForwardedRequestHeaders  []string `json:"forwardedRequestHeaders"`
	ForwardedResponseHeaders []string `json:"forwardedResponseHeaders"`
	AllowedResponseTypes     []string `json:"allowedResponseTypes"`
	// Only for FilePaths, which are read-only and also take one Range.
	FilePaths           []string `json:"filePaths"`
	FileResponseHeaders []string `json:"fileResponseHeaders"`
	FileResponseTypes   []string `json:"fileResponseTypes"`
}

// ProxyContract returns the lists the proxy applies, sorted.
func ProxyContract() Contract {
	contract := Contract{
		ForwardedRequestHeaders:  append([]string(nil), forwardedRequestHeaders...),
		ForwardedResponseHeaders: append([]string(nil), forwardedResponseHeaders...),
		FileResponseHeaders:      slices.Clone(fileResponseHeaders),
		FileResponseTypes:        slices.Clone(fileResponseTypes),
	}
	for path := range forwardedPaths {
		contract.ForwardedPaths = append(contract.ForwardedPaths, path)
		if SendsFiles(path) {
			contract.FilePaths = append(contract.FilePaths, path)
		}
	}
	for mediaType := range allowedResponseTypes {
		contract.AllowedResponseTypes = append(contract.AllowedResponseTypes, mediaType)
	}
	slices.Sort(contract.ForwardedPaths)
	slices.Sort(contract.FilePaths)
	slices.Sort(contract.AllowedResponseTypes)
	return contract
}

// FilterResponse applies the proxy's response rules for path to a status and its headers:
// the error to report instead, or the headers that may reach the browser.
func FilterResponse(path string, status int, header http.Header) (http.Header, error) {
	res := &http.Response{StatusCode: status, Header: header}
	if err := checkResponse(path, res); err != nil {
		return nil, err
	}
	return res.Header, nil
}

// PickRequestHeaders keeps only the request headers a hub passes on. Saving a file
// also needs the revision that was read, and a video is read in pieces.
func PickRequestHeaders(path, method string, from http.Header) http.Header {
	picked := pickHeaders(from, forwardedRequestHeaders)
	if match := from.Get("If-Match"); match != "" && path == "/api/project-files" && method == http.MethodPut {
		picked.Set("If-Match", match)
	}
	if asked := from.Get("Range"); SendsFiles(path) && singleRange.MatchString(asked) {
		picked.Set("Range", asked)
	}
	return picked
}
