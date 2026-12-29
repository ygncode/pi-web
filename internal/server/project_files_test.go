package server

import (
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
)

func TestProjectFilesPreview(t *testing.T) {
	s, _ := newFilesTestServer(t, "docs/readme.txt", ".git/config", ".env")
	for _, tc := range []struct {
		query string
		code  int
		body  string
	}{
		{"&dir=docs", http.StatusOK, `"path":"docs/readme.txt"`},
		{"&file=docs%2Freadme.txt", http.StatusOK, `"content":"x"`},
		{"&file=.env", http.StatusOK, `"kind":"sensitive"`},
		{"&file=.git%2Fconfig", http.StatusNotFound, "unavailable"},
		{"&dir=..%2F", http.StatusNotFound, "unavailable"},
	} {
		t.Run(tc.query, func(t *testing.T) {
			w := httptest.NewRecorder()
			s.handleProjectFiles(w, httptest.NewRequest(http.MethodGet, "/api/project-files?id=s.jsonl"+tc.query, nil))
			if w.Code != tc.code || !strings.Contains(w.Body.String(), tc.body) || w.Header().Get("Cache-Control") != "no-store" {
				t.Fatalf("status=%d headers=%v body=%s", w.Code, w.Header(), w.Body)
			}
		})
	}
}

func TestHandleApiFilesLinkedScope(t *testing.T) {
	s, cwd := newFilesTestServer(t, "inside.txt")
	outside := t.TempDir()
	if err := os.WriteFile(filepath.Join(outside, "unrelated.txt"), nil, 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(outside, filepath.Join(cwd, "linked")); err != nil {
		t.Skipf("symlink unavailable: %v", err)
	}
	for _, q := range []string{"linked/", "linked/unrelated"} {
		if w := getFiles(t, s, q); w.Code != http.StatusOK || len(decodeFiles(t, w)) != 0 {
			t.Fatalf("q=%q got %d: %s", q, w.Code, w.Body.String())
		}
	}
}

func TestProjectFilesProxy(t *testing.T) {
	remote, _ := newFilesTestServer(t, "remote-only.txt")
	peer := httptest.NewServer(http.HandlerFunc(remote.handleProjectFiles))
	defer peer.Close()
	_, hub := startHub(t, peer.URL)
	url := hub.URL + "/m/pirc/api/project-files?id=s.jsonl&file=remote-only.txt"
	res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, url, nil))
	if res.StatusCode != http.StatusOK || !strings.Contains(string(body), `"path":"remote-only.txt"`) {
		t.Fatalf("GET status=%d body=%s", res.StatusCode, body)
	}
	res, _ = do(t, browserRequest(t, t.Context(), http.MethodPost, url, nil))
	if res.StatusCode != http.StatusForbidden {
		t.Fatalf("POST status=%d", res.StatusCode)
	}
}

func TestProjectFilesChangesLeaveOutGitFolders(t *testing.T) {
	s, cwd := newFilesTestServer(t, "new.txt")
	cmd := exec.Command("git", "init", "-q")
	cmd.Dir = cwd
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Skipf("git init: %v: %s", err, out)
	}
	if err := os.Mkdir(filepath.Join(cwd, ".GIT"), 0o755); err != nil {
		t.Skip("upper and lower case are the same here")
	}
	if err := os.WriteFile(filepath.Join(cwd, ".GIT", "config"), nil, 0o600); err != nil {
		t.Fatal(err)
	}
	w := httptest.NewRecorder()
	s.handleProjectFiles(w, httptest.NewRequest(http.MethodGet, "/api/project-files?id=s.jsonl&changes=1", nil))
	if body := w.Body.String(); !strings.Contains(body, "new.txt") || strings.Contains(body, ".GIT") {
		t.Fatalf("status %d: %s", w.Code, body)
	}
}
