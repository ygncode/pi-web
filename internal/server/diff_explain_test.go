package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"pi-web/internal/rpc"
)

func TestDiffExplainOnlyCallsTheModelForValidPosts(t *testing.T) {
	root := t.TempDir()
	id := "explain.jsonl"
	session := writeSessionFile(t, root, "project", id)
	f, err := os.OpenFile(session, os.O_APPEND|os.O_WRONLY, 0600)
	if err != nil {
		t.Fatal(err)
	}
	_, err = f.WriteString(`{"type":"model_change","id":"choice","provider":"test-provider","modelId":"chat-model","timestamp":"2026-05-06T00:00:05Z"}` + "\n")
	f.Close()
	if err != nil {
		t.Fatal(err)
	}
	calls := 0
	var last rpc.PromptOpts
	original := explainDiffCall
	t.Cleanup(func() { explainDiffCall = original })
	explainDiffCall = func(_ context.Context, opts rpc.PromptOpts) (string, error) {
		calls++
		last = opts
		return "Only open trails are returned.", nil
	}
	s := &Server{sessionsDir: root}
	for _, tc := range []struct {
		name, method, id string
		data             diffExplainRequest
		status           int
	}{
		{"read", http.MethodGet, id, diffExplainRequest{}, http.StatusMethodNotAllowed},
		{"unknown session", http.MethodPost, "missing.jsonl", diffExplainRequest{}, http.StatusNotFound},
		{"secret", http.MethodPost, id, diffExplainRequest{File: "config/.ENV.local", Scope: "file", Code: "private"}, http.StatusBadRequest},
		{"renamed secret", http.MethodPost, id, diffExplainRequest{File: "config.js", PreviousFile: "config.pem", Scope: "file", Code: "private"}, http.StatusBadRequest},
		{"oversize", http.MethodPost, id, diffExplainRequest{File: "trails.js", Scope: "file", Code: strings.Repeat("x", maxExplainBytes+1)}, http.StatusRequestEntityTooLarge},
		{"valid", http.MethodPost, id, diffExplainRequest{File: "trails.js", Scope: "lines", Code: "+5: trails.filter(t => t.open)", Locale: "en"}, http.StatusOK},
	} {
		t.Run(tc.name, func(t *testing.T) {
			before := calls
			data, _ := json.Marshal(tc.data)
			w := httptest.NewRecorder()
			s.handleDiffExplain(w, httptest.NewRequest(tc.method, "/api/diff/explain?session="+tc.id, strings.NewReader(string(data))))
			if w.Code != tc.status {
				t.Fatalf("status %d, want %d: %s", w.Code, tc.status, w.Body.String())
			}
			if tc.status != http.StatusOK {
				if calls != before {
					t.Fatal("invalid request called the model")
				}
				return
			}
			if calls != before+1 || last.Model != "test-provider/chat-model" || !last.GlobalProviders {
				t.Fatalf("unexpected model request: %d calls, %+v", calls, last)
			}
			var sent diffExplainRequest
			_, payload, _ := strings.Cut(last.Message, "\n")
			if err := json.Unmarshal([]byte(payload), &sent); err != nil || sent != tc.data {
				t.Fatalf("expected only the chosen excerpt, got %q", last.Message)
			}
		})
	}
	db, err := initDB(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })
	s.db = db
	if err := s.storeSetting(settingDiffExplainModel, "test-provider/explain-model"); err != nil {
		t.Fatal(err)
	}
	w := httptest.NewRecorder()
	s.handleDiffExplain(w, httptest.NewRequest(http.MethodPost, "/api/diff/explain?session="+id,
		strings.NewReader(`{"file":"trails.js","scope":"file","code":"+5: hello"}`)))
	if w.Code != http.StatusOK || last.Model != "test-provider/explain-model" {
		t.Fatalf("status = %d, model = %q", w.Code, last.Model)
	}

	got, err := os.ReadFile(session)
	if err != nil || strings.Contains(string(got), "Only open trails") {
		t.Fatal("explanation should not be in chat")
	}
}
