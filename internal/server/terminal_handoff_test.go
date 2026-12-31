package server

import (
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chatqueue"
	"pi-web/internal/rpc"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

func TestBroadcastRunEventSendsNamedSSEToSessionOnly(t *testing.T) {
	s, err := New(Deps{AgentDir: t.TempDir()})
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	defer s.Shutdown()
	session := s.addClient("a.jsonl")
	defer s.removeClient(session)
	global := s.addClient(globalSessID)
	defer s.removeClient(global)

	s.BroadcastRunEvent("a.jsonl", rpc.RunEvent{State: rpc.RunStateRunning, Tool: "bash"})

	select {
	case msg := <-session.ch:
		want := "event: run\ndata: {\"state\":\"running\",\"tool\":\"bash\"}"
		if msg != want {
			t.Fatalf("msg = %q, want %q", msg, want)
		}
	default:
		t.Fatal("expected run broadcast on the session topic")
	}
	select {
	case msg := <-global.ch:
		t.Fatalf("global topic received run event: %q", msg)
	default:
	}
}

func multipartChat(t *testing.T, message string, withImage bool) (*bytes.Buffer, string) {
	t.Helper()
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)
	_ = mw.WriteField("message", message)
	if withImage {
		header := make(map[string][]string)
		header["Content-Disposition"] = []string{`form-data; name="images"; filename="a.png"`}
		header["Content-Type"] = []string{"image/png"}
		part, err := mw.CreatePart(header)
		if err != nil {
			t.Fatal(err)
		}
		// Minimal PNG signature so the image type check accepts it.
		_, _ = part.Write([]byte("\x89PNG\r\n\x1a\n0000"))
	}
	_ = mw.Close()
	return &body, mw.FormDataContentType()
}

func TestHandleChatWhileTerminalRuns(t *testing.T) {
	for _, tc := range []struct {
		name         string
		terminalRuns bool
		piWebRuns    bool
		withImage    bool
		wantCode     int
		wantQueued   int
		wantImages   int
		wantSent     bool
		wantExternal bool
	}{
		{name: "idle session sends directly", wantCode: http.StatusAccepted, wantSent: true},
		{name: "terminal run queues the message", terminalRuns: true, wantCode: http.StatusAccepted, wantQueued: 1, wantExternal: true},
		{name: "terminal run queues images with the message", terminalRuns: true, withImage: true, wantCode: http.StatusAccepted, wantQueued: 1, wantImages: 1, wantExternal: true},
		{name: "pi-web's own run still steers", terminalRuns: true, piWebRuns: true, wantCode: http.StatusAccepted, wantSent: true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			root := t.TempDir()
			writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
			if tc.terminalRuns {
				writeRunningStatusFile(t, root, "session.jsonl")
			}
			sender := &fakeSender{sendCh: make(chan struct{}, 1)}
			if tc.piWebRuns {
				sender.status = workers.WorkerStatus{State: workers.WorkerStateRunning}
			}
			db := newQueueTestDB(t)
			s := &Server{agentDir: root, sessionsDir: root, chatSender: sender, db: db, chatQueue: chatqueue.NewStore(db)}
			body, contentType := multipartChat(t, "from the web", tc.withImage)
			req := httptest.NewRequest(http.MethodPost, "/api/chat?id=session.jsonl", body)
			req.Header.Set("Content-Type", contentType)
			w := httptest.NewRecorder()

			s.handleChat(w, req)

			if w.Code != tc.wantCode {
				t.Fatalf("status = %d, want %d; body = %s", w.Code, tc.wantCode, w.Body.String())
			}
			var got map[string]any
			_ = json.Unmarshal(w.Body.Bytes(), &got)
			if (got["external"] == true) != tc.wantExternal {
				t.Fatalf("external = %v, want %v; body = %s", got["external"], tc.wantExternal, w.Body.String())
			}
			snap, err := s.chatQueue.List("session.jsonl")
			if err != nil {
				t.Fatal(err)
			}
			if len(snap.Items) != tc.wantQueued {
				t.Fatalf("queued items = %d, want %d", len(snap.Items), tc.wantQueued)
			}
			if tc.wantQueued > 0 && snap.Items[0].Message != "from the web" {
				t.Fatalf("queued message = %q", snap.Items[0].Message)
			}
			if tc.wantQueued > 0 && snap.Items[0].ImageCount != tc.wantImages {
				t.Fatalf("queued imageCount = %d, want %d", snap.Items[0].ImageCount, tc.wantImages)
			}
			if tc.wantImages > 0 {
				// The drainer pops it with its images once the terminal run ends.
				taken, ok, err := s.chatQueue.Take("session.jsonl", snap.Items[0].Position)
				if err != nil || !ok || len(taken.Images) != tc.wantImages || taken.Images[0].MimeType != "image/png" {
					t.Fatalf("take = %+v ok=%v err=%v", taken.Images, ok, err)
				}
			}
			select {
			case <-sender.sendCh:
				if !tc.wantSent {
					t.Fatal("message was sent to the worker during a terminal run")
				}
			case <-time.After(150 * time.Millisecond):
				if tc.wantSent {
					t.Fatal("message was not sent")
				}
			}
		})
	}
}

func TestDrainerWaitsForTerminalRun(t *testing.T) {
	fake := &fakeSender{sendCh: make(chan struct{}, 1)}
	s, d, id := newDrainerServer(t, fake)
	s.agentDir = t.TempDir()
	statusFile := writeRunningStatusFile(t, s.agentDir, id)
	if _, err := s.chatQueue.Add(id, "after the terminal", "after the terminal", nil, ""); err != nil {
		t.Fatal(err)
	}

	d.drainSession(id)
	select {
	case <-fake.sendCh:
		t.Fatal("drainer dispatched while a terminal run was active")
	case <-time.After(150 * time.Millisecond):
	}

	// The terminal's session-status extension marks the run idle.
	data, err := os.ReadFile(statusFile)
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(statusFile, []byte(strings.Replace(string(data), `"running"`, `"idle"`, 1)), 0o644); err != nil {
		t.Fatal(err)
	}
	d.drainSession(id)
	select {
	case <-fake.sendCh:
	case <-time.After(2 * time.Second):
		t.Fatal("drainer did not dispatch after the terminal run ended")
	}
	if _, _, req := fake.sentInfo(); req.Message != "after the terminal" {
		t.Fatalf("sent %q", req.Message)
	}
}

// pi-web's own rename/label/auto-title appends bump the session file's mtime.
// Within recentSessionActivityWindow that used to look like another process
// running the session (the running indicator lit up, and an early version of
// the terminal queue parked web messages behind it).
func TestOwnWritesDoNotLookLikeAnExternalRun(t *testing.T) {
	for _, tc := range []struct {
		name         string
		write        func(t *testing.T, s *Server, path string)
		wantExternal bool
	}{
		{
			name: "rename via the API",
			write: func(t *testing.T, s *Server, path string) {
				req := httptest.NewRequest(http.MethodPost, "/api/rename-session?id=session.jsonl", strings.NewReader(`{"name":"Renamed"}`))
				w := httptest.NewRecorder()
				s.handleRenameSession(w, req)
				if w.Code != http.StatusOK {
					t.Fatalf("rename: %d %s", w.Code, w.Body.String())
				}
			},
		},
		{
			name: "label via the API",
			write: func(t *testing.T, s *Server, path string) {
				req := httptest.NewRequest(http.MethodPost, "/api/label-session?id=session.jsonl", strings.NewReader(`{"entryId":"aaaaaaaa","label":"star"}`))
				w := httptest.NewRecorder()
				s.handleLabelSessionEntry(w, req)
				if w.Code != http.StatusOK {
					t.Fatalf("label: %d %s", w.Code, w.Body.String())
				}
			},
		},
		{
			name: "auto-title",
			write: func(t *testing.T, s *Server, path string) {
				if err := sessions.AutoTitleSession(path, "Auto Title", time.Now); err != nil {
					t.Fatal(err)
				}
				s.noteOwnWrite("session.jsonl", path)
				// The watcher then records the same modtime.
				info, _ := os.Stat(path)
				s.recordModTime("session.jsonl", info.ModTime(), info.Size())
			},
		},
		{
			name: "auto-title that the watcher has not seen yet",
			write: func(t *testing.T, s *Server, path string) {
				// As after a fork or clone, whose file is pi-web's own write too.
				s.noteOwnWrite("session.jsonl", path)
				if err := sessions.AutoTitleSession(path, "Auto Title", time.Now); err != nil {
					t.Fatal(err)
				}
				later := time.Now().Add(time.Second)
				if err := os.Chtimes(path, later, later); err != nil {
					t.Fatal(err)
				}
				s.noteOwnWrite("session.jsonl", path)
			},
		},
		{
			name: "the same in one modtime tick",
			write: func(t *testing.T, s *Server, path string) {
				s.noteOwnWrite("session.jsonl", path)
				info, _ := os.Stat(path)
				if err := sessions.AutoTitleSession(path, "Auto Title", time.Now); err != nil {
					t.Fatal(err)
				}
				if err := os.Chtimes(path, info.ModTime(), info.ModTime()); err != nil {
					t.Fatal(err)
				}
				s.noteOwnWrite("session.jsonl", path)
			},
		},
		{
			name: "another process appending still counts as running",
			write: func(t *testing.T, s *Server, path string) {
				s.noteOwnWrite("session.jsonl", path)
				time.Sleep(10 * time.Millisecond)
				f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
				if err != nil {
					t.Fatal(err)
				}
				_, _ = f.WriteString(`{"type":"message","id":"term0001","parentId":"aaaaaaaa"}` + "\n")
				_ = f.Close()
				info, _ := os.Stat(path)
				s.recordModTime("session.jsonl", info.ModTime(), info.Size())
			},
			wantExternal: true,
		},
		{
			name: "another process appending in the same modtime tick still counts",
			write: func(t *testing.T, s *Server, path string) {
				s.noteOwnWrite("session.jsonl", path)
				info, _ := os.Stat(path)
				f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
				if err != nil {
					t.Fatal(err)
				}
				_, _ = f.WriteString(`{"type":"message","id":"term0002","parentId":"aaaaaaaa"}` + "\n")
				_ = f.Close()
				// Coarse timestamps: the append keeps pi-web's modtime.
				if err := os.Chtimes(path, info.ModTime(), info.ModTime()); err != nil {
					t.Fatal(err)
				}
				grown, _ := os.Stat(path)
				s.recordModTime("session.jsonl", grown.ModTime(), grown.Size())
			},
			wantExternal: true,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			root := t.TempDir()
			path := writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
			sender := &fakeSender{sendCh: make(chan struct{}, 1)}
			// Activity counts for recentSessionActivityWindow only. The clock stands
			// still so that a slow computer does not pass it before the check.
			started := time.Now()
			s, err := New(Deps{AgentDir: root, SessionsDir: root, ChatSender: sender, DisableBackgroundJobs: true, Now: func() time.Time { return started }})
			if err != nil {
				t.Fatalf("New: %v", err)
			}
			defer s.Shutdown()
			// The session is already known to the watcher, as in a running server.
			info, _ := os.Stat(path)
			s.recordModTime("session.jsonl", info.ModTime(), info.Size())

			tc.write(t, s, path)

			// The running indicator must not flash for pi-web's own append,
			// but must for another writer's.
			if got := s.hasRecentSessionActivity("session.jsonl"); got != tc.wantExternal {
				t.Fatalf("hasRecentSessionActivity = %v, want %v", got, tc.wantExternal)
			}
			// File activity alone never queues a web message: only a terminal's
			// session-status heartbeat means "running in a terminal".
			body, contentType := multipartChat(t, "right after", false)
			req := httptest.NewRequest(http.MethodPost, "/api/chat?id=session.jsonl", body)
			req.Header.Set("Content-Type", contentType)
			w := httptest.NewRecorder()
			s.handleChat(w, req)
			snap, _ := s.chatQueue.List("session.jsonl")
			if len(snap.Items) != 0 {
				t.Fatalf("queued behind file activity alone (body %s)", w.Body.String())
			}
		})
	}
}

// A session file that was just written or copied in (not by a terminal pi)
// shows as running for a moment through the activity fallback. The first web
// message must still be sent, not parked behind a terminal run that does not
// exist: that run would never end, so nothing would send it.
func TestHandleChatSendsDespiteRecentFileActivity(t *testing.T) {
	root := t.TempDir()
	path := writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
	sender := &fakeSender{sendCh: make(chan struct{}, 1)}
	s, err := New(Deps{AgentDir: root, SessionsDir: root, ChatSender: sender, DisableBackgroundJobs: true})
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	defer s.Shutdown()
	info, _ := os.Stat(path)
	s.recordModTime("session.jsonl", info.ModTime().Add(-time.Second), info.Size()-1)
	s.recordModTime("session.jsonl", time.Now(), info.Size())
	if !s.computeRunningStatus("session.jsonl") {
		t.Fatal("setup: expected the activity fallback to report running")
	}

	body, contentType := multipartChat(t, "first message", false)
	req := httptest.NewRequest(http.MethodPost, "/api/chat?id=session.jsonl", body)
	req.Header.Set("Content-Type", contentType)
	w := httptest.NewRecorder()
	s.handleChat(w, req)

	select {
	case <-sender.sendCh:
	case <-time.After(2 * time.Second):
		t.Fatalf("message was not sent (body %s)", w.Body.String())
	}
}

// The terminal's session-status extension rewrites its file in place every few
// seconds (truncate, then write). A read that lands in between sees an empty or
// partial file; that must not count as "the terminal stopped", or the drainer
// sends a queued web message into the middle of the terminal run and the
// session branches. It was seen once in five real pi/tmux handoff runs.
func TestTornStatusFileKeepsTheTerminalRunning(t *testing.T) {
	for _, torn := range []struct {
		name string
		data string
	}{
		{"empty (truncated, not yet written)", ""},
		{"half written", `{"state":"runn`},
		{"not json", "\x00\x00"},
	} {
		t.Run(torn.name, func(t *testing.T) {
			root := t.TempDir()
			writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
			statusPath := writeRunningStatusFile(t, root, "session.jsonl")
			s := &Server{agentDir: root, sessionsDir: root, chatSender: &fakeSender{}}

			if !s.runsOutsidePiWeb("session.jsonl") {
				t.Fatal("a fresh running status must count as a terminal run")
			}
			if err := os.WriteFile(statusPath, []byte(torn.data), 0o644); err != nil {
				t.Fatal(err)
			}
			if !s.runsOutsidePiWeb("session.jsonl") {
				t.Fatal("a torn status file read mid-rewrite must keep the last reading (running)")
			}
		})
	}
}

func TestTornStatusFileDoesNotInventARun(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
	statusPath := writeRunningStatusFile(t, root, "session.jsonl")
	if err := os.WriteFile(statusPath, []byte(`{"state":"runn`), 0o644); err != nil {
		t.Fatal(err)
	}
	s := &Server{agentDir: root, sessionsDir: root, chatSender: &fakeSender{}}
	// Never saw a complete reading, so there is nothing to keep.
	if s.runsOutsidePiWeb("session.jsonl") {
		t.Fatal("a torn file with no earlier complete reading must not count as running")
	}
}

func TestLastStatusReadingStillExpires(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
	statusDir := filepath.Join(root, "session-status")
	if err := os.MkdirAll(statusDir, 0o755); err != nil {
		t.Fatal(err)
	}
	stale, _ := json.Marshal(map[string]any{
		"state":     "running",
		"updatedAt": time.Now().Add(-2 * sessionStatusTTL).UTC().Format(time.RFC3339),
	})
	statusPath := filepath.Join(statusDir, "session.jsonl")
	if err := os.WriteFile(statusPath, stale, 0o644); err != nil {
		t.Fatal(err)
	}
	s := &Server{agentDir: root, sessionsDir: root, chatSender: &fakeSender{}}
	_ = s.runsOutsidePiWeb("session.jsonl") // records the (stale) complete reading
	if err := os.WriteFile(statusPath, nil, 0o644); err != nil {
		t.Fatal(err)
	}
	if s.runsOutsidePiWeb("session.jsonl") {
		t.Fatal("a kept reading older than the TTL must not keep the terminal 'running'")
	}
}
