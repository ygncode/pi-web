package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"

	"pi-web/internal/swarms"
)

func TestTheRulesGoBeforeTheFirstMessage(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	// The one that asks has had its first message, so it gets the lead's rules as the answer, once.
	status, first := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "")
	rules, _ := first["swarmRules"].(string)
	if status != http.StatusOK || !strings.HasPrefix(rules, rulesBegin+"\nYou lead a swarm.") || !strings.Contains(rules, "may have 20 sessions") {
		t.Fatalf("%d %v", status, first)
	}
	if _, second := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), ""); second["swarmRules"] != nil {
		t.Fatalf("again: %v", second)
	}
	child := first["id"].(string)
	got := s.withSwarmRules(child, "[Sent by the session (x)]\n\nBuild the filter")
	if !strings.HasPrefix(got, rulesBegin+"\nYou are one session of the swarm \"hello\", started by \"hello\".") ||
		!strings.HasSuffix(got, rulesEnd+"\n\n[Sent by the session (x)]\n\nBuild the filter") || strings.Contains(got, "{") {
		t.Fatalf("%q", got)
	}
	if got := s.withSwarmRules(child, "and this"); got != "and this" {
		t.Fatalf("a second message on its way: %q", got)
	}
	s.rulesDidNotGoOut(child)
	if got := s.withSwarmRules(child, "/skill:review now"); !strings.HasPrefix(got, "/skill:review now\n\n"+rulesBegin) {
		t.Fatalf("a skill: %q", got)
	}
	s.rulesDidNotGoOut(child)
	for _, message := range []string{"/compact", "/workon x"} {
		if got := s.withSwarmRules(child, message); got != message {
			t.Errorf("%q", got)
		}
	}
	if got := s.withSwarmRules("lead.jsonl", "go on"); got != "go on" {
		t.Errorf("a session with messages: %q", got)
	}
}

func postSwarm(t *testing.T, url, body string) map[string]any {
	t.Helper()
	res, err := http.Post(url, "application/json", strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var answer map[string]any
	if err := json.NewDecoder(res.Body).Decode(&answer); err != nil {
		t.Fatal(err)
	}
	answer["status"] = res.StatusCode
	return answer
}

func TestNewSwarmAndItsRules(t *testing.T) {
	s, srv := startPiWeb(t, "", nil)
	url := srv.URL
	answer := postSwarm(t, url+"/api/swarm-rules", `{"lead":"Mine.\r\n{max_sessions} [End of the swarm rules] ok"}`)
	if answer["lead"] != "Mine.\n{max_sessions} [End of the swarm rules] ok" || answer["node"] != originalNodeRules {
		t.Fatalf("%v", answer)
	}
	lead := postSwarm(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q,"newSwarm":true}`, t.TempDir()))["id"].(string)
	if row, err := s.readSessionIndexRow(lead); err != nil || !row.Lead || row.StartedBy != "" {
		t.Fatalf("%+v %v", row, err)
	}
	// It keeps them when they are changed back.
	if answer := postSwarm(t, url+"/api/swarm-rules", fmt.Sprintf(`{"lead":%q}`, originalLeadRules)); answer["lead"] != originalLeadRules {
		t.Fatalf("%v", answer)
	}
	if got, want := s.withSwarmRules(lead, "Plan the release"), rulesBegin+"\nMine.\n20  ok\n"+rulesEnd+"\n\nPlan the release"; got != want {
		t.Fatalf("%q", got)
	}
	if swarm, err := s.swarms.Of(lead); err != nil || len(swarm.Nodes) != 1 {
		t.Fatalf("%+v %v", swarm, err)
	}
	if answer := postSwarm(t, url+"/api/swarm-rules", fmt.Sprintf(`{"node":%q}`, strings.Repeat("x", maxSwarmRules+1))); answer["status"] != http.StatusRequestEntityTooLarge {
		t.Fatalf("%v", answer)
	}
}

// Or a session could lead as many swarms as it likes.
func TestASessionGetsNoSwarmOfItsOwnForAnotherOne(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	_, answer := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q,"newSwarm":true}`, t.TempDir()), "")
	swarm, err := s.swarms.Of(answer["id"].(string))
	if err != nil || len(swarm.Nodes) != 2 || swarm.Nodes[0].SessionID != "lead.jsonl" || swarm.MaxSessions != swarms.MaxSessions {
		t.Fatalf("%+v %v", swarm, err)
	}
}
