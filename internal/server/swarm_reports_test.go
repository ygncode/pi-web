package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

const childOfLead = "2026-05-06T00-00-00.000Z_c0ffee00-1111.jsonl"

// startReports has a lead and one session that it started, with a last answer.
func startReports(t *testing.T, answer string) *Server {
	t.Helper()
	responding := workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m"}
	s, _ := startPiWeb(t, "", &statusSender{busy: map[string]workers.WorkerStatus{childOfLead: responding}})
	writeSessionFile(t, s.sessionsDir, "p", "lead.jsonl")
	path := writeSessionFile(t, s.sessionsDir, "p", childOfLead)
	file, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	defer file.Close()
	fmt.Fprintln(file, `{"type":"session_info","id":"n","parentId":"aaaaaaaa","name":"Filter [x] \"y\""}`)
	fmt.Fprintln(file, answer)
	node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err == nil {
		err = s.swarms.Fill(node, childOfLead)
	}
	if err != nil {
		t.Fatal(err)
	}
	return s
}

func reports(t *testing.T, s *Server) []string {
	t.Helper()
	queue, err := s.chatQueue.List("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	var messages []string
	for _, item := range queue.Items {
		messages = append(messages, item.Message)
	}
	return messages
}

const finished = `{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[{"type":"text","text":"All 38 tests pass.\nNothing is open."}],"stopReason":"stop"}}`

func TestTheParentGetsAReport(t *testing.T) {
	const mark = `[Sent by the session "Filter x y" (c0ffee00-1111)]` + "\n\n"
	for name, tc := range map[string]struct{ answer, want string }{
		"finished": {finished, mark + "pi-web reports: this session has finished its run. Its last answer:\n\nAll 38 tests pass.\nNothing is open."},
		"failed": {`{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[],"stopReason":"error","errorMessage":"429 too\nmany"}}`,
			mark + "pi-web reports: the run of this session failed: 429 too many"},
		"stopped": {`{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[],"stopReason":"aborted"}}`,
			mark + "pi-web reports: the run of this session was stopped. Do not start it again on your own."},
		"cut off": {`{"type":"message","id":"b","parentId":"n","message":{"role":"user","content":"and now this"}}`,
			mark + "pi-web reports: the run of this session was cut off before its end. Check what it did before anything is repeated."},
		"asking": {`{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[{"type":"toolCall","id":"c","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge?","options":[{"label":"Yes"}]}]}}],"stopReason":"toolUse"}}`, ""},
	} {
		t.Run(name, func(t *testing.T) {
			s := startReports(t, tc.answer)
			s.reportToParent(childOfLead)
			if got := strings.Join(reports(t, s), "|"); got != tc.want {
				t.Fatalf("%q, want %q", got, tc.want)
			}
			if tc.want != "" && sessions.SenderOf(tc.want) != "c0ffee00-1111" {
				t.Fatal("the page would not show who sent it")
			}
		})
	}
}

func TestReportsCanBeTurnedOffForASwarm(t *testing.T) {
	s := startReports(t, finished)
	srv := httptest.NewServer(http.HandlerFunc(s.handleSwarm))
	defer srv.Close()
	turn := func(on bool) {
		t.Helper()
		// Any session of the swarm names it.
		res, err := http.Post(srv.URL+"/?id="+childOfLead, "application/json", strings.NewReader(fmt.Sprintf(`{"reports":%v}`, on)))
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		var swarm struct{ Reports bool }
		if err := json.NewDecoder(res.Body).Decode(&swarm); err != nil || swarm.Reports != on {
			t.Fatalf("%d %+v %v", res.StatusCode, swarm, err)
		}
		s.reportToParent(childOfLead)
	}
	turn(false)
	if got := reports(t, s); len(got) != 0 {
		t.Fatalf("%q", got)
	}
	if isNew, err := s.swarms.NoteEnd(childOfLead, "an earlier one"); !isNew || err != nil {
		t.Fatal(isNew, err)
	}
	turn(true)
	if got := reports(t, s); len(got) != 1 {
		t.Fatalf("%q", got)
	}
}

func TestWhenTheParentNeedsNoReport(t *testing.T) {
	const own = "[Sent by the session (c0ffee00-1111)]\n\nDone."
	idle := func(s *Server) {
		s.chatSender.(*statusSender).set(map[string]workers.WorkerStatus{childOfLead: {State: workers.WorkerStateIdle, Model: "m"}})
	}
	for name, tc := range map[string]struct {
		before func(*Server)
		want   int
	}{
		"it wrote itself at the end": {func(s *Server) { s.noteTold("lead.jsonl", own) }, 0},
		"it wrote long before the end": {func(s *Server) {
			s.noteTold("lead.jsonl", own)
			s.swarmTold.mu.Lock()
			defer s.swarmTold.mu.Unlock()
			s.swarmTold.wroteAt[childOfLead] = s.now().Add(-ownReportTime)
		}, 1},
		"another one wrote": {func(s *Server) { s.noteTold("lead.jsonl", "[Sent by the session (deadbeef-2222)]\n\nDone.") }, 1},
		"the user started the run": {func(s *Server) {
			idle(s)
			s.noteUserMessage(childOfLead, sourceThisPage)
		}, 0},
		"the user wrote into a run of the parent": {func(s *Server) { s.noteUserMessage(childOfLead, sourceThisPage) }, 1},
		"what he wrote did not go out": {func(s *Server) {
			idle(s)
			s.noteUserMessage(childOfLead, sourceThisPage)
			s.messageDidNotGoOut(childOfLead)
		}, 1},
		"its next message waits": {func(s *Server) { _, _ = s.chatQueue.Add(childOfLead, "go on", "", nil, "") }, 0},
	} {
		t.Run(name, func(t *testing.T) {
			s := startReports(t, finished)
			tc.before(s)
			s.reportToParent(childOfLead)
			if got := reports(t, s); len(got) != tc.want {
				t.Fatalf("%q, want %d", got, tc.want)
			}
		})
	}
}

func TestAnAnswerToAQuestionLeavesTheRunTheParents(t *testing.T) {
	s := startReports(t, `{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[{"type":"toolCall","id":"c","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge?","options":[{"label":"Yes"}]}]}}],"stopReason":"toolUse"}}`)
	s.chatSender.(*statusSender).set(map[string]workers.WorkerStatus{childOfLead: {State: workers.WorkerStateIdle, Model: "m"}})
	s.noteUserMessage(childOfLead, sourceThisPage)
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.startedByUser[childOfLead] || !s.swarmTold.userRuns[childOfLead] {
		t.Fatalf("%v %v", s.swarmTold.startedByUser, s.swarmTold.userRuns)
	}
}

func TestAParentThatHasTheAnswerDropsTheReport(t *testing.T) {
	s := startReports(t, finished)
	s.reportToParent(childOfLead)
	for caller, left := range map[string]int{"": 1, childOfLead: 1} {
		if s.dropReport(caller, childOfLead); len(reports(t, s)) != left {
			t.Fatalf("%q took it away", caller)
		}
	}
	if s.dropReport("lead.jsonl", childOfLead); len(reports(t, s)) != 0 {
		t.Fatal("it is still there")
	}
	s.dropReport("lead.jsonl", childOfLead) // twice

	s = startReports(t, `{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[],"stopReason":"error","errorMessage":"429"}}`)
	s.reportToParent(childOfLead)
	if s.dropReport("lead.jsonl", childOfLead); len(reports(t, s)) != 1 {
		t.Fatal("the report of a failure is gone")
	}
}

// The usual order: a session ends while the lead still works.
func TestTheSwarmIsNotDoneWithAReportToRead(t *testing.T) {
	s := startReports(t, finished)
	s.chatSender.(*statusSender).set(map[string]workers.WorkerStatus{
		"lead.jsonl": {State: workers.WorkerStateIdle, Model: "m"}, childOfLead: {State: workers.WorkerStateIdle, Model: "m"},
	})
	path := filepath.Join(s.sessionsDir, "p", "lead.jsonl")
	file, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	defer file.Close()
	fmt.Fprintln(file, `{"type":"message","id":"l","parentId":"aaaaaaaa","timestamp":"2027-05-06T00:00:01.000Z","message":{"role":"assistant","content":[],"stopReason":"stop"}}`)
	s.reportToParent(childOfLead)
	if news, ok := s.newsOfSwarm("lead.jsonl"); !ok || news != (swarmNews{}) {
		t.Fatalf("with a report: %+v", news)
	}
	if err := s.chatQueue.Clear("lead.jsonl"); err != nil { // it has read it
		t.Fatal(err)
	}
	if news, _ := s.newsOfSwarm("lead.jsonl"); news.Kind != swarmDone {
		t.Fatalf("after it: %+v", news)
	}
}

func TestAnEndIsReportedOnce(t *testing.T) {
	s := startReports(t, finished)
	s.reportToParent(childOfLead)
	s.reportToParent(childOfLead) // noticed twice, or only the file was written
	if got := reports(t, s); len(got) != 1 {
		t.Fatalf("%q", got)
	}
}

func TestAFailureIsReportedAlsoWhenItWroteBefore(t *testing.T) {
	s := startReports(t, `{"type":"message","id":"b","parentId":"n","message":{"role":"assistant","content":[],"stopReason":"error","errorMessage":"429"}}`)
	s.noteTold("lead.jsonl", "[Sent by the session (c0ffee00-1111)]\n\nI have started.")
	s.reportToParent(childOfLead)
	if got := reports(t, s); len(got) != 1 || !strings.Contains(got[0], "failed: 429") {
		t.Fatalf("%q", got)
	}
}

func TestAReportHasNoDirectionCharacters(t *testing.T) {
	if got := reportOf(sessions.End{StopReason: "stop", Text: "a\u202eb\x1b[1m\nc\td"}); !strings.HasSuffix(got, "\n\nab[1m\nc\td") {
		t.Fatalf("%q", got)
	}
}

func TestAReportDoesNotStartWhatTheUserStopped(t *testing.T) {
	s := startReports(t, finished)
	s.reportToParent(childOfLead) // one waits already
	if _, err := s.chatQueue.Add("lead.jsonl", "his own message", "", nil, sourceThisPage); err != nil {
		t.Fatal(err)
	}
	request := func(path string) *http.Request {
		r := httptest.NewRequest(http.MethodPost, "http://127.0.0.1"+path, nil)
		r.Header.Set("Origin", "http://127.0.0.1")
		return r
	}
	s.handleCancelChat(httptest.NewRecorder(), request("/api/chat/cancel?id=lead.jsonl"))
	if got := reports(t, s); len(got) != 1 || got[0] != "his own message" {
		t.Fatalf("after the stop: %q", got)
	}
	if _, err := s.swarms.NoteEnd(childOfLead, "an earlier one"); err != nil {
		t.Fatal(err)
	}
	s.reportToParent(childOfLead)
	if got := reports(t, s); len(got) != 1 {
		t.Fatalf("a later end: %q", got)
	}
	s.releaseReports(request("/api/chat?id=lead.jsonl"), "lead.jsonl", "go on")
	if got := reports(t, s); len(got) != 3 || !isReport(got[1]) || !isReport(got[2]) {
		t.Fatalf("after his next message: %q", got)
	}
}

// Two sessions that wake each other end after MaxReportRuns, until the user writes.
func TestReportsEndUntilTheUserWrites(t *testing.T) {
	s := startReports(t, finished)
	push, pushes := readablePushes(t)
	s.push = push
	end := func(i int) bool {
		t.Helper()
		if _, err := s.swarms.NoteEnd(childOfLead, fmt.Sprint("before ", i)); err != nil {
			t.Fatal(err)
		}
		isWithheld := s.reportToParent(childOfLead)
		if isWithheld {
			s.tellReportsWait(childOfLead)
		}
		return isWithheld
	}
	for i := range swarms.MaxReportRuns {
		if end(i) {
			t.Fatalf("withheld after %d", i)
		}
	}
	if !end(100) || !end(101) {
		t.Fatal("not withheld")
	}
	if got := reports(t, s); len(got) != swarms.MaxReportRuns {
		t.Fatalf("%d reports", len(got))
	}
	expectPush(t, pushes, map[string]string{"type": "swarm", "sessionId": "lead.jsonl", "about": childOfLead, "title": "hello", "body": "hello needs you"})

	// A message of a session does not let them go on, also one that names no sender.
	byAPage := httptest.NewRequest(http.MethodPost, "http://127.0.0.1/api/chat", nil)
	byAPage.Header.Set("Origin", "http://127.0.0.1")
	s.releaseReports(byAPage, "lead.jsonl", "[Sent by the session (c0ffee00-1111)]\n\nGo on!")
	if count := waiting(t, s); count != 2 {
		t.Fatalf("%d wait", count)
	}
	if _, ok := s.newsOfSwarm(childOfLead); !ok {
		t.Fatal("no swarm")
	}
	if news, _ := s.newsOfSwarm(childOfLead); news != (swarmNews{}) {
		t.Fatalf("it is not done: %+v", news)
	}
	// The user can write to any session of the swarm.
	s.releaseReports(byAPage, childOfLead, "Go on")
	if got := reports(t, s); len(got) != swarms.MaxReportRuns+2 || waiting(t, s) != 0 {
		t.Fatalf("%d reports, %d wait", len(got), waiting(t, s))
	}
	if end(200) {
		t.Fatal("the count did not begin again")
	}
	select {
	case again := <-pushes:
		t.Fatalf("told twice: %v", again)
	default:
	}
}

func TestTwoThatEndTogetherAtTheLimitTellHimOnce(t *testing.T) {
	s := startReports(t, finished)
	push, pushes := readablePushes(t)
	s.push = push
	for range swarms.MaxReportRuns {
		s.queueReport("", "lead.jsonl", "x")
	}
	if !s.queueReport("", "lead.jsonl", "a") || !s.queueReport("", "lead.jsonl", "b") { // both, before either tells
		t.Fatal("not withheld")
	}
	s.tellReportsWait(childOfLead)
	s.tellReportsWait(childOfLead)
	expectPush(t, pushes, map[string]string{"type": "swarm", "sessionId": "lead.jsonl", "about": childOfLead, "title": "hello", "body": "hello needs you"})
	select {
	case again := <-pushes:
		t.Fatalf("told twice: %v", again)
	case <-time.After(200 * time.Millisecond):
	}
}

func waiting(t *testing.T, s *Server) int {
	t.Helper()
	swarm, err := s.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	count, err := s.swarms.Withheld(swarm.ID)
	if err != nil {
		t.Fatal(err)
	}
	return count
}

func TestASessionCannotLetTheReportsGoOn(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err == nil {
		err = s.swarms.Fill(node, childOfLead)
	}
	if err == nil {
		err = s.swarms.Withhold(swarms.Report{SessionID: "lead.jsonl", Message: "x"})
	}
	if err != nil {
		t.Fatal(err)
	}
	if status, answer := askFromProgram(t, url+"/api/swarm?id=lead.jsonl", `{"goOn":true}`, ""); status != http.StatusForbidden {
		t.Fatalf("%d %v", status, answer)
	}
	if waiting(t, s) != 1 {
		t.Fatal("it went on")
	}
	if status, answer := askFromProgram(t, url+"/api/swarm?id=lead.jsonl", `{"goOn":true}`, url); status != http.StatusOK || answer["waitingReports"] != 0.0 {
		t.Fatalf("a page: %d %v", status, answer)
	}
}
