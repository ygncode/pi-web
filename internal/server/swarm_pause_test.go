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
	// With a queue drainer, whose loop does not run.
	s, srv := startPiWeb(t, "", sender, func(deps *Deps) { deps.DisableBackgroundJobs = false })
	writeSessionFile(t, s.sessionsDir, "p", "lead.jsonl")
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

// Stop all, and Resume before the run is over: the abort arrives after the resume.
func TestResumeWhileAStopIsOnItsWay(t *testing.T) {
	for name, stop := range map[string]func(s *Server, url, child string){
		"Stop all": func(_ *Server, url, child string) {
			askFromProgram(t, url+"/api/swarm?id="+child, `{"stop":true}`, url)
		},
		"Stop now during a pause": func(_ *Server, url, child string) {
			askFromProgram(t, url+"/api/swarm?id="+child, `{"pause":true}`, url)
			askFromProgram(t, url+"/api/chat/cancel?id="+child, `{}`, url)
		},
	} {
		t.Run(name, func(t *testing.T) {
			s, url, child, sender := startPauseServer(t)
			stop(s, url, child)
			askFromProgram(t, url+"/api/swarm?id="+child, `{"resume":true}`, url)
			if got := queueOf(t, s, child); len(got) != 1 || !strings.HasPrefix(got[0], "pi-web: The user paused") {
				t.Fatalf("nothing tells it to go on: %q", got)
			}
			// Now it ends. The queue may be empty by then: its message is on the way.
			if err := s.chatQueue.Clear(child); err != nil {
				t.Fatal(err)
			}
			resolved, err := s.resolveSummary(child)
			if err != nil {
				t.Fatal(err)
			}
			file, err := os.OpenFile(resolved.Path, os.O_APPEND|os.O_WRONLY, 0)
			if err != nil {
				t.Fatal(err)
			}
			fmt.Fprintln(file, `{"type":"message","id":"b","message":{"role":"assistant","content":[],"stopReason":"aborted"}}`)
			file.Close()
			sender.set(map[string]workers.WorkerStatus{child: {State: workers.WorkerStateIdle, Model: "m"}})
			if s.reportToParent(child); len(queueOf(t, s, "lead.jsonl")) != 0 {
				t.Fatalf("its lead is told that it was stopped: %q", queueOf(t, s, "lead.jsonl"))
			}
			s.swarmTold.mu.Lock()
			defer s.swarmTold.mu.Unlock()
			if len(s.swarmTold.byPause) != 0 {
				t.Fatal("the next stop would not be reported")
			}
		})
	}
}

func TestChatInAPausedSwarm(t *testing.T) {
	s, url, child, _ := startPauseServer(t)
	swarm, err := s.swarms.Of(child)
	if err != nil {
		t.Fatal(err)
	}
	if ok, err := s.swarms.TakeReportRun(swarm.ID); !ok || err != nil {
		t.Fatal(err)
	}
	askFromProgram(t, url+"/api/swarm?id="+child, `{"pause":true}`, url)
	s.stoppedSends.add([]string{"x"})
	postChat(t, url, "lead.jsonl", map[string]string{"message": "He has it back", "sendId": "x"})
	if got := queueOf(t, s, "lead.jsonl"); len(got) != 0 {
		t.Fatalf("a stopped send waits: %q", got)
	}
	if status := postChat(t, url, "lead.jsonl", map[string]string{"message": "Later"}); status != http.StatusAccepted {
		t.Fatal(status)
	}
	if got := queueOf(t, s, "lead.jsonl"); len(got) != 1 {
		t.Fatalf("%q", got)
	}
	if runs, err := s.swarms.ReportRuns(swarm.ID); runs != 0 || err != nil {
		t.Fatal(runs, err)
	}
}

func TestADatabaseErrorStartsNothing(t *testing.T) {
	s, _, child, _ := startPauseServer(t)
	if _, err := s.db.Exec(`DROP TABLE swarm_paused`); err != nil {
		t.Fatal(err)
	}
	if !s.isPaused(child) {
		t.Fatal("a message would go out")
	}
}

// "Stop now" can arrive when the run is over. The next end of that session is its own.
func TestStopNowWithoutARunHidesNoLaterEnd(t *testing.T) {
	s, url, child, sender := startPauseServer(t)
	idle := workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "m"}
	shell := workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m", BashOnly: true}
	for name, status := range map[string]workers.WorkerStatus{"idle": idle, "a shell command": shell} {
		askFromProgram(t, url+"/api/swarm?id="+child, `{"pause":true}`, url)
		s.swarmTold.mu.Lock()
		clear(s.swarmTold.byPause) // as at the end of the run
		s.swarmTold.mu.Unlock()
		sender.set(map[string]workers.WorkerStatus{child: status})
		askFromProgram(t, url+"/api/chat/cancel?id="+child, `{}`, url)
		s.swarmTold.mu.Lock()
		if len(s.swarmTold.byPause) != 0 {
			t.Errorf("%s: %v", name, s.swarmTold.byPause)
		}
		s.swarmTold.mu.Unlock()
	}
}
