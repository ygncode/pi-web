package server

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"

	"pi-web/internal/rpc"
)

func TestExplainablePath(t *testing.T) {
	for _, name := range []string{
		"id_rsa", "a/id_ed25519", ".npmrc", ".netrc", ".pgpass", "home/.aws/config", "aws/credentials.json",
		"auth.json", ".kube/config", ".docker/config.json", "data/.ENV.local", "path/private.PEM", "vault.jks",
		"vault.keystore", "prod.tfvars", "dev.tfvars.json", "dev.tfstate", "prod.tfstate.backup",
	} {
		if explainablePath(name) {
			t.Errorf("accepted known credential filename %q", name)
		}
	}
	for _, name := range []string{"src/auth.js", "doc/credentials.md", "file name.txt"} {
		if !explainablePath(name) {
			t.Errorf("rejected ordinary filename %q", name)
		}
	}
}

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
		{"private key", http.MethodPost, id, diffExplainRequest{File: "id_rsa", Scope: "file", Code: "private"}, http.StatusBadRequest},
		{"credentials", http.MethodPost, id, diffExplainRequest{File: "aws/credentials.json", Scope: "file", Code: "private"}, http.StatusBadRequest},
		{"auth", http.MethodPost, id, diffExplainRequest{File: "auth.json", Scope: "file", Code: "private"}, http.StatusBadRequest},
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
			if calls != before+1 || last.Model != "test-provider/chat-model" {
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

// Runs the real call with a pi whose extension fails with a key in its error.
func TestDiffExplainHidesWhatAnExtensionWrote(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the fake pi is a shell script")
	}
	const secret = "sk-made-up-secret"
	bin := t.TempDir()
	script := "#!/bin/sh\necho 'ext.ts: Error: bad key " + secret + "' >&2\nexit 1\n"
	if err := os.WriteFile(filepath.Join(bin, "pi"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", bin+string(os.PathListSeparator)+os.Getenv("PATH"))
	var logged bytes.Buffer
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&logged, nil)))
	t.Cleanup(func() { slog.SetDefault(previous) })

	root := t.TempDir()
	writeSessionFile(t, root, "project", "s.jsonl")
	w := httptest.NewRecorder()
	(&Server{sessionsDir: root}).handleDiffExplain(w, httptest.NewRequest(http.MethodPost, "/api/diff/explain?session=s.jsonl",
		strings.NewReader(`{"file":"trails.js","scope":"file","code":"+5: hello"}`)))
	if w.Code != http.StatusServiceUnavailable || strings.Contains(w.Body.String(), secret) {
		t.Errorf("answered %d: %s", w.Code, w.Body)
	}
	if got := logged.String(); !strings.Contains(got, "exited before") || strings.Contains(got, secret) {
		t.Errorf("logged %q", got)
	}
}
