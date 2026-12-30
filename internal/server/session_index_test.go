package server

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/sessions"
)

// newIndexTestServer watches a temp sessions dir with auto-titling off, so the
// only changes are the test's own.
func newIndexTestServer(t *testing.T) *Server {
	t.Helper()
	dir := t.TempDir()
	if err := os.MkdirAll(filepath.Join(dir, "sessions"), 0o755); err != nil {
		t.Fatal(err)
	}
	s, err := New(Deps{
		AgentDir:              dir,
		SessionsDir:           filepath.Join(dir, "sessions"),
		Auth:                  auth.New(""),
		Cache:                 sessions.NewCache(),
		DisableBackgroundJobs: true,
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	return s
}

// nextIndexEvent returns the next session-index event, skipping other traffic.
func nextIndexEvent(t *testing.T, c *sseClient, timeout time.Duration) *sessionIndexEvent {
	t.Helper()
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		msg, ok := drainOnce(c, time.Until(deadline))
		if !ok {
			return nil
		}
		data, found := strings.CutPrefix(msg, "event: session-index\ndata: ")
		if !found {
			continue
		}
		var ev sessionIndexEvent
		if err := json.Unmarshal([]byte(data), &ev); err != nil {
			t.Fatalf("bad event %q: %v", data, err)
		}
		return &ev
	}
	return nil
}

func wantIndexEvent(t *testing.T, c *sseClient, eventType string) *sessionIndexEvent {
	t.Helper()
	ev := nextIndexEvent(t, c, 3*time.Second)
	if ev == nil || ev.Type != eventType {
		t.Fatalf("event = %+v, want type %q", ev, eventType)
	}
	return ev
}

func appendMessage(t *testing.T, path, id string) {
	t.Helper()
	f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	fmt.Fprintf(f, `{"type":"message","id":%q,"timestamp":%q,"message":{"role":"user","content":"more"}}`+"\n",
		id, time.Now().UTC().Format(time.RFC3339Nano))
}

func getSessionIndex(t *testing.T, s *Server) (snapshot struct {
	Epoch         string
	Seq           uint64
	Sessions      []sessionIndexRow
	Projects      []sessionIndexProject
	FilterEnabled bool
}) {
	t.Helper()
	w := httptest.NewRecorder()
	s.handleApiSessionIndex(w, httptest.NewRequest(http.MethodGet, "/api/session-index", nil))
	if err := json.Unmarshal(w.Body.Bytes(), &snapshot); err != nil {
		t.Fatalf("snapshot %q: %v", w.Body.String(), err)
	}
	return snapshot
}

func TestSessionIndexFollowsFilesWrittenByOthers(t *testing.T) {
	s := newIndexTestServer(t)
	c := s.addClient(globalSessID)

	dir := filepath.Join(s.sessionsDir, "--brand-new--")
	path := writeSessionWithCWD(t, dir, "new.jsonl", "/brand/new")
	created := wantIndexEvent(t, c, "upsert")
	if created.Session.ID != "new.jsonl" || created.Session.Project != "/brand/new" ||
		created.Session.Name != "hello" || created.Session.MessageCount != 1 {
		t.Fatalf("row = %+v", created.Session)
	}
	if !created.ProjectEnabled {
		t.Fatal("first project should be enabled")
	}

	if err := os.Remove(path); err != nil {
		t.Fatal(err)
	}
	removed := wantIndexEvent(t, c, "removed")
	if removed.ID != "new.jsonl" || removed.Seq != created.Seq+1 || removed.Epoch != created.Epoch {
		t.Fatalf("removed = %+v after %+v", removed, created)
	}
}

func TestSessionIndexRateLimitsBusySession(t *testing.T) {
	s := newIndexTestServer(t)
	c := s.addClient(globalSessID)
	path := writeSessionWithCWD(t, filepath.Join(s.sessionsDir, "--p--"), "busy.jsonl", "/p")
	wantIndexEvent(t, c, "upsert")

	start := time.Now()
	writes := 0
	for time.Since(start) < 2200*time.Millisecond {
		appendMessage(t, path, fmt.Sprintf("m%d", writes))
		writes++
		time.Sleep(20 * time.Millisecond)
	}
	events, last := 0, 0
	for ev := nextIndexEvent(t, c, 1500*time.Millisecond); ev != nil; ev = nextIndexEvent(t, c, 1500*time.Millisecond) {
		events++
		last = ev.Session.MessageCount
	}
	if events < 1 || events > 4 {
		t.Fatalf("%d writes sent %d events, want 1 to 4", writes, events)
	}
	if last != writes+1 {
		t.Fatalf("last event has %d messages, want the final %d", last, writes+1)
	}
}

// The update that is being sent sets the end of its interval only when it is done.
func TestSessionIndexChangeDuringAnUpdateWaitsForTheInterval(t *testing.T) {
	s := newIndexTestServer(t)
	path := writeSessionWithCWD(t, filepath.Join(s.sessionsDir, "--p--"), "busy.jsonl", "/p")
	time.Sleep(200 * time.Millisecond) // the watcher has seen the file
	c := s.addClient(globalSessID)
	s.publishSession("busy.jsonl")
	wantIndexEvent(t, c, "upsert")
	setNext := func(at time.Time) {
		s.index.mu.Lock()
		defer s.index.mu.Unlock()
		s.index.next["busy.jsonl"] = at
	}
	setNext(time.Now()) // the interval of that update is over

	s.index.publishMu.Lock() // the next update is being sent
	appendMessage(t, path, "m")
	s.noteSessionChanged("busy.jsonl")
	time.Sleep(2 * sessionIndexDelay)
	setNext(time.Now().Add(sessionIndexInterval))
	s.index.publishMu.Unlock()

	if ev := nextIndexEvent(t, c, sessionIndexInterval/2); ev != nil {
		t.Fatalf("sent before the interval ended: %+v", ev)
	}
	wantIndexEvent(t, c, "upsert")
}

func TestSessionIndexSkipsUnchangedAndUnfinishedFiles(t *testing.T) {
	s := newIndexTestServer(t)
	dir := filepath.Join(s.sessionsDir, "--p--")
	writeSessionWithCWD(t, dir, "a.jsonl", "/p")
	if err := os.WriteFile(filepath.Join(dir, "empty.jsonl"), nil, 0o644); err != nil {
		t.Fatal(err)
	}
	time.Sleep(200 * time.Millisecond)
	c := s.addClient(globalSessID)

	s.publishSession("a.jsonl")
	wantIndexEvent(t, c, "upsert")
	s.publishSession("a.jsonl")
	s.publishSession("empty.jsonl")
	if ev := nextIndexEvent(t, c, 200*time.Millisecond); ev != nil {
		t.Fatalf("unexpected event %+v", ev)
	}
}

func TestSessionIndexMovesWithoutSubscribers(t *testing.T) {
	s := newArchiveTestServer(t)
	before := getSessionIndex(t, s)
	s.publishSession("a1.jsonl")
	if after := getSessionIndex(t, s); after.Seq == before.Seq {
		t.Fatal("seq must advance so a reconnecting tab knows it missed a change")
	}
}

func TestSessionIndexRenameIsImmediate(t *testing.T) {
	s := newArchiveTestServer(t)
	c := s.addClient(globalSessID)
	for _, name := range []string{"First", "Second"} {
		req := httptest.NewRequest(http.MethodPost, "/api/rename-session?id=a1.jsonl", strings.NewReader(`{"name":"`+name+`"}`))
		req.Header.Set("Content-Type", "application/json")
		s.handleRenameSession(httptest.NewRecorder(), req)
		ev := nextIndexEvent(t, c, 100*time.Millisecond)
		if ev == nil || ev.Session == nil || ev.Session.Name != name {
			t.Fatalf("event = %+v, want name %q", ev, name)
		}
	}
}

func TestSessionIndexArchiveEvents(t *testing.T) {
	for _, tc := range []struct {
		body string
		want []string
	}{
		{`{"action":"archive","id":"a1.jsonl"}`, []string{"removed", "archive"}},
		{`{"action":"unarchive","id":"a1.jsonl"}`, []string{"upsert", "archive"}},
		{`{"action":"delete","id":"a1.jsonl"}`, []string{"removed", "archive"}},
		{`{"action":"archive","project":"/proj/a"}`, []string{"reset", "archive"}},
	} {
		t.Run(tc.body, func(t *testing.T) {
			s := newArchiveTestServer(t)
			if strings.Contains(tc.body, "unarchive") {
				postArchive(t, s, `{"action":"archive","id":"a1.jsonl"}`)
			}
			c := s.addClient(globalSessID)
			if w := postArchive(t, s, tc.body); w.Code != http.StatusOK {
				t.Fatalf("status %d: %s", w.Code, w.Body)
			}
			for _, want := range tc.want {
				wantIndexEvent(t, c, want)
			}
		})
	}
}

func TestSessionIndexHidesBtwChats(t *testing.T) {
	s := newIndexTestServer(t)
	writeSessionWithCWD(t, filepath.Join(s.sessionsDir, "--p--"), "btw.jsonl", "/p")
	time.Sleep(200 * time.Millisecond)
	c := s.addClient(globalSessID)
	s.publishSession("btw.jsonl")
	wantIndexEvent(t, c, "upsert")

	s.setBtwSessionID("", "btw.jsonl")
	s.publishSession("btw.jsonl")
	wantIndexEvent(t, c, "removed")
	if got := getSessionIndex(t, s).Sessions; len(got) != 0 {
		t.Fatalf("snapshot lists hidden btw chat: %+v", got)
	}
}

func TestSessionIndexSnapshot(t *testing.T) {
	s := newArchiveTestServer(t)
	if _, err := s.db.Exec(`INSERT INTO project_prefs (project_path, enabled, source) VALUES ('/proj/empty', 1, 'registered')`); err != nil {
		t.Fatal(err)
	}
	got := getSessionIndex(t, s)
	if len(got.Sessions) != 3 {
		t.Fatalf("sessions = %+v", got.Sessions)
	}
	enabled := map[string]bool{}
	for _, p := range got.Projects {
		enabled[p.Path] = p.Enabled
	}
	want := map[string]bool{"/proj/a": false, "/proj/b": false, "/proj/empty": true}
	if fmt.Sprint(enabled) != fmt.Sprint(want) {
		t.Fatalf("projects = %v, want %v", enabled, want)
	}
}

func TestSessionIndexHelloOnConnectAndAfterDroppedEvents(t *testing.T) {
	s := newIndexTestServer(t)
	s.sendSessionIndexEvent("reset")
	ctx, cancel := context.WithCancel(context.Background())
	rec := newSyncRecorder()
	done := make(chan struct{})
	go func() {
		defer close(done)
		s.handleEvents(rec, httptest.NewRequest(http.MethodGet, "/events?id=__all__", nil).WithContext(ctx))
	}()
	waitFor(t, rec, `"type":"hello","epoch":"`+s.index.epoch+`","seq":1}`)

	// Hold the writer so the client's channel overflows.
	rec.mu.Lock()
	for range 40 {
		s.sendSessionIndexEvent("archive")
	}
	rec.mu.Unlock()
	waitFor(t, rec, `"type":"hello","epoch":"`+s.index.epoch+`","seq":41}`)
	cancel()
	<-done
}

func TestScanReportsChangedAndRemovedSessions(t *testing.T) {
	s := newArchiveTestServer(t)
	s.fileMod = map[string]time.Time{}
	s.disableBackgroundJobs = true
	if got := s.scanForChanges(); len(got) != 3 {
		t.Fatalf("first scan = %v", got)
	}
	if got := s.scanForChanges(); len(got) != 0 {
		t.Fatalf("idle scan = %v", got)
	}
	appendMessage(t, filepath.Join(s.sessionsDir, "--proj-a--", "a1.jsonl"), "m")
	if err := os.Remove(filepath.Join(s.sessionsDir, "--proj-b--", "b1.jsonl")); err != nil {
		t.Fatal(err)
	}
	if got := s.scanForChanges(); fmt.Sprint(got) != "[a1.jsonl b1.jsonl]" {
		t.Fatalf("scan = %v", got)
	}
}
