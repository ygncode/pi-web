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
	hub.chatSender.(*swarmSender).session = "mid.jsonl" // it asks now
	id := startedThere(t, url, remote)
	var refused swarms.Refusal
	if _, err := remote.swarms.Reserve(id, func(string, string) bool { return true }); !errors.As(err, &refused) {
		t.Fatal("it began a swarm of its own", err)
	}
	if remote.isInSwarm(id) {
		t.Fatal("a refused start leaves a swarm")
	}
}
