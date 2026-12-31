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

	"pi-web/internal/chatqueue"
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

// addSessionDataTables gives the archive test server the per-session tables a
// delete has to clean up.
func addSessionDataTables(t *testing.T, s *Server) {
	t.Helper()
	// One connection, so every statement sees the same in-memory database.
	s.db.SetMaxOpenConns(1)
	for _, stmt := range []string{
		annotationsSchema,
		reviewCommentsSchema,
		btwSessionsSchema,
		chatqueue.ItemsTableDDL,
		chatqueue.ImagesTableDDL,
		chatqueue.StoppedTableDDL, chatqueue.UnsureTableDDL, chatqueue.SentTableDDL, chatqueue.SourceTableDDL,
		chatqueue.StateTableDDL,
	} {
		if _, err := s.db.Exec(stmt); err != nil {
			t.Fatalf("apply schema: %v", err)
		}
	}
	s.chatQueue = chatqueue.NewStore(s.db)
}

func seedSessionData(t *testing.T, s *Server, id string) {
	t.Helper()
	if _, err := s.chatQueue.Add(id, "queued", "queued", nil, ""); err != nil {
		t.Fatalf("queue %s: %v", id, err)
	}
	if err := s.chatQueue.SetPaused(id, true); err != nil {
		t.Fatalf("pause %s: %v", id, err)
	}
	if w := postAnnotation(t, s, id, `{"anchorId":"e1","startOffset":0,"endOffset":4,"kind":"comment","text":"note"}`); w.Code != http.StatusOK {
		t.Fatalf("annotate %s: %d %s", id, w.Code, w.Body)
	}
	if w := postReviewComment(t, s, id, `{"file":"a.go","startLine":1,"endLine":2,"body":"review"}`); w.Code != http.StatusOK {
		t.Fatalf("review %s: %d %s", id, w.Code, w.Body)
	}
}

func sessionDataRows(t *testing.T, s *Server, id string) int {
	t.Helper()
	total := 0
	for _, table := range []string{"annotations", "review_comments", "chat_queue_items", "chat_queue_state"} {
		var count int
		if err := s.db.QueryRow("SELECT COUNT(*) FROM "+table+" WHERE session_id = ?", id).Scan(&count); err != nil {
			t.Fatalf("count %s: %v", table, err)
		}
		total += count
	}
	return total
}

func TestDeleteRemovesSessionRows(t *testing.T) {
	cases := []struct {
		name string
		body string
	}{
		{"one session", `{"action":"delete","id":"a1.jsonl"}`},
		{"whole project", `{"action":"delete","project":"/proj/a"}`},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			s := newArchiveTestServer(t)
			addSessionDataTables(t, s)
			seedSessionData(t, s, "a1.jsonl")
			seedSessionData(t, s, "b1.jsonl")

			if w := postArchive(t, s, tc.body); w.Code != http.StatusOK {
				t.Fatalf("delete status = %d body=%s", w.Code, w.Body)
			}
			if rows := sessionDataRows(t, s, "a1.jsonl"); rows != 0 {
				t.Fatalf("deleted session still has %d rows", rows)
			}
			if rows := sessionDataRows(t, s, "b1.jsonl"); rows != 4 {
				t.Fatalf("other session has %d rows, want 4", rows)
			}
		})
	}
}

func TestArchiveKeepsSessionRows(t *testing.T) {
	s := newArchiveTestServer(t)
	addSessionDataTables(t, s)
	seedSessionData(t, s, "a1.jsonl")

	if w := postArchive(t, s, `{"action":"archive","id":"a1.jsonl"}`); w.Code != http.StatusOK {
		t.Fatalf("archive status = %d body=%s", w.Code, w.Body)
	}
	// Listing sessions sweeps review comments whose session is gone; an
	// archived session is not gone.
	live, err := s.loadSummaries()
	if err != nil {
		t.Fatal(err)
	}
	s.reapOrphanedReviewComments(live)
	if rows := sessionDataRows(t, s, "a1.jsonl"); rows != 4 {
		t.Fatalf("archived session has %d rows, want 4", rows)
	}

	if w := postArchive(t, s, `{"action":"delete","id":"a1.jsonl","archived":true}`); w.Code != http.StatusOK {
		t.Fatalf("delete archived status = %d body=%s", w.Code, w.Body)
	}
	if rows := sessionDataRows(t, s, "a1.jsonl"); rows != 0 {
		t.Fatalf("deleted archived session still has %d rows", rows)
	}
}

func TestProjectActionContinuesPastAFailure(t *testing.T) {
	s := newArchiveTestServer(t)
	// a1 cannot be archived: the archive already holds a file with its name.
	writeSessionWithCWD(t, filepath.Join(s.agentDir, "archives", "--proj-a--"), "a1.jsonl", "/proj/a")
	if _, err := s.db.Exec(`INSERT INTO project_prefs (project_path, enabled, source, updated_at) VALUES ('/proj/a', 1, 'discovered', 0)`); err != nil {
		t.Fatal(err)
	}
	client := s.addClient(globalSessID)

	w := postArchive(t, s, `{"action":"archive","project":"/proj/a"}`)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d body=%s", w.Code, w.Body)
	}
	var payload struct {
		Count  int              `json:"count"`
		Failed []archiveFailure `json:"failed"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &payload); err != nil {
		t.Fatal(err)
	}
	if payload.Count != 1 || len(payload.Failed) != 1 || payload.Failed[0].ID != "a1.jsonl" || payload.Failed[0].Error == "" {
		t.Fatalf("payload = %+v, want a2 archived and a1 reported", payload)
	}
	if !exists(filepath.Join(s.sessionsDir, "--proj-a--", "a1.jsonl")) {
		t.Fatalf("the session that failed must stay live")
	}
	if !exists(filepath.Join(s.agentDir, "archives", "--proj-a--", "a2.jsonl")) {
		t.Fatalf("the session after the failure must still be archived")
	}
	var prefs int
	if err := s.db.QueryRow("SELECT COUNT(*) FROM project_prefs WHERE project_path = '/proj/a'").Scan(&prefs); err != nil {
		t.Fatal(err)
	}
	if prefs != 1 {
		t.Fatalf("a project that still has a live session must keep its sidebar entry")
	}
	select {
	case msg := <-client.ch:
		if msg != "reload" {
			t.Fatalf("first broadcast = %q, want reload", msg)
		}
	default:
		t.Fatalf("open tabs must be told about the sessions that did move")
	}
}

func TestProjectActionFailsWhenNothingChanged(t *testing.T) {
	s := newArchiveTestServer(t)
	writeSessionWithCWD(t, filepath.Join(s.agentDir, "archives", "--proj-b--"), "b1.jsonl", "/proj/b")
	client := s.addClient(globalSessID)

	if w := postArchive(t, s, `{"action":"archive","project":"/proj/b"}`); w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500 (body=%s)", w.Code, w.Body)
	}
	select {
	case msg := <-client.ch:
		t.Fatalf("nothing changed, yet tabs were sent %q", msg)
	default:
	}
}
