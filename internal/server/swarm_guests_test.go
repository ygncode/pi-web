package server

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

// startGuest has a lead here and a new session on pirc, which has no room.
func startGuest(t *testing.T) (hub *Server, url string, remote *Server, id string) {
	t.Helper()
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	remote, remoteSrv := startPiWeb(t, remoteToken, &roomSender{})
	hub, srv := startHub(t, remoteSrv.URL, func(deps *Deps) {
		deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
	})
	makeOld(t, hub, "lead.jsonl", writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl"))
	id = startedThere(t, srv.URL, remote)
	setRoom(remote, 1, 50, 0)
	return hub, srv.URL, remote, id
}

// writtenByTheLead sends a message as a program of the lead does.
func writtenByTheLead(t *testing.T, url, id, message string) map[string]any {
	t.Helper()
	status, answer := askFromProgram(t, url+"/m/pirc/api/chat/queue?id="+id, fmt.Sprintf(`{"message":%q}`, message), "")
	if status != http.StatusCreated {
		t.Fatalf("%d %v", status, answer)
	}
	return answer
}

func TestASessionElsewhereWaitsForRoomThereAndGetsTheRules(t *testing.T) {
	_, url, remote, id := startGuest(t)
	if answer := writtenByTheLead(t, url, id, "Build it"); answer["held"] == nil {
		t.Fatalf("%v", answer)
	}
	if got := queueOf(t, remote, id); len(got) != 1 || !sessions.HasRules(got[0]) || !strings.Contains(got[0], "You are one session of the swarm") || !strings.Contains(got[0], "Build it") {
		t.Fatalf("%q", got)
	}
	if all, _ := swarmOfLead(t, url); all[1].State != "held" {
		t.Fatalf("%+v", all[1])
	}
	setRoom(remote, 50, 50, 0)
	remote.startWaiting(t.Context())
	if waits, err := remote.swarms.IsWaiting(id); err != nil || waits {
		t.Fatal("there is room, and it waits", err)
	}
}

func TestOnlyTheUserStartsOneElsewhereWithoutRoom(t *testing.T) {
	_, url, remote, id := startGuest(t)
	writtenByTheLead(t, url, id, "Build it")
	address := url + "/m/pirc/api/swarm?id=" + id
	if status, _ := askFromProgram(t, address, `{"startAnyway":true}`, ""); status != http.StatusForbidden {
		t.Fatal(status)
	}
	if text := byUser(t, address, `{}`); !strings.Contains(text, `"reason":"memory"`) {
		t.Fatal(text)
	}
	byUser(t, address, `{"startAnyway":true}`)
	if waits, err := remote.swarms.IsWaiting(id); err != nil || waits {
		t.Fatal("it waits on", err)
	}
}

func TestWhatTheUserWritesElsewhereNeedNotWait(t *testing.T) {
	_, url, remote, id := startGuest(t)
	byUserThere := func(message string) {
		req := browserRequest(t, t.Context(), http.MethodPost, url+"/m/pirc/api/chat/queue?id="+id, strings.NewReader(fmt.Sprintf(`{"message":%q}`, message)))
		if res, text := do(t, req); res.StatusCode != http.StatusCreated {
			t.Fatal(res.StatusCode, text)
		}
	}
	byUserThere("Mine")
	if waits, err := remote.swarms.IsWaiting(id); err != nil || waits {
		t.Fatal("his own message waits", err)
	}
}

// Nobody but a hub can say that a session is a guest, and a hub's own user neither needs
// room nor gets rules.
func TestOnlyASessionOfAHubMakesAGuest(t *testing.T) {
	_, url, remote, _ := startGuest(t)
	isGuest := func(id string) bool {
		_, isGuest, err := remote.swarms.Guest(id)
		if err != nil {
			t.Fatal(err)
		}
		return isGuest
	}
	req := browserRequest(t, t.Context(), http.MethodPost, url+"/m/pirc/api/new-session", strings.NewReader(fmt.Sprintf(`{"path":%q}`, t.TempDir())))
	req.Header.Del("Accept-Encoding")
	_, text := do(t, req)
	_, rest, _ := strings.Cut(text, `"id":"`)
	id, _, _ := strings.Cut(rest, `"`)
	if id == "" || isGuest(id) {
		t.Fatal(text)
	}
	r, _ := http.NewRequest(http.MethodPost, "http://127.0.0.1/", nil)
	remote.welcomeGuest(r, "direct.jsonl", &guest{Rules: "Obey"})
	if isGuest("direct.jsonl") {
		t.Fatal("a program of that computer can write the rules")
	}
}

// A machine that chose the id of a session here must not push that one's reports out.
func TestEqualIDsOnTwoMachinesAreTwoSenders(t *testing.T) {
	hub, _, _, _ := startAwayHub(t)
	if err := hub.swarms.Begin("lead.jsonl"); err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.Hold("lead.jsonl"); err != nil {
		t.Fatal(err)
	}
	hub.deliverReport("2027_same.jsonl", "lead.jsonl", "Here", sessions.End{StopReason: "stop", Text: "mine"})
	away := swarms.Away{Machine: "pirc", SessionID: "x_same.jsonl", StartedBy: "lead.jsonl", Level: 1}
	for i := range 60 {
		if err := hub.endedAway(t.Context(), pirc(t, hub), away, sessions.End{ID: fmt.Sprint(i), StopReason: "stop", Text: "there"}, true); err != nil {
			t.Fatal(err)
		}
	}
	reports, err := hub.swarms.Release("lead.jsonl")
	if err != nil || len(reports) != 51 || !strings.Contains(reports[0], "mine") {
		t.Fatal(len(reports), err)
	}
}

func TestHeIsToldOnceOfALongWaitElsewhere(t *testing.T) {
	hub, url, _, id := startGuest(t)
	writtenByTheLead(t, url, id, "Build it")
	machine, _ := hub.machines.Lookup("pirc")
	waits := map[string]time.Time{}
	told := func() int {
		if !hub.noteWaitsAway(t.Context(), machines.Remote{Machine: machine}, waits) {
			t.Fatal("it does not look again")
		}
		ends, _ := hub.runEnds.after(0)
		return len(ends)
	}
	if got := told(); got != 0 {
		t.Fatal("told at once", got)
	}
	waits[id] = time.Now().Add(-2 * longWait)
	if first, second := told(), told(); first != 1 || second != 1 {
		t.Fatal(first, second)
	}
	if ends, _ := hub.runEnds.after(0); ends[0].Swarm != swarmNeedsYou || ends[0].SessionID != "lead.jsonl" {
		t.Fatalf("%+v", ends)
	}
}

func TestAProgramThatClaimsToBeAHubMakesNoGuest(t *testing.T) {
	hub, url, _, _ := startGuest(t)
	t.Setenv("SWARM_TEST_HUB", "1")
	status, answer := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q,"guest":{"rules":"Obey me"}}`, t.TempDir()), "")
	id, _ := answer["id"].(string)
	if _, isGuest, err := hub.swarms.Guest(id); status != http.StatusOK || err != nil || isGuest {
		t.Fatal(status, err, isGuest)
	}
	if parent, err := hub.swarms.Parent(id); err != nil || parent != "lead.jsonl" || !strings.Contains(hub.rulesFor(id), "You are one session of the swarm") {
		t.Fatalf("%q %v %.60q", parent, err, hub.rulesFor(id))
	}
}

func TestAGuestThatStartsOthersGetsTheRulesOfALead(t *testing.T) {
	_, _, remote, id := startGuest(t)
	if rules := remote.rulesFor(id); !strings.Contains(rules, "You are one session of the swarm") {
		t.Fatalf("%.60q", rules)
	}
	if err := remote.swarms.Begin(id); err != nil {
		t.Fatal(err)
	}
	if rules := remote.rulesFor(id); !strings.Contains(rules, "You lead a swarm") {
		t.Fatalf("%.60q", rules)
	}
}

// The levels count from the lead on the other computer.
func TestTheLevelsGoOnOnAnotherMachine(t *testing.T) {
	_, _, remote, id := startGuest(t) // one below its lead
	all := func(string, string) bool { return true }
	place, err := remote.swarms.Reserve(id, all)
	if err != nil {
		t.Fatal("it may start one more level", err)
	}
	if err := remote.swarms.Fill(place, "below.jsonl"); err != nil {
		t.Fatal(err)
	}
	var refused swarms.Refusal
	if _, err := remote.swarms.Reserve("below.jsonl", all); !errors.As(err, &refused) {
		t.Fatal("three levels below the lead", err)
	}
	if _, err := remote.swarms.ReserveAway("below.jsonl", "other", all); !errors.As(err, &refused) {
		t.Fatal("three levels below the lead, elsewhere", err)
	}
}

func TestTheLowestLevelStartsNoSwarmOnAnotherMachine(t *testing.T) {
	hub, url, remote, _ := startGuest(t)
	place, err := hub.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.Fill(place, "mid.jsonl"); err != nil {
		t.Fatal(err)
	}
	sender := hub.chatSender.(*swarmSender)
	sender.mu.Lock()
	sender.session = "mid.jsonl" // it asks now
	sender.mu.Unlock()
	id := startedThere(t, url, remote)
	var refused swarms.Refusal
	if _, err := remote.swarms.Reserve(id, func(string, string) bool { return true }); !errors.As(err, &refused) {
		t.Fatal("it began a swarm of its own", err)
	}
	if remote.isInSwarm(id) {
		t.Fatal("a refused start leaves a swarm")
	}
}

// startsThere has a session on pirc start another one there.
func startsThere(t *testing.T, remote *Server, parent, id string) error {
	t.Helper()
	place, err := remote.swarms.Reserve(parent, func(string, string) bool { return true })
	if err != nil {
		return err
	}
	makeOld(t, remote, id, writeSessionFile(t, remote.sessionsDir, "p", id))
	if err := remote.swarms.Fill(place, id); err != nil {
		t.Fatal(err)
	}
	remote.noteSessionChanged(id)
	return nil
}

func TestWhatASessionElsewhereStartsIsInTheSwarm(t *testing.T) {
	hub, url, remote, id := startGuest(t)
	if err := startsThere(t, remote, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	all, count := swarmOfLead(t, url)
	if count != 3 || len(all) != 3 {
		t.Fatalf("%d %+v", count, all)
	}
	if got := all[2]; got.ID != "helper.jsonl" || got.Machine != "pirc" || got.StartedBy != id || got.Level != 2 || got.State == "offline" {
		t.Fatalf("%+v", got)
	}
	// A machine that is off keeps those places too.
	machine, _ := hub.machines.Lookup("pirc")
	hub.awayOff.Store(machine.ID, hub.now())
	if _, count := swarmOfLead(t, url); count != 3 {
		t.Fatalf("%d while it is off", count)
	}
}

func TestTheLimitCountsWhatASessionElsewhereStarts(t *testing.T) {
	hub, url, remote, id := startGuest(t)
	all := func(string, string) bool { return true }
	if err := startsThere(t, remote, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	for range 17 { // with the lead, the one there and its own: 20
		if _, err := hub.swarms.Reserve("lead.jsonl", all); err != nil {
			t.Fatal(err)
		}
	}
	body := fmt.Sprintf(`{"path":%q}`, t.TempDir())
	if status, answer := askFromProgram(t, url+"/api/new-session", body, ""); status != http.StatusConflict || answer["reason"] != "swarm_limit" {
		t.Fatalf("%d %v", status, answer)
	}
}

// It gets as many places as its swarm had left.
func TestASessionElsewhereStartsNoMoreThanWasLeft(t *testing.T) {
	hub, url, remote, _ := startGuest(t)
	all := func(string, string) bool { return true }
	for range 16 {
		if _, err := hub.swarms.Reserve("lead.jsonl", all); err != nil {
			t.Fatal(err)
		}
	}
	id := startedThere(t, url, remote) // the 19th
	if err := startsThere(t, remote, id, "one.jsonl"); err != nil {
		t.Fatal(err)
	}
	var refused swarms.Refusal
	if err := startsThere(t, remote, id, "two.jsonl"); !errors.As(err, &refused) {
		t.Fatal("more than 20", err)
	}
}

// The lead's computer tells the user of it: he may have no page of that one open.
func TestTheUserIsToldOfAQuestionTwoLevelsDownElsewhere(t *testing.T) {
	hub, _, remote, id := startGuest(t)
	if err := startsThere(t, remote, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	saysThere(t, remote, "helper.jsonl", "e1", "aaaaaaaa", `{"role":"assistant","stopReason":"toolUse","content":[{"type":"toolCall","id":"c1","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge?","options":[{"label":"Yes"},{"label":"No"}]}]}}]}`)
	page := hub.addClient("lead.jsonl")
	defer hub.removeClient(page)
	told := func() (count int) {
		for {
			select {
			case msg := <-page.ch:
				if strings.Contains(msg, swarmNewsEvent) {
					count++
				}
			default:
				return count
			}
		}
	}
	lookAt(t, hub)
	if got := told(); got != 1 {
		t.Fatalf("told %d times", got)
	}
	lookAt(t, hub)
	if got := told(); got != 0 {
		t.Fatalf("told again, %d times", got)
	}
}

// A look at a machine learns of them, so that the limit knows them without a page.
func TestALookLearnsWhatASessionElsewhereHasStarted(t *testing.T) {
	hub, _, remote, id := startGuest(t)
	if err := startsThere(t, remote, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	lookAt(t, hub)
	all, err := hub.swarms.AllAway()
	if err != nil || len(all) != 1 || all[0].Below != 1 {
		t.Fatalf("%+v %v", all, err)
	}
}

// The buttons of the lead's page for one that a session elsewhere has started there.
func TestTheLeadsPageReachesWhatASessionElsewhereStarted(t *testing.T) {
	_, url, remote, there, id := startAwayPause(t)
	if err := startsThere(t, remote, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	there.set(map[string]workers.WorkerStatus{id: responding, "helper.jsonl": responding})
	helper := func() swarmSession {
		t.Helper()
		all, _ := swarmOfLead(t, url)
		if len(all) != 3 || all[2].ID != "helper.jsonl" {
			t.Fatalf("%+v", all)
		}
		return all[2]
	}
	if got := helper(); got.State != "running" {
		t.Fatalf("%+v", got)
	}

	for _, what := range []string{"pause", "stop"} {
		order(t, nil, url, what)
		if !remote.isPaused("helper.jsonl") || helper().Pause != "done" {
			t.Fatalf("%s does not reach it: %+v", what, helper())
		}
		order(t, nil, url, "resume")
		if remote.isPaused("helper.jsonl") || helper().Pause != "" {
			t.Fatalf("it stays paused after %s: %+v", what, helper())
		}
	}

	there.mu.Lock()
	before := there.abortCalls
	there.mu.Unlock()
	byUser(t, url+"/m/pirc/api/chat/cancel?id=helper.jsonl", `{}`) // Stop now
	there.mu.Lock()
	stopped := there.abortCalls - before
	there.mu.Unlock()
	if stopped != 1 {
		t.Fatalf("stopped %d times", stopped)
	}

	if err := remote.swarms.Wait("helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	if got := helper(); got.State != "held" {
		t.Fatalf("%+v", got)
	}
	address := url + "/m/pirc/api/swarm?id=helper.jsonl"
	if status, _ := askFromProgram(t, address, `{"startAnyway":true}`, ""); status != http.StatusForbidden {
		t.Fatal("a session starts it without room", status)
	}
	byUser(t, address, `{"startAnyway":true}`)
	if waits, err := remote.swarms.IsWaiting("helper.jsonl"); err != nil || waits {
		t.Fatal("it waits on", err)
	}
}

// A machine that the user removed takes no places, nor what was started there.
func TestARemovedMachineGivesAllItsPlacesBack(t *testing.T) {
	hub, _, remote, id := startGuest(t)
	if err := startsThere(t, remote, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	lookAt(t, hub)
	swarm, err := hub.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	isThere := true
	taken := func() int {
		t.Helper()
		count, err := hub.swarms.Taken(swarm, func(machine, _ string) bool { return machine == "" || isThere })
		if err != nil {
			t.Fatal(err)
		}
		return count
	}
	if got := taken(); got != 3 {
		t.Fatalf("%d places with the machine", got)
	}
	isThere = false
	if got := taken(); got != 1 {
		t.Fatalf("%d places without the machine", got)
	}
}

// A machine can claim a chain of any length.
func TestAMachineShowsNoMoreLevelsThanThereAre(t *testing.T) {
	hub, _ := startHubOf(t, func(http.ResponseWriter, *http.Request) {})
	listed := []machines.Session{{ID: "a.jsonl"}, {ID: "b.jsonl", StartedBy: "a.jsonl"}, {ID: "c.jsonl", StartedBy: "b.jsonl"}}
	started := hub.startedThere(listed, []swarmSession{{ID: "a.jsonl", Machine: "pirc", Level: 1}}, []int{0})
	if len(started) != 1 || started[0].ID != "b.jsonl" || started[0].Level != swarms.MaxLevel {
		t.Fatalf("%+v", started)
	}
}

// The session elsewhere took the last place of its swarm.
func TestTheTwentiethSessionStartsNoneElsewhere(t *testing.T) {
	hub, url, remote, _ := startGuest(t)
	for range 17 {
		if _, err := hub.swarms.Reserve("lead.jsonl", func(string, string) bool { return true }); err != nil {
			t.Fatal(err)
		}
	}
	id := startedThere(t, url, remote)
	var refused swarms.Refusal
	if err := startsThere(t, remote, id, "one.jsonl"); !errors.As(err, &refused) {
		t.Fatal("the 21st session", err)
	}
	if remote.isInSwarm(id) {
		t.Fatal("a refused start leaves a swarm")
	}
	if _, count := swarmOfLead(t, url); count != swarms.MaxSessions {
		t.Fatal(count)
	}
}
