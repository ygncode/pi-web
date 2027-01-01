package server

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"testing"

	"pi-web/internal/workers"
)

type pauseSender struct {
	roomSender
	askedMu    sync.Mutex
	asked      []string
	isStopping bool
}

func (s *pauseSender) StopWhenSafe(sessionID string, stop bool) bool {
	s.askedMu.Lock()
	defer s.askedMu.Unlock()
	s.asked = append(s.asked, fmt.Sprint(sessionID, " ", stop))
	return s.isStopping
}

func (s *pauseSender) hasAsked(what string) bool {
	s.askedMu.Lock()
	defer s.askedMu.Unlock()
	return slices.Contains(s.asked, what)
}

func startPauseServer(t *testing.T) (s *Server, url, child string, sender *pauseSender) {
	t.Helper()
	sender = &pauseSender{roomSender: roomSender{pid: os.Getpid()}}
	s, srv := startPiWeb(t, "", sender)
	writeSessionFile(t, s.sessionsDir, "p", "lead.jsonl")
	s.queueDrainer = newQueueDrainer(s)
	child = newBelowLead(t, srv.URL)
	sender.set(map[string]workers.WorkerStatus{"lead.jsonl": {State: workers.WorkerStateIdle, Model: "m"}, child: responding})
	return s, srv.URL, child, sender
}

func queueOf(t *testing.T, s *Server, id string) []string {
	t.Helper()
	list, err := s.chatQueue.List(id)
	if err != nil {
		t.Fatal(err)
	}
	var messages []string
	for _, item := range list.Items {
		messages = append(messages, item.Message)
	}
	return messages
}

func TestNothingStartsInAPausedSwarm(t *testing.T) {
	s, url, child, sender := startPauseServer(t)
	// A session may pause, not resume.
	if status, answer := askFromProgram(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`, ""); status != http.StatusOK || answer["paused"] != true {
		t.Fatalf("%d %v", status, answer)
	}
	if !sender.hasAsked(child+" true") || sender.hasAsked("lead.jsonl true") {
		t.Fatalf("%v", sender.asked)
	}
	if status, _ := askFromProgram(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`, ""); status != http.StatusForbidden {
		t.Fatalf("a session resumes: %d", status)
	}
	if status, answer := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), ""); status != http.StatusConflict || answer["reason"] != "swarm_paused" {
		t.Fatalf("a new session: %d %v", status, answer)
	}
	// Also what the user writes waits.
	for _, origin := range []string{"", url} {
		if status, answer := askFromProgram(t, url+"/api/chat/queue?id=lead.jsonl", `{"message":"go"}`, origin); status != http.StatusCreated || answer["held"] != pausedForAgent {
			t.Fatalf("%d %v", status, answer)
		}
	}
	s.queueDrainer.drainSession("lead.jsonl")
	if got := queueOf(t, s, "lead.jsonl"); len(got) != 2 {
		t.Fatalf("%q", got)
	}
	if row, err := s.readSessionIndexRow(child); err != nil || !row.Paused {
		t.Fatalf("%+v %v", row, err)
	}
	// Asked again after a restart, when a pi was at work.
	sender.askedMu.Lock()
	sender.asked = nil
	sender.askedMu.Unlock()
	if s.keepPaused(); !sender.hasAsked(child + " true") {
		t.Fatal("not asked again")
	}
	if news, _ := s.newsOfSwarm(child); news != (swarmNews{}) {
		t.Fatalf("%+v", news)
	}
}

func TestResume(t *testing.T) {
	aborted := `{"type":"message","id":"b","parentId":"aaaaaaaa","message":{"role":"assistant","content":[],"stopReason":"aborted"}}`
	finished := `{"type":"message","id":"b","parentId":"aaaaaaaa","message":{"role":"assistant","content":[],"stopReason":"stop"}}`
	for name, tc := range map[string]struct {
		end                      string
		isResponding, isStopping bool
		goesOn                   bool
	}{
		"it was stopped":         {end: aborted, goesOn: true},
		"it came to its own end": {end: finished},
		"its step has not ended": {end: finished, isResponding: true},
		"its stop is on the way": {end: finished, isResponding: true, isStopping: true, goesOn: true},
	} {
		t.Run(name, func(t *testing.T) {
			s, url, child, sender := startPauseServer(t)
			askFromProgram(t, url+"/api/swarm?id="+child, `{"pause":true}`, url)
			resolved, err := s.resolveSummary(child)
			if err != nil {
				t.Fatal(err)
			}
			file, err := os.OpenFile(filepath.Clean(resolved.Path), os.O_APPEND|os.O_WRONLY, 0)
			if err != nil {
				t.Fatal(err)
			}
			fmt.Fprintln(file, tc.end)
			file.Close()
			sender.askedMu.Lock()
			sender.isStopping = tc.isStopping
			sender.askedMu.Unlock()
			if !tc.isResponding {
				sender.set(map[string]workers.WorkerStatus{child: {State: workers.WorkerStateIdle, Model: "m"}})
				if s.reportToParent(child); tc.goesOn && len(queueOf(t, s, "lead.jsonl")) != 0 {
					t.Fatal("the pause is reported as a stop")
				}
			}
			if status, answer := askFromProgram(t, url+"/api/swarm?id="+child, `{"resume":true}`, url); status != http.StatusOK || answer["paused"] != false {
				t.Fatalf("%d %v", status, answer)
			}
			got := queueOf(t, s, child)
			if (len(got) == 1) != tc.goesOn || (tc.goesOn && !strings.HasPrefix(got[0], "pi-web: The user paused")) {
				t.Fatalf("%q", got)
			}
			if !sender.hasAsked(child + " false") {
				t.Fatal("the run is still to be stopped")
			}
		})
	}
}
