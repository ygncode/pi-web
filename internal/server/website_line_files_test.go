package server

import (
	"context"
	"encoding/binary"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/files"
	"pi-web/internal/remote"
)

type lineMachine struct {
	*Server
	handler http.Handler
}

func (m lineMachine) Handler() http.Handler { return m.handler }

// lineRequest is a request as the website sends it over the line.
type lineRequest struct {
	method, path, body string
	headers            map[string]string
}

// overTheLine connects s with a website that answers hello with ready, and returns
// what sends a request over that line and gives its status.
func overTheLine(t *testing.T, s *Server, ready string) func(lineRequest) int {
	t.Helper()
	conns := make(chan *websocket.Conn, 1)
	website := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if conn, err := websocket.Accept(w, r, nil); err == nil {
			conns <- conn
			<-r.Context().Done()
		}
	}))
	t.Cleanup(website.Close)
	config := filepath.Join(t.TempDir(), "remote.json")
	if err := remote.SaveConfig(config, remote.Config{URL: website.URL, MachineID: "abcdefghij012345", Key: "prc_abcdefghij012345_kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk"}); err != nil {
		t.Fatal(err)
	}
	s.runEnds = newRunEnds(time.Now) // for "push"
	mux := http.NewServeMux()
	s.Register(mux)
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	done := make(chan struct{})
	go func() {
		remote.NewClient(config, lineMachine{s, mux}, "test").Run(ctx)
		close(done)
	}()
	t.Cleanup(func() { cancel(); <-done })
	var conn *websocket.Conn
	select {
	case conn = <-conns:
	case <-ctx.Done():
		t.Fatal("no line")
	}
	conn.SetReadLimit(1 << 20)
	if err := conn.Write(ctx, websocket.MessageText, []byte(ready)); err != nil {
		t.Fatal(err)
	}
	id := uint32(0)
	return func(request lineRequest) int {
		t.Helper()
		id++
		frame, _ := json.Marshal(map[string]any{"t": "req", "id": id, "method": request.method, "path": request.path, "headers": request.headers, "body": request.body != ""})
		if err := conn.Write(ctx, websocket.MessageText, frame); err != nil {
			t.Fatal(err)
		}
		if request.body != "" {
			chunk := append(binary.BigEndian.AppendUint32(nil, id), request.body...)
			end, _ := json.Marshal(map[string]any{"t": "end", "id": id})
			if err := conn.Write(ctx, websocket.MessageBinary, chunk); err != nil {
				t.Fatal(err)
			}
			if err := conn.Write(ctx, websocket.MessageText, end); err != nil {
				t.Fatal(err)
			}
		}
		for {
			kind, data, err := conn.Read(ctx)
			if err != nil {
				t.Fatal(err)
			}
			if kind != websocket.MessageText {
				continue
			}
			var frames []struct {
				T      string `json:"t"`
				ID     uint32 `json:"id"`
				Status int    `json:"status"`
			}
			if data[0] != '[' {
				data = append(append([]byte("["), data...), ']')
			}
			if err := json.Unmarshal(data, &frames); err != nil {
				t.Fatal(err)
			}
			for _, frame := range frames {
				if frame.ID == id && (frame.T == "res" || frame.T == "fail") {
					return frame.Status
				}
			}
		}
	}
}

// A release of pi-web alone must not let the website that is online change files: it
// already has Manage and passes on its requests. Only a website that says so in
// ready may.
func TestOnlyAWebsiteThatSaysSoMayChangeFilesOverTheLine(t *testing.T) {
	for name, tc := range map[string]struct {
		ready string
		may   bool
	}{
		"the website of today":   {`{"t":"ready","v":1,"push":true}`, false},
		"a website that says no": {`{"t":"ready","v":1,"push":true,"files":false}`, false},
		"a website that can":     {`{"t":"ready","v":1,"push":true,"files":true}`, true},
	} {
		t.Run(name, func(t *testing.T) {
			s, cwd := newFilesTestServer(t, "save.txt", "delete.txt", "rename.txt")
			s.db = newSettingsTestDB(t)
			send := overTheLine(t, s, tc.ready)
			preview, err := files.PreviewFile(cwd, "save.txt")
			if err != nil {
				t.Fatal(err)
			}
			revision := func(rel string) string {
				entry, err := files.ProjectEntryInfo(cwd, rel)
				if err != nil {
					t.Fatal(err)
				}
				return entry.Revision
			}
			action := func(body string) lineRequest {
				return lineRequest{"POST", "/api/project-file-actions?id=s.jsonl", body, map[string]string{"Content-Type": "application/json"}}
			}
			want := http.StatusForbidden
			if tc.may {
				want = http.StatusOK
			}
			for step, request := range map[string]lineRequest{
				"look at an entry": {"GET", "/api/project-file-actions?id=s.jsonl&path=save.txt", "", nil},
				"save":             {"PUT", "/api/project-files?id=s.jsonl&file=save.txt", "new", map[string]string{"Content-Type": "text/plain", "If-Match": `"` + preview.Revision + `"`}},
				"create a file":    action(`{"action":"create-file","path":".","name":"new.txt"}`),
				"create a folder":  action(`{"action":"create-folder","path":".","name":"new"}`),
				"rename":           action(`{"action":"rename","path":"rename.txt","name":"renamed.txt","revision":"` + revision("rename.txt") + `"}`),
				"delete":           action(`{"action":"delete","path":"delete.txt","revision":"` + revision("delete.txt") + `"}`),
			} {
				if got := send(request); got != want {
					t.Errorf("%s: %d, want %d", step, got, want)
				}
			}
			if got := send(lineRequest{"GET", "/api/project-files?id=s.jsonl&file=rename.txt", "", nil}); !tc.may && got != http.StatusOK {
				t.Errorf("looking at a file: %d", got)
			}
			text, err := os.ReadFile(filepath.Join(cwd, "save.txt"))
			if err != nil || (string(text) == "new") != tc.may {
				t.Errorf("save.txt = %q, %v", text, err)
			}
			for file, before := range map[string]bool{"delete.txt": true, "rename.txt": true, "renamed.txt": false, "new.txt": false, "new": false} {
				if _, err := os.Stat(filepath.Join(cwd, file)); (err == nil) != (before != tc.may) {
					t.Errorf("%s: %v", file, err)
				}
			}
		})
	}
}

// Switched off on this computer stays off, also for a website that can change files.
func TestTheWebsiteCannotSwitchFilesOnAgain(t *testing.T) {
	s, cwd := newFilesTestServer(t, "delete.txt")
	s.db = newSettingsTestDB(t)
	if err := s.storeSetting(settingProjectFilesEdit, "false"); err != nil {
		t.Fatal(err)
	}
	send := overTheLine(t, s, `{"t":"ready","v":1,"files":true}`)
	json := map[string]string{"Content-Type": "application/json"}
	on := `{"settings":{"` + settingProjectFilesEdit + `":"true","` + settingAutoTitleEnabled + `":"false"}}`
	for _, body := range []string{on, `{"repeat":` + on + `}`} {
		if got := send(lineRequest{"POST", "/api/settings", body, json}); got != http.StatusForbidden {
			t.Errorf("%s: %d", body, got)
		}
	}
	if s.getSetting(settingProjectFilesEdit, "") != "false" || s.getSetting(settingAutoTitleEnabled, "") == "false" {
		t.Error("a refused request changed a setting")
	}
	entry, err := files.ProjectEntryInfo(cwd, "delete.txt")
	if err != nil {
		t.Fatal(err)
	}
	if got := send(lineRequest{"POST", "/api/project-file-actions?id=s.jsonl", `{"action":"delete","path":"delete.txt","revision":"` + entry.Revision + `"}`, json}); got != http.StatusForbidden {
		t.Errorf("delete: %d", got)
	}
	if _, err := os.Stat(filepath.Join(cwd, "delete.txt")); err != nil {
		t.Error(err)
	}
	if got := send(lineRequest{"POST", "/api/settings", `{"settings":{"` + settingAutoTitleEnabled + `":"false"}}`, json}); got != http.StatusOK {
		t.Errorf("another setting: %d", got)
	}
}
