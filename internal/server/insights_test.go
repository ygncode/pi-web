package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"

	"pi-web/internal/insights"
)

func TestInsights(t *testing.T) {
	s := newTestServer(t)
	s.sessionsDir = filepath.Join(s.agentDir, "sessions")
	s.now = func() time.Time { return time.Date(2026, 5, 4, 12, 0, 0, 0, time.UTC) }
	for _, dir := range []string{s.sessionsDir, s.archivesDir()} {
		folder := filepath.Join(dir, "--work-app--")
		if err := os.MkdirAll(folder, 0o755); err != nil {
			t.Fatal(err)
		}
		name := filepath.Base(dir)
		content := `{"type":"session","id":"x","timestamp":"2026-05-04T10:00:00Z","cwd":"/work/app"}
{"type":"session_info","timestamp":"2026-05-04T10:00:00Z","name":"From ` + name + `"}
{"type":"message","timestamp":"2026-05-04T10:00:00Z","message":{"role":"assistant","provider":"p","model":"m","usage":{"input":1,"output":2}}}
`
		if err := os.WriteFile(filepath.Join(folder, name+".jsonl"), []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}

	ask := func(method, query string) *httptest.ResponseRecorder {
		rec := httptest.NewRecorder()
		s.handleInsights(rec, httptest.NewRequest(method, "/api/insights"+query, nil))
		return rec
	}
	for _, tc := range []struct {
		method, query string
		want          int
	}{
		{http.MethodGet, "?days=7&tz=Asia/Yangon", http.StatusOK},
		{http.MethodGet, "?days=0&tz=Nowhere/Else", http.StatusOK},
		{http.MethodGet, "", http.StatusBadRequest},
		{http.MethodGet, "?days=100000000", http.StatusBadRequest},
		{http.MethodPost, "?days=7", http.StatusMethodNotAllowed},
	} {
		if rec := ask(tc.method, tc.query); rec.Code != tc.want {
			t.Errorf("%s %q: %d, want %d", tc.method, tc.query, rec.Code, tc.want)
		}
	}

	var summary insights.Summary
	if err := json.Unmarshal(ask(http.MethodGet, "?days=7").Body.Bytes(), &summary); err != nil {
		t.Fatal(err)
	}
	names := map[string]bool{}
	for _, session := range summary.Sessions {
		names[session.Name] = session.Archived
	}
	if archived, ok := names["From archives"]; !ok || !archived {
		t.Errorf("the archived session: %v", names)
	}
	if archived, ok := names["From sessions"]; !ok || archived {
		t.Errorf("the session in the list: %v", names)
	}
	if summary.Totals.Sessions != 2 {
		t.Errorf("totals: %+v", summary.Totals)
	}
}
