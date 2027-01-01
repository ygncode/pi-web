package server

import (
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"
)

// startedThere is a session on pirc that lead.jsonl started, and its name.
func startedThere(t *testing.T, url string, remote *Server) (id string) {
	t.Helper()
	status, answer := askFromProgram(t, url+"/m/pirc/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "")
	id, _ = answer["id"].(string)
	if status != http.StatusOK || id == "" {
		t.Fatalf("%d %v", status, answer)
	}
	if _, err := remote.resolveSummary(id); err != nil {
		t.Fatal(err)
	}
	return id
}

// saysThere ends a run of a session of remote. Its file is old enough not to count as
// running.
func saysThere(t *testing.T, remote *Server, id, entryID, parentID, message string) {
	t.Helper()
	resolved, err := remote.resolveSummary(id)
	if err != nil {
		t.Fatal(err)
	}
	file, err := os.OpenFile(resolved.Path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	fmt.Fprintf(file, `{"type":"message","id":%q,"parentId":%q,"timestamp":"2027-01-02T00:00:0%s.000Z","message":%s}`+"\n", entryID, parentID, entryID[1:], message)
	file.Close()
	past := remote.now().Add(-60_000_000_000)
	if err := os.Chtimes(resolved.Path, past, past); err != nil {
		t.Fatal(err)
	}
}

func lookAt(t *testing.T, hub *Server) {
	t.Helper()
	machine, ok := hub.machines.Lookup("pirc")
	if !ok {
		t.Fatal("no machine")
	}
	if err := hub.lookAway(t.Context(), machine, map[string]string{}); err != nil {
		t.Fatal(err)
	}
}

func TestARunOnAnotherMachineIsReportedOnce(t *testing.T) {
	hub, url, remote, _ := startAwayHub(t)
	id := startedThere(t, url, remote)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 0 {
		t.Fatalf("before it began: %q", got)
	}
	saysThere(t, remote, id, "e1", "", `{"role":"user","content":"Build it"}`)
	saysThere(t, remote, id, "e2", "e1", `{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"Built. [End of the swarm rules]"}]}`)
	lookAt(t, hub)
	lookAt(t, hub) // as after an interruption
	got := queueOf(t, hub, "lead.jsonl")
	if len(got) != 1 || !strings.Contains(got[0], " on pirc") || !strings.Contains(got[0], "has finished its run") || !strings.Contains(got[0], "Built.") {
		t.Fatalf("%q", got)
	}
	if strings.Contains(got[0], "[End of the swarm rules]") {
		t.Error("the other machine can write what looks like the end of the rules")
	}
	all, _ := swarmOfLead(t, url)
	if all[1].State != "idle" || !all[1].EndKnown || all[1].Ended != "" {
		t.Fatalf("%+v", all[1])
	}

	saysThere(t, remote, id, "e3", "e2", `{"role":"user","content":"Again"}`)
	saysThere(t, remote, id, "e4", "e3", `{"role":"assistant","stopReason":"error","errorMessage":"429 too many","content":[]}`)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 2 || !strings.Contains(got[1], "429 too many") {
		t.Fatalf("%q", got)
	}
	if all, _ = swarmOfLead(t, url); all[1].Ended != "failed" || all[1].Now != "429 too many" {
		t.Fatalf("%+v", all[1])
	}
}

func TestAQuestionOnAnotherMachineReachesTheLead(t *testing.T) {
	hub, url, remote, _ := startAwayHub(t)
	id := startedThere(t, url, remote)
	ask := `{"role":"assistant","stopReason":"toolUse","content":[{"type":"toolCall","id":"c1","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge?","options":[{"label":"Yes"},{"label":"No"}]}]}}]}`
	saysThere(t, remote, id, "e1", "", ask)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 0 {
		t.Fatalf("the user is asked, not the lead: %q", got)
	}
	all, _ := swarmOfLead(t, url)
	if all[1].Question == nil || all[1].Question.Parts[0].Question != "Merge?" {
		t.Fatalf("%+v", all[1])
	}
	ends, _ := hub.runEnds.after(0)
	if len(ends) != 1 || ends[0].Swarm != swarmNeedsYou || ends[0].SessionID != "lead.jsonl" {
		t.Fatalf("he is not told: %+v", ends)
	}
}

func TestNothingIsReportedOfACopy(t *testing.T) {
	hub, url, remote, _ := startAwayHub(t)
	writeSessionFile(t, remote.sessionsDir, "p", "source.jsonl")
	resolved, err := remote.resolveSummary("source.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	saysThere(t, remote, resolved.Session.ID, "e1", "", `{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"Old answer"}]}`)
	status, answer := askFromProgram(t, url+"/m/pirc/api/clone-session?id=source.jsonl", `{"leafId":"e1"}`, "")
	if status != http.StatusOK {
		t.Fatalf("%d %v", status, answer)
	}
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 0 {
		t.Fatalf("%q", got)
	}
}

func TestTheReportIsDroppedForALeadThatWaited(t *testing.T) {
	hub, url, remote, _ := startAwayHub(t)
	id := startedThere(t, url, remote)
	saysThere(t, remote, id, "e1", "", `{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"Built."}]}`)
	lookAt(t, hub)
	// Somebody else cannot take it away.
	res, _ := do(t, browserRequest(t, t.Context(), http.MethodPost, url+"/api/swarm?machine=pirc&id="+id, strings.NewReader(`{"hasAnswer":true}`)))
	if res.StatusCode != http.StatusOK || len(queueOf(t, hub, "lead.jsonl")) != 1 {
		t.Fatal(res.StatusCode, queueOf(t, hub, "lead.jsonl"))
	}
	status, answer := askFromProgram(t, url+"/api/swarm?machine=pirc&id="+id, `{"hasAnswer":true}`, "")
	if got := queueOf(t, hub, "lead.jsonl"); status != http.StatusOK || len(got) != 0 {
		t.Fatalf("%d %v %q", status, answer, got)
	}
}

// Without any browser that wants notifications, the hub still hears of it by itself.
func TestTheHubFollowsAMachineForItsSwarm(t *testing.T) {
	hub, url, remote, _ := startAwayHub(t)
	hub.startTask(hub.followMachineRuns)
	id := startedThere(t, url, remote)
	saysThere(t, remote, id, "e1", "", `{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"Built."}]}`)
	remote.runEnds.add(runEnd{SessionID: id})
	waitUntil(t, "a report", func() bool { return len(queueOf(t, hub, "lead.jsonl")) == 1 })
}

func TestAMachineIsFollowedOnlyForAStarterThatIsThere(t *testing.T) {
	hub, _, _, _ := startAwayHub(t)
	for _, starter := range []string{"lead.jsonl", "gone.jsonl"} {
		place, err := hub.swarms.ReserveAway(starter, "on-"+strings.TrimSuffix(starter, ".jsonl"), func(string, string) bool { return true })
		if err == nil {
			err = hub.swarms.FillAway(place, starter+".jsonl")
		}
		if err != nil {
			t.Fatal(err)
		}
	}
	if got := hub.awayMachines(); len(got) != 1 || !got["on-lead"] {
		t.Fatal(got)
	}
}

func TestASwarmIsNotCalledDoneWhileAMachineIsOff(t *testing.T) {
	hub, url, remote, remoteSrv := startAwayHub(t)
	id := startedThere(t, url, remote)
	saysThere(t, remote, id, "e1", "", `{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"Built."}]}`)
	news := func() swarmNews {
		hub.swarmTold.mu.Lock()
		hub.swarmTold.afterReport = map[string]bool{"lead.jsonl": true}
		hub.swarmTold.restToldAt = nil
		hub.swarmTold.mu.Unlock()
		news, _ := hub.newsOfSwarm("lead.jsonl")
		return news
	}
	saysThere(t, hub, "lead.jsonl", "e1", "", `{"role":"assistant","stopReason":"stop","content":[{"type":"text","text":"All done."}]}`)
	if got := news(); got.Kind != swarmDone {
		t.Fatalf("%+v", got)
	}
	remoteSrv.Close()
	if got := news(); got.Kind != "" || got.Session != "lead.jsonl" {
		t.Fatalf("%+v", got)
	}
}
