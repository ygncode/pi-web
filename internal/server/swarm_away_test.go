package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"pi-web/internal/sessions"
)

// startAwayHub runs a hub whose lead.jsonl is the session that asks, and a machine.
func startAwayHub(t *testing.T) (hub *Server, url string, remote *Server, remoteSrv *httptest.Server) {
	t.Helper()
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	remote, remoteSrv = startPiWeb(t, remoteToken, nil)
	hub, srv := startHub(t, remoteSrv.URL, func(deps *Deps) {
		deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
	})
	writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl")
	return hub, srv.URL, remote, remoteSrv
}

func swarmOfLead(t *testing.T, url string) (sessionsOf []swarmSession, count int) {
	t.Helper()
	var answer struct {
		Sessions []swarmSession `json:"sessions"`
		Count    int            `json:"count"`
	}
	req := browserRequest(t, t.Context(), http.MethodGet, url+"/api/swarm?id=lead.jsonl", nil)
	req.Header.Del("Accept-Encoding")
	res, text := do(t, req)
	if err := json.Unmarshal([]byte(text), &answer); err != nil || res.StatusCode != http.StatusOK {
		t.Fatalf("%d %s", res.StatusCode, text)
	}
	return answer.Sessions, answer.Count
}

func TestASessionStartedOnAnotherMachineIsInTheSwarm(t *testing.T) {
	_, url, remote, remoteSrv := startAwayHub(t)
	body := fmt.Sprintf(`{"path":%q,"swarm":true}`, t.TempDir())
	create := url + "/m/pirc/api/new-session"
	status, answer := askFromProgram(t, create, body, "")
	id, _ := answer["id"].(string)
	if status != http.StatusOK || id == "" {
		t.Fatalf("%d %v", status, answer)
	}
	if _, err := remote.resolveSummary(id); err != nil {
		t.Fatal(err)
	}
	if remote.isInSwarm(id) {
		t.Fatal("the machine keeps a swarm of its own")
	}
	if answer["swarmRules"] == nil {
		t.Error("the lead did not get its rules")
	}
	resolved, err := remote.resolveSummary(id)
	if err != nil {
		t.Fatal(err)
	}
	if err := sessions.RenameSession(resolved.Path, "Build there", remote.now); err != nil {
		t.Fatal(err)
	}
	all, count := swarmOfLead(t, url)
	if len(all) != 2 || count != 2 || all[1].ID != id || all[1].Machine != "pirc" || all[1].StartedBy != "lead.jsonl" || all[1].Name != "Build there" {
		t.Fatalf("%d %+v", count, all)
	}

	remoteSrv.Close()
	if all, count = swarmOfLead(t, url); count != 2 || all[1].State != "offline" || all[1].Name != "Build there" {
		t.Fatalf("off: %d %+v", count, all)
	}
	// It may have been created all the same.
	if status, _ := askFromProgram(t, create, body, ""); status != http.StatusBadGateway {
		t.Fatal(status)
	}
	if all, count = swarmOfLead(t, url); count != 3 || len(all) != 2 {
		t.Fatalf("unknown: %d %+v", count, all)
	}
}

func TestTheLimitCountsOtherMachines(t *testing.T) {
	hub, url, remote, _ := startAwayHub(t)
	create := url + "/m/pirc/api/new-session"
	if status, answer := askFromProgram(t, create, `{"path":""}`, ""); status != http.StatusBadRequest {
		t.Fatalf("%d %v", status, answer)
	}
	if _, count := swarmOfLead(t, url); count != 1 {
		t.Fatalf("a refused one takes a place: %d", count)
	}
	for range 19 {
		if _, err := hub.swarms.ReserveAway("lead.jsonl", "pirc", func(string, string) bool { return true }); err != nil {
			t.Fatal(err)
		}
	}
	body := fmt.Sprintf(`{"path":%q}`, t.TempDir())
	for _, address := range []string{create, url + "/api/new-session"} {
		if status, answer := askFromProgram(t, address, body, ""); status != http.StatusConflict || answer["reason"] != "swarm_limit" {
			t.Fatalf("%s: %d %v", address, status, answer)
		}
	}
	if list, err := remote.cache.LoadAll(remote.sessionsDir); err != nil || len(list) != 0 {
		t.Fatalf("%d %v", len(list), err)
	}
}

func TestAPausedSwarmStartsNothingElsewhere(t *testing.T) {
	hub, url, _, _ := startAwayHub(t)
	if err := hub.swarms.Begin("lead.jsonl"); err != nil {
		t.Fatal(err)
	}
	swarm, err := hub.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.Pause(swarm.ID, false); err != nil {
		t.Fatal(err)
	}
	status, answer := askFromProgram(t, url+"/m/pirc/api/new-session", `{"path":"/tmp"}`, "")
	if status != http.StatusConflict || answer["reason"] != "swarm_paused" {
		t.Fatalf("%d %v", status, answer)
	}
}

func TestTheUserStartsOneElsewhereOutsideEverySwarm(t *testing.T) {
	hub, url, _, _ := startAwayHub(t)
	body := strings.NewReader(fmt.Sprintf(`{"path":%q}`, t.TempDir()))
	req := browserRequest(t, t.Context(), http.MethodPost, url+"/m/pirc/api/new-session", body)
	req.Header.Set("Content-Type", "application/json")
	if res, text := do(t, req); res.StatusCode != http.StatusOK {
		t.Fatal(res.StatusCode, text)
	}
	if hub.isInSwarm("lead.jsonl") {
		t.Fatal("it is in a swarm")
	}
}

func TestAMachineThatWasRemovedKeepsNoPlace(t *testing.T) {
	hub, url, _, _ := startAwayHub(t)
	place, err := hub.swarms.ReserveAway("lead.jsonl", "gone", func(string, string) bool { return true })
	if err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.FillAway(place, "x.jsonl"); err != nil {
		t.Fatal(err)
	}
	if _, count := swarmOfLead(t, url); count != 1 {
		t.Fatal(count)
	}
}
