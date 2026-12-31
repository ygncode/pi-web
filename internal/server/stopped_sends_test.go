package server

import (
	"bytes"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"sync"
	"testing"

	"pi-web/internal/workers"
)

func TestStopReachesMessagesStillOnTheirWay(t *testing.T) {
	for _, tc := range []struct {
		name, stopped, sent string
		want                int
	}{
		{"the one it names", "send-1", "send-1", http.StatusConflict},
		{"not a newer one", "send-1", "send-2", http.StatusAccepted},
		{"not one of an older page", "", "", http.StatusAccepted},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s, id := newQueueServer(t)
			s.agentDir = s.sessionsDir
			s.lastKnown = map[string]struct{}{}
			s.chatSender = &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateIdle}}
			stop := httptest.NewRecorder()
			s.handleCancelChat(stop, httptest.NewRequest(http.MethodPost, "/api/chat/cancel?id="+id+"&takeSteers=1&unanswered="+tc.stopped, nil))
			if stop.Code != http.StatusOK {
				t.Fatalf("stop = %d %s", stop.Code, stop.Body)
			}

			var body bytes.Buffer
			form := multipart.NewWriter(&body)
			_ = form.WriteField("message", "hello")
			_ = form.WriteField("sendId", tc.sent)
			_ = form.Close()
			req := httptest.NewRequest(http.MethodPost, "/api/chat?id="+id, &body)
			req.Header.Set("Content-Type", form.FormDataContentType())
			w := httptest.NewRecorder()
			s.handleChat(w, req)
			s.wg.Wait()
			if w.Code != tc.want {
				t.Fatalf("message = %d %s, want %d", w.Code, w.Body, tc.want)
			}
			if tc.want == http.StatusConflict && !strings.Contains(w.Body.String(), `"stopped":true`) {
				t.Fatalf("body = %s", w.Body)
			}
		})
	}
}

func TestStopReachesCommandsStillOnTheirWay(t *testing.T) {
	c := newCompactServer(t)
	stop := func(id string) {
		t.Helper()
		if code, got := c.post(t, "/api/chat/cancel?unanswered="+id, ""); code != http.StatusOK {
			t.Fatalf("stop = %d %v", code, got)
		}
	}
	stop("one")
	if code, got := c.post(t, "/api/bash", `{"id":"one","command":"rm -r build"}`); code != http.StatusConflict || got["stopped"] != true {
		t.Fatalf("stopped command = %d %v", code, got)
	}
	stop("compact-one")
	if code, got := c.post(t, "/api/compact", `{"id":"compact-one"}`); code != http.StatusConflict || got["stopped"] != true {
		t.Fatalf("stopped compaction = %d %v", code, got)
	}
	if status := c.chatSender.Status(c.id); status.State == workers.WorkerStateRunning {
		t.Fatalf("status = %+v", status)
	}
	if code, got := c.post(t, "/api/bash", `{"id":"two","command":"ls"}`); code != http.StatusAccepted {
		t.Fatalf("newer command = %d %v", code, got)
	}
	eventually(t, "only the newer one runs", func() bool { return reflect.DeepEqual(c.pi.seenCommands(), []string{"ls"}) })
	stop("two")
	eventually(t, "the session is idle", func() bool { return c.chatSender.Status(c.id).State == workers.WorkerStateIdle })
	if ran := c.pi.seenCompactions(); len(ran) != 0 {
		t.Fatalf("compacted %v", ran)
	}
}

func TestACommandAndItsStopAtTheSameMoment(t *testing.T) {
	c := newCompactServer(t)
	for i := range 50 {
		id := fmt.Sprintf("command-%d", i)
		var both sync.WaitGroup
		both.Go(func() { c.post(t, "/api/bash", fmt.Sprintf(`{"id":%q,"command":"sleep"}`, id)) })
		both.Go(func() { c.post(t, "/api/chat/cancel?unanswered="+id, "") })
		both.Wait()
		eventually(t, "the session is idle", func() bool { return c.chatSender.Status(c.id).State == workers.WorkerStateIdle })
	}
}

func TestStopReachesACompactMessageAndOneForTheQueue(t *testing.T) {
	c := newCompactServer(t)
	c.stoppedSends.add([]string{"compact", "queued"})
	send := func(id, message string) *httptest.ResponseRecorder {
		t.Helper()
		var body bytes.Buffer
		form := multipart.NewWriter(&body)
		_ = form.WriteField("message", message)
		_ = form.WriteField("sendId", id)
		_ = form.Close()
		req := httptest.NewRequest(http.MethodPost, "/api/chat?id="+c.id, &body)
		req.Header.Set("Content-Type", form.FormDataContentType())
		w := httptest.NewRecorder()
		c.handleChat(w, req)
		return w
	}
	if w := send("compact", "/compact"); w.Code != http.StatusConflict || len(c.pi.seenCompactions()) != 0 {
		t.Fatalf("stopped /compact = %d %s", w.Code, w.Body)
	}
	if code, _ := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("compact = %d", code)
	}
	c.waitCompacting(t)
	if w := send("queued", "hello"); w.Code != http.StatusConflict {
		t.Fatalf("stopped message behind a compaction = %d %s", w.Code, w.Body)
	}
	queue, err := c.chatQueue.List(c.id)
	if err != nil || len(queue.Items) != 0 {
		t.Fatalf("queue = %+v, %v", queue, err)
	}
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
}

func TestWorkerStatusSaysWhichMessagesArrived(t *testing.T) {
	s := &Server{sessionsDir: t.TempDir()}
	s.stoppedSends.noteArrived("one")
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, httptest.NewRequest(http.MethodGet, "/api/worker-status?id=a.jsonl&send=one&send=two", nil))
	if !strings.Contains(w.Body.String(), `"arrived":["one"]`) {
		t.Fatalf("status = %s", w.Body)
	}
	// Not left out: that would mean an older server.
	w = httptest.NewRecorder()
	s.handleWorkerStatus(w, httptest.NewRequest(http.MethodGet, "/api/worker-status?id=a.jsonl&send=two", nil))
	if !strings.Contains(w.Body.String(), `"arrived":[]`) {
		t.Fatalf("status = %s", w.Body)
	}
}

func TestWorkerStatusSaysWhichCommandsArrived(t *testing.T) {
	c := newCompactServer(t)
	if code, got := c.post(t, "/api/bash", `{"id":"command","command":"ls"}`); code != http.StatusAccepted {
		t.Fatalf("command = %d %v", code, got)
	}
	c.post(t, "/api/chat/cancel", "")
	eventually(t, "the session is idle", func() bool { return c.chatSender.Status(c.id).State == workers.WorkerStateIdle })
	if code, got := c.post(t, "/api/compact", `{"id":"compaction"}`); code != http.StatusAccepted {
		t.Fatalf("compact = %d %v", code, got)
	}
	if got := c.stoppedSends.arrivedOf([]string{"command", "compaction", "other"}); !reflect.DeepEqual(got, []string{"command", "compaction"}) {
		t.Fatalf("arrived = %v", got)
	}
	c.waitCompacting(t)
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
}
