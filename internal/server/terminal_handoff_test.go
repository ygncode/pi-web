package server

import (
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chatqueue"
	"pi-web/internal/rpc"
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
		wantSent     bool
		wantExternal bool
	}{
		{name: "idle session sends directly", wantCode: http.StatusAccepted, wantSent: true},
		{name: "terminal run queues the message", terminalRuns: true, wantCode: http.StatusAccepted, wantQueued: 1, wantExternal: true},
		{name: "terminal run refuses images", terminalRuns: true, withImage: true, wantCode: http.StatusConflict, wantExternal: true},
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
	if _, err := s.chatQueue.Add(id, "after the terminal", "after the terminal"); err != nil {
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
