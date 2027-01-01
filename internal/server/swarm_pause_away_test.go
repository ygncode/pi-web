package server

import (
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"

	"pi-web/internal/machines"
	"pi-web/internal/workers"
)

// startAwayPause has a lead here and a session that works on pirc.
func startAwayPause(t *testing.T) (hub *Server, url string, remote *Server, there *pauseSender, id string) {
	t.Helper()
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	there = &pauseSender{}
	remote, remoteSrv := startPiWeb(t, remoteToken, there)
	hub, srv := startHub(t, remoteSrv.URL, func(deps *Deps) {
		deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
	})
	writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl")
	id = startedThere(t, srv.URL, remote)
	saysThere(t, remote, id, "e1", "", `{"role":"user","content":"Build it"}`)
	there.set(map[string]workers.WorkerStatus{id: responding})
	return hub, srv.URL, remote, there, id
}

// byUser sends what a page does.
func byUser(t *testing.T, url, body string) string {
	t.Helper()
	req := browserRequest(t, t.Context(), http.MethodPost, url, strings.NewReader(body))
	req.Header.Del("Accept-Encoding")
	res, text := do(t, req)
	if res.StatusCode != http.StatusOK {
		t.Fatal(res.StatusCode, text)
	}
	return text
}

func restThere(there *pauseSender, id string) {
	there.set(map[string]workers.WorkerStatus{id: {State: workers.WorkerStateIdle, Model: "m"}})
}

const stoppedThere = `{"role":"assistant","content":[],"stopReason":"aborted"}`

func isResumed(messages []string) bool {
	return len(messages) == 1 && strings.HasPrefix(messages[0], "pi-web: The user paused")
}

func TestAPauseReachesAnotherMachine(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	if !there.hasAsked(id + " true") {
		t.Fatal("its run is not ended at a safe point")
	}
	if all, _ := swarmOfLead(t, url); all[1].Pause != "done" || all[1].State != "running" {
		t.Fatalf("%+v", all[1])
	}
	// What is sent to it waits there.
	if status := postThere(t, url, id, "More"); status != http.StatusAccepted {
		t.Fatal(status)
	}
	if got := queueOf(t, remote, id); len(got) != 1 || got[0] != "More" {
		t.Fatalf("%q", got)
	}
	if err := remote.chatQueue.Clear(id); err != nil {
		t.Fatal(err)
	}

	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 0 {
		t.Fatalf("the lead is told of the pause: %q", got)
	}
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`)
	if got := queueOf(t, remote, id); !isResumed(got) || remote.isPaused(id) {
		t.Fatalf("%q", got)
	}
	// From now on its ends are its own, also when the user stops it.
	saysThere(t, remote, id, "e3", "e2", stoppedThere)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 1 || !strings.Contains(got[0], "was stopped") {
		t.Fatalf("%q", got)
	}
}

func TestAResumeBeforeTheRunThereIsOver(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"stop":true}`)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`)
	if got := queueOf(t, remote, id); !isResumed(got) {
		t.Fatalf("nothing tells it to go on: %q", got)
	}
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 0 {
		t.Fatalf("%q", got)
	}
	if orders, err := hub.swarms.Orders(); err != nil || len(orders) != 0 {
		t.Fatal("its next stop would be hidden", orders, err)
	}
}

func TestAPauseWithoutARunThereHidesNothing(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", builtThere)
	lookAt(t, hub)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`)
	if got := queueOf(t, remote, id); len(got) != 0 {
		t.Fatalf("it had finished: %q", got)
	}
	saysThere(t, remote, id, "e3", "e2", stoppedThere)
	lookAt(t, hub)
	if got := queueOf(t, hub, "lead.jsonl"); len(got) != 2 {
		t.Fatalf("%q", got)
	}
}

// A machine that is off is paused when it is back.
func TestAPauseIsRepeatedUntilItArrives(t *testing.T) {
	hub, url, remote, _, id := startAwayPause(t)
	machine, _ := hub.machines.Lookup("pirc")
	off := machine
	off.URL = "http://127.0.0.1:1"
	swarm, err := hub.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.OrderAway(swarm.ID, "pause"); err != nil {
		t.Fatal(err)
	}
	if err := hub.deliverOrders(t.Context(), off); err == nil {
		t.Fatal("no error")
	}
	if all, _ := swarmOfLead(t, url); all[1].Pause != "open" {
		t.Fatalf("%+v", all[1])
	}
	if !hub.awayMachines()["pirc"] || remote.isPaused(id) {
		t.Fatal("nobody tries again")
	}
	hub.startTask(hub.followMachineRuns)
	waitUntil(t, "the pause there", func() bool { return remote.isPaused(id) })
	waitUntil(t, "its answer", func() bool { return hub.pausesAway()[awayKey("pirc", id)] == "done" })
}

func TestAnOlderPiWebIsStoppedButNotPaused(t *testing.T) {
	cancelled := make(chan string, 4)
	hub, url := startHubOf(t, func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/new-session":
			writeJSON(w, 0, map[string]any{"ok": true, "id": "there.jsonl"})
		case "/api/chat/cancel":
			cancelled <- r.URL.Query().Get("id")
			writeJSON(w, 0, map[string]any{"ok": true})
		case "/api/session-index":
			writeJSON(w, 0, map[string]any{"sessions": []map[string]any{{"id": "there.jsonl", "name": "Old"}}})
		case "/api/worker-status":
			writeJSON(w, 0, map[string]any{"state": "running"})
		default:
			http.NotFound(w, r)
		}
	})
	askFromProgram(t, url+"/m/pirc/api/new-session", `{"path":"/tmp"}`, "")
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	if all, _ := swarmOfLead(t, url); all[1].Pause != "too_old" {
		t.Fatalf("%+v", all[1])
	}
	if len(cancelled) != 0 {
		t.Fatal("a pause cut off a step")
	}
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"stop":true}`)
	if len(cancelled) != 1 || <-cancelled != "there.jsonl" {
		t.Fatal("Stop all did not stop it")
	}
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`)
	if orders, err := hub.swarms.Orders(); err != nil || len(orders) != 0 {
		t.Fatal(orders, err)
	}
}

// What the session started on its machine is paused with it, and only what was.
func TestItsOwnSwarmThereIsPausedToo(t *testing.T) {
	_, url, remote, _, id := startAwayPause(t)
	node, err := remote.swarms.Reserve(id, func(string, string) bool { return true })
	if err == nil {
		err = remote.swarms.Fill(node, "helper.jsonl")
	}
	if err != nil {
		t.Fatal(err)
	}
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	if !remote.isPaused("helper.jsonl") || !remote.isPaused(id) {
		t.Fatal("it goes on")
	}
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`)
	if remote.isPaused("helper.jsonl") || remote.isPaused(id) {
		t.Fatal("it stays paused")
	}

	swarm, err := remote.swarms.Of(id)
	if err == nil {
		err = remote.swarms.Pause(swarm.ID, false) // by the user, there
	}
	if err != nil {
		t.Fatal(err)
	}
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"resume":true}`)
	if !remote.isPaused("helper.jsonl") {
		t.Fatal("his own pause was taken away")
	}
}

func TestOnlyTheComputerOfTheLeadPausesASession(t *testing.T) {
	_, url, remote, _, id := startAwayPause(t)
	req := browserRequest(t, t.Context(), http.MethodPost, url+"/m/pirc"+machines.PausePath+"?do=pause&id="+id, nil)
	if res, _ := do(t, req); res.StatusCode != http.StatusForbidden || remote.isPaused(id) {
		t.Fatal("the proxy passes it on", res.StatusCode)
	}
}

// Its own page says that it is paused, and the user can resume it there.
func TestAPausedSessionIsResumedOnItsOwnPage(t *testing.T) {
	_, url, remote, there, id := startAwayPause(t)
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"pause":true}`)
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	if text := byUser(t, url+"/m/pirc/api/swarm?id="+id, `{}`); !strings.Contains(text, `"paused":true`) {
		t.Fatal(text)
	}
	if text := byUser(t, url+"/m/pirc/api/swarm?id="+id, `{"resume":true}`); !strings.Contains(text, `"paused":false`) {
		t.Fatal(text)
	}
	if got := queueOf(t, remote, id); !isResumed(got) {
		t.Fatalf("%q", got)
	}
}

func postThere(t *testing.T, url, id, message string) int {
	t.Helper()
	body := "--x\r\nContent-Disposition: form-data; name=\"message\"\r\n\r\n" + message + "\r\n--x--\r\n"
	req := browserRequest(t, t.Context(), http.MethodPost, fmt.Sprintf("%s/m/pirc/api/chat?id=%s", url, id), strings.NewReader(body))
	req.Header.Set("Content-Type", "multipart/form-data; boundary=x")
	res, _ := do(t, req)
	return res.StatusCode
}
