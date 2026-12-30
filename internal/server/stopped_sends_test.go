package server

import (
	"bytes"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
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
