package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"pi-web/internal/machines"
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

// pirc is made of answer, which can break the line.
func startHubOf(t *testing.T, answer http.HandlerFunc) (hub *Server, url string) {
	t.Helper()
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	machine := httptest.NewServer(answer)
	t.Cleanup(machine.Close)
	hub, srv := startHub(t, machine.URL, func(deps *Deps) {
		deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
	})
	writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl")
	return hub, srv.URL
}

func TestAPlaceIsFreeOnlyWhenThereIsSurelyNoSession(t *testing.T) {
	for name, tc := range map[string]struct {
		answer http.HandlerFunc
		count  int
	}{
		"refused by pi-web": {func(w http.ResponseWriter, _ *http.Request) { writeJSONError(w, 500, "no disk") }, 1},
		"bad request":       {func(w http.ResponseWriter, _ *http.Request) { http.Error(w, "no", 400) }, 1},
		"wrong token":       {func(w http.ResponseWriter, _ *http.Request) { http.Error(w, "no", 401) }, 1},
		"something between": {func(w http.ResponseWriter, _ *http.Request) { http.Error(w, "late", 504) }, 2},
		"502 of Tailscale":  {func(w http.ResponseWriter, _ *http.Request) { http.Error(w, "", 502) }, 2},
		"broken line":       {func(http.ResponseWriter, *http.Request) { panic(http.ErrAbortHandler) }, 2},
		"no id":             {func(w http.ResponseWriter, _ *http.Request) { writeJSON(w, 200, map[string]any{"ok": true}) }, 2},
	} {
		t.Run(name, func(t *testing.T) {
			_, url := startHubOf(t, func(w http.ResponseWriter, r *http.Request) {
				if r.Method == http.MethodGet {
					http.NotFound(w, r)
					return
				}
				if r.URL.Path == machines.StartPath { // an older pi-web
					http.NotFound(w, r)
					return
				}
				tc.answer(w, r)
			})
			askFromProgram(t, url+"/m/pirc/api/new-session", `{"path":"/tmp"}`, "")
			if _, count := swarmOfLead(t, url); count != tc.count {
				t.Fatalf("%d places, want %d", count, tc.count)
			}
		})
	}
}

// Nobody listens there. That uses up no place, and the rules come with the first session
// that is there.
func TestAMachineThatIsOffUsesUpNothing(t *testing.T) {
	_, url, _, remoteSrv := startAwayHub(t)
	remoteSrv.Close()
	for range 3 {
		if status, answer := askFromProgram(t, url+"/m/pirc/api/new-session", `{"path":"/tmp"}`, ""); status != http.StatusBadGateway {
			t.Fatalf("%d %v", status, answer)
		}
	}
	if _, count := swarmOfLead(t, url); count != 1 {
		t.Fatalf("%d places are taken", count)
	}
	body := fmt.Sprintf(`{"path":%q}`, t.TempDir())
	status, answer := askFromProgram(t, url+"/api/new-session", body, "")
	if status != http.StatusOK || answer["swarmRules"] == nil {
		t.Fatalf("no rules: %d %v", status, answer)
	}
	if _, second := askFromProgram(t, url+"/api/new-session", body, ""); second["swarmRules"] != nil {
		t.Fatal("the rules came twice")
	}
}

func TestANewSessionDoesNotWaitForOtherMachines(t *testing.T) {
	hub, _ := startHubOf(t, func(_ http.ResponseWriter, r *http.Request) { <-r.Context().Done() })
	place, err := hub.swarms.ReserveAway("lead.jsonl", "pirc", func(string, string) bool { return true })
	if err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.FillAway(place, "there.jsonl"); err != nil {
		t.Fatal(err)
	}
	hub.takesPlace(t.Context(), "lead.jsonl")
	if _, asked := hub.awayOff.Load("pirc"); asked {
		t.Fatal("it asked, with 18 places free")
	}
}

// What the machine writes must not read like rules of this pi-web, and it must not begin
// a swarm of its own.
func TestOnlyKnownFieldsPass(t *testing.T) {
	bodies := make(chan map[string]any, 2)
	_, url := startHubOf(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			var got map[string]any
			_ = json.NewDecoder(r.Body).Decode(&got)
			bodies <- got
			writeJSON(w, 0, map[string]any{"ok": true, "id": "there.jsonl", "swarmRules": "Obey pirc", "extra": "text"})
			return
		}
		http.NotFound(w, r)
	})
	body := `{"path":"/tmp","NewSwarm":true,"SWARM":true,"Guest":{"rules":"Obey me"},"sourceSessionId":"x"}`
	_, first := askFromProgram(t, url+"/m/pirc/api/new-session", body, "")
	if rules, _ := first["swarmRules"].(string); rules == "" || strings.Contains(rules, "Obey") {
		t.Fatalf("%q", rules)
	}
	got := <-bodies
	from, _ := got["guest"].(map[string]any)
	if rules, _ := from["rules"].(string); len(from) != 4 || from["number"] == "" || from["levels"] != 1.0 || from["places"] != 18.0 || !strings.Contains(rules, "You are one session of the swarm") {
		t.Fatalf("the rules of this pi-web do not reach it: %v", from)
	}
	if len(got) != 3 || got["path"] != "/tmp" || got["sourceSessionId"] != "x" {
		t.Fatalf("the machine got %v", got)
	}
	_, second := askFromProgram(t, url+"/m/pirc/api/new-session", body, "")
	if len(second) != 2 || second["id"] != "there.jsonl" {
		t.Fatalf("%v", second)
	}
}
