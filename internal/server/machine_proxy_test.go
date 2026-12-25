package server

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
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
func startPiWeb(t *testing.T, token string, sender ChatSender) (*Server, *httptest.Server) {
	t.Helper()
	dir := t.TempDir()
	s, err := New(Deps{
		AgentDir:            dir,
		SessionsDir:         filepath.Join(dir, "sessions"),
		Auth:                auth.New(token),
		ChatSender:          sender,
		Cache:               sessions.NewCache(),
		RenderExportSession: func(sessions.Session, string) string { return "<script>remote</script>" },
		RenderAppShell: func(w io.Writer, bootstrap string) error {
			_, err := io.WriteString(w, "shell of "+token+bootstrap)
			return err
		},
		Models:                func(context.Context, bool) (json.RawMessage, error) { return json.RawMessage(`{"models":[]}`), nil },
		DisableBackgroundJobs: true,
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	mux := http.NewServeMux()
	s.Register(mux)
	srv := httptest.NewServer(CompressResponses(mux))
	t.Cleanup(srv.Close)
	return s, srv
}

// startHub runs a hub with one machine, "pirc", at remoteURL.
func startHub(t *testing.T, remoteURL string) (*Server, *httptest.Server) {
	t.Helper()
	t.Setenv(machines.AllowLoopbackEnv, "1")
	hub, srv := startPiWeb(t, hubToken, nil)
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

	ctx, disconnect := context.WithCancel(context.Background())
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
				lines <- scanner.Text()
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
}

func TestMachineSettingsAreSavedOnTheRemote(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)
	var key string
	for key = range settingDefaults {
		break
	}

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
}

func TestMachinePagesUseTheHubShell(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)

	for _, path := range []string{"/m/pirc", "/m/pirc/", "/m/pirc/session?id=x", "/m/pirc/settings", "/m/pirc/schedules", "/m/gone/session"} {
		res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, hubSrv.URL+path, nil))
		if res.StatusCode != http.StatusOK || body != "shell of "+hubToken {
			t.Errorf("GET %s = %d %q, want the hub's shell", path, res.StatusCode, body)
		}
	}
}

func TestMachineRequestsNeedTheHubLogin(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)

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
}

// Every route is either forwarded or refused on purpose. A new route fails here
// until it is added to forwardedPaths in internal/machines/proxy.go or below.
func TestEveryRouteIsForwardedOrRefused(t *testing.T) {
	hubOwned := map[string]bool{}
	for _, path := range []string{
		"/", "/session", "/settings", "/custom-themes.css", "/themes/", "/api/themes", "/api/sounds", "/sounds/",
		"/m/", "/api/machines", "/api/machines/test", "/api/machine-info",
		"/metrics", "/api/metrics", "/api/debug/pprof/",
		"/api/debug/pprof/cmdline", "/api/debug/pprof/profile", "/api/debug/pprof/symbol", "/api/debug/pprof/trace",
		"/api/version", "/api/check-update", "/api/update", "/api/restart",
		"/api/push/vapid", "/api/push/subscribe", "/api/push/unsubscribe",
	} {
		hubOwned[path] = true
	}

	reached := false
	remoteSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		reached = true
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
			reached = false
			// POST, because GET serves pages from the hub and /events is GET-only.
			method := http.MethodPost
			if path == "/events" {
				method = http.MethodGet
			}
			res, _ := do(t, browserRequest(t, t.Context(), method, hubSrv.URL+"/m/pirc"+path, nil))
			if hubOwned[path] && (reached || res.StatusCode != http.StatusForbidden) {
				t.Errorf("%s belongs to the hub, but got %d (reached remote: %v)", path, res.StatusCode, reached)
			}
			if !hubOwned[path] && !reached {
				t.Errorf("%s is neither forwarded nor listed as the hub's: got %d", path, res.StatusCode)
			}
		}
	}
	if routes < 60 {
		t.Fatalf("found only %d routes; has registration moved?", routes)
	}
}
