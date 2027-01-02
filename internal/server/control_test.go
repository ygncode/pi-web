package server

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
)

var winCaller = remote.ControlCaller{ID: "winwinwinwinwin0", Name: "win"}

// otherComputerOnly are the requests that only another computer of the account may send.
var otherComputerOnly = map[string]string{"/api/self-update": "GET POST"}

// fromWin marks a request as internal/remote does for the computer win.
func fromWin(r *http.Request) *http.Request {
	r.RemoteAddr = "remote"
	return r.WithContext(auth.WithOtherComputer(r.Context(), auth.OtherComputer{ID: winCaller.Scope("website:test"), Name: winCaller.Name}))
}

func askAsWin(s *Server, mux http.Handler, method, path, body string) *httptest.ResponseRecorder {
	r := fromWin(httptest.NewRequest(method, path, strings.NewReader(body)))
	w := httptest.NewRecorder()
	if !s.NoteControl(r, "website:test", winCaller) {
		w.WriteHeader(http.StatusInternalServerError)
		return w
	}
	mux.ServeHTTP(w, r)
	return w
}

func startUsed(t *testing.T, configure ...func(*Deps)) (*Server, *http.ServeMux) {
	t.Helper()
	s, _ := startPiWeb(t, remoteToken, &fakeSender{commandsReady: true}, configure...)
	mux := http.NewServeMux()
	s.Register(mux)
	return s, mux
}

func TestAnotherComputerIsNeverTheUser(t *testing.T) {
	s, _ := startUsed(t)
	r := fromWin(httptest.NewRequest(http.MethodPost, "/api/chat", nil))
	// Nothing here started it, and that must not make it the user.
	if caller, err := s.callingSession(r); caller != "" || err != nil {
		t.Errorf("callingSession: %q %v", caller, err)
	}
	if s.messageSource(r) != sourceOtherComputer+" "+winCaller.Scope("website:test") || isPerson(s.messageSource(r)) || s.isByUser(r) {
		t.Errorf("source %q, by the user: %v", s.messageSource(r), s.isByUser(r))
	}
	if auth.FromRemoteLine(r.Context()) {
		t.Error("it counts as the website")
	}
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	r.RemoteAddr = "127.0.0.1:5000"
	r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
	if !s.fromLocalCLI(r.WithContext(t.Context())) {
		t.Fatal("the same request without the mark has to count, or this proves nothing")
	}
	if s.fromLocalCLI(r) {
		t.Error("it counts as pi-web-ctl here")
	}
	// Claims in the request change nothing.
	r.Header.Set("Origin", "http://"+r.Host)
	if !s.fromBrowser(r.WithContext(t.Context())) {
		t.Fatal("the same request without the mark has to count, or this proves nothing")
	}
	if s.fromBrowser(r) {
		t.Error("it counts as a press on a page")
	}
	r.Header.Set(machines.HubHeader, "1")
	if isPerson(s.messageSource(r)) || s.isByUser(r) {
		t.Errorf("with claims: %q", s.messageSource(r))
	}
}

func TestAnotherComputerReadsAndChangesLikeAHub(t *testing.T) {
	s, mux := startUsed(t)
	writeSessionFile(t, s.sessionsDir, "p", "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl")
	if w := askAsWin(s, mux, http.MethodGet, "/api/sessions", ""); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), "11111111") {
		t.Errorf("sessions: %d %s", w.Code, w.Body)
	}
	if w := askAsWin(s, mux, http.MethodPost, "/api/settings", `{"settings":{"pi-web-theme":"nord"}}`); w.Code != http.StatusOK || s.getSetting("pi-web-theme", "") != "nord" {
		t.Errorf("theme: %d %s", w.Code, w.Body)
	}
	// Off would end the terminals that are open there.
	w := askAsWin(s, mux, http.MethodPost, "/api/settings", `{"settings":{"`+settingTerminalEnabled+`":"false","pi-web-theme":"dark"}}`)
	if w.Code != http.StatusForbidden || s.getSetting("pi-web-theme", "") != "nord" {
		t.Errorf("terminal: %d %s", w.Code, w.Body)
	}
}

func TestARestartByAnotherComputerNeedsAService(t *testing.T) {
	for name, can := range map[string]bool{"a service": true, "none": false} {
		t.Run(name, func(t *testing.T) {
			restarted := make(chan struct{})
			box := newUpdateHub(t, func(d *Deps) {
				d.CanRestart = func() (bool, error) { return can, nil }
				d.RunRestart = func() error { close(restarted); return nil }
			}, nil)
			w := httptest.NewRecorder()
			box.mux.ServeHTTP(w, fromWin(httptest.NewRequest(http.MethodPost, "/api/restart", nil)))
			if can {
				if w.Code != http.StatusOK {
					t.Fatalf("%d %s", w.Code, w.Body)
				}
				<-restarted
			} else if w.Code != http.StatusConflict || box.machineUpdate.busy() {
				t.Fatalf("%d %s", w.Code, w.Body)
			}
		})
	}
}

func TestAnotherComputerSwitchesAutoUpdateButNeverSaysThatItWasRead(t *testing.T) {
	box := newAutoUpdateBox(t)
	send := func(body string) int {
		w := httptest.NewRecorder()
		box.mux.ServeHTTP(w, fromWin(httptest.NewRequest(http.MethodPost, "/api/auto-update", strings.NewReader(body))))
		return w.Code
	}
	for _, body := range []string{`{"told":"shown"}`, `{"told":"closed"}`, `{"read":"2027-01-02T03:04:05Z"}`} {
		if code := send(body); code != http.StatusForbidden {
			t.Errorf("%s: %d", body, code)
		}
	}
	if code := send(`{"on":false}`); code != http.StatusOK {
		t.Fatal(code)
	}
	if _, status := box.request(t, false, http.MethodGet, ""); status.On || status.ChangedBy != changedByHub {
		t.Errorf("%+v", status)
	}
}

func TestTheLogSaysWhichComputerDidWhat(t *testing.T) {
	s, mux := startUsed(t)
	const session = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	writeSessionFile(t, s.sessionsDir, "p", session)
	for request, kind := range map[string]string{
		"GET /api/session?id=" + session: "looked", "POST /api/new-session": "started", "POST /api/chat?id=" + session: "message",
		"POST /api/chat/cancel?id=" + session: "stopped", "DELETE /api/session?id=" + session: "deleted",
		"POST /api/archive": "archived", "GET /api/archive": "looked", "POST /api/restart": "restarted", "POST /api/settings": "changed",
		"POST /api/self-update": "updated", "GET /api/self-update": "looked",
	} {
		method, path, _ := strings.Cut(request, " ")
		if got := controlKind(method, strings.Split(path, "?")[0]); string(got) != kind {
			t.Errorf("%s: %s, want %s", request, got, kind)
		}
	}
	askAsWin(s, mux, http.MethodGet, "/api/session?id="+session, "")
	askAsWin(s, mux, http.MethodGet, "/api/session?id=SECRET-TEXT", "")
	get := func(ctx context.Context) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/control", nil).WithContext(ctx))
		return w
	}
	if w := get(t.Context()); w.Code != http.StatusUnauthorized {
		t.Errorf("without signing in: %d", w.Code)
	}
	w := get(auth.WithRemoteLine(t.Context(), "website:test"))
	body := w.Body.String()
	if w.Code != http.StatusOK || !strings.Contains(body, `"on":true`) || !strings.Contains(body, `"name":"win"`) || !strings.Contains(body, session) ||
		strings.Contains(body, "SECRET-TEXT") || strings.Contains(body, winCaller.ID) {
		t.Errorf("%d %s", w.Code, body)
	}
}

func TestNothingIsDoneThatCannotBeLogged(t *testing.T) {
	s, mux := startUsed(t)
	if _, err := s.db.Exec(`DROP TABLE control_log`); err != nil {
		t.Fatal(err)
	}
	if w := askAsWin(s, mux, http.MethodPost, "/api/settings", `{"settings":{"pi-web-theme":"nord"}}`); w.Code != http.StatusInternalServerError || s.getSetting("pi-web-theme", "") == "nord" {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
}

// followNews collects what goes out on a line of this enrollment.
func followNews(t *testing.T, s *Server, enrollment string) (got chan remote.ControlNews, stop func()) {
	t.Helper()
	got = make(chan remote.ControlNews, 200)
	ctx, cancel := context.WithCancel(t.Context())
	done := make(chan struct{})
	go func() {
		s.FollowControlNews(ctx, enrollment, func(news remote.ControlNews) { got <- news })
		close(done)
	}()
	return got, func() { cancel(); <-done }
}

func TestOnlyComputersThatWroteToASessionHearOfItsEnd(t *testing.T) {
	s, _ := startUsed(t)
	const session = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	writeSessionFile(t, s.sessionsDir, "p", session)
	mac := remote.ControlCaller{ID: "macmacmacmacmac0", Name: "mac"}
	chat := func() *http.Request { return httptest.NewRequest(http.MethodPost, "/api/chat?id="+session, nil) }
	s.NoteControl(chat(), "website:test", winCaller)
	s.NoteControl(httptest.NewRequest(http.MethodGet, "/api/session?id="+session, nil), "website:test", mac)
	s.NoteControl(chat(), "website:old", mac)
	look := remote.ControlNews{Computer: winCaller.ID, State: remote.ControlLook}
	for range 2 { // each time there is a line, or it is switched on again
		got, stop := followNews(t, s, "website:test")
		if news := <-got; news != look {
			t.Errorf("first: %+v", news)
		}
		s.tellControlUsers(session)
		if news := <-got; news != (remote.ControlNews{Computer: winCaller.ID, SessionID: session, State: "finished"}) {
			t.Errorf("%+v", news)
		}
		stop()
		if len(got) != 0 {
			t.Errorf("another one heard: %+v", <-got)
		}
	}
}

func TestAComputerThatLeadsASessionHereIsToldToLookOnce(t *testing.T) {
	s, mux := startUsed(t)
	// Two sessions that it started, and no message to either.
	for _, number := range []string{"AAAAAAAAAAAAAAAAAAAAAAAAAA", "BBBBBBBBBBBBBBBBBBBBBBBBBB"} {
		if w := askAsWin(s, mux, http.MethodPost, "/api/new-session", `{"path":`+strconv.Quote(t.TempDir())+`,"guest":{"rules":"","number":"`+number+`"}}`); w.Code != http.StatusOK {
			t.Fatalf("%d %s", w.Code, w.Body)
		}
	}
	got, stop := followNews(t, s, "website:test")
	if news := <-got; news != (remote.ControlNews{Computer: winCaller.ID, State: remote.ControlLook}) {
		t.Errorf("%+v", news)
	}
	stop()
	if len(got) != 0 {
		t.Errorf("more than one: %+v", <-got)
	}
	got, stop = followNews(t, s, "website:other")
	stop()
	if len(got) != 0 {
		t.Errorf("on another connection: %+v", <-got)
	}
}

func TestNewsThatDoNotFitBecomeOneLook(t *testing.T) {
	s, _ := startUsed(t)
	now := time.Now()
	s.now = func() time.Time { return now }
	got, stop := followNews(t, s, "website:test")
	for range controlNewsAtOnce + 20 {
		s.queueControlNews(control.Caller{ID: winCaller.Scope("website:test")}, remote.ControlNews{SessionID: "a.jsonl", State: "finished"})
	}
	for range controlNewsAtOnce {
		if news := <-got; news.State != "finished" {
			t.Fatalf("%+v", news)
		}
	}
	stop()
	if len(got) != 0 {
		t.Fatalf("more than the website passes on: %+v", <-got)
	}
	out := &s.controlOut
	if out.takePlace(now) || !out.takePlace(now.Add(controlNewsEvery)) || out.takePlace(now.Add(controlNewsEvery)) {
		t.Error("not one place a minute")
	}
}

// The tables of the form that asked for each piece of work can be there from beta.65.
func TestTheOldControlTablesGo(t *testing.T) {
	s, _ := startUsed(t)
	if _, err := s.db.Exec(`CREATE TABLE control_jobs (message TEXT); CREATE TABLE control_sessions (x TEXT)`); err != nil {
		t.Fatal(err)
	}
	again, err := initDB(s.agentDir)
	if err != nil {
		t.Fatal(err)
	}
	defer again.Close()
	var n int
	if err := again.QueryRow(`SELECT COUNT(*) FROM sqlite_master WHERE name IN ('control_jobs', 'control_sessions')`).Scan(&n); err != nil || n != 0 {
		t.Errorf("%d %v", n, err)
	}
}

// Another computer reaches exactly what a hub may send, without /events. A new route is
// refused until it is in a list of internal/machines/proxy.go.
func TestTheListsAreTheBorderForAnotherComputer(t *testing.T) {
	registration := regexp.MustCompile(`mux\.HandleFunc\("([^"]+)"`)
	routes := 0
	for _, file := range []string{"server.go", "metrics.go", "push.go"} {
		source, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		for _, match := range registration.FindAllStringSubmatch(string(source), -1) {
			routes++
			for _, method := range []string{"GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"} {
				may := machines.OtherComputerMaySend(match[1], method)
				inList := match[1] != "/events" && machines.ForwardedPath(match[1], method) || slices.Contains(strings.Fields(hubOnly[match[1]]), method) ||
					slices.Contains(strings.Fields(otherComputerOnly[match[1]]), method)
				if may != inList {
					t.Errorf("%s %s: may be sent %v, in a list %v", method, match[1], may, inList)
				}
			}
		}
	}
	if routes < 60 {
		t.Fatalf("found only %d routes", routes)
	}
	for _, path := range []string{"/api/control", "/api/ui/control", "/api/ui/machines", "/api/machines/test", "/api/update", "/api/terminals", "/m/", "/api/push/vapid"} {
		for _, method := range []string{"GET", "POST", "DELETE"} {
			if machines.OtherComputerMaySend(path, method) {
				t.Errorf("%s %s may be sent", method, path)
			}
		}
	}
	// What the update button on the website does at once, never its wait, and never through a hub.
	if machines.OtherComputerMaySend("/api/self-update", "DELETE") || machines.HubMaySend("/api/self-update", "GET") || machines.HubMaySend("/api/self-update", "POST") {
		t.Error("/api/self-update goes too far")
	}
}

func TestAResumeByAnotherComputerNeedsItsWordAndItsSwarm(t *testing.T) {
	s, mux := startUsed(t)
	win, mac := auth.OtherComputer{ID: winCaller.Scope("website:test")}, auth.OtherComputer{ID: "website:test macmacmacmacmac0"}
	send := func(from auth.OtherComputer, path, body string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
		r.RemoteAddr = "remote"
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, r.WithContext(auth.WithOtherComputer(r.Context(), from)))
		return w
	}
	// The same number of the same computer is the same session, that of another one is not.
	start := func(from auth.OtherComputer) string {
		w := send(from, "/api/new-session", `{"path":`+strconv.Quote(t.TempDir())+`,"guest":{"rules":"","number":"AAAAAAAAAAAAAAAAAAAAAAAAAA"}}`)
		var made struct{ ID string }
		if err := json.Unmarshal(w.Body.Bytes(), &made); err != nil || w.Code != http.StatusOK || made.ID == "" {
			t.Fatalf("%d %s", w.Code, w.Body)
		}
		return made.ID
	}
	session := start(win)
	if again, other := start(win), start(mac); again != session || other == session {
		t.Errorf("sessions %s, %s, %s", session, again, other)
	}
	order := func(from auth.OtherComputer, byUser bool, do string) int {
		from.ByUser = byUser
		return send(from, machines.PausePath+"?number=1&do="+do+"&id="+session, "").Code
	}
	for name, tc := range map[string]struct {
		from   auth.OtherComputer
		byUser bool
		do     string
		want   int
	}{
		"without its word":   {win, false, "resume", http.StatusForbidden},
		"of another swarm":   {mac, true, "resume", http.StatusForbidden},
		"a pause of another": {mac, false, "pause", http.StatusForbidden},
		"with its word":      {win, true, "resume", http.StatusOK},
	} {
		if got := order(tc.from, tc.byUser, tc.do); got != tc.want {
			t.Errorf("%s: %d, want %d", name, got, tc.want)
		}
	}
	// The word counts for nothing else.
	r := httptest.NewRequest(http.MethodPost, "/api/chat", nil)
	win.ByUser = true
	if s.isByUser(r.WithContext(auth.WithOtherComputer(r.Context(), win))) {
		t.Error("it counts as the user")
	}
	// Nor can the proxy send it, where nobody says that a session asked.
	if machines.HubMaySend(machines.PausePath, http.MethodPost) || machines.HubMaySend(machines.StartPath, http.MethodPost) {
		t.Error("a hub's proxy passes it on")
	}
}

func TestAProgramHereCannotSayThatTheUserPressedIt(t *testing.T) {
	s, _ := startPiWeb(t, remoteToken, nil)
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	var got string
	connectToWebsite(t, s, func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		got = string(body)
		w.Header().Set("X-Pi-Control-Answer", "1")
		_, _ = w.Write([]byte("{}"))
	})
	mux := http.NewServeMux()
	s.Register(mux)
	ask := func(path string) int {
		r := httptest.NewRequest(http.MethodPost, "/api/ui/control", strings.NewReader(`{"to":"mini","method":"POST","path":"`+path+`","byUser":true}`+"\n"))
		r.RemoteAddr = "127.0.0.1:5000"
		r.Header.Set("X-Pi-Token", remoteToken)
		r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, r)
		return w.Code
	}
	for _, path := range []string{machines.PausePath + "?do=resume", machines.StartPath + "?number=1"} {
		if code := ask(path); code != http.StatusForbidden || got != "" {
			t.Errorf("%s: %d %s", path, code, got)
		}
	}
	if code := ask("/api/chat"); code != http.StatusOK || strings.Contains(got, "byUser") {
		t.Errorf("%d %s", code, got)
	}
}
