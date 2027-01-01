package server

import (
	"fmt"
	"maps"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/workers"
)

func TestWhatIsToldAboutASwarm(t *testing.T) {
	member := func(id, stopReason, lastActivity string) swarmMember {
		return swarmMember{id: id, name: "name of " + id, hasFailed: stopReason == "error", isAborted: stopReason == "aborted", lastActivity: lastActivity}
	}
	asking := member("a", "", "2")
	asking.question = true
	lead, done, failed := member("lead", "stop", "2"), member("a", "stop", "3"), member("a", "error", "3")
	needsYou, isDone, hasFailed := swarmNews{"lead", swarmNeedsYou, "name of lead"}, swarmNews{"lead", swarmDone, "name of lead"}, swarmNews{"lead", swarmFailed, "name of lead"}
	for name, tc := range map[string]struct {
		members   []swarmMember
		ended     string
		isWorking bool
		isUserRun bool
		want      swarmNews
	}{
		"one ends while others work":           {[]swarmMember{lead, done}, "a", true, false, swarmNews{}},
		"the lead ends while others work":      {[]swarmMember{lead, done}, "lead", true, false, swarmNews{}},
		"the last one ends":                    {[]swarmMember{lead, done}, "a", false, false, isDone},
		"the lead ends last":                   {[]swarmMember{lead, done}, "lead", false, false, swarmNews{Session: "lead"}},
		"a question, also while others work":   {[]swarmMember{lead, asking}, "a", true, false, needsYou},
		"rest with a question told before":     {[]swarmMember{lead, asking, member("b", "stop", "3")}, "b", false, false, swarmNews{}},
		"the user wrote to it":                 {[]swarmMember{lead, done}, "a", true, true, swarmNews{Session: "a"}},
		"it failed while others work":          {[]swarmMember{lead, failed}, "a", true, false, swarmNews{}},
		"it failed and nothing works":          {[]swarmMember{lead, failed}, "a", false, false, hasFailed},
		"it failed before the lead's last run": {[]swarmMember{member("lead", "stop", "4"), failed}, "lead", false, false, swarmNews{Session: "lead"}},
		"the lead failed":                      {[]swarmMember{member("lead", "error", "4"), done}, "lead", false, false, hasFailed},
		"one failed, the user stops the last":  {[]swarmMember{lead, member("b", "error", "3"), member("a", "aborted", "4")}, "a", false, false, hasFailed},
		"the user stopped it":                  {[]swarmMember{lead, member("a", "aborted", "3")}, "a", false, false, swarmNews{}},
	} {
		if got := tellSwarm(tc.members, tc.ended, tc.isWorking, tc.isUserRun, false); got != tc.want {
			t.Errorf("%s: %+v, want %+v", name, got, tc.want)
		}
	}
}

func TestTheSwarmIsDoneWhenTheLeadHasReadTheReports(t *testing.T) {
	members := []swarmMember{{id: "lead", name: "R", lastActivity: "4"}, {id: "a", lastActivity: "3"}}
	if got, want := tellSwarm(members, "lead", false, false, true), (swarmNews{"lead", swarmDone, "R"}); got != want {
		t.Fatalf("%+v", got)
	}
}

func TestSessionsOfASwarmAreSilent(t *testing.T) {
	s, _ := startPiWeb(t, "", &swarmSender{session: "lead.jsonl", pid: os.Getpid()}, func(deps *Deps) { deps.DisableBackgroundJobs = false })
	push, pushes := readablePushes(t)
	s.push = push
	for _, id := range []string{"lead.jsonl", "a.jsonl", "alone.jsonl"} {
		writeSessionFile(t, s.sessionsDir, "p", id)
	}
	node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err == nil {
		err = s.swarms.Fill(node, "a.jsonl")
	}
	if err != nil {
		t.Fatal(err)
	}
	write := func(id, line string) {
		file, err := os.OpenFile(filepath.Join(s.sessionsDir, "p", id), os.O_APPEND|os.O_WRONLY, 0)
		if err != nil {
			t.Fatal(err)
		}
		defer file.Close()
		if _, err := file.WriteString(line + "\n"); err != nil {
			t.Fatal(err)
		}
	}
	answer := func(id, entry, parent string) {
		write(id, fmt.Sprintf(`{"type":"message","id":%q,"parentId":%q,"timestamp":%q,"message":{"role":"assistant","content":[{"type":"text","text":"ok"}],"stopReason":"stop"}}`,
			entry, parent, time.Now().UTC().Format("2006-01-02T15:04:05.000Z")))
	}
	write("lead.jsonl", `{"type":"session_info","id":"n","parentId":"aaaaaaaa","timestamp":"2026-05-06T00:00:02.000Z","name":"Release 2.0"}`)
	answer("lead.jsonl", "l1", "n")
	rest := func() {
		t.Helper()
		eventually(t, "all to be idle", func() bool { return !s.computeRunningStatus("lead.jsonl") && !s.computeRunningStatus("a.jsonl") })
		// The server itself tells the ends of these writes; wait for them.
		time.Sleep(300 * time.Millisecond)
		for len(pushes) > 0 {
			<-pushes
		}
		_ = s.chatQueue.Clear("lead.jsonl") // reports of those ends
	}
	rest()
	// Or the lead would have them to read each time.
	swarm, err := s.swarms.Of("lead.jsonl")
	if err == nil {
		err = s.swarms.SetReports(swarm.ID, false)
	}
	if err != nil {
		t.Fatal(err)
	}
	page := s.addClient("lead.jsonl")
	defer s.removeClient(page)

	answer("a.jsonl", "b1", "aaaaaaaa")
	rest()
	s.swarmTold.mu.Lock()
	clear(s.swarmTold.restToldAt)
	s.swarmTold.mu.Unlock()
	s.notifyResponseDone("a.jsonl")
	expectPush(t, pushes, map[string]string{"type": "swarm", "sessionId": "lead.jsonl", "about": "a.jsonl", "title": "Release 2.0", "body": "Release 2.0 is done"})
	eventually(t, "the open page to be told", func() bool {
		select {
		case event := <-page.ch:
			return event == "event: swarm-news\ndata: {}"
		default:
			return false
		}
	})
	// The same rest is not told twice.
	s.notifyResponseDone("a.jsonl")
	// What the user wrote himself is told as always.
	s.noteUserMessage("a.jsonl", sourceThisPage)
	s.notifyResponseDone("a.jsonl")
	expectPush(t, pushes, map[string]string{"type": "session-done", "sessionId": "a.jsonl", "title": "pi session", "body": "Response ready"})
	// And a session in no swarm too.
	s.noteUserMessage("alone.jsonl", sourceThisPage)
	s.notifyResponseDone("alone.jsonl")
	expectPush(t, pushes, map[string]string{"type": "session-done", "sessionId": "alone.jsonl", "title": "pi session", "body": "Response ready"})
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if len(s.swarmTold.userRuns) != 0 {
		t.Fatalf("%v", s.swarmTold.userRuns)
	}
}

func TestAHubTellsNewsOfASwarmInItsOwnWords(t *testing.T) {
	push, pushes := readablePushes(t)
	for kind, body := range map[string]string{
		swarmNeedsYou: "A swarm on PC needs you", swarmDone: "A swarm on PC is done", "<anything>": "Response ready on PC",
	} {
		push.NotifyMachineDone(machines.Machine{ID: "pc", Name: "PC"}, runEnd{SessionID: "lead.jsonl", Swarm: kind})
		if got := <-pushes; got["body"] != body {
			t.Errorf("%s: %q, want %q", kind, got["body"], body)
		}
	}
}

// statusSender says how each session is.
type statusSender struct {
	fakeSender
	statusMu sync.Mutex
	busy     map[string]workers.WorkerStatus
}

func (s *statusSender) Status(sessionID string) workers.WorkerStatus {
	s.statusMu.Lock()
	defer s.statusMu.Unlock()
	return s.busy[sessionID]
}

func (s *statusSender) set(busy map[string]workers.WorkerStatus) {
	s.statusMu.Lock()
	defer s.statusMu.Unlock()
	s.busy = maps.Clone(busy) // the test goes on with its own
}

func TestAShellCommandOrACompactionIsNoWorkOfASwarm(t *testing.T) {
	running := workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m"}
	onlyBash, compacting := running, running
	onlyBash.BashOnly = true
	compacting.Compaction = &workers.Compaction{State: workers.CompactionRunning, Reason: workers.CompactionReasonManual}
	for name, tc := range map[string]struct {
		other workers.WorkerStatus
		want  string
	}{
		"a response": {running, ""}, "a shell command": {onlyBash, "lead.jsonl"}, "a compaction": {compacting, "lead.jsonl"},
	} {
		t.Run(name, func(t *testing.T) {
			idle := workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "m"}
			s, _ := startPiWeb(t, "", &statusSender{busy: map[string]workers.WorkerStatus{"lead.jsonl": idle, "b.jsonl": tc.other}})
			for _, id := range []string{"lead.jsonl", "b.jsonl"} {
				writeSessionFile(t, s.sessionsDir, "p", id)
			}
			node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
			if err == nil {
				err = s.swarms.Fill(node, "b.jsonl")
			}
			if err != nil {
				t.Fatal(err)
			}
			if news, ok := s.newsOfSwarm("lead.jsonl"); !ok || news.Session != tc.want {
				t.Fatalf("%+v %v", news, ok)
			}
		})
	}
}

func TestASwarmIsNotDoneWhenOneWasCutOff(t *testing.T) {
	idle := workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "m"}
	s, _ := startPiWeb(t, "", &statusSender{busy: map[string]workers.WorkerStatus{"lead.jsonl": idle, "b.jsonl": idle}})
	for _, id := range []string{"lead.jsonl", "b.jsonl"} {
		writeSessionFile(t, s.sessionsDir, "p", id) // ends with the message of the user
	}
	node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err == nil {
		err = s.swarms.Fill(node, "b.jsonl")
	}
	if err != nil {
		t.Fatal(err)
	}
	if news, _ := s.newsOfSwarm("b.jsonl"); news.Kind != swarmFailed {
		t.Fatalf("%+v", news)
	}
}

func TestTheNameOfASwarmFitsIntoAPush(t *testing.T) {
	push, pushes := readablePushes(t)
	push.NotifySwarm(swarmNews{"lead.jsonl", swarmDone, "Re\u202elease\n2.0 " + strings.Repeat("x", 5000)}, "a.jsonl")
	if got := (<-pushes)["title"]; !strings.HasPrefix(got, "Release 2.0 xxx") || len([]rune(got)) != 100 {
		t.Fatalf("%q", got)
	}
}

func TestAHubHearsOfAQuestionAfterAnInterruption(t *testing.T) {
	s, _ := startPiWeb(t, "", nil)
	question := runEnd{SessionID: "lead.jsonl", Seq: 1, Swarm: swarmNeedsYou}
	ends := []runEnd{question, {SessionID: "lead.jsonl", Seq: 2}, {SessionID: "lead.jsonl", Seq: 3}}
	if got := s.stillFinished(ends); len(got) != 2 || got[0].Seq != 1 || got[1].Seq != 3 {
		t.Fatalf("%+v", got)
	}
	s.lastKnownMu.Lock()
	s.lastKnown["lead.jsonl"] = struct{}{} // it works again
	s.lastKnownMu.Unlock()
	if got := s.stillFinished(ends); len(got) != 1 || got[0].Seq != 1 {
		t.Fatalf("%+v", got)
	}
}
