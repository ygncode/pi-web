package server

import (
	"fmt"
	"os"
	"strings"
	"testing"

	"pi-web/internal/sessions"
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
	node, err := s.swarms.Reserve("lead.jsonl", func(string) bool { return true })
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

func TestNoReportOfWhatTheParentKnows(t *testing.T) {
	for name, before := range map[string]func(*Server){
		"it wrote itself":       func(s *Server) { s.noteTold("lead.jsonl", "[Sent by the session (c0ffee00-1111)]\n\nDone.") },
		"the parent waits":      func(s *Server) { s.skipReport(childOfLead) },
		"the user wrote to it":  func(s *Server) { s.noteUserMessage(childOfLead, sourceThisPage) },
		"its next message runs": func(s *Server) { _, _ = s.chatQueue.Add(childOfLead, "go on", "", nil, "") },
	} {
		t.Run(name, func(t *testing.T) {
			s := startReports(t, finished)
			before(s)
			s.reportToParent(childOfLead)
			if got := reports(t, s); len(got) != 0 {
				t.Fatalf("%q", got)
			}
		})
	}
	t.Run("a stranger's message changes nothing", func(t *testing.T) {
		s := startReports(t, finished)
		s.noteTold("lead.jsonl", "[Sent by the session (deadbeef-2222)]\n\nDone.")
		s.reportToParent(childOfLead)
		s.reportToParent("lead.jsonl") // nobody started it
		if got := reports(t, s); len(got) != 1 {
			t.Fatalf("%q", got)
		}
	})
}
