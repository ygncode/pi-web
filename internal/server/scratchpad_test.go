package server

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func newTestDB(t *testing.T) *sql.DB {
	t.Helper()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatalf("failed to open test db: %v", err)
	}
	// Each connection to :memory: is a database of its own.
	db.SetMaxOpenConns(1)
	if _, err = db.Exec(scratchpadsSchema + ";" + replacedScratchpadsSchema); err != nil {
		t.Fatalf("failed to create test table: %v", err)
	}
	t.Cleanup(func() { db.Close() })
	return db
}

func TestHandleGetScratchpad(t *testing.T) {
	db := newTestDB(t)
	s := &Server{db: db}

	_, err := db.Exec(`INSERT INTO scratchpads (project_path, content, updated_at) VALUES (?, ?, datetime('now'))`, "/my/project", "test content")
	if err != nil {
		t.Fatalf("failed to insert test data: %v", err)
	}

	// Existing entry returns its content.
	req := httptest.NewRequest(http.MethodGet, "/api/scratchpad?project=/my/project", nil)
	w := httptest.NewRecorder()
	s.handleGetScratchpad(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 OK, got %d", w.Code)
	}
	var resp map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatal(err)
	}
	if resp["content"] != "test content" {
		t.Errorf("expected 'test content', got %q", resp["content"])
	}

	// Missing entry returns empty content, not an error.
	req2 := httptest.NewRequest(http.MethodGet, "/api/scratchpad?project=/nonexistent", nil)
	w2 := httptest.NewRecorder()
	s.handleGetScratchpad(w2, req2)

	if w2.Code != http.StatusOK {
		t.Fatalf("expected 200 OK for missing entry, got %d", w2.Code)
	}
	var resp2 map[string]any
	if err := json.Unmarshal(w2.Body.Bytes(), &resp2); err != nil {
		t.Fatal(err)
	}
	if resp2["content"] != "" {
		t.Errorf("expected empty content for missing entry, got %q", resp2["content"])
	}

	// Missing project param returns 400.
	req3 := httptest.NewRequest(http.MethodGet, "/api/scratchpad", nil)
	w3 := httptest.NewRecorder()
	s.handleGetScratchpad(w3, req3)
	if w3.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for missing project, got %d", w3.Code)
	}

	// Wrong method returns 405.
	req4 := httptest.NewRequest(http.MethodPost, "/api/scratchpad?project=/my/project", nil)
	w4 := httptest.NewRecorder()
	s.handleGetScratchpad(w4, req4)
	if w4.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected 405 for POST on GET handler, got %d", w4.Code)
	}

	// Nil db returns 500.
	sNoDB := &Server{}
	req5 := httptest.NewRequest(http.MethodGet, "/api/scratchpad?project=/x", nil)
	w5 := httptest.NewRecorder()
	sNoDB.handleGetScratchpad(w5, req5)
	if w5.Code != http.StatusInternalServerError {
		t.Fatalf("expected 500 for nil db, got %d", w5.Code)
	}
}

func TestHandleSaveScratchpad(t *testing.T) {
	db := newTestDB(t)
	s := &Server{db: db}

	// Save new content.
	body := bytes.NewBufferString(`{"project":"/my/project","content":"hello world"}`)
	req := httptest.NewRequest(http.MethodPost, "/api/scratchpad", body)
	w := httptest.NewRecorder()
	s.handleSaveScratchpad(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 OK, got %d: %s", w.Code, w.Body.String())
	}
	var resp map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatal(err)
	}
	if resp["ok"] != true {
		t.Errorf("expected ok=true, got %v", resp["ok"])
	}

	var stored string
	if err := db.QueryRow("SELECT content FROM scratchpads WHERE project_path = ?", "/my/project").Scan(&stored); err != nil {
		t.Fatalf("failed to query stored content: %v", err)
	}
	if stored != "hello world" {
		t.Errorf("expected 'hello world', got %q", stored)
	}

	// Upsert updates existing entry.
	body2 := bytes.NewBufferString(`{"project":"/my/project","content":"updated"}`)
	req2 := httptest.NewRequest(http.MethodPost, "/api/scratchpad", body2)
	w2 := httptest.NewRecorder()
	s.handleSaveScratchpad(w2, req2)

	if w2.Code != http.StatusOK {
		t.Fatalf("expected 200 OK on update, got %d", w2.Code)
	}
	if err := db.QueryRow("SELECT content FROM scratchpads WHERE project_path = ?", "/my/project").Scan(&stored); err != nil {
		t.Fatalf("failed to query updated content: %v", err)
	}
	if stored != "updated" {
		t.Errorf("expected 'updated', got %q", stored)
	}

	// Missing project returns 400.
	body3 := bytes.NewBufferString(`{"content":"no project"}`)
	req3 := httptest.NewRequest(http.MethodPost, "/api/scratchpad", body3)
	w3 := httptest.NewRecorder()
	s.handleSaveScratchpad(w3, req3)
	if w3.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for missing project, got %d", w3.Code)
	}

	// Wrong method returns 405.
	req4 := httptest.NewRequest(http.MethodGet, "/api/scratchpad", nil)
	w4 := httptest.NewRecorder()
	s.handleSaveScratchpad(w4, req4)
	if w4.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected 405 for GET on POST handler, got %d", w4.Code)
	}

	// Nil db returns 500.
	sNoDB := &Server{}
	body5 := bytes.NewBufferString(`{"project":"/x","content":"y"}`)
	req5 := httptest.NewRequest(http.MethodPost, "/api/scratchpad", body5)
	w5 := httptest.NewRecorder()
	sNoDB.handleSaveScratchpad(w5, req5)
	if w5.Code != http.StatusInternalServerError {
		t.Fatalf("expected 500 for nil db, got %d", w5.Code)
	}
}

func TestHandleSaveScratchpadAppend(t *testing.T) {
	db := newTestDB(t)
	s := &Server{db: db}

	body := bytes.NewBufferString(`{"project":"/p","content":"hello"}`)
	s.handleSaveScratchpad(httptest.NewRecorder(), httptest.NewRequest(http.MethodPost, "/api/scratchpad", body))

	body2 := bytes.NewBufferString(`{"project":"/p","content":" world","mode":"append"}`)
	w := httptest.NewRecorder()
	s.handleSaveScratchpad(w, httptest.NewRequest(http.MethodPost, "/api/scratchpad", body2))
	if w.Code != http.StatusOK {
		t.Fatalf("append status = %d, body %s", w.Code, w.Body.String())
	}
	var resp map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatal(err)
	}
	if resp["content"] != "hello world" {
		t.Errorf("content = %v, want concatenated", resp["content"])
	}
	var stored string
	if err := db.QueryRow("SELECT content FROM scratchpads WHERE project_path = ?", "/p").Scan(&stored); err != nil {
		t.Fatal(err)
	}
	if stored != "hello world" {
		t.Errorf("stored = %q", stored)
	}
}

func TestHandleSaveScratchpadRejectsBadMode(t *testing.T) {
	s := &Server{db: newTestDB(t)}
	body := bytes.NewBufferString(`{"project":"/p","content":"x","mode":"merge"}`)
	w := httptest.NewRecorder()
	s.handleSaveScratchpad(w, httptest.NewRequest(http.MethodPost, "/api/scratchpad", body))
	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", w.Code)
	}
}

func TestHandleSaveScratchpadBroadcastsSSE(t *testing.T) {
	s := &Server{db: newTestDB(t)}
	client := s.addClient(globalSessID)
	defer s.removeClient(client)

	body := bytes.NewBufferString(`{"project":"/p","content":"note"}`)
	s.handleSaveScratchpad(httptest.NewRecorder(), httptest.NewRequest(http.MethodPost, "/api/scratchpad", body))

	select {
	case msg := <-client.ch:
		if !strings.Contains(msg, "event: scratchpad") {
			t.Fatalf("sse = %q", msg)
		}
		if !strings.Contains(msg, `"project":"/p"`) {
			t.Fatalf("sse missing project: %q", msg)
		}
	case <-time.After(time.Second):
		t.Fatal("timed out waiting for scratchpad SSE")
	}
}

func TestHandleSessionUsesSPAShell(t *testing.T) {
	s := &Server{
		renderAppShell: func(w io.Writer, bootstrap string) error {
			_, err := io.WriteString(w, "spa shell")
			return err
		},
	}

	req := httptest.NewRequest(http.MethodGet, "/session?id=with-pad.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleSession(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "spa shell" {
		t.Fatalf("expected SPA shell, got %q", got)
	}
}

// scratchpadRequest returns the status and the decoded answer.
func scratchpadRequest(t *testing.T, s *Server, method, query, body string) (int, map[string]any) {
	t.Helper()
	w := httptest.NewRecorder()
	r := httptest.NewRequest(method, "/api/scratchpad?"+query, strings.NewReader(body))
	if method == http.MethodGet {
		s.handleGetScratchpad(w, r)
	} else {
		s.handleSaveScratchpad(w, r)
	}
	var got map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	return w.Code, got
}

func saveScratchpad(t *testing.T, s *Server, content, version string) (int, map[string]any) {
	t.Helper()
	body, err := json.Marshal(map[string]string{"project": "/p", "content": content, "version": version})
	if err != nil {
		t.Fatal(err)
	}
	return scratchpadRequest(t, s, http.MethodPost, "", string(body))
}

func TestScratchpadSaveWithAnOldVersionChangesNothing(t *testing.T) {
	s := &Server{db: newTestDB(t)}
	_, empty := scratchpadRequest(t, s, http.MethodGet, "project=/p", "")
	code, first := saveScratchpad(t, s, "user", empty["version"].(string))
	if code != http.StatusOK || first["version"] == empty["version"] {
		t.Fatalf("first save: %d %v", code, first)
	}
	// Somebody else, who read the notes while they were empty.
	client := s.addClient(globalSessID)
	defer s.removeClient(client)
	code, refused := saveScratchpad(t, s, "pi", empty["version"].(string))
	if code != http.StatusConflict || refused["content"] != "user" || refused["version"] != first["version"] || refused["error"] == "" {
		t.Fatalf("save with an old version: %d %v", code, refused)
	}
	if len(client.ch) != 0 {
		t.Error("a refused save was announced")
	}
	if _, now := scratchpadRequest(t, s, http.MethodGet, "project=/p", ""); now["content"] != "user" {
		t.Errorf("the notes are %q", now["content"])
	}
	if code, got := saveScratchpad(t, s, "user and pi", refused["version"].(string)); code != http.StatusOK {
		t.Errorf("save with the present version: %d %v", code, got)
	}
	// The same save again, as after a lost answer.
	if code, got := saveScratchpad(t, s, "user and pi", refused["version"].(string)); code != http.StatusOK {
		t.Errorf("the same save again: %d %v", code, got)
	}
}

func TestScratchpadVersionsInEveryAnswer(t *testing.T) {
	s := &Server{db: newTestDB(t)}
	client := s.addClient(globalSessID)
	defer s.removeClient(client)
	_, appended := scratchpadRequest(t, s, http.MethodPost, "", `{"project":"/p","content":"a","mode":"append"}`)
	_, read := scratchpadRequest(t, s, http.MethodGet, "project=/p", "")
	// The first 16 digits of the SHA-256 of "a", which pi_web.py computes too.
	const want = "ca978112ca1bbdca"
	if appended["version"] != want || read["version"] != want {
		t.Errorf("append %v, read %v, want %s", appended["version"], read["version"], want)
	}
	if event := <-client.ch; !strings.Contains(event, want) {
		t.Errorf("no version in %q", event)
	}
}

func TestScratchpadSaveWithoutVersionKeepsWhatItReplaces(t *testing.T) {
	s := &Server{db: newTestDB(t)}
	kept := func() []string {
		t.Helper()
		_, got := scratchpadRequest(t, s, http.MethodGet, "project=/p&replaced=1", "")
		texts := []string{}
		for _, each := range got["replaced"].([]any) {
			texts = append(texts, each.(map[string]any)["content"].(string))
		}
		return texts
	}
	for _, step := range []struct {
		name, content string
		want          []string
	}{
		{"the first text", "buy milk", nil},
		{"typing on", "buy milk and eggs\nbread", nil},
		{"somebody else's text over it", "from pi", []string{"buy milk and eggs\nbread"}},
		{"clearing the notes", "", []string{"from pi", "buy milk and eggs\nbread"}},
	} {
		if code, got := saveScratchpad(t, s, step.content, ""); code != http.StatusOK {
			t.Fatalf("%s: %d %v", step.name, code, got)
		}
		if got := kept(); strings.Join(got, "|") != strings.Join(step.want, "|") {
			t.Errorf("%s: kept %q, want %q", step.name, got, step.want)
		}
	}
	for i := range keptReplacedScratchpads + 5 {
		saveScratchpad(t, s, strings.Repeat("x", i%2+1)+string(rune('A'+i)), "")
	}
	if got := kept(); len(got) != keptReplacedScratchpads {
		t.Errorf("%d texts kept, want %d", len(got), keptReplacedScratchpads)
	}
	if _, got := scratchpadRequest(t, s, http.MethodGet, "project=/p", ""); got["replaced"] != nil {
		t.Error("an ordinary read has the replaced texts")
	}
}

// Everybody adds a line to what they read. Nobody's line may be gone at the end.
func TestScratchpadSavesAtTheSameTime(t *testing.T) {
	s := &Server{db: newTestDB(t)}
	var writers sync.WaitGroup
	for i := range 8 {
		writers.Go(func() {
			current := ""
			for {
				now, saved, err := s.replaceScratchpad("/p", current+strconv.Itoa(i)+"\n", scratchpadVersion(current))
				if err != nil {
					t.Error(err)
				}
				if saved || err != nil {
					return
				}
				current = now
			}
		})
	}
	writers.Wait()
	got, err := s.lookupScratchpad("/p")
	if err != nil {
		t.Fatal(err)
	}
	for i := range 8 {
		if strings.Count(got, strconv.Itoa(i)+"\n") != 1 {
			t.Errorf("line %d is not there once: %q", i, got)
		}
	}
}
