package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/sessions"
)

const controlTestModels = `{"models":[{"provider":"p","id":"m","name":"M","reasoning":true,"baseUrl":"https://secret.example","headers":{"x":"secret"}}]}`

func startControlled(t *testing.T) (*Server, func(method, path string) *httptest.ResponseRecorder) {
	t.Helper()
	s, _ := startPiWeb(t, remoteToken, nil, func(deps *Deps) {
		deps.Models = func(context.Context, bool) (json.RawMessage, error) { return json.RawMessage(controlTestModels), nil }
	})
	return s, func(method, path string) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		s.ServeControl(w, httptest.NewRequest(method, path, nil), "website:test", remote.ControlCaller{ID: "winwinwinwinwin0", Name: "win"})
		return w
	}
}

func TestAnotherComputerSeesNoTextOfSessions(t *testing.T) {
	s, ask := startControlled(t)
	writeSessionFile(t, s.sessionsDir, "p", "unnamed.jsonl") // its first message is "hello"
	named := writeSessionFile(t, s.sessionsDir, "p", "named.jsonl")
	file, err := os.OpenFile(named, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := file.WriteString(`{"type":"session_info","id":"b","parentId":"aaaaaaaa","timestamp":"2026-05-06T00:00:02.000Z","name":"Fix\u202e it"}` + "\n"); err != nil {
		t.Fatal(err)
	}
	file.Close()
	w := ask(http.MethodGet, "/sessions")
	var got struct {
		Sessions []controlSession
		Total    int
	}
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil || w.Code != http.StatusOK || got.Total != 2 {
		t.Fatalf("%d %s %v", w.Code, w.Body, err)
	}
	names := map[string]string{}
	for _, session := range got.Sessions {
		names[session.ID] = session.Name
		if session.Project == "" || session.State == "" {
			t.Errorf("%+v", session)
		}
	}
	if names["unnamed.jsonl"] != "" || names["named.jsonl"] != "Fix it" || strings.Contains(w.Body.String(), "hello") {
		t.Fatalf("%s", w.Body)
	}
	if w := ask(http.MethodGet, "/projects"); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"sessionCount":2`) {
		t.Fatalf("projects: %d %s", w.Code, w.Body)
	}
	if w := ask(http.MethodGet, "/models"); w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"id":"m"`) || strings.Contains(w.Body.String(), "secret") {
		t.Fatalf("models: %d %s", w.Code, w.Body)
	}
}

func TestAnotherComputerDoesNotSeeHiddenProjects(t *testing.T) {
	s, ask := startControlled(t)
	writeSessionFile(t, s.sessionsDir, "p", "one.jsonl")
	summaries, err := s.loadSummaries()
	if err != nil {
		t.Fatal(err)
	}
	s.syncProjectPrefs(distinctProjects(summaries))
	s.setProjectFilterEnabled(true)
	if _, err := s.db.Exec(`UPDATE project_prefs SET enabled = 0`); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{"/sessions", "/projects"} {
		if w := ask(http.MethodGet, path); w.Code != http.StatusOK || strings.Contains(w.Body.String(), summaries[0].Project) {
			t.Errorf("%s: %d %s", path, w.Code, w.Body)
		}
	}
}

func TestAnotherComputerSeesNoTitlesThatPiWebMade(t *testing.T) {
	s, ask := startControlled(t)
	marked := writeSessionFile(t, s.sessionsDir, "p", "marked.jsonl")
	if err := sessions.AutoTitleSession(marked, "Password Hunter2", s.now); err != nil {
		t.Fatal(err)
	}
	// pi writes a name without the mark; then only the table knows.
	known := writeSessionFile(t, s.sessionsDir, "p", "known.jsonl")
	if err := sessions.RenameSession(known, "Password Hunter3", s.now); err != nil {
		t.Fatal(err)
	}
	if err := s.rememberAutoTitle("known.jsonl", "Password Hunter3", 1); err != nil {
		t.Fatal(err)
	}
	given := writeSessionFile(t, s.sessionsDir, "p", "given.jsonl")
	if err := sessions.AutoTitleSession(given, "Password Hunter4", s.now); err != nil {
		t.Fatal(err)
	}
	if err := sessions.RenameSession(given, "Release", s.now); err != nil {
		t.Fatal(err)
	}
	if w := ask(http.MethodGet, "/sessions"); w.Code != http.StatusOK || strings.Contains(w.Body.String(), "Hunter") || !strings.Contains(w.Body.String(), `"name":"Release"`) {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	if _, err := s.db.Exec(`DROP TABLE auto_titles`); err != nil {
		t.Fatal(err)
	}
	if w := ask(http.MethodGet, "/sessions"); strings.Contains(w.Body.String(), "Release") {
		t.Fatalf("a name that may be a title: %s", w.Body)
	}
}

func TestNothingIsListedWhenHiddenProjectsAreNotKnown(t *testing.T) {
	for _, table := range []string{"project_prefs", "app_settings"} {
		s, ask := startControlled(t)
		writeSessionFile(t, s.sessionsDir, "p", "one.jsonl")
		s.setProjectFilterEnabled(true)
		if _, err := s.db.Exec(`DROP TABLE ` + table); err != nil {
			t.Fatal(err)
		}
		for _, path := range []string{"/sessions", "/projects"} {
			if w := ask(http.MethodGet, path); w.Code != http.StatusInternalServerError {
				t.Errorf("%s without %s: %d %s", path, table, w.Code, w.Body)
			}
		}
	}
}

// Every address of pi-web, with and without /api, is refused: only the short list counts.
func TestAnotherComputerReachesNothingElse(t *testing.T) {
	s, ask := startControlled(t)
	for _, asked := range []string{
		"GET /", "GET /api/sessions", "GET /api/session?id=x", "POST /api/chat", "POST /api/bash", "GET /api/settings",
		"POST /api/new-session", "GET /api/project-files", "POST /api/schedules", "GET /api/mcp-servers", "GET /api/control",
		"POST /api/self-update", "POST /api/auto-update", "GET /api/terminals", "POST /sessions", "GET /sessions/", "GET //sessions",
		"GET /insights?days=7", "GET /api/insights/totals?days=7",
	} {
		method, path, _ := strings.Cut(asked, " ")
		r := httptest.NewRequest(method, "/", nil)
		r.URL.Path, r.URL.RawQuery, _ = strings.Cut(path, "?")
		w := httptest.NewRecorder()
		s.ServeControl(w, r, "website:test", remote.ControlCaller{ID: "winwinwinwinwin0", Name: "win"})
		if w.Code != http.StatusForbidden {
			t.Errorf("%s: %d %s", asked, w.Code, w.Body)
		}
	}
	ask(http.MethodGet, "/usage")
	log, err := s.control.Log(10)
	if err != nil || len(log) != 2 {
		t.Fatalf("%+v %v", log, err)
	}
	for _, entry := range log {
		if entry.Name != "win" || entry.Kind == control.Refused && entry.Count != 19 {
			t.Errorf("%+v", entry)
		}
	}
}

func TestNothingIsAnsweredThatCannotBeLogged(t *testing.T) {
	s, ask := startControlled(t)
	if _, err := s.db.Exec(`DROP TABLE control_log`); err != nil {
		t.Fatal(err)
	}
	if w := ask(http.MethodGet, "/projects"); w.Code != http.StatusInternalServerError {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
}

func TestTheLogIsForTheUser(t *testing.T) {
	s, ask := startControlled(t)
	ask(http.MethodGet, "/projects")
	mux := http.NewServeMux()
	s.Register(mux)
	get := func(ctx context.Context) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/control", nil).WithContext(ctx))
		return w
	}
	if w := get(t.Context()); w.Code != http.StatusUnauthorized {
		t.Errorf("without signing in: %d", w.Code)
	}
	w := get(auth.WithRemoteLine(t.Context(), "website:test"))
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"on":false`) || !strings.Contains(w.Body.String(), `"kind":"looked"`) ||
		strings.Contains(w.Body.String(), "winwin") {
		t.Errorf("%d %s", w.Code, w.Body)
	}
	if machines.ForwardedPath("/api/control", http.MethodGet) {
		t.Error("a hub reaches it")
	}
}
