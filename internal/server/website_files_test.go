package server

import (
	"context"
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

// The website may change files like a page of this pi-web, if it passes on what a
// save needs, and only while the switch of this computer is on.
func TestChangingFilesFromTheWebsite(t *testing.T) {
	home := func(ctx context.Context) context.Context { return ctx }
	oldWebsite := func(ctx context.Context) context.Context { return auth.WithRemoteLine(ctx, "website:test") }
	website := func(ctx context.Context) context.Context { return auth.WithWebsiteFiles(oldWebsite(ctx)) }
	for _, from := range []struct {
		name  string
		mark  func(context.Context) context.Context
		isOff bool
		may   bool
	}{
		{"home", home, false, true}, {"website", website, false, true}, {"older website", oldWebsite, false, false},
		{"home, switched off", home, true, false}, {"website, switched off", website, true, false},
	} {
		s, cwd := newFilesTestServer(t, "save.txt", "delete.txt", "rename.txt")
		s.db = newSettingsTestDB(t)
		if from.isOff {
			if err := s.storeSetting(settingProjectFilesEdit, "false"); err != nil {
				t.Fatal(err)
			}
		}
		send := func(handler http.HandlerFunc, method, query, body, revision string) *httptest.ResponseRecorder {
			r := httptest.NewRequest(method, "/?id=s.jsonl"+query, strings.NewReader(body))
			if revision != "" {
				r.Header.Set("Content-Type", "text/plain")
				r.Header.Set("If-Match", `"`+revision+`"`)
			}
			w := httptest.NewRecorder()
			handler(w, r.WithContext(from.mark(r.Context())))
			return w
		}
		status := http.StatusOK
		if !from.may {
			status = http.StatusForbidden
		}
		check := func(step string, w *httptest.ResponseRecorder) {
			t.Helper()
			if w.Code != status {
				t.Errorf("%s, %s: %d %s", from.name, step, w.Code, w.Body)
			}
		}

		var shown files.Preview
		w := send(s.handleProjectFiles, http.MethodGet, "&file=save.txt", "", "")
		if err := json.Unmarshal(w.Body.Bytes(), &shown); err != nil || shown.Content != "x" || (shown.Revision != "") != from.may {
			t.Errorf("%s, preview: %s, %v", from.name, w.Body, err)
		}
		if saves := strings.Contains(w.Body.String(), `"websiteSaves":true`); saves != (from.name == "website") {
			t.Errorf("%s: websiteSaves is %v", from.name, saves)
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
			if _, err := os.Stat(filepath.Join(cwd, name)); (err == nil) != (before != from.may) {
				t.Errorf("%s: %s: %v", from.name, name, err)
			}
		}
	}
}

func TestTheWebsiteGetsTheSameRefusals(t *testing.T) {
	s, cwd := newFilesTestServer(t, "a.txt", ".env", "full/inside.txt")
	s.db = newSettingsTestDB(t)
	send := func(handler http.HandlerFunc, method, query, body, revision string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(method, "/?id=s.jsonl"+query, strings.NewReader(body))
		r.Header.Set("Content-Type", "text/plain")
		if revision != "" {
			r.Header.Set("If-Match", `"`+revision+`"`)
		} else if method == http.MethodPost {
			r.Header.Set("Content-Type", "application/json")
		}
		if strings.HasSuffix(query, "&short") {
			r.ContentLength++
		}
		w := httptest.NewRecorder()
		handler(w, r.WithContext(auth.WithWebsiteFiles(auth.WithRemoteLine(r.Context(), "website:test"))))
		return w
	}
	preview, err := files.PreviewFile(cwd, "a.txt")
	if err != nil {
		t.Fatal(err)
	}
	full, err := files.ProjectEntryInfo(cwd, "full")
	if err != nil {
		t.Fatal(err)
	}
	stale := strings.Repeat("0", 64)
	for name, tc := range map[string]struct {
		got    *httptest.ResponseRecorder
		status int
	}{
		"save without a revision":   {send(s.handleProjectFiles, http.MethodPut, "&file=a.txt", "new", ""), http.StatusPreconditionRequired},
		"save of an older revision": {send(s.handleProjectFiles, http.MethodPut, "&file=a.txt", "new", stale), http.StatusPreconditionFailed},
		"only a part of the text":   {send(s.handleProjectFiles, http.MethodPut, "&file=a.txt&short", "new", preview.Revision), http.StatusBadRequest},
		"a file with keys":          {send(s.handleProjectFiles, http.MethodPut, "&file=.env", "new", stale), http.StatusUnprocessableEntity},
		"outside the folder":        {send(s.handleProjectFiles, http.MethodPut, "&file=..%2Fx", "new", stale), http.StatusUnprocessableEntity},
		"delete a full folder":      {send(s.handleProjectFileActions, http.MethodPost, "", `{"action":"delete","path":"full","revision":"`+full.Revision+`"}`, ""), http.StatusConflict},
		"delete an older revision":  {send(s.handleProjectFileActions, http.MethodPost, "", `{"action":"delete","path":"a.txt","revision":"`+stale+`"}`, ""), http.StatusPreconditionFailed},
		"delete a file with keys":   {send(s.handleProjectFileActions, http.MethodPost, "", `{"action":"delete","path":".env","revision":"`+stale+`"}`, ""), http.StatusUnprocessableEntity},
	} {
		if tc.got.Code != tc.status {
			t.Errorf("%s: %d %s, want %d", name, tc.got.Code, tc.got.Body, tc.status)
		}
	}
	for _, name := range []string{"a.txt", ".env", "full/inside.txt"} {
		if text, err := os.ReadFile(filepath.Join(cwd, filepath.FromSlash(name))); err != nil || string(text) != "x" {
			t.Errorf("%s = %q, %v", name, text, err)
		}
	}
}
