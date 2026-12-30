package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/files"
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
	remote, cwd := newFilesTestServer(t, "remote-only.txt")
	remote.db = newSettingsTestDB(t)
	peer := httptest.NewServer(http.HandlerFunc(remote.handleProjectFiles))
	defer peer.Close()
	_, hub := startHub(t, peer.URL)
	url := hub.URL + "/m/pirc/api/project-files?id=s.jsonl&file=remote-only.txt"
	res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, url, nil))
	if res.StatusCode != http.StatusOK || !strings.Contains(string(body), `"path":"remote-only.txt"`) {
		t.Fatalf("GET status=%d body=%s", res.StatusCode, body)
	}
	var preview files.Preview
	if err := json.Unmarshal([]byte(body), &preview); err != nil || preview.Revision == "" {
		t.Fatalf("preview: %s, %v", body, err)
	}
	put := func() *http.Request {
		req := browserRequest(t, t.Context(), http.MethodPut, url, strings.NewReader("changed"))
		req.Header.Set("Content-Type", "text/plain; charset=utf-8")
		req.Header.Set("If-Match", `"`+preview.Revision+`"`)
		return req
	}
	foreign := put()
	foreign.Header.Set("Origin", "https://unrelated.example")
	if res, _ := do(t, foreign); res.StatusCode != http.StatusForbidden {
		t.Fatalf("foreign PUT status=%d", res.StatusCode)
	}
	res, body = do(t, put())
	if res.StatusCode != http.StatusOK {
		t.Fatalf("PUT status=%d body=%s", res.StatusCode, body)
	}
	if res, _ := do(t, put()); res.StatusCode != http.StatusPreconditionFailed {
		t.Fatalf("stale PUT status=%d", res.StatusCode)
	}
	if got, err := os.ReadFile(filepath.Join(cwd, "remote-only.txt")); err != nil || string(got) != "changed" {
		t.Fatalf("remote file=%q err=%v", got, err)
	}
	res, _ = do(t, browserRequest(t, t.Context(), http.MethodPost, url, nil))
	if res.StatusCode != http.StatusForbidden {
		t.Fatalf("POST status=%d", res.StatusCode)
	}
}

func TestProjectFilesEditSwitchAndPreconditions(t *testing.T) {
	s, cwd := newFilesTestServer(t, "notes.txt", ".env")
	s.db = newSettingsTestDB(t)
	const url = "/api/project-files?id=s.jsonl&file="
	file := files.Preview{}
	get := httptest.NewRecorder()
	s.handleProjectFiles(get, httptest.NewRequest(http.MethodGet, url+"notes.txt", nil))
	if err := json.Unmarshal(get.Body.Bytes(), &file); err != nil || file.Revision == "" {
		t.Fatalf("preview=%s err=%v", get.Body, err)
	}
	put := func(path, match, data string) int {
		w := httptest.NewRecorder()
		r := httptest.NewRequest(http.MethodPut, url+path, strings.NewReader(data))
		r.Header.Set("If-Match", match)
		r.Header.Set("Content-Type", "text/plain")
		s.handleProjectFiles(w, r)
		return w.Code
	}
	match := `"` + file.Revision + `"`
	for _, tc := range []struct {
		path, match, data string
		status            int
	}{
		{"notes.txt", "", "draft", http.StatusPreconditionRequired},
		{"notes.txt", "*", "draft", http.StatusPreconditionRequired},
		{"notes.txt", match, strings.Repeat("x", files.MaxPreviewBytes+1), http.StatusRequestEntityTooLarge},
		{".env", match, "draft", http.StatusUnprocessableEntity},
	} {
		if status := put(tc.path, tc.match, tc.data); status != tc.status {
			t.Fatalf("PUT %s status=%d want %d", tc.path, status, tc.status)
		}
	}
	if err := s.storeSetting(settingProjectFilesEdit, "false"); err != nil {
		t.Fatal(err)
	}
	if status := put("notes.txt", match, "draft"); status != http.StatusForbidden {
		t.Fatalf("disabled PUT status=%d", status)
	}
	get = httptest.NewRecorder()
	s.handleProjectFiles(get, httptest.NewRequest(http.MethodGet, url+"notes.txt", nil))
	if get.Code != http.StatusOK || strings.Contains(get.Body.String(), `"revision"`) {
		t.Fatalf("disabled preview=%s, status=%d", get.Body, get.Code)
	}
	if onDisk, err := os.ReadFile(filepath.Join(cwd, "notes.txt")); err != nil || string(onDisk) != "x" {
		t.Fatalf("file=%q err=%v", onDisk, err)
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
