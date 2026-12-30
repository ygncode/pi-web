package server

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestProjectFileActionsOnOwningMachine(t *testing.T) {
	remote, cwd := newFilesTestServer(t, "keep.txt")
	remote.db = newSettingsTestDB(t)
	peer := httptest.NewServer(http.HandlerFunc(remote.handleProjectFileActions))
	defer peer.Close()
	_, hub := startHub(t, peer.URL)
	url := hub.URL + "/m/pirc/api/project-file-actions?id=s.jsonl"
	res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, url+"&path=.", nil))
	if res.StatusCode != http.StatusOK || !strings.Contains(body, `"isDir":true`) {
		t.Fatalf("root=%d %s", res.StatusCode, body)
	}
	post := func(name string) *http.Request {
		r := browserRequest(t, t.Context(), http.MethodPost, url, strings.NewReader(`{"action":"create-file","path":".","name":"`+name+`"}`))
		r.Header.Set("Content-Type", "application/json")
		return r
	}
	foreign := post("foreign.txt")
	foreign.Header.Set("Origin", "https://unrelated.example")
	if res, _ := do(t, foreign); res.StatusCode != http.StatusForbidden {
		t.Fatalf("cross-origin response=%d", res.StatusCode)
	}
	put := browserRequest(t, t.Context(), http.MethodPut, url, nil)
	if res, _ := do(t, put); res.StatusCode != http.StatusForbidden {
		t.Fatalf("PUT response=%d", res.StatusCode)
	}
	if res, body := do(t, post("new.txt")); res.StatusCode != http.StatusOK || !strings.Contains(body, `"path":"new.txt"`) {
		t.Fatalf("create=%d %s", res.StatusCode, body)
	}
	if res, body := do(t, post("keep.txt")); res.StatusCode != http.StatusConflict || !strings.Contains(body, `"code":"exists"`) {
		t.Fatalf("collision=%d %s", res.StatusCode, body)
	}
	if err := remote.storeSetting(settingProjectFilesEdit, "false"); err != nil {
		t.Fatal(err)
	}
	if res, _ := do(t, post("off.txt")); res.StatusCode != http.StatusForbidden {
		t.Fatalf("disabled POST response=%d", res.StatusCode)
	}
	if res, _ := do(t, browserRequest(t, t.Context(), http.MethodGet, url+"&path=.", nil)); res.StatusCode != http.StatusForbidden {
		t.Fatalf("disabled GET response=%d", res.StatusCode)
	}
	for _, name := range []string{"foreign.txt", "off.txt"} {
		if _, err := os.Stat(filepath.Join(cwd, name)); !os.IsNotExist(err) {
			t.Fatalf("%s unexpectedly exists: %v", name, err)
		}
	}
	if got, err := os.ReadFile(filepath.Join(cwd, "keep.txt")); err != nil || string(got) != "x" {
		t.Fatalf("keep.txt=%q, %v", got, err)
	}
}
