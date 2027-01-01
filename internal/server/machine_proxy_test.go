package server

import (
	"bufio"
	"bytes"
	"compress/gzip"
	"context"
	"encoding/base64"
	"encoding/json"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"net/http/httptrace"
	"net/textproto"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/sessions"
)

const (
	hubToken    = "hub-secret"
	remoteToken = "remote-secret"
)

// startPiWeb runs a real pi-web server, with auth and compression as in app.go.
func startPiWeb(t *testing.T, token string, sender ChatSender, configure ...func(*Deps)) (*Server, *httptest.Server) {
	t.Helper()
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "sessions"), 0o755); err != nil {
		t.Fatal(err)
	}
	deps := Deps{
		AgentDir:    dir,
		SessionsDir: filepath.Join(dir, "sessions"),
		Auth:        auth.New(token),
		ChatSender:  sender,
		Cache:       sessions.NewCache(),
		RenderAppShell: func(w io.Writer, bootstrap string) error {
			label := "remote"
			if token == hubToken {
				label = "hub"
			}
			_, err := io.WriteString(w, "shell of "+label+bootstrap)
			return err
		},
		Models:                func(context.Context, bool) (json.RawMessage, error) { return json.RawMessage(`{"models":[]}`), nil },
		DisableBackgroundJobs: true,
	}
	for _, change := range configure {
		change(&deps)
	}
	s, err := New(deps)
	if err != nil {
		t.Fatal(err)
	}
	s.room.mu.Lock()
	s.room.read = func() roomReading { return roomReading{} } // a busy computer must not change a test
	s.room.mu.Unlock()
	t.Cleanup(s.Shutdown)
	mux := http.NewServeMux()
	s.Register(mux)
	srv := httptest.NewServer(CompressResponses(mux))
	t.Cleanup(srv.Close)
	return s, srv
}

// startHub runs a hub with one machine, "pirc", at remoteURL.
func startHub(t *testing.T, remoteURL string, configure ...func(*Deps)) (*Server, *httptest.Server) {
	t.Helper()
	t.Setenv(machines.AllowLoopbackEnv, "1")
	hub, srv := startPiWeb(t, hubToken, nil, configure...)
	list, err := json.Marshal([]machines.Machine{{ID: "pirc", Name: "pirc", URL: remoteURL, Token: remoteToken}})
	if err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(hub.agentDir, "pi-web", "machines.json")
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, list, 0o600); err != nil {
		t.Fatal(err)
	}
	return hub, srv
}

// browserRequest carries what a signed-in browser on the hub sends.
func browserRequest(t *testing.T, ctx context.Context, method, url string, body io.Reader) *http.Request {
	t.Helper()
	req, err := http.NewRequestWithContext(ctx, method, url, body)
	if err != nil {
		t.Fatal(err)
	}
	req.AddCookie(&http.Cookie{Name: auth.TokenCookieName, Value: hubToken})
	req.Header.Set("Origin", "http://"+req.URL.Host)
	req.Header.Set("Sec-Fetch-Site", "same-origin")
	req.Header.Set("Accept-Encoding", "gzip, br")
	return req
}

func do(t *testing.T, req *http.Request) (*http.Response, string) {
	t.Helper()
	client := &http.Client{
		Timeout:       10 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}
	res, err := client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	return res, string(body)
}

func TestMachineEventsStreamImmediatelyAndCloseWithTheBrowser(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)

	ctx, disconnect := context.WithTimeout(t.Context(), 10*time.Second)
	defer disconnect()
	res, err := http.DefaultClient.Do(browserRequest(t, ctx, http.MethodGet, hubSrv.URL+"/m/pirc/events?id=sess", nil))
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK || res.Header.Get("Content-Type") != "text/event-stream" || res.Header.Get("Content-Encoding") != "" {
		t.Fatalf("events = %d %v", res.StatusCode, res.Header)
	}

	lines := make(chan string)
	go func() {
		defer close(lines)
		for scanner := bufio.NewScanner(res.Body); scanner.Scan(); {
			if scanner.Text() != "" {
				select {
				case lines <- scanner.Text():
				case <-ctx.Done():
					return
				}
			}
		}
	}()
	expect := func(want string) {
		t.Helper()
		select {
		case got := <-lines:
			if got != want {
				t.Fatalf("event line = %q, want %q", got, want)
			}
		case <-time.After(5 * time.Second):
			t.Fatalf("%q did not arrive while the stream was open", want)
		}
	}
	expect(":ok")
	for _, msg := range []string{"one", "two"} {
		remote.broadcast("sess", msg)
		expect("data: " + msg)
	}

	disconnect()
	eventually(t, "the remote stream to close", func() bool { return !remote.hasClient("sess") })
}

func TestEndStreamsEndsEveryKindOfEventStream(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)

	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	open := func(path string) *http.Response {
		t.Helper()
		res, err := http.DefaultClient.Do(browserRequest(t, ctx, http.MethodGet, hubSrv.URL+path, nil))
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { res.Body.Close() })
		if res.StatusCode != http.StatusOK {
			t.Fatalf("%s = %d", path, res.StatusCode)
		}
		return res
	}
	paths := []string{
		"/events?id=__all__", "/events?id=sess",
		"/api/machines/events?page=", "/api/machines/events?page=pirc",
		"/m/pirc/events?id=__all__", "/m/pirc/events?id=sess",
	}
	var streams []*http.Response
	for _, path := range paths {
		streams = append(streams, open(path))
	}
	hub.EndStreams()
	// One that was on its way when the server began to stop.
	paths = append(paths, "/events?id=late")
	streams = append(streams, open("/events?id=late"))

	for i, stream := range streams {
		_, _ = io.Copy(io.Discard, stream.Body)
		if ctx.Err() != nil {
			t.Fatalf("%s did not end", paths[i])
		}
	}
}

func TestMachineChatUploadReachesTheRemoteOnly(t *testing.T) {
	sender := &fakeSender{sendCh: make(chan struct{}, 1)}
	remote, remoteSrv := startPiWeb(t, remoteToken, sender)
	writeSessionFile(t, remote.sessionsDir, "--tmp--project--", "session.jsonl")
	_, hubSrv := startHub(t, remoteSrv.URL)

	png := append([]byte("\x89PNG\r\n\x1a\n"), bytes.Repeat([]byte{7}, 3<<20)...)
	var body bytes.Buffer
	form := multipart.NewWriter(&body)
	_ = form.WriteField("message", "hello pirc")
	part, _ := form.CreateFormFile("images", "a.png")
	_, _ = part.Write(png)
	_ = form.Close()

	req := browserRequest(t, t.Context(), http.MethodPost, hubSrv.URL+"/m/pirc/api/chat?id=session.jsonl", &body)
	req.Header.Set("Content-Type", form.FormDataContentType())
	if res, text := do(t, req); res.StatusCode != http.StatusAccepted {
		t.Fatalf("chat = %d %s", res.StatusCode, text)
	}
	select {
	case <-sender.sendCh:
	case <-time.After(5 * time.Second):
		t.Fatal("the remote never sent the message")
	}
	sender.mu.Lock()
	defer sender.mu.Unlock()
	if sender.chat.Message != "hello pirc" || len(sender.chat.Images) != 1 || sender.chat.Images[0].MimeType != "image/png" {
		t.Fatalf("remote got message %q with %d images", sender.chat.Message, len(sender.chat.Images))
	}
	image, err := base64.StdEncoding.DecodeString(sender.chat.Images[0].Data)
	if err != nil || !bytes.Equal(image, png) {
		t.Fatalf("remote got %d image bytes, want %d unmodified bytes: %v", len(image), len(png), err)
	}
}

func TestMachineSettingsAreSavedOnTheRemote(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)
	const key = settingAutoTitleModel

	req := browserRequest(t, t.Context(), http.MethodPost, hubSrv.URL+"/m/pirc/api/settings", strings.NewReader(`{"settings":{"`+key+`":"changed"}}`))
	req.Header.Set("Content-Type", "application/json")
	if res, text := do(t, req); res.StatusCode != http.StatusOK {
		t.Fatalf("save = %d %s", res.StatusCode, text)
	}
	if got := remote.getSetting(key, ""); got != "changed" {
		t.Fatalf("remote %s = %q", key, got)
	}
	if got := hub.getSetting(key, ""); got == "changed" {
		t.Fatalf("the hub's %s changed too", key)
	}
	get := browserRequest(t, t.Context(), http.MethodGet, req.URL.String(), nil)
	get.Header.Set("Accept-Encoding", "identity")
	res, body := do(t, get)
	var got struct{ Settings map[string]string }
	if err := json.Unmarshal([]byte(body), &got); err != nil || res.StatusCode != http.StatusOK || got.Settings[key] != "changed" {
		t.Fatalf("GET settings = %d %q (%v), want remote setting", res.StatusCode, body, err)
	}
}

func TestMachinePagesUseTheHubShell(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)

	for _, path := range []string{"/m/pirc", "/m/pirc/", "/m/pirc/session?id=x", "/m/pirc/settings", "/m/pirc/schedules", "/m/gone/session"} {
		res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, hubSrv.URL+path, nil))
		if res.StatusCode != http.StatusOK || body != "shell of hub" {
			t.Errorf("GET %s = %d %q, want the hub's shell", path, res.StatusCode, body)
		}
	}
}

func TestMachineRequestsNeedTheHubLogin(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)

	res, err := http.Get(hubSrv.URL + "/m/pirc/api/settings")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusUnauthorized {
		t.Fatalf("without a login = %d, want 401", res.StatusCode)
	}

	req := browserRequest(t, t.Context(), http.MethodPost, hubSrv.URL+"/m/pirc/api/settings", strings.NewReader(`{}`))
	req.Header.Set("Origin", "https://evil.example")
	if res, _ := do(t, req); res.StatusCode != http.StatusForbidden {
		t.Fatalf("cross-origin write = %d, want 403", res.StatusCode)
	}

	// Simulate a hub started without a token while its registry still exists.
	tokenless := &Server{auth: auth.New(""), machines: hub.machines}
	mux := http.NewServeMux()
	tokenless.Register(mux)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "http://127.0.0.1/m/pirc/api/settings", nil))
	if rec.Code != http.StatusNotFound || !strings.Contains(rec.Body.String(), machines.CodeUnknown) {
		t.Fatalf("tokenless hub = %d %s, want unknown machine", rec.Code, rec.Body)
	}
}

func TestMachineProxyRefusesNonCanonicalAndExcludedRequests(t *testing.T) {
	var calls atomic.Int32
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		calls.Add(1)
		w.WriteHeader(http.StatusNoContent)
	}))
	defer remote.Close()
	_, hub := startHub(t, remote.URL)
	for _, tt := range []struct {
		method, path string
		wantRedirect string
	}{
		{"GET", "/m/pirc/api/not-an-endpoint", ""},
		{"GET", "/m/pirc/api%2fsession", ""},
		{"GET", "/m/pirc%2fapi/session", ""},
		{"GET", "/m/pirc/%61pi/session", ""},
		{"GET", "/m/pirc/api/%2e%2e/api/session", ""},
		{"GET", "/m/pirc/api%252fsettings", ""},
		{"GET", "/m/pirc/m/remote/api/settings", ""},
		{"GET", "/m/pirc/api/settings/", ""},
		{"GET", "/m/pirc/themes/", ""},
		{"HEAD", "/m/pirc/events?id=x", ""},
		{"OPTIONS", "/m/pirc/api/settings", ""},
		// ServeMux redirects literal dirty paths before invoking /m/.
		// The client must get a hub redirect, not an upstream round trip.
		{"POST", "/m/pirc/../../api/update", "/api/update"},
		{"GET", "/m/pirc//api/session", "/m/pirc/api/session"},
	} {
		res, body := do(t, browserRequest(t, t.Context(), tt.method, hub.URL+tt.path, nil))
		if tt.wantRedirect != "" {
			if res.StatusCode < 300 || res.StatusCode >= 400 || res.Header.Get("Location") != tt.wantRedirect {
				t.Errorf("%s %s: status=%d Location=%q, want redirect to %q", tt.method, tt.path, res.StatusCode, res.Header.Get("Location"), tt.wantRedirect)
			}
		} else if res.StatusCode != http.StatusForbidden {
			t.Errorf("%s %s: status=%d body=%q, want 403", tt.method, tt.path, res.StatusCode, body)
		}
		if got := calls.Load(); got != 0 {
			t.Fatalf("%s %s: saw %d requests upstream", tt.method, tt.path, got)
		}
	}
}

func TestMachineProxyPreservesGzipWithoutLeakingEarlyHints(t *testing.T) {
	payload := `{"data":"` + strings.Repeat("response", 1024) + `"}`
	remote := httptest.NewServer(CompressResponses(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Link", `</not-a-hub-route>; rel=preload`)
		w.WriteHeader(http.StatusEarlyHints)
		w.Header().Del("Link")
		if r.Header.Get("Accept-Encoding") != "gzip, br" {
			t.Error("remote did not receive the browser's accepted encodings")
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Trailer", "Set-Cookie")
		io.WriteString(w, payload)
		w.Header().Set("Set-Cookie", "fixture=trailer")
	})))
	defer remote.Close()
	_, hub := startHub(t, remote.URL)
	trace := &httptrace.ClientTrace{Got1xxResponse: func(code int, _ textproto.MIMEHeader) error {
		t.Errorf("unexpected interim status %d", code)
		return nil
	}}
	ctx := httptrace.WithClientTrace(t.Context(), trace)
	req := browserRequest(t, ctx, http.MethodGet, hub.URL+"/m/pirc/api/settings", nil)
	res, body := do(t, req)
	if res.StatusCode != http.StatusOK || res.Header.Get("Content-Encoding") != "gzip" {
		t.Fatalf("status=%d encoding=%q, want 200 and gzip", res.StatusCode, res.Header.Get("Content-Encoding"))
	}
	if len(res.Trailer) != 0 || res.Header.Get("Set-Cookie") != "" {
		t.Fatal("upstream trailers must not reach the browser")
	}
	reader, err := gzip.NewReader(strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	defer reader.Close()
	decoded, err := io.ReadAll(reader)
	if err != nil || string(decoded) != payload {
		t.Fatalf("expected original JSON after exactly one decode: length=%d error=%v", len(decoded), err)
	}
}

// Every route is either forwarded or refused on purpose. A new route fails here
// until it is added to a list in internal/machines/proxy.go or below.
func TestEveryRouteIsForwardedOrRefused(t *testing.T) {
	hubOwned := map[string]bool{}
	for _, path := range []string{
		"/", "/session", "/settings", "/insights", "/api/insights", "/artifact-preview", "/page/", "/api/page-preview", "/custom-themes.css", "/themes/", "/api/workspace", "/api/previews", "/preview-frame", "/sounds/",
		"/m/", "/api/machines/test", "/api/machines/events",
		"/api/machines/versions", "/api/ui", "/api/ui/machines", "/api/ui/control", "/api/ui/control/wait", "/api/ui/settings", "/api/ui/themes", "/api/this-pi-web", "/api/terminals", "/api/terminals/socket",
		"/metrics", "/api/debug/pprof/",
		"/api/debug/pprof/cmdline", "/api/debug/pprof/profile", "/api/debug/pprof/symbol", "/api/debug/pprof/trace",
		"/api/check-update", "/api/update", "/api/self-update", "/api/control", "/api/control/jobs",
		"/api/push/vapid", "/api/push/subscribe", "/api/push/unsubscribe",
	} {
		hubOwned[path] = true
	}

	var reached atomic.Bool
	remoteSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		reached.Store(true)
		writeJSON(w, 0, map[string]any{})
	}))
	defer remoteSrv.Close()
	_, hubSrv := startHub(t, remoteSrv.URL)

	registration := regexp.MustCompile(`mux\.HandleFunc\("([^"]+)"`)
	routes := 0
	for _, file := range []string{"server.go", "metrics.go", "push.go"} {
		source, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		for _, match := range registration.FindAllStringSubmatch(string(source), -1) {
			routes++
			path := match[1]
			reached.Store(false)
			// POST avoids requests that would serve pages on the hub.
			method := http.MethodPost
			if methods := hubOnly[path]; methods != "" {
				method, _, _ = strings.Cut(methods, " ")
			}
			if path == "/events" || path == "/api/project-files" || machines.SendsFiles(path) || path == "/api/shown-files" {
				method = http.MethodGet
			}
			res, _ := do(t, browserRequest(t, t.Context(), method, hubSrv.URL+"/m/pirc"+path, nil))
			if hubOwned[path] && (reached.Load() || res.StatusCode != http.StatusForbidden) {
				t.Errorf("%s belongs to the hub, but got %d (reached remote: %v)", path, res.StatusCode, reached.Load())
			}
			if !hubOwned[path] && !reached.Load() {
				t.Errorf("%s is neither forwarded nor listed as the hub's: got %d", path, res.StatusCode)
			}
		}
	}
	if routes < 60 {
		t.Fatalf("found only %d routes; has registration moved?", routes)
	}
}

// hubOnly are the requests that a hub may send to a machine and the piremotecontrol
// website may not.
var hubOnly = map[string]string{
	"/api/auto-update": "GET POST", "/api/machines": "GET", "/api/machines/update": "GET", "/api/metrics": "GET",
	"/api/restart": "POST", "/api/sounds": "GET", "/api/themes": "GET POST", "/api/version": "GET",
}

func TestHubOnlyPathsHaveTheirMethodsAndAreNotTheWebsites(t *testing.T) {
	var reached atomic.Bool
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		reached.Store(true)
		writeJSON(w, 0, map[string]any{})
	}))
	defer remote.Close()
	_, hub := startHub(t, remote.URL)
	contract := machines.ProxyContract().ForwardedPaths
	for path, methods := range hubOnly {
		if slices.Contains(contract, path) {
			t.Errorf("%s is in the list that the website takes", path)
		}
		for _, method := range []string{"GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"} {
			if machines.ForwardedPath(path, method) {
				t.Errorf("the website may send %s %s", method, path)
			}
			reached.Store(false)
			res, _ := do(t, browserRequest(t, t.Context(), method, hub.URL+"/m/pirc"+path, nil))
			wanted := slices.Contains(strings.Fields(methods), method)
			if reached.Load() != wanted || !wanted && res.StatusCode != http.StatusForbidden {
				t.Errorf("%s %s: reached %v, status %d", method, path, reached.Load(), res.StatusCode)
			}
		}
	}
}

func TestNoRestartThroughAHubWhileItUpdatesItsMachines(t *testing.T) {
	var restarts atomic.Int32
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		restarts.Add(1)
		writeJSON(w, 0, map[string]any{"status": "restarting"})
	}))
	defer remote.Close()
	hub, srv := startHub(t, remote.URL)
	restart := func() int {
		res, _ := do(t, browserRequest(t, t.Context(), http.MethodPost, srv.URL+"/m/pirc/api/restart", nil))
		return res.StatusCode
	}
	hub.machineUpdate.mu.Lock()
	hub.machineUpdate.run = &machineUpdate{}
	hub.machineUpdate.mu.Unlock()
	if code := restart(); code != http.StatusConflict || restarts.Load() != 0 {
		t.Errorf("during an update: %d, %d restarts", code, restarts.Load())
	}
	hub.machineUpdate.mu.Lock()
	hub.machineUpdate.run.FinishedAt = time.Now()
	hub.machineUpdate.mu.Unlock()
	if code := restart(); code != http.StatusOK || restarts.Load() != 1 {
		t.Errorf("after it: %d, %d restarts", code, restarts.Load())
	}
}
