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

func newHomeViewServer(t *testing.T) (*Server, string) {
	t.Helper()
	root := t.TempDir()
	db := newSettingsTestDB(t)
	s := &Server{
		auth:        auth.New(""),
		db:          db,
		sessionsDir: root,
		cache:       sessions.NewCache(),
		renderAppShell: func(w io.Writer, bootstrap string) error {
			_, err := io.WriteString(w, "spa shell"+bootstrap)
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

func TestIndexNamesNewestSession(t *testing.T) {
	s, root := newHomeViewServer(t)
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

	// {"id":"newer.jsonl"}: the browser may know a better one, so no redirect.
	if rec.Code != http.StatusOK || rec.Body.String() != "spa shelleyJpZCI6Im5ld2VyLmpzb25sIn0=" {
		t.Fatalf("GET / = (%d, %q), want the shell with the most recently active session", rec.Code, rec.Body.String())
	}
}

func TestIndexShowsOnboardingShellWithoutSessions(t *testing.T) {
	s, _ := newHomeViewServer(t)

	rec := getIndex(t, s, "/")

	if rec.Code != http.StatusOK || rec.Body.String() != "spa shell" {
		t.Fatalf("GET / = (%d, %q), want the SPA shell", rec.Code, rec.Body.String())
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
