package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/files"
)

// The website may look at files, not change them. A hub may do both.
func TestTheWebsiteCannotChangeFiles(t *testing.T) {
	for _, fromWebsite := range []bool{true, false} {
		s, cwd := newFilesTestServer(t, "save.txt", "delete.txt", "rename.txt")
		s.db = newSettingsTestDB(t)
		send := func(handler http.HandlerFunc, method, query, body, revision string) *httptest.ResponseRecorder {
			r := httptest.NewRequest(method, "/?id=s.jsonl"+query, strings.NewReader(body))
			if revision != "" {
				r.Header.Set("Content-Type", "text/plain")
				r.Header.Set("If-Match", `"`+revision+`"`)
			}
			if fromWebsite {
				r = r.WithContext(auth.WithRemoteLine(r.Context(), "website:test"))
			}
			w := httptest.NewRecorder()
			handler(w, r)
			return w
		}
		status := http.StatusOK
		if fromWebsite {
			status = http.StatusForbidden
		}
		check := func(step string, w *httptest.ResponseRecorder) {
			t.Helper()
			if w.Code != status {
				t.Errorf("website %v, %s: %d %s", fromWebsite, step, w.Code, w.Body)
			}
		}

		var shown files.Preview
		w := send(s.handleProjectFiles, http.MethodGet, "&file=save.txt", "", "")
		if err := json.Unmarshal(w.Body.Bytes(), &shown); err != nil || shown.Content != "x" || (shown.Revision == "") != fromWebsite {
			t.Errorf("website %v, preview: %s, %v", fromWebsite, w.Body, err)
		}
		preview, err := files.PreviewFile(cwd, "save.txt")
		if err != nil {
			t.Fatal(err)
		}
		check("save", send(s.handleProjectFiles, http.MethodPut, "&file=save.txt", "new", preview.Revision))
		check("look at an entry", send(s.handleProjectFileActions, http.MethodGet, "&path=delete.txt", "", ""))
		for _, action := range []files.ProjectAction{
			{Action: "create-file", Path: ".", Name: "new.txt"},
			{Action: "create-folder", Path: ".", Name: "new"},
			{Action: "rename", Path: "rename.txt", Name: "renamed.txt"},
			{Action: "delete", Path: "delete.txt"},
		} {
			if action.Path != "." {
				entry, err := files.ProjectEntryInfo(cwd, action.Path)
				if err != nil {
					t.Fatal(err)
				}
				action.Revision = entry.Revision
			}
			body, err := json.Marshal(action)
			if err != nil {
				t.Fatal(err)
			}
			check(action.Action, send(s.handleProjectFileActions, http.MethodPost, "", string(body), ""))
		}
		for name, before := range map[string]bool{"delete.txt": true, "rename.txt": true, "new.txt": false, "new": false, "renamed.txt": false} {
			if _, err := os.Stat(filepath.Join(cwd, name)); (err == nil) != (before == fromWebsite) {
				t.Errorf("website %v: %s: %v", fromWebsite, name, err)
			}
		}
	}
}
