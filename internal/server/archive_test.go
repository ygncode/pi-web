package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

func newArchiveTestServer(t *testing.T) *Server {
	t.Helper()
	agentDir := t.TempDir()
	sessionsDir := filepath.Join(agentDir, "sessions")
	writeSessionWithCWD(t, filepath.Join(sessionsDir, "--proj-a--"), "a1.jsonl", "/proj/a")
	writeSessionWithCWD(t, filepath.Join(sessionsDir, "--proj-a--"), "a2.jsonl", "/proj/a")
	writeSessionWithCWD(t, filepath.Join(sessionsDir, "--proj-b--"), "b1.jsonl", "/proj/b")
	// Age the files past the recent-activity window so they count as idle.
	old := time.Now().Add(-time.Hour)
	for _, rel := range []string{"--proj-a--/a1.jsonl", "--proj-a--/a2.jsonl", "--proj-b--/b1.jsonl"} {
		_ = os.Chtimes(filepath.Join(sessionsDir, rel), old, old)
	}
	return &Server{
		agentDir:     agentDir,
		sessionsDir:  sessionsDir,
		cache:        sessions.NewCache(),
		archiveCache: sessions.NewCache(),
		db:           newProjectPrefsDB(t),
		now:          time.Now,
		chatSender:   &fakeSender{},
		lastKnown:    map[string]struct{}{},
	}
}

func postArchive(t *testing.T, s *Server, body string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, "/api/archive", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleUpdateArchive(w, req)
	return w
}

func exists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

func TestArchiveAndUnarchiveSession(t *testing.T) {
	s := newArchiveTestServer(t)
	live := filepath.Join(s.sessionsDir, "--proj-a--", "a1.jsonl")
	archived := filepath.Join(s.agentDir, "archives", "--proj-a--", "a1.jsonl")

	if w := postArchive(t, s, `{"action":"archive","id":"a1.jsonl"}`); w.Code != http.StatusOK {
		t.Fatalf("archive status = %d body=%s", w.Code, w.Body)
	}
	if exists(live) || !exists(archived) {
		t.Fatalf("archive did not move the file (live=%v archived=%v)", exists(live), exists(archived))
	}

	req := httptest.NewRequest(http.MethodGet, "/api/archive", nil)
	w := httptest.NewRecorder()
	s.handleApiArchive(w, req)
	var payload struct {
		Projects []archivedProject `json:"projects"`
		Total    int               `json:"total"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &payload); err != nil {
		t.Fatal(err)
	}
	if payload.Total != 1 || len(payload.Projects) != 1 || payload.Projects[0].Path != "/proj/a" {
		t.Fatalf("archive listing = %+v", payload)
	}

	if w := postArchive(t, s, `{"action":"unarchive","id":"a1.jsonl"}`); w.Code != http.StatusOK {
		t.Fatalf("unarchive status = %d body=%s", w.Code, w.Body)
	}
	if !exists(live) || exists(archived) {
		t.Fatalf("unarchive did not move the file back")
	}
	if exists(filepath.Dir(archived)) {
		t.Fatalf("empty archive project dir should be removed")
	}
}

func TestArchiveWholeProjectThenDelete(t *testing.T) {
	s := newArchiveTestServer(t)
	if w := postArchive(t, s, `{"action":"archive","project":"/proj/a"}`); w.Code != http.StatusOK {
		t.Fatalf("archive project status = %d body=%s", w.Code, w.Body)
	}
	if exists(filepath.Join(s.sessionsDir, "--proj-a--")) {
		t.Fatalf("live project dir should be gone")
	}
	if !exists(filepath.Join(s.sessionsDir, "--proj-b--", "b1.jsonl")) {
		t.Fatalf("other project must be untouched")
	}

	if w := postArchive(t, s, `{"action":"delete","project":"/proj/a","archived":true}`); w.Code != http.StatusOK {
		t.Fatalf("delete archived project status = %d body=%s", w.Code, w.Body)
	}
	if exists(filepath.Join(s.agentDir, "archives", "--proj-a--")) {
		t.Fatalf("archived project should be deleted")
	}
}

func TestDeleteLiveSession(t *testing.T) {
	s := newArchiveTestServer(t)
	if w := postArchive(t, s, `{"action":"delete","id":"b1.jsonl"}`); w.Code != http.StatusOK {
		t.Fatalf("delete status = %d body=%s", w.Code, w.Body)
	}
	if exists(filepath.Join(s.sessionsDir, "--proj-b--", "b1.jsonl")) {
		t.Fatalf("session should be deleted")
	}
}

func TestArchiveRejects(t *testing.T) {
	cases := []struct {
		name string
		body string
		want int
	}{
		{"unknown action", `{"action":"nope","id":"a1.jsonl"}`, http.StatusBadRequest},
		{"no target", `{"action":"archive"}`, http.StatusBadRequest},
		{"both targets", `{"action":"archive","id":"a1.jsonl","project":"/proj/a"}`, http.StatusBadRequest},
		{"path traversal", `{"action":"delete","id":"../x.jsonl"}`, http.StatusBadRequest},
		{"missing session", `{"action":"archive","id":"zz.jsonl"}`, http.StatusNotFound},
		{"unarchive not archived", `{"action":"unarchive","id":"a1.jsonl"}`, http.StatusNotFound},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			s := newArchiveTestServer(t)
			if w := postArchive(t, s, tc.body); w.Code != tc.want {
				t.Fatalf("status = %d, want %d (body=%s)", w.Code, tc.want, w.Body)
			}
		})
	}
}

func TestArchiveRefusesRunningSession(t *testing.T) {
	s := newArchiveTestServer(t)
	s.chatSender = &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateRunning}}
	if w := postArchive(t, s, `{"action":"archive","id":"a1.jsonl"}`); w.Code != http.StatusConflict {
		t.Fatalf("status = %d, want 409", w.Code)
	}
	if !exists(filepath.Join(s.sessionsDir, "--proj-a--", "a1.jsonl")) {
		t.Fatalf("running session must not move")
	}
}

func TestArchiveNeverClobbers(t *testing.T) {
	s := newArchiveTestServer(t)
	writeSessionWithCWD(t, filepath.Join(s.agentDir, "archives", "--proj-a--"), "a1.jsonl", "/proj/a")
	if w := postArchive(t, s, `{"action":"archive","id":"a1.jsonl"}`); w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", w.Code)
	}
	if !exists(filepath.Join(s.sessionsDir, "--proj-a--", "a1.jsonl")) {
		t.Fatalf("source must stay when destination exists")
	}
}
