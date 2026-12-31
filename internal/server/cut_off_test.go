package server

import (
	"bytes"
	"context"
	"errors"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"reflect"
	"slices"
	"sync"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/chat"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

var (
	respondingStatus = workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m"}
	idleStatus       = workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "m"}
)

// sessionsSender has a status for each session.
type sessionsSender struct {
	*fakeSender
	statuses sync.Map
	onSend   func()
}

func (f *sessionsSender) Status(sessionID string) workers.WorkerStatus {
	if status, ok := f.statuses.Load(sessionID); ok {
		return status.(workers.WorkerStatus)
	}
	return idleStatus
}

func (f *sessionsSender) StartSend(sessionID, _ string, _ chat.Request) (func(context.Context, func(error)) error, error) {
	f.statuses.Store(sessionID, respondingStatus)
	return func(context.Context, func(error)) error { f.onSend(); return nil }, nil
}

// ranServer is a pi-web in which these sessions run, on a folder that others use after it.
func ranServer(t *testing.T, dir string, running ...string) (*Server, *sessionsSender) {
	t.Helper()
	sender := &sessionsSender{fakeSender: &fakeSender{}}
	s, err := New(Deps{AgentDir: dir, SessionsDir: dir, Auth: auth.New(""), Cache: sessions.NewCache(), ChatSender: sender})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	for _, id := range running {
		sender.statuses.Store(id, respondingStatus)
		s.recomputeAndBroadcastStatus(id)
	}
	return s, sender
}

func sessionIDs(entry inboxEntry) []string {
	var ids []string
	for _, session := range entry.Sessions {
		ids = append(ids, session.SessionID)
	}
	slices.Sort(ids)
	return ids
}

// nextInbox starts the pi-web after s and returns what it finds.
func nextInbox(t *testing.T, dir string) (*Server, []inboxEntry) {
	t.Helper()
	next, _ := ranServer(t, dir)
	if err := next.noteCutOffRunsOnce(); err != nil {
		t.Fatal(err)
	}
	return next, inboxOf(t, next)
}

func TestARestartIsOneEntryWithItsSessions(t *testing.T) {
	const finishedLate = `{"type":"message","id":"f1","timestamp":"2999-01-01T00:00:00.000Z","message":{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"Done."}]}}`
	kill := func(s *Server) {}
	stop := func(s *Server) { s.NoteStopSignal(); s.Shutdown() }
	for _, tt := range []struct {
		name string
		end  func(*Server)
		kind string
		how  string
	}{
		{"killed", kill, inboxCutOff, endedUnknown},
		{"stopped from outside", stop, inboxCutOff, endedBySignal},
		{"restarted by the user", func(s *Server) { s.noteRestartAsked(true); stop(s) }, inboxRestarted, endedByUser},
		{"restarted by a request", func(s *Server) { s.noteRestartAsked(false); stop(s) }, inboxCutOff, endedByRequest},
		{"a restart that did not happen, then killed", func(s *Server) { s.noteRestartAsked(true); s.restartNotDone() }, inboxCutOff, endedUnknown},
	} {
		t.Run(tt.name, func(t *testing.T) {
			dir := t.TempDir()
			paths := map[string]string{}
			for _, id := range []string{"idle.jsonl", "ended.jsonl", "late.jsonl", "a.jsonl", "b.jsonl"} {
				paths[id] = writeSessionFile(t, dir, "p", id)
				addLines(t, paths[id], at(answerLine, time.Now().Add(-time.Minute)))
			}
			s, sender := ranServer(t, dir, "ended.jsonl", "late.jsonl", "a.jsonl", "b.jsonl")
			// One ended just before, and everything about it is written.
			addLines(t, paths["ended.jsonl"], userLine("x"), finishedLate)
			sender.statuses.Delete("ended.jsonl")
			s.recomputeAndBroadcastStatus("ended.jsonl")
			for deadline := time.Now().Add(10 * time.Second); len(inboxOf(t, s)) == 0; time.Sleep(5 * time.Millisecond) {
				if time.Now().After(deadline) {
					t.Fatal("no entry of the run that ended")
				}
			}
			// pi had finished this one, but pi-web had no time to see it.
			addLines(t, paths["late.jsonl"], userLine("x"), finishedLate)
			addLines(t, paths["a.jsonl"], userLine("publish"))

			tt.end(s)
			if next, early := nextInbox(t, dir); tt.name == "killed" {
				// Something of the old one still lives: its lock is held.
				if len(early) != 1 {
					t.Fatalf("entries while a pi still runs = %+v", early)
				}
				next.Shutdown()
			}
			s.owner.Close()
			next, got := nextInbox(t, dir)
			kinds := map[string]string{}
			var restart inboxEntry
			for _, entry := range got {
				kinds[entry.SessionID] = entry.Kind
				if entry.SessionID == "" {
					restart = entry
				}
			}
			if want := map[string]string{"": tt.kind, "ended.jsonl": inboxFinished, "late.jsonl": inboxFinished}; !reflect.DeepEqual(kinds, want) {
				t.Fatalf("entries = %v, want %v", kinds, want)
			}
			if restart.Text != tt.how || !reflect.DeepEqual(sessionIDs(restart), []string{"a.jsonl", "b.jsonl"}) || restart.Sessions[0].Name == "" {
				t.Fatalf("restart = %+v, want %s", restart, tt.how)
			}

			// It is told once, also after another restart.
			next.Shutdown()
			next, again := nextInbox(t, dir)
			if len(again) != 3 {
				t.Fatalf("after one more restart = %+v", again)
			}

			// A session that goes on leaves the entry, and the last one takes it along.
			for i, id := range []string{"a.jsonl", "b.jsonl"} {
				next.chatSender.(*sessionsSender).statuses.Store(id, respondingStatus)
				next.recomputeAndBroadcastStatus(id)
				left := slices.DeleteFunc(inboxOf(t, next), func(e inboxEntry) bool { return e.SessionID != "" })
				if i == 0 && (len(left) != 1 || !reflect.DeepEqual(sessionIDs(left[0]), []string{"b.jsonl"})) || i == 1 && len(left) != 0 {
					t.Fatalf("after %s went on: %+v", id, left)
				}
			}
		})
	}
}

// A service stops the pis at the same moment as pi-web, and pi-web may see that first.
func TestPisThatStopWithPiWebAreCutOff(t *testing.T) {
	const abortedLine = `{"type":"message","id":"x1","message":{"role":"assistant","stopReason":"aborted","content":[]}}`
	dir := t.TempDir()
	path := writeSessionFile(t, dir, "p", "s.jsonl")
	s, sender := ranServer(t, dir, "s.jsonl")
	addLines(t, path, abortedLine)
	sender.statuses.Delete("s.jsonl")
	s.recomputeAndBroadcastStatus("s.jsonl")
	time.Sleep(50 * time.Millisecond)
	s.NoteStopSignal()
	s.Shutdown()
	if _, got := nextInbox(t, dir); len(got) != 1 || got[0].Kind != inboxCutOff || len(got[0].Sessions) != 1 {
		t.Fatalf("entries = %+v, want one about the restart", got)
	}
}

func TestAPiThatDiesAloneIsNoRestart(t *testing.T) {
	dir := t.TempDir()
	writeSessionFile(t, dir, "p", "s.jsonl")
	s, sender := ranServer(t, dir, "s.jsonl")
	s.stopNewsWait = 10 * time.Millisecond
	sender.statuses.Delete("s.jsonl")
	s.recomputeAndBroadcastStatus("s.jsonl")
	for deadline := time.Now().Add(10 * time.Second); len(inboxOf(t, s)) == 0; time.Sleep(5 * time.Millisecond) {
		if time.Now().After(deadline) {
			t.Fatal("no entry")
		}
	}
	for left := 1; left > 0; time.Sleep(5 * time.Millisecond) {
		if err := s.db.QueryRow(`SELECT COUNT(*) FROM inbox_runs`).Scan(&left); err != nil {
			t.Fatal(err)
		}
	}
	s.owner.Close()
	if _, got := nextInbox(t, dir); len(got) != 1 || got[0].Kind != inboxNoAnswer {
		t.Fatalf("entries = %+v, want the one of the run", got)
	}
}

// The queue sends its next message as soon as the session is idle, and pi-web still waits
// for news of a stop then.
func TestTheNextMessageDoesNotChangeHowARunEnded(t *testing.T) {
	const id = "s.jsonl"
	const failedLine = `{"type":"message","id":"e1","message":{"role":"assistant","stopReason":"error","errorMessage":"overloaded","content":[]}}`
	for _, tt := range []struct {
		name        string
		nextAnswers bool
		kind, entry string
	}{
		{"the next run goes on", false, inboxFailed, "e1"},
		{"the next run has ended too", true, inboxFinished, "a1"},
	} {
		t.Run(tt.name, func(t *testing.T) {
			dir := t.TempDir()
			path := writeSessionFile(t, dir, "p", id)
			s, sender := ranServer(t, dir, id)
			s.stopNewsWait = 500 * time.Millisecond
			end := func(line string) {
				addLines(t, path, at(line, time.Now()))
				sender.statuses.Delete(id)
				s.recomputeAndBroadcastStatus(id)
				time.Sleep(50 * time.Millisecond) // it has read the end, and waits
			}
			end(failedLine)
			sender.statuses.Store(id, respondingStatus)
			s.recomputeAndBroadcastStatus(id)
			addLines(t, path, at(userLine("next"), time.Now()))
			if tt.nextAnswers {
				end(answerLine)
			}
			time.Sleep(time.Second)
			if got := inboxOf(t, s); len(got) != 1 || got[0].Kind != tt.kind || got[0].EntryID != tt.entry {
				t.Fatalf("entries = %+v, want %s of %s", got, tt.kind, tt.entry)
			}
		})
	}
}

// The status goes idle while the failure still waits for news of a stop. That end knows
// nothing of the message.
func TestAFailedMessageIsToldWhenTheSessionIsIdleMeanwhile(t *testing.T) {
	const id = "s.jsonl"
	for want, failure := range map[string]error{
		inboxNotStarted: &workers.NotHandedOver{Err: errors.New("no such model")},
		inboxNoAnswer:   errors.New("pi exited"),
	} {
		t.Run(want, func(t *testing.T) {
			dir := t.TempDir()
			addLines(t, writeSessionFile(t, dir, "p", id), at(answerLine, time.Now().Add(-time.Minute)))
			s, sender := ranServer(t, dir, id)
			s.stopNewsWait = 500 * time.Millisecond
			sender.statuses.Delete(id)
			told := make(chan struct{})
			go func() {
				defer close(told)
				s.noteSendFailed(t.Context(), id, failure)
			}()
			time.Sleep(100 * time.Millisecond)
			s.recomputeAndBroadcastStatus(id)
			<-told
			if got := inboxOf(t, s); len(got) != 1 || got[0].Kind != want {
				t.Fatalf("entries = %+v, want %s", got, want)
			}
		})
	}
}

// What was never a response is not cut off.
func TestOnlyResponsesAreCutOff(t *testing.T) {
	const id = "s.jsonl"
	for name, begin := range map[string]func(s *Server, sender *sessionsSender){
		"a compaction": func(s *Server, sender *sessionsSender) {
			sender.statuses.Store(id, workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m",
				Compaction: &workers.Compaction{State: workers.CompactionRunning, Reason: workers.CompactionReasonManual}})
			s.markWithoutResponse(id)
			s.recomputeAndBroadcastStatus(id)
		},
		"a shell command": func(s *Server, sender *sessionsSender) {
			sender.statuses.Store(id, workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m", BashOnly: true})
			s.markWithoutResponse(id)
			s.recomputeAndBroadcastStatus(id)
		},
		"a btw chat": func(s *Server, sender *sessionsSender) {
			sender.statuses.Store(id, respondingStatus)
			if _, err := s.db.Exec(`INSERT INTO btw_sessions (btw_id, parent_id, active) VALUES (?, 'x', 1)`, id); err != nil {
				t.Fatal(err)
			}
			s.recomputeAndBroadcastStatus(id)
		},
		"a message that pi never got": func(s *Server, sender *sessionsSender) {
			sender.statuses.Store(id, respondingStatus)
			s.noteRun(id)
			sender.statuses.Delete(id)
			s.sweepRuns(s.sweepRuns(nil))
		},
	} {
		t.Run(name, func(t *testing.T) {
			dir := t.TempDir()
			writeSessionFile(t, dir, "p", id)
			s, sender := ranServer(t, dir)
			begin(s, sender)
			s.owner.Close()
			if _, got := nextInbox(t, dir); len(got) != 0 {
				t.Fatalf("entries = %+v, want none", got)
			}
		})
	}
}

func TestARunIsOnDiskBeforePiGetsTheMessage(t *testing.T) {
	dir := t.TempDir()
	writeSessionFile(t, dir, "p", "s.jsonl")
	s, sender := ranServer(t, dir)
	onDisk := make(chan int, 1)
	sender.onSend = func() {
		n := -1
		if err := s.db.QueryRow(`SELECT COUNT(*) FROM inbox_runs WHERE session_id = 's.jsonl'`).Scan(&n); err != nil {
			t.Error(err)
		}
		onDisk <- n
	}
	var body bytes.Buffer
	form := multipart.NewWriter(&body)
	_ = form.WriteField("message", "publish")
	form.Close()
	w := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodPost, "/api/chat?id=s.jsonl", &body)
	r.Header.Set("Content-Type", form.FormDataContentType())
	s.handleChat(w, r)
	if w.Code != http.StatusAccepted {
		t.Fatalf("chat = %d %s", w.Code, w.Body)
	}
	select {
	case n := <-onDisk:
		if n != 1 {
			t.Fatalf("%d rows when pi got the message, want 1", n)
		}
	case <-time.After(10 * time.Second):
		t.Fatal("pi got no message")
	}
}

func TestOnlyAPageIsTheUser(t *testing.T) {
	s := newTestServer(t)
	request := func(change func(*http.Request)) bool {
		r := httptest.NewRequest(http.MethodPost, "http://localhost/api/restart", nil)
		change(r)
		return s.fromUserPage(r)
	}
	if !request(func(r *http.Request) { r.Header.Set("Origin", "http://localhost") }) {
		t.Error("a page of this pi-web is not the user")
	}
	if request(func(*http.Request) {}) {
		t.Error("a program without an origin is the user")
	}
	if request(func(r *http.Request) { r.Header.Set("Origin", "http://elsewhere.test") }) {
		t.Error("another site is the user")
	}
}
