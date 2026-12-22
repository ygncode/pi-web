package server

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/sessions"
)

const strippedFieldsAssistantLine = `{"type":"message","id":"bbbbbbbb","parentId":"aaaaaaaa","timestamp":"2026-05-06T00:00:02.000Z","message":{"role":"assistant","provider":"anthropic","model":"claude-x","stopReason":"toolUse","usage":{"input":10,"output":5},"diagnostics":{"request":{"system":"HUGE SYSTEM PROMPT"}},"content":[{"type":"thinking","thinking":"pondering","thinkingSignature":"SIG-THINK"},{"type":"text","text":"answer","textSignature":"SIG-TEXT"},{"type":"toolCall","id":"call1","name":"bash","arguments":{"command":"ls"}}]}}`

// writeSessionWithStrippedFields writes a session whose assistant message
// carries diagnostics and content signatures, returning the file path.
func writeSessionWithStrippedFields(t *testing.T, root string) string {
	t.Helper()
	path := writeSessionFile(t, root, "proj", "s.jsonl")
	f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := f.WriteString(strippedFieldsAssistantLine + "\n"); err != nil {
		t.Fatal(err)
	}
	f.Close()
	return path
}

func assertBrowserPayloadStripped(t *testing.T, body []byte) {
	t.Helper()
	for _, field := range []string{"diagnostics", "thinkingSignature", "textSignature", "HUGE SYSTEM PROMPT", "SIG-THINK", "SIG-TEXT"} {
		if bytes.Contains(body, []byte(field)) {
			t.Errorf("payload still contains %q", field)
		}
	}
	var resp struct {
		Entries []map[string]any `json:"entries"`
	}
	if err := json.Unmarshal(body, &resp); err != nil {
		t.Fatal(err)
	}
	var assistant map[string]any
	for _, e := range resp.Entries {
		if e["id"] == "bbbbbbbb" {
			assistant, _ = e["message"].(map[string]any)
		}
	}
	if assistant == nil {
		t.Fatal("assistant entry missing from payload")
	}
	if assistant["model"] != "claude-x" || assistant["provider"] != "anthropic" || assistant["stopReason"] != "toolUse" {
		t.Errorf("message metadata lost: %v", assistant)
	}
	if usage, _ := assistant["usage"].(map[string]any); usage["input"] != float64(10) {
		t.Errorf("usage lost: %v", assistant["usage"])
	}
	content, _ := assistant["content"].([]any)
	if len(content) != 3 {
		t.Fatalf("content = %v, want 3 blocks", content)
	}
	thinking, _ := content[0].(map[string]any)
	text, _ := content[1].(map[string]any)
	toolCall, _ := content[2].(map[string]any)
	if thinking["thinking"] != "pondering" || text["text"] != "answer" {
		t.Errorf("thinking/text content lost: %v", content)
	}
	if args, _ := toolCall["arguments"].(map[string]any); toolCall["name"] != "bash" || args["command"] != "ls" {
		t.Errorf("toolCall lost: %v", toolCall)
	}
}

func assertCachedSessionUnstripped(t *testing.T, s *Server) {
	t.Helper()
	resolved, err := s.cache.Resolve(s.sessionsDir, "s.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	var message map[string]any
	for _, e := range resolved.Session.Entries {
		if e["id"] == "bbbbbbbb" {
			message, _ = e["message"].(map[string]any)
		}
	}
	if message == nil {
		t.Fatal("assistant entry missing from cache")
	}
	if _, ok := message["diagnostics"]; !ok {
		t.Error("cached message lost diagnostics")
	}
	content, _ := message["content"].([]any)
	thinking, _ := content[0].(map[string]any)
	text, _ := content[1].(map[string]any)
	if thinking["thinkingSignature"] != "SIG-THINK" || text["textSignature"] != "SIG-TEXT" {
		t.Errorf("cached content lost signatures: %v", content)
	}
}

func TestHandleApiSession_StripsDiagnosticsAndSignatures(t *testing.T) {
	for _, query := range []string{"", "&paginate=1", "&from=0&count=10", "&from=2&count=1"} {
		t.Run("query="+query, func(t *testing.T) {
			root := t.TempDir()
			path := writeSessionWithStrippedFields(t, root)
			before, _ := os.ReadFile(path)
			s := &Server{sessionsDir: root, cache: sessions.NewCache()}

			// Warm the cache first so the request reads the shared cached maps.
			if _, err := s.cache.Resolve(root, "s.jsonl"); err != nil {
				t.Fatal(err)
			}
			req := httptest.NewRequest(http.MethodGet, "/api/session?id=s.jsonl"+query, nil)
			w := httptest.NewRecorder()
			s.handleApiSession(w, req)
			if w.Code != http.StatusOK {
				t.Fatalf("status = %d, body = %s", w.Code, w.Body.String())
			}

			assertBrowserPayloadStripped(t, w.Body.Bytes())
			assertCachedSessionUnstripped(t, s)
			after, _ := os.ReadFile(path)
			if !bytes.Equal(before, after) {
				t.Error("session file changed on disk")
			}
		})
	}
}

func TestSessionBootstrap_StripsDiagnosticsAndSignatures(t *testing.T) {
	root := t.TempDir()
	writeSessionWithStrippedFields(t, root)
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}

	encoded := s.sessionBootstrap("s.jsonl")
	if encoded == "" {
		t.Fatal("empty bootstrap")
	}
	raw, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		t.Fatal(err)
	}
	var boot struct {
		Data json.RawMessage `json:"data"`
	}
	if err := json.Unmarshal(raw, &boot); err != nil {
		t.Fatal(err)
	}
	assertBrowserPayloadStripped(t, boot.Data)
	assertCachedSessionUnstripped(t, s)
}

func TestBrowserEntry_LeavesUnaffectedEntriesShared(t *testing.T) {
	entry := map[string]any{"type": "message", "message": map[string]any{"role": "user", "content": "hi"}}
	got := browserEntry(entry)
	entry["probe"] = true
	if got["probe"] != true {
		t.Error("entry without stripped fields should be returned as-is, not copied")
	}
}

func TestHandleApiSessionRaw(t *testing.T) {
	root := t.TempDir()
	path := writeSessionWithStrippedFields(t, root)
	want, _ := os.ReadFile(path)
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}

	req := httptest.NewRequest(http.MethodGet, "/api/session/raw?id=s.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleApiSessionRaw(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, body = %s", w.Code, w.Body.String())
	}
	if !bytes.Equal(w.Body.Bytes(), want) {
		t.Errorf("body differs from file on disk:\n got %q\nwant %q", w.Body.String(), want)
	}
	if got := w.Header().Get("Content-Type"); got != "application/x-ndjson" {
		t.Errorf("Content-Type = %q", got)
	}
	if got := w.Header().Get("Content-Disposition"); got != `attachment; filename="s.jsonl"` {
		t.Errorf("Content-Disposition = %q", got)
	}
}

func TestHandleApiSessionRaw_RejectsInvalidIDs(t *testing.T) {
	root := t.TempDir()
	writeSessionWithStrippedFields(t, root)
	os.WriteFile(filepath.Join(root, "secret.txt"), []byte("nope"), 0644)
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}

	cases := map[string]int{
		"":                    http.StatusBadRequest,
		"secret.txt":          http.StatusBadRequest,
		"..%2Fproj%2Fs.jsonl": http.StatusBadRequest,
		"proj%2Fs.jsonl":      http.StatusBadRequest,
		"missing.jsonl":       http.StatusNotFound,
	}
	for id, wantStatus := range cases {
		req := httptest.NewRequest(http.MethodGet, "/api/session/raw?id="+id, nil)
		w := httptest.NewRecorder()
		s.handleApiSessionRaw(w, req)
		if w.Code != wantStatus {
			t.Errorf("id=%q status = %d, want %d", id, w.Code, wantStatus)
		}
		if strings.Contains(w.Body.String(), "nope") {
			t.Errorf("id=%q leaked another file", id)
		}
	}
}

func TestHandleApiSessionRaw_RequiresAuth(t *testing.T) {
	root := t.TempDir()
	writeSessionWithStrippedFields(t, root)
	s, err := New(Deps{
		AgentDir:            t.TempDir(),
		SessionsDir:         root,
		Auth:                auth.New("secret"),
		Cache:               sessions.NewCache(),
		RenderExportSession: func(s sessions.Session, theme string) string { return "" },
		Models:              func(ctx context.Context, refresh bool) (json.RawMessage, error) { return nil, nil },
	})
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	t.Cleanup(s.Shutdown)
	mux := http.NewServeMux()
	s.Register(mux)

	req := httptest.NewRequest(http.MethodGet, "/api/session/raw?id=s.jsonl", nil)
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("without token status = %d, want 401", w.Code)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/session/raw?id=s.jsonl", nil)
	req.AddCookie(&http.Cookie{Name: auth.TokenCookieName, Value: "secret"})
	w = httptest.NewRecorder()
	mux.ServeHTTP(w, req)
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), "SIG-THINK") {
		t.Fatalf("with token status = %d, body = %q", w.Code, w.Body.String())
	}
}
