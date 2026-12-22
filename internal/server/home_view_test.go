package server

import (
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/sessions"
)

func newHomeViewServer(t *testing.T, homeView string) (*Server, string) {
	t.Helper()
	root := t.TempDir()
	db := newSettingsTestDB(t)
	if homeView != "" {
		if _, err := db.Exec(`INSERT INTO settings (key, value) VALUES (?, ?)`, settingHomeView, homeView); err != nil {
			t.Fatal(err)
		}
	}
	s := &Server{
		auth:        auth.New(""),
		db:          db,
		sessionsDir: root,
		cache:       sessions.NewCache(),
		renderAppShell: func(w io.Writer, bootstrap string) error {
			_, err := io.WriteString(w, "spa shell")
			return err
		},
	}
	return s, root
}

func getIndex(t *testing.T, s *Server, target string) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	s.Register(mux)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "http://127.0.0.1:31415"+target, nil))
	return rec
}

func TestIndexRedirectsToLatestSessionWhenHomeViewIsSession(t *testing.T) {
	s, root := newHomeViewServer(t, "session")
	older := writeSessionFile(t, root, "--tmp--a--", "older.jsonl")
	writeSessionFile(t, root, "--tmp--b--", "newer.jsonl")
	// Same entry timestamps; the newer file's activity must come from its mtime.
	past := time.Now().Add(-time.Hour)
	if err := os.Chtimes(older, past, past); err != nil {
		t.Fatal(err)
	}
	rewriteLastTimestamp(t, older, "2026-05-06T00:00:01.000Z")
	rewriteLastTimestamp(t, filepath.Join(root, "--tmp--b--", "newer.jsonl"), "2026-05-07T00:00:01.000Z")

	rec := getIndex(t, s, "/")

	if rec.Code != http.StatusFound {
		t.Fatalf("GET / = %d, want 302", rec.Code)
	}
	if got := rec.Header().Get("Location"); got != "/session?id=newer.jsonl" {
		t.Fatalf("Location = %q, want the most recently active session", got)
	}
}

func TestIndexNeverShowsListWhenHomeViewIsSession(t *testing.T) {
	s, root := newHomeViewServer(t, "session")
	writeSessionFile(t, root, "--tmp--a--", "only.jsonl")

	rec := getIndex(t, s, "/?view=list")

	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "/session?id=only.jsonl" {
		t.Fatalf("GET /?view=list = (%d, %q), want a redirect to the latest session", rec.Code, rec.Header().Get("Location"))
	}
}

func TestIndexShowsListForListOrUnsetHomeViewOrNoSessions(t *testing.T) {
	for _, tc := range []struct {
		name, homeView string
		withSession    bool
	}{
		{"list", "list", true},
		{"unset (first run)", "", true},
		{"session but nothing to open", "session", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s, root := newHomeViewServer(t, tc.homeView)
			if tc.withSession {
				writeSessionFile(t, root, "--tmp--a--", "only.jsonl")
			}

			rec := getIndex(t, s, "/")

			if rec.Code != http.StatusOK || rec.Body.String() != "spa shell" {
				t.Fatalf("GET / = (%d, %q), want the SPA shell", rec.Code, rec.Body.String())
			}
		})
	}
}

func TestHomeViewSettingIsServerBackedAndUnsetByDefault(t *testing.T) {
	def, ok := settingDefaults[settingHomeView]
	if !ok {
		t.Fatalf("%s is not a server-backed setting", settingHomeView)
	}
	if def != "" {
		t.Fatalf("default = %q, want empty so first run shows the chooser", def)
	}
}

func rewriteLastTimestamp(t *testing.T, path, timestamp string) {
	t.Helper()
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	updated := []byte(replaceLast(string(data), "2026-05-06T00:00:01.000Z", timestamp))
	if err := os.WriteFile(path, updated, 0644); err != nil {
		t.Fatal(err)
	}
}

func replaceLast(s, old, repl string) string {
	i := len(s) - len(old)
	for ; i >= 0; i-- {
		if s[i:i+len(old)] == old {
			return s[:i] + repl + s[i+len(old):]
		}
	}
	return s
}
