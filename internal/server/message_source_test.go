package server

import (
	"bytes"
	"context"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/workers"
)

// runsSender is a ChatSender whose runs the test sets.
type runsSender struct {
	fakeSender
	runsMu sync.Mutex
	runs   []workers.RunSource
}

func (s *runsSender) RunSources() []workers.RunSource {
	s.runsMu.Lock()
	defer s.runsMu.Unlock()
	return s.runs
}

// set makes this process the pi: pi-web-ctl is its child.
func (s *runsSender) set(source string, since time.Time) {
	s.runsMu.Lock()
	defer s.runsMu.Unlock()
	s.runs = []workers.RunSource{{PID: os.Getpid(), Source: source, Since: since}}
}

func TestMessageSourceIsTheWayItArrived(t *testing.T) {
	s, _ := startPiWeb(t, remoteToken, &runsSender{})
	for _, tc := range []struct {
		name   string
		change func(*http.Request) *http.Request
		want   string
	}{
		{"own page", func(r *http.Request) *http.Request { r.Header.Set("Origin", "http://pi.test"); return r }, sourceThisPage},
		{"the line", func(r *http.Request) *http.Request {
			return r.WithContext(auth.WithRemoteLine(context.Background(), "website:x"))
		}, "website:x"},
		{"a hub", func(r *http.Request) *http.Request {
			r.Header.Set(machines.HubHeader, "1")
			r.Header.Set("Origin", "http://pi.test")
			return r
		}, sourceHub},
		{"an older hub or another program", func(r *http.Request) *http.Request { return r }, ""},
		{"another page", func(r *http.Request) *http.Request { r.Header.Set("Origin", "http://other.test"); return r }, ""},
	} {
		r := httptest.NewRequest(http.MethodPost, "http://pi.test/api/chat", nil)
		if got := s.messageSource(tc.change(r)); got != tc.want {
			t.Errorf("%s: %q, want %q", tc.name, got, tc.want)
		}
	}
}

// The source has to reach pi with the message, sent at once or from the queue.
func TestTheSourceGoesToPiWithTheMessage(t *testing.T) {
	const line = "website:x"
	t.Run("sent at once", func(t *testing.T) {
		fake := &fakeSender{sendCh: make(chan struct{}, 1)}
		s, _, id := newDrainerServer(t, fake)
		s.auth = auth.New("")
		var form bytes.Buffer
		fields := multipart.NewWriter(&form)
		_ = fields.WriteField("message", "hi")
		_ = fields.Close()
		r := httptest.NewRequest(http.MethodPost, "/api/chat?id="+id, &form)
		r.Header.Set("Content-Type", fields.FormDataContentType())
		w := httptest.NewRecorder()
		s.handleChat(w, r.WithContext(auth.WithRemoteLine(r.Context(), line)))
		if w.Code >= 300 {
			t.Fatalf("%d %s", w.Code, w.Body)
		}
		wantSource(t, fake, line)
	})
	t.Run("from the queue", func(t *testing.T) {
		fake := &fakeSender{sendCh: make(chan struct{}, 1)}
		s, d, id := newDrainerServer(t, fake)
		s.auth = auth.New("")
		r := httptest.NewRequest(http.MethodPost, "/api/chat/queue?id="+id, strings.NewReader(`{"message":"hi"}`))
		r.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		s.handleChatQueue(w, r.WithContext(auth.WithRemoteLine(r.Context(), line)))
		if w.Code >= 300 {
			t.Fatalf("%d %s", w.Code, w.Body)
		}
		d.drainSession(id)
		wantSource(t, fake, line)
	})
}

func wantSource(t *testing.T, fake *fakeSender, want string) {
	t.Helper()
	select {
	case <-fake.sendCh:
	case <-time.After(5 * time.Second):
		t.Fatal("pi got no message")
	}
	if _, _, request := fake.sentInfo(); request.Source != want {
		t.Fatalf("source %q, want %q", request.Source, want)
	}
}

func TestAHubMarksWhatItPassesOn(t *testing.T) {
	var header http.Header
	machine := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/api/chat/queue" {
			header = r.Header.Clone()
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{}`))
	}))
	t.Cleanup(machine.Close)
	_, hub := startHub(t, machine.URL)
	req, _ := http.NewRequest(http.MethodGet, hub.URL+"/m/pirc/api/chat/queue?id=x", nil)
	req.Header.Set("X-Pi-Token", hubToken)
	req.Header.Set(machines.HubHeader, "forged")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if got := header.Values(machines.HubHeader); len(got) != 1 || got[0] != "1" {
		t.Fatalf("%d, header %q", res.StatusCode, got)
	}
}

func TestSourceOfProcess(t *testing.T) {
	child := exec.Command("sleep", "30")
	since := time.Now()
	if err := child.Start(); err != nil {
		t.Skip(err)
	}
	t.Cleanup(func() { _ = child.Process.Kill(); _ = child.Wait() })
	pid := int32(child.Process.Pid)
	run := workers.RunSource{PID: os.Getpid(), Source: "this", Since: since.Add(-time.Second)}
	if got := sourceOfProcess(pid, []workers.RunSource{run}); got != "this" {
		t.Errorf("started in the run: %q", got)
	}
	run.Since = time.Now().Add(2 * time.Second)
	if got := sourceOfProcess(pid, []workers.RunSource{run}); got != "" {
		t.Errorf("left from an earlier run: %q", got)
	}
	run.PID, run.Since = 1<<30, since.Add(-time.Second)
	if got := sourceOfProcess(pid, []workers.RunSource{run}); got != "" {
		t.Errorf("of another pi: %q", got)
	}
	if got := sourceOfProcess(1<<30, []workers.RunSource{run}); got != "" {
		t.Errorf("no such process: %q", got)
	}
}

// fakeWebsite answers as the website does and notes what was changed.
type fakeWebsite struct {
	mu      sync.Mutex
	changes []string
	refuse  string // a code, with status 409
}

func (f *fakeWebsite) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.refuse != "" {
		writeJSON(w, http.StatusConflict, map[string]string{"code": f.refuse})
		return
	}
	if r.Method == http.MethodPost {
		var body map[string]any
		_ = json.NewDecoder(r.Body).Decode(&body)
		line, _ := json.Marshal(body)
		f.changes = append(f.changes, string(line))
		writeJSON(w, http.StatusOK, map[string]any{"ok": true, "changed": true})
		return
	}
	if strings.HasSuffix(r.URL.Path, "/themes") {
		writeJSON(w, http.StatusOK, map[string]any{"builtin": []string{"dark", "nord"}, "themes": []any{map[string]any{"name": "sea", "colors": map[string]string{"--text": "#ffffff"}}}})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"settings": map[string]string{"pi-web-theme": "nord"}})
}

func (f *fakeWebsite) refuseWith(code string) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.refuse = code
}

func (f *fakeWebsite) took() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	took := f.changes
	f.changes = nil
	return took
}

func TestPiWebCtlChangesThePagesTheUserIsUsing(t *testing.T) {
	sender := &runsSender{}
	s, _ := startPiWeb(t, hubToken, sender)
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	s.Register(mux)
	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)
	ctl := newPiWebCtl(t, s.agentDir, srv.URL, hubToken, t.TempDir(), "")
	here := func() string { return s.getSetting("pi-web-theme", "") }
	early := time.Now().Add(-time.Minute)

	// Not connected: there is only this pi-web, as ever.
	if got := ctl.json("theme", "use", "dracula"); got["ui"] != nil || here() != "dracula" {
		t.Fatalf("%v, here %q", got, here())
	}

	website := &fakeWebsite{}
	connectToWebsite(t, s, website.ServeHTTP)
	config, err := remote.LoadConfig(remote.ConfigPath(s.agentDir))
	if err != nil {
		t.Fatal(err)
	}

	// Not known, a hub, an earlier connection, a program from an earlier run: nobody guesses.
	for name, set := range map[string]func(){
		"no run":           func() {},
		"unknown":          func() { sender.set("", early) },
		"a hub":            func() { sender.set(sourceHub, early) },
		"other enrollment": func() { sender.set("website:other", early) },
		"an earlier run":   func() { sender.set(config.Enrollment(), time.Now().Add(time.Hour)) },
	} {
		set()
		if out := ctl.fails("theme", "use", "nord"); !strings.Contains(out, "--ui this") {
			t.Errorf("%s: %s", name, out)
		}
	}
	if took := website.took(); here() != "dracula" || len(took) != 0 {
		t.Fatalf("changed without knowing where: here %q, website %v", here(), took)
	}

	sender.set(sourceThisPage, early)
	ctl.json("theme", "use", "dark")
	if took := website.took(); here() != "dark" || len(took) != 0 {
		t.Fatalf("from this pi-web's page: here %q, website %v", here(), took)
	}

	sender.set(config.Enrollment(), early)
	if got := ctl.json("settings", "set", "theme", "nord"); got["ui"] != "website" {
		t.Errorf("does not say where: %v", got)
	}
	if got := ctl.json("theme", "list"); got["ui"] != "website" || got["active"] != "nord" {
		t.Errorf("list: %v", got)
	}
	ctl.json("theme", "add", "reef", "--css", `[data-theme="reef"] { --text: #FFF; /* x */ --body-bg: #001122 }`, "--use")
	took := website.took()
	want := []string{
		`{"key":"pi-web-theme","value":"nord"}`,
		`{"action":"save","colors":{"--body-bg":"#001122","--text":"#fff"},"create":true,"name":"reef"}`,
		`{"key":"pi-web-theme","value":"reef"}`,
	}
	if strings.Join(took, "\n") != strings.Join(want, "\n") || here() != "dark" {
		t.Errorf("here %q, website took %v", here(), took)
	}
	for _, css := range []string{`[data-theme="x"] { --text: url(//a.b) }`, `[data-theme="x"] { --text: #fff } body { display: none }`, `[data-theme="y"] { --text: #fff }`, `[data-theme="x"] { color: #fff }`} {
		ctl.fails("theme", "add", "x", "--css", css)
	}
	// The computer's own settings stay the computer's.
	ctl.json("settings", "set", "auto-title", "off")
	if took := website.took(); len(took) != 0 || s.getSetting(settingAutoTitleEnabled, "") != "false" {
		t.Errorf("website took %v", took)
	}

	// Refused there: nothing is changed here instead.
	website.refuseWith("display_limit")
	if out := ctl.fails("theme", "use", "nord"); !strings.Contains(out, "limit for changes") || here() != "dark" {
		t.Errorf("%s, here %q", out, here())
	}
	ctl.json("theme", "use", "light", "--ui", "this")
	if here() != "light" {
		t.Errorf("--ui this: here %q", here())
	}
}

// A pi-web that could not make its private key tells nobody and guesses nothing, also
// when a file from an earlier pi-web is still there.
func TestWithoutThePrivateKeyNothingIsChanged(t *testing.T) {
	s, srv := startPiWeb(t, hubToken, &runsSender{})
	website := &fakeWebsite{}
	connectToWebsite(t, s, website.ServeHTTP)
	ctl := newPiWebCtl(t, s.agentDir, srv.URL, hubToken, t.TempDir(), "")
	before := s.getSetting("pi-web-theme", "")
	for _, key := range []string{"", strings.Repeat("a", 64)} {
		if key != "" {
			if err := os.WriteFile(filepath.Join(s.agentDir, "pi-web", "local-cli-key"), []byte(key), 0o600); err != nil {
				t.Fatal(err)
			}
		}
		if out := ctl.fails("theme", "use", "nord"); !strings.Contains(out, "could not show that it runs on this computer") {
			t.Errorf("key file %q: %s", key, out)
		}
	}
	if took := website.took(); s.getSetting("pi-web-theme", "") != before || len(took) != 0 {
		t.Errorf("here %q, website took %v", s.getSetting("pi-web-theme", ""), took)
	}
}

func TestWithoutAWebsiteNoPrivateKeyIsNeeded(t *testing.T) {
	s, srv := startPiWeb(t, hubToken, &runsSender{})
	ctl := newPiWebCtl(t, s.agentDir, srv.URL, hubToken, t.TempDir(), "")
	ctl.json("theme", "use", "nord")
	if got := s.getSetting("pi-web-theme", ""); got != "nord" {
		t.Errorf("%q", got)
	}
	ctl.fails("theme", "use", "dark", "--ui", "website")
}

func TestDisplayOfTheWebsiteIsOnlyForThisComputer(t *testing.T) {
	s, _ := startPiWeb(t, remoteToken, &runsSender{})
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	connectToWebsite(t, s, func(http.ResponseWriter, *http.Request) { t.Error("the website was asked") })
	mux := http.NewServeMux()
	s.Register(mux)
	for _, path := range []string{"/api/ui", "/api/ui/settings", "/api/ui/themes"} {
		if machines.ForwardedPath(path, http.MethodGet) || machines.ForwardedPath(path, http.MethodPost) {
			t.Errorf("a hub and the website may ask for %s", path)
		}
		for name, change := range map[string]func(*http.Request) *http.Request{
			"token only": func(r *http.Request) *http.Request { r.Header.Del("X-Pi-Local-Cli"); return r },
			"the line": func(r *http.Request) *http.Request {
				return r.WithContext(auth.WithRemoteLine(r.Context(), "website:x"))
			},
			"another device": func(r *http.Request) *http.Request { r.RemoteAddr = "192.168.1.5:5000"; return r },
			"no token":       func(r *http.Request) *http.Request { r.Header.Del("X-Pi-Token"); return r },
		} {
			r := httptest.NewRequest(http.MethodPost, path+"?ui=website", strings.NewReader(`{"key":"pi-web-theme","value":"dark"}`))
			r.RemoteAddr = "127.0.0.1:5000"
			r.Header.Set("X-Pi-Token", remoteToken)
			r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
			r.Header.Set(localPIDHeader, strconv.Itoa(os.Getpid()))
			w := httptest.NewRecorder()
			mux.ServeHTTP(w, change(r))
			if w.Code != http.StatusForbidden && w.Code != http.StatusUnauthorized {
				t.Errorf("%s, %s: %d %s", path, name, w.Code, w.Body)
			}
		}
	}
}
