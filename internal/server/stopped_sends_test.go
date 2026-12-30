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
