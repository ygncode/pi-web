package server

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/workers"
)

const (
	answerLine   = `{"type":"message","id":"a1","message":{"role":"assistant","stopReason":"stop","content":[{"type":"thinking","thinking":"hm"},{"type":"text","text":"All\n 212 tests\u202e pass."}]}}`
	questionLine = `{"type":"message","id":"q1","message":{"role":"assistant","stopReason":"toolUse","content":[{"type":"toolCall","id":"c1","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Which size?"}]}}]}}` + "\n" +
		`{"type":"message","id":"q2","message":{"role":"toolResult","toolCallId":"c1","details":{"awaitingChatReply":true},"content":[]}}` + "\n" +
		`{"type":"message","id":"q3","message":{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"I wait."}]}}`
)

func userLine(text string) string {
	content, _ := json.Marshal(text)
	return `{"type":"message","id":"u1","message":{"role":"user","content":` + string(content) + `}}`
}

func addLines(t *testing.T, path string, lines ...string) {
	t.Helper()
	f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	if _, err := f.WriteString(strings.Join(lines, "\n") + "\n"); err != nil {
		t.Fatal(err)
	}
}

func inboxOf(t *testing.T, s *Server) []inboxEntry {
	t.Helper()
	w := httptest.NewRecorder()
	s.handleGetInbox(w, httptest.NewRequest(http.MethodGet, "/api/inbox", nil))
	var body struct{ Entries []inboxEntry }
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil || w.Code != http.StatusOK {
		t.Fatalf("GET /api/inbox = %d %s", w.Code, w.Body)
	}
	return body.Entries
}

func markRead(t *testing.T, s *Server, body string, want int) {
	t.Helper()
	w := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodPost, "/api/inbox", strings.NewReader(body))
	r.Header.Set("Content-Type", "application/json")
	s.handleReadInbox(w, r)
	if w.Code != want {
		t.Fatalf("POST %s = %d %s", body, w.Code, w.Body)
	}
}

func TestInboxKeepsHowARunEnded(t *testing.T) {
	const fromSession = `[Sent by the session "Lead" (019e-ab)]`
	tests := []struct {
		name  string
		lines []string
		want  *inboxEntry // nil: no entry
	}{
		{"finished", []string{answerLine}, &inboxEntry{Kind: inboxFinished, EntryID: "a1", Text: "All 212 tests pass."}},
		{"failed", []string{`{"type":"message","id":"e1","message":{"role":"assistant","stopReason":"error","errorMessage":"overloaded","content":[]}}`},
			&inboxEntry{Kind: inboxFailed, EntryID: "e1", Text: "overloaded"}},
		{"stopped by the user", []string{`{"type":"message","id":"e1","message":{"role":"assistant","stopReason":"aborted","content":[]}}`}, nil},
		{"no answer to the new message", []string{answerLine, userLine("publish")}, &inboxEntry{Kind: inboxNoAnswer, EntryID: "u1"}},
		{"ended in the middle of a tool", []string{`{"type":"message","id":"t1","message":{"role":"assistant","stopReason":"toolUse","content":[{"type":"text","text":"I run the tests."},{"type":"toolCall","id":"c9","name":"bash","arguments":{}}]}}`},
			&inboxEntry{Kind: inboxNoAnswer, EntryID: "t1"}},
		{"never any answer", nil, &inboxEntry{Kind: inboxNoAnswer, EntryID: "aaaaaaaa"}},
		{"question", []string{questionLine}, &inboxEntry{Kind: inboxQuestion, EntryID: "q1", Text: "Which size?"}},
		{"question, answered", []string{questionLine, userLine(`"Which size?" = "Small"`), answerLine},
			&inboxEntry{Kind: inboxFinished, EntryID: "a1", Text: "All 212 tests pass."}},
		{"question, then a message from a session", []string{questionLine, userLine(fromSession + "\n\nHurry"), answerLine},
			&inboxEntry{Kind: inboxQuestion, EntryID: "q1", Text: "Which size?"}},
		{"question, then a skill from a session", []string{questionLine, userLine("<skill>…</skill>\n\n" + fromSession), answerLine},
			&inboxEntry{Kind: inboxQuestion, EntryID: "q1", Text: "Which size?"}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := newTestServer(t)
			path := writeSessionFile(t, s.sessionsDir, "p", "s.jsonl")
			addLines(t, path, tt.lines...)
			s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
			got := inboxOf(t, s)
			if tt.want == nil {
				if len(got) != 0 {
					t.Fatalf("entries = %+v, want none", got)
				}
				return
			}
			if len(got) != 1 {
				t.Fatalf("entries = %+v, want one", got)
			}
			if e := got[0]; e.Kind != tt.want.Kind || e.EntryID != tt.want.EntryID || e.Text != tt.want.Text || e.Read ||
				e.Name == "" || e.Project == "" || e.EndedAt == 0 {
				t.Fatalf("entry = %+v, want %+v", e, *tt.want)
			}
		})
	}
}

func TestInboxStoppedBeforePiWroteAnything(t *testing.T) {
	s := newTestServer(t)
	s.chatSender = &fakeSender{}
	addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), answerLine, userLine("publish"))
	stop := func() {
		w := httptest.NewRecorder()
		s.handleCancelChat(w, httptest.NewRequest(http.MethodPost, "/api/chat/cancel?id=s.jsonl", nil))
		if w.Code != http.StatusOK {
			t.Fatalf("stop = %d %s", w.Code, w.Body)
		}
	}
	stop() // Nothing runs, so this is not about the next run.
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	if got := inboxOf(t, s); len(got) != 1 || got[0].Kind != inboxNoAnswer {
		t.Fatalf("entries = %+v, want one without an answer", got)
	}
	s.disableBackgroundJobs = true // The end is noted here, not beside.
	s.lastKnown["s.jsonl"] = struct{}{}
	stop()
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	if got := inboxOf(t, s); len(got) != 0 {
		t.Fatalf("entries after Stop = %+v, want none", got)
	}
}

func at(line string, when time.Time) string {
	return strings.Replace(line, `{"type"`, `{"timestamp":"`+when.UTC().Format("2006-01-02T15:04:05.000Z")+`","type"`, 1)
}

func TestInboxTellsOnlyOfTheRunThatEnded(t *testing.T) {
	began := time.Now().Truncate(time.Second).Add(500 * time.Millisecond)
	before, after := began.Add(-time.Minute), began.Add(time.Second)
	own, outside := sessionRun{beganAt: began.UnixMilli()}, sessionRun{beganAt: began.UnixMilli(), outside: true}
	for _, tt := range []struct {
		name  string
		lines []string
		run   sessionRun
		want  string
	}{
		{"pi ended before it wrote the message", []string{at(answerLine, before)}, own, inboxNoAnswer},
		{"pi answered", []string{at(answerLine, before), at(userLine("two"), after), at(strings.Replace(answerLine, "a1", "a2", 1), after)}, own, inboxFinished},
		{"pi-web wrote a title right after", []string{at(userLine("two"), after), at(answerLine, after),
			`{"type":"session_info","timestamp":"` + began.Truncate(time.Second).UTC().Format(time.RFC3339) + `","name":"Two"}`}, own, inboxFinished},
		{"an extension went on without a message", []string{at(answerLine, before), at(strings.Replace(answerLine, "a1", "a2", 1), after)}, own, inboxFinished},
		{"only the file of an old session was touched", []string{at(answerLine, before)}, outside, ""},
		{"a terminal's pi waits for a tool", []string{at(answerLine, before), at(userLine("two"), after)}, outside, ""},
		{"a terminal's pi answered", []string{at(answerLine, after)}, outside, inboxFinished},
	} {
		t.Run(tt.name, func(t *testing.T) {
			s := newTestServer(t)
			addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), tt.lines...)
			s.noteInInbox(s.endOfRun("s.jsonl", tt.run), "", "")
			got := inboxOf(t, s)
			if tt.want == "" && len(got) == 0 || len(got) == 1 && got[0].Kind == tt.want && (tt.want != inboxNoAnswer || got[0].Text == "") {
				return
			}
			t.Fatalf("entries = %+v, want %q", got, tt.want)
		})
	}
}

// The same end again, as after a restart of pi-web, is not unread again.
func TestInboxTellsAnEndOnce(t *testing.T) {
	s := newTestServer(t)
	addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), answerLine)
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	markRead(t, s, `{"ids":[1],"read":true}`, http.StatusOK)
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{outside: true}), "", "")
	if got := inboxOf(t, s); len(got) != 1 || !got[0].Read {
		t.Fatalf("entries = %+v, want the one that was read", got)
	}
}

func TestInboxTellsOfAMessageThatPiDidNotGet(t *testing.T) {
	refused := errors.New("No API key found")
	for _, tt := range []struct {
		name string
		err  error
		want string
	}{
		{"not handed over", &workers.NotHandedOver{Err: refused}, inboxNotStarted},
		{"pi ended with it", refused, inboxNoAnswer},
		{"stopped by the user", &workers.NotHandedOver{Err: workers.ErrStartStopped}, ""},
		{"pi-web ends", context.Canceled, ""},
	} {
		t.Run(tt.name, func(t *testing.T) {
			s := newTestServer(t)
			s.disableBackgroundJobs = false
			s.chatSender = &fakeSender{}
			addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), at(answerLine, time.Now().Add(-time.Minute)))
			s.runs = map[string]sessionRun{"s.jsonl": {beganAt: time.Now().UnixMilli()}}
			s.noteSendFailed(t.Context(), "s.jsonl", tt.err)
			// The end that the status shows afterwards says nothing new.
			s.notifyResponseDone("s.jsonl")
			time.Sleep(100 * time.Millisecond)
			got := inboxOf(t, s)
			if tt.want == "" && (len(got) == 0 || got[0].Kind != inboxNotStarted) || len(got) == 1 && got[0].Kind == tt.want {
				return
			}
			t.Fatalf("entries = %+v, want %q", got, tt.want)
		})
	}
}

func TestARunThatNeverBeganIsForgotten(t *testing.T) {
	s := newTestServer(t)
	s.chatSender = &fakeSender{}
	began := sessionRun{beganAt: 1}
	s.runs = map[string]sessionRun{"stopped.jsonl": began, "runs.jsonl": began, "again.jsonl": began}
	s.lastKnown["runs.jsonl"] = struct{}{}
	idle := s.sweepRuns(nil)
	if len(s.runs) != 3 {
		t.Fatalf("after one look: %v", s.runs)
	}
	s.runsMu.Lock()
	s.runs["again.jsonl"] = sessionRun{beganAt: 2}
	s.runsMu.Unlock()
	s.sweepRuns(idle)
	if _, ok := s.takeRun("stopped.jsonl"); ok {
		t.Error("the run that never began is still there")
	}
	for _, id := range []string{"runs.jsonl", "again.jsonl"} {
		if _, ok := s.takeRun(id); !ok {
			t.Errorf("%s is forgotten", id)
		}
	}
}

func TestInboxQuestionStaysRead(t *testing.T) {
	s := newTestServer(t)
	path := writeSessionFile(t, s.sessionsDir, "p", "s.jsonl")
	addLines(t, path, questionLine)
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	markRead(t, s, `{"ids":[1],"read":true}`, http.StatusOK)
	addLines(t, path, userLine(`[Sent by the session (019e-ab)]`+"\n\nHurry"), answerLine)
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	if got := inboxOf(t, s); len(got) != 1 || !got[0].Read || got[0].ID != 1 {
		t.Fatalf("entries = %+v, want the question as it was", got)
	}
}

func TestInboxQuestionIsUnreadAfterALaterFailure(t *testing.T) {
	for name, line := range map[string]string{
		"failed":    `{"type":"message","id":"e1","message":{"role":"assistant","stopReason":"error","errorMessage":"overloaded","content":[]}}`,
		"no answer": `{"type":"custom","id":"x1"}`,
	} {
		t.Run(name, func(t *testing.T) {
			s := newTestServer(t)
			path := writeSessionFile(t, s.sessionsDir, "p", "s.jsonl")
			addLines(t, path, questionLine)
			s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
			markRead(t, s, `{"ids":[1],"read":true}`, http.StatusOK)
			addLines(t, path, userLine(`[Sent by the session (019e-ab)]`+"\n\nHurry"), line)
			s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
			if got := inboxOf(t, s); len(got) != 1 || got[0].Read || got[0].Kind != inboxQuestion {
				t.Fatalf("entries = %+v, want the question unread again", got)
			}
		})
	}
}

// What may hide an end is only a Stop of the user, for exactly that run. Every end goes
// the real way through status.go.
func TestInboxStopHidesOnlyItsOwnRun(t *testing.T) {
	const id = "s.jsonl"
	const abortedLine = `{"type":"message","id":"x1","message":{"role":"assistant","stopReason":"aborted","content":[]}}`
	responding := workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m"}
	compacting := workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m",
		Compaction: &workers.Compaction{State: workers.CompactionRunning, Reason: workers.CompactionReasonManual}}
	bashOnly := workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m", BashOnly: true}
	idle := workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "m"}

	tests := []struct {
		name string
		run  func(status func(workers.WorkerStatus), stop func(string), write func(string))
		want string // "" is no entry
	}{
		{"the user stops the run", func(status func(workers.WorkerStatus), stop func(string), _ func(string)) {
			status(responding)
			stop("")
			status(idle)
		}, ""},
		{"a session stops the run", func(status func(workers.WorkerStatus), stop func(string), _ func(string)) {
			status(responding)
			stop("&by=session")
			status(idle)
		}, inboxStopped},
		{"a session stops the run, as pi writes it", func(status func(workers.WorkerStatus), stop func(string), write func(string)) {
			status(responding)
			stop("&by=session")
			write(abortedLine)
			status(idle)
		}, inboxStopped},
		{"stopped in a terminal", func(status func(workers.WorkerStatus), _ func(string), write func(string)) {
			status(responding)
			write(abortedLine)
			status(idle)
		}, ""},
		{"a compaction was stopped before", func(status func(workers.WorkerStatus), stop func(string), _ func(string)) {
			status(compacting)
			stop("")
			status(idle)
			status(responding)
			status(idle)
		}, inboxNoAnswer},
		{"a shell command was stopped, the run began beside it", func(status func(workers.WorkerStatus), stop func(string), _ func(string)) {
			status(bashOnly)
			stop("")
			status(responding)
			status(idle)
		}, inboxNoAnswer},
		{"stopped while nothing ran", func(status func(workers.WorkerStatus), stop func(string), _ func(string)) {
			stop("")
			status(responding)
			status(idle)
		}, inboxNoAnswer},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := newTestServer(t)
			s.disableBackgroundJobs = false
			sender := &fakeSender{status: idle}
			s.chatSender = sender
			path := writeSessionFile(t, s.sessionsDir, "p", id)
			addLines(t, path, answerLine)
			s.noteInInbox(s.endOfRun(id, sessionRun{}), "", "")
			older := inboxOf(t, s)[0].ID
			addLines(t, path, userLine("publish"))

			tt.run(func(status workers.WorkerStatus) {
				if status.Compaction != nil || status.BashOnly {
					s.markWithoutResponse(id)
				}
				sender.status = status
				s.recomputeAndBroadcastStatus(id)
			}, func(query string) {
				w := httptest.NewRecorder()
				s.handleCancelChat(w, httptest.NewRequest(http.MethodPost, "/api/chat/cancel?id="+id+query, nil))
				if w.Code != http.StatusOK {
					t.Fatalf("stop = %d %s", w.Code, w.Body)
				}
			}, func(line string) { addLines(t, path, line) })

			for deadline := time.Now().Add(10 * time.Second); ; time.Sleep(10 * time.Millisecond) {
				got := inboxOf(t, s)
				if tt.want == "" && len(got) == 0 || len(got) == 1 && got[0].ID != older && got[0].Kind == tt.want {
					return
				}
				if time.Now().After(deadline) {
					t.Fatalf("entries = %+v, want kind %q", got, tt.want)
				}
			}
		})
	}
}

func TestInboxReadBelongsToOneEnd(t *testing.T) {
	s := newTestServer(t)
	path := writeSessionFile(t, s.sessionsDir, "p", "s.jsonl")
	addLines(t, path, answerLine)
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	seen := inboxOf(t, s)[0]
	ids := func(id int64, read string) string {
		raw, _ := json.Marshal([]int64{id})
		return `{"ids":` + string(raw) + `,"read":` + read + `}`
	}

	markRead(t, s, ids(seen.ID, "true"), http.StatusOK)
	if !inboxOf(t, s)[0].Read {
		t.Fatal("the entry is not read")
	}
	markRead(t, s, ids(seen.ID, "false"), http.StatusOK)
	if inboxOf(t, s)[0].Read {
		t.Fatal("the entry is not unread again")
	}

	// It ends again before the click arrives.
	addLines(t, path, strings.Replace(answerLine, "a1", "a2", 1))
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	markRead(t, s, ids(seen.ID, "true"), http.StatusOK)
	if got := inboxOf(t, s); len(got) != 1 || got[0].Read || got[0].ID <= seen.ID {
		t.Fatalf("entries = %+v, want one new unread", got)
	}
	markRead(t, s, `{"ids":[],"read":true}`, http.StatusBadRequest)
	markRead(t, s, `{"ids":[1]}`, http.StatusBadRequest)
	markRead(t, s, `{"ids":[1`+strings.Repeat(",1", maxInboxEntries+maxInboxQuestions+maxInboxCutOffs)+`],"read":true}`, http.StatusBadRequest)
}

func TestInboxTellsPagesOnlyNumbers(t *testing.T) {
	s := newTestServer(t)
	addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), questionLine)
	page := &sseClient{sessID: globalSessID, ch: make(chan string, 8), queued: map[string]bool{}}
	s.clientsMu.Lock()
	s.clients = append(s.clients, page)
	s.clientsMu.Unlock()
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	markRead(t, s, `{"ids":[1],"read":true}`, http.StatusOK)
	for _, want := range []string{`{"unread":1,"questions":1,"cutOff":0}`, `{"unread":0,"questions":1,"cutOff":0}`} {
		got := <-page.ch
		for !strings.HasPrefix(got, "event: inbox\n") { // the new file is told too
			got = <-page.ch
		}
		if got != "event: inbox\ndata: "+want {
			t.Fatalf("event = %q, want %s", got, want)
		}
	}
}

func TestInboxLimits(t *testing.T) {
	s := newTestServer(t)
	now := time.Date(2026, 6, 15, 8, 0, 0, 0, time.UTC)
	s.now = func() time.Time { return now }
	insert := func(session, kind string, at time.Time) {
		if _, err := s.db.Exec(`INSERT INTO inbox (session_id, kind, entry_id, text, schedule, ended_at) VALUES (?, ?, '', '', '', ?)`, session, kind, at.UnixMilli()); err != nil {
			t.Fatal(err)
		}
	}
	insert("old question", inboxQuestion, now.Add(-2*inboxMaxAge))
	insert("old", inboxFinished, now.Add(-2*inboxMaxAge))
	for i := range maxInboxEntries {
		insert(strings.Repeat("x", i+1), inboxFinished, now)
	}
	addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), answerLine)
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "Nightly", "")
	// Only its age does not remove a question.
	if kept, _ := s.keptInboxEntries(); kept[len(kept)-1].SessionID != "old question" || len(kept) != maxInboxEntries+1 {
		t.Fatalf("%d entries, last %+v", len(kept), kept[len(kept)-1])
	}
	for i := range maxInboxQuestions {
		insert(strings.Repeat("q", i+1), inboxQuestion, now)
	}
	insert("new question", inboxQuestion, now)
	addLines(t, filepath.Join(s.sessionsDir, "p", "s.jsonl"), strings.Replace(answerLine, "a1", "a2", 1))
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "Nightly", "")
	kept, err := s.keptInboxEntries()
	if err != nil {
		t.Fatal(err)
	}
	questions := 0
	for _, e := range kept {
		if e.Kind == inboxQuestion {
			questions++
		}
	}
	if len(kept) != maxInboxEntries+maxInboxQuestions || questions != maxInboxQuestions || kept[0].Schedule != "Nightly" {
		t.Fatalf("%d entries, %d questions, first %+v", len(kept), questions, kept[0])
	}
	if got := inboxText(strings.Repeat("ä", 300)); len([]rune(got)) != maxInboxTextRunes || !strings.HasSuffix(got, "…") {
		t.Fatalf("long text = %q", got)
	}
}

func TestInboxFollowsTheSession(t *testing.T) {
	s := newTestServer(t)
	path := writeSessionFile(t, s.sessionsDir, "p", "s.jsonl")
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "Nightly", "no such model")
	if got := inboxOf(t, s); len(got) != 1 || got[0].Kind != inboxNotStarted || got[0].Text != "no such model" {
		t.Fatalf("entries = %+v", got)
	}

	// Archived, and back.
	away := filepath.Join(t.TempDir(), "s.jsonl")
	if err := os.Rename(path, away); err != nil {
		t.Fatal(err)
	}
	s.cache.Forget("s.jsonl")
	if got := inboxOf(t, s); len(got) != 0 {
		t.Fatalf("entries of an archived session = %+v", got)
	}
	if err := os.Rename(away, path); err != nil {
		t.Fatal(err)
	}
	if got := inboxOf(t, s); len(got) != 1 {
		t.Fatalf("entries of the restored session = %+v", got)
	}

	s.deleteSessionRows("s.jsonl")
	if kept, _ := s.keptInboxEntries(); len(kept) != 0 {
		t.Fatalf("a deleted session left %+v", kept)
	}

	if _, err := s.db.Exec(`INSERT INTO btw_sessions (btw_id, parent_id, active) VALUES ('s.jsonl', 'x', 1)`); err != nil {
		t.Fatal(err)
	}
	s.noteInInbox(s.endOfRun("s.jsonl", sessionRun{}), "", "")
	if kept, _ := s.keptInboxEntries(); len(kept) != 0 {
		t.Fatalf("a btw chat has %+v", kept)
	}
}

func TestNotifyResponseDoneWritesTheInbox(t *testing.T) {
	s := newTestServer(t)
	addLines(t, writeSessionFile(t, s.sessionsDir, "p", "s.jsonl"), answerLine)
	s.notifyResponseDone("s.jsonl")
	for deadline := time.Now().Add(10 * time.Second); len(inboxOf(t, s)) == 0; time.Sleep(10 * time.Millisecond) {
		if time.Now().After(deadline) {
			t.Fatal("the end of a run is not in the inbox")
		}
	}
}
