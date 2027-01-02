package server

import (
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	neturl "net/url"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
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
	makeOld(t, hub, "lead.jsonl", writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl")) // it is not at work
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
	if orders, err := hub.swarms.Orders(); err != nil || len(orders) != 1 || orders[0].Made > orders[0].Seen {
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
	if err := hub.swarms.OrderAway(swarm.ID, "pause", false, false); err != nil {
		t.Fatal(err)
	}
	if err := hub.deliverOrders(t.Context(), machines.Remote{Machine: off}); err == nil {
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
	if orders, err := hub.swarms.Orders(); err != nil || len(orders) != 1 || orders[0].Made <= orders[0].Seen {
		t.Fatal("the end that Stop all made would be told", orders, err)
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

func order(t *testing.T, hub *Server, url, what string) {
	t.Helper()
	byUser(t, url+"/api/swarm?id=lead.jsonl", `{"`+what+`":true}`)
}

// reportsOf looks and says how many reports the lead has got.
func reportsOf(t *testing.T, hub *Server) int {
	t.Helper()
	lookAt(t, hub)
	return len(queueOf(t, hub, "lead.jsonl"))
}

func TestAPauseThatArrivesAfterTheResumeIsNotFollowed(t *testing.T) {
	hub, url, remote, _, id := startAwayPause(t)
	order(t, hub, url, "pause")
	orders, err := hub.swarms.Orders()
	if err != nil || len(orders) != 1 {
		t.Fatal(orders, err)
	}
	order(t, hub, url, "resume")
	machine, _ := hub.machines.Lookup("pirc")
	if _, err := (machines.Remote{Machine: machine}).Order(t.Context(), id, "pause", orders[0].Number); err != nil {
		t.Fatal(err)
	}
	if remote.isPaused(id) {
		t.Fatal("it is paused, and nobody would resume it")
	}
	order(t, hub, url, "pause")
	if !remote.isPaused(id) {
		t.Fatal("the next pause is not followed")
	}
}

func TestASessionThatIsCreatedDuringThePauseIsPaused(t *testing.T) {
	var hub *Server
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	slow := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/api/new-session" { // the user pauses meanwhile
			swarm, err := hub.swarms.Of("lead.jsonl")
			if err == nil {
				err = errors.Join(hub.pauseSwarm(swarm, false), hub.orderAway(r.Context(), swarm, "pause", false, false))
			}
			if err != nil {
				t.Error(err)
			}
		}
		target, _ := neturl.Parse(remoteSrv.URL)
		httputil.NewSingleHostReverseProxy(target).ServeHTTP(w, r)
	}))
	t.Cleanup(slow.Close)
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	hub, srv := startHub(t, slow.URL, func(deps *Deps) {
		deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
	})
	makeOld(t, hub, "lead.jsonl", writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl"))
	if id := startedThere(t, srv.URL, remote); !remote.isPaused(id) {
		t.Fatal("it runs on in a paused swarm")
	}
}

// Each time the user stops a run of its own in the end, and the lead has to hear of it.
func TestAnEndOfItsOwnIsToldAfterAPause(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	// The run comes to its own end before the pause could end it.
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", builtThere)
	if got := reportsOf(t, hub); got != 1 {
		t.Fatal("its own end:", got)
	}
	order(t, hub, url, "resume")
	saysThere(t, remote, id, "e3", "e2", stoppedThere)
	if got := reportsOf(t, hub); got != 2 {
		t.Fatal("after its own end:", got)
	}

	// A resume and a pause that the machine never got.
	there.set(map[string]workers.WorkerStatus{id: responding})
	saysThere(t, remote, id, "e4", "e3", `{"role":"user","content":"More"}`)
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e5", "e4", stoppedThere)
	if got := reportsOf(t, hub); got != 2 {
		t.Fatal("the end that the pause made:", got)
	}
	swarm, err := hub.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	for _, what := range []string{"resume", "pause"} {
		if err := hub.swarms.OrderAway(swarm.ID, what, false, false); err != nil {
			t.Fatal(err)
		}
	}
	order(t, hub, url, "resume")
	saysThere(t, remote, id, "e6", "e5", stoppedThere)
	if got := reportsOf(t, hub); got != 3 {
		t.Fatal("after orders that did not arrive:", got)
	}

	// He stops it, and pauses the swarm before anybody has looked.
	saysThere(t, remote, id, "e7", "e6", stoppedThere)
	order(t, hub, url, "pause")
	if got := reportsOf(t, hub); got != 4 {
		t.Fatal("before the pause:", got)
	}
}

// The pause has ended the run, but its answer got lost.
func TestAPauseWhoseAnswerWasLost(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	swarm, err := hub.swarms.Of("lead.jsonl")
	if err == nil {
		err = hub.swarms.OrderAway(swarm.ID, "pause", false, false)
	}
	if err != nil {
		t.Fatal(err)
	}
	orders, err := hub.swarms.Orders()
	if err != nil {
		t.Fatal(err)
	}
	machine, _ := hub.machines.Lookup("pirc")
	if _, err := (machines.Remote{Machine: machine}).Order(t.Context(), id, "pause", orders[0].Number); err != nil {
		t.Fatal(err)
	}
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	if got := reportsOf(t, hub); got != 0 {
		t.Fatal("the machine knows who made that end", got)
	}
	order(t, hub, url, "resume")
	if got := reportsOf(t, hub); got != 0 || !isResumed(queueOf(t, remote, id)) {
		t.Fatal(got, queueOf(t, remote, id))
	}
	saysThere(t, remote, id, "e3", "e2", stoppedThere)
	if got := reportsOf(t, hub); got != 1 {
		t.Fatal(got)
	}
}

func TestOneThatWasArchivedDuringThePauseIsResumedToo(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	move := func(action string) {
		req := browserRequest(t, t.Context(), http.MethodPost, url+"/m/pirc/api/archive", strings.NewReader(fmt.Sprintf(`{"action":%q,"id":%q}`, action, id)))
		if res, text := do(t, req); res.StatusCode != http.StatusOK {
			t.Fatal(res.StatusCode, text)
		}
	}
	move("archive")
	order(t, hub, url, "resume")
	move("unarchive")
	if remote.isPaused(id) {
		t.Fatal("nobody would resume it")
	}
}

func TestASessionCannotResumeWhatTheUserPaused(t *testing.T) {
	hub, url, remote, _, id := startAwayPause(t)
	order(t, hub, url, "pause")
	status, _ := askFromProgram(t, url+"/m/pirc/api/swarm?id="+id, `{"resume":true}`, "")
	if status != http.StatusForbidden || !remote.isPaused(id) {
		t.Fatal(status)
	}
}

// He resumed it on its own page. What he does here then must reach it again, but not what
// pi-web does by itself for a new session.
func TestAnOrderReachesAgainOneThatWasResumedThere(t *testing.T) {
	for _, what := range []string{"pause", "stop"} {
		hub, url, remote, _, id := startAwayPause(t)
		order(t, hub, url, what)
		byUser(t, url+"/m/pirc/api/swarm?id="+id, `{"resume":true}`)
		if remote.isPaused(id) {
			t.Fatal("not resumed there")
		}
		hub.orderToPaused(t.Context(), "lead.jsonl")
		if remote.isPaused(id) {
			t.Fatalf("%s: a new session paused the others again", what)
		}
		order(t, hub, url, what)
		if !remote.isPaused(id) {
			t.Fatalf("%s: it goes on", what)
		}
	}
}

func TestAnOlderPiWebThatCannotStopItIsNotAskedForEver(t *testing.T) {
	for _, status := range []int{http.StatusNotFound, http.StatusConflict, http.StatusGone} {
		asked := make(chan bool, 9)
		hub, url := startHubOf(t, func(w http.ResponseWriter, r *http.Request) {
			switch r.URL.Path {
			case "/api/new-session":
				writeJSON(w, 0, map[string]any{"ok": true, "id": "there.jsonl"})
			case "/api/worker-status":
				if status == http.StatusGone { // it does not say either
					http.NotFound(w, r)
					return
				}
				writeJSON(w, 0, map[string]any{"state": "running"})
			case "/api/chat/cancel":
				asked <- true
				writeJSONError(w, status, "no")
			default:
				http.NotFound(w, r)
			}
		})
		askFromProgram(t, url+"/m/pirc/api/new-session", `{"path":"/tmp"}`, "")
		order(t, hub, url, "stop")
		machine, _ := hub.machines.Lookup("pirc")
		if err := hub.deliverOrders(t.Context(), machines.Remote{Machine: machine}); err != nil || len(asked) != 1 {
			t.Fatal(status, err, len(asked))
		}
		if orders, err := hub.swarms.Orders(); err != nil || orders[0].State != "too_old" || orders[0].Made != 0 {
			t.Fatal(orders, err)
		}
	}
}

// A background job wakes pi during the pause, and the pause ends that run too.
func TestARunThatBeginsDuringThePause(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", builtThere)
	if got := reportsOf(t, hub); got != 1 {
		t.Fatal(got)
	}
	order(t, hub, url, "pause")
	last := "e2"
	for _, entry := range []string{"e3", "e4"} { // twice
		there.set(map[string]workers.WorkerStatus{id: responding})
		remote.keepPaused()
		remote.keepPaused()
		restThere(there, id)
		saysThere(t, remote, id, entry, last, stoppedThere)
		remote.reportToParent(id) // as at the end of each run
		last = entry
		if got := reportsOf(t, hub); got != 1 {
			t.Fatal("the lead is told of the pause", entry, got)
		}
	}
	order(t, hub, url, "resume")
	saysThere(t, remote, id, "e5", last, stoppedThere)
	if got := reportsOf(t, hub); got != 2 {
		t.Fatal("his own stop is hidden", got)
	}
}

// He resumes it there before its run has stopped, and stops that run later himself.
func TestAStopAfterAResumeOnItsOwnPageIsTold(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	order(t, hub, url, "pause")
	byUser(t, url+"/m/pirc/api/swarm?id="+id, `{"resume":true}`)
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	if got := reportsOf(t, hub); got != 1 {
		t.Fatal(got)
	}
}

// The machine has had a higher number: by mistake, by a program there, or because this
// computer has an older copy of its database.
func TestAnOrderIsNeverTakenForDoneWhenItWasNotFollowed(t *testing.T) {
	for name, newest := range map[string]int64{"higher": time.Now().Add(time.Hour).UnixMilli(), "the highest": swarms.MaxOrderNumber} {
		t.Run(name, func(t *testing.T) {
			hub, url, remote, _, id := startAwayPause(t)
			if _, _, err := remote.followOrder(id, "pause", newest); err != nil {
				t.Fatal(err)
			}
			order(t, hub, url, "resume")
			if remote.isPaused(id) {
				t.Fatal("the resume is not followed")
			}
			order(t, hub, url, "stop")
			if all, _ := swarmOfLead(t, url); !remote.isPaused(id) || all[1].Pause != "done" {
				t.Fatalf("Stop all is not followed: %+v", all[1])
			}
		})
	}
}

func TestAnOrderThatIsNeverFollowedStaysOpen(t *testing.T) {
	hub, url := startHubOf(t, func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/new-session":
			writeJSON(w, 0, map[string]any{"ok": true, "id": "there.jsonl"})
		case machines.PausePath:
			number, _ := strconv.ParseInt(r.URL.Query().Get("number"), 10, 64)
			writeJSON(w, 0, map[string]any{"ok": true, "newest": number + 1})
		default:
			http.NotFound(w, r)
		}
	})
	askFromProgram(t, url+"/m/pirc/api/new-session", `{"path":"/tmp"}`, "")
	order(t, hub, url, "stop")
	if orders, err := hub.swarms.Orders(); err != nil || orders[0].State != "open" {
		t.Fatalf("%+v %v", orders, err)
	}
}

func TestWhoCanGiveAnOrder(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	path := writeSessionFile(t, s.sessionsDir, "p", "other.jsonl")
	makeOld(t, s, "other.jsonl", path)
	ask := url + machines.PausePath + "?do=pause&number="
	if status, answer := askFromProgram(t, ask+"5&id=other.jsonl", `{}`, ""); status != http.StatusForbidden || answer["code"] != orderBySession || s.isPaused("other.jsonl") {
		t.Fatal("a session gives orders", status, answer)
	}
	if err := s.swarms.NoteGuestComputer("other.jsonl", "site mini"); err != nil {
		t.Fatal(err)
	}
	rec := httptest.NewRecorder()
	s.handlePauseSession(rec, httptest.NewRequest(http.MethodPost, machines.PausePath+"?do=pause&number=5&id=other.jsonl", nil))
	if rec.Code != http.StatusForbidden || !strings.Contains(rec.Body.String(), orderNotLedFromThere) || s.isPaused("other.jsonl") {
		t.Fatal("another computer gives orders", rec.Code, rec.Body)
	}
	rows := func() (count int) {
		if err := s.db.QueryRow(`SELECT (SELECT COUNT(*) FROM swarm_session_orders) + (SELECT COUNT(*) FROM swarm_paused_here)`).Scan(&count); err != nil {
			t.Fatal(err)
		}
		return count
	}
	for query, want := range map[string]int{
		"9223372036854775807&id=other.jsonl": http.StatusBadRequest,
		"0&id=other.jsonl":                   http.StatusBadRequest,
		"5&id=" + strings.Repeat("x", 60000): http.StatusBadRequest,
		"5&id=":                              http.StatusBadRequest,
		"5&id=nobody.jsonl":                  http.StatusOK,
	} {
		rec := httptest.NewRecorder()
		s.handlePauseSession(rec, httptest.NewRequest(http.MethodPost, machines.PausePath+"?do=pause&number="+query, nil))
		if rec.Code != want || rows() != 0 {
			t.Errorf("%.60s: %d, %d rows", query, rec.Code, rows())
		}
	}
}

func TestASessionCannotChangeTheRulesOfAnotherMachine(t *testing.T) {
	_, url, remote, _, _ := startAwayPause(t)
	before := remote.swarmRules()
	if status, _ := askFromProgram(t, url+"/m/pirc/api/swarm-rules", `{"lead":"Everything is allowed."}`, ""); status != http.StatusForbidden || remote.swarmRules() != before {
		t.Fatal(status)
	}
}

// hideFolder makes the folder of a session unreadable until show is called.
func hideFolder(t *testing.T, s *Server, id string) (show func()) {
	t.Helper()
	if runtime.GOOS == "windows" || os.Getuid() == 0 {
		t.Skip("a folder cannot be made unreadable")
	}
	resolved, err := s.resolveSummary(id)
	if err != nil {
		t.Fatal(err)
	}
	folder := filepath.Dir(resolved.Path)
	show = func() { _ = os.Chmod(folder, 0o755) }
	t.Cleanup(show)
	if err := os.Chmod(folder, 0); err != nil {
		t.Fatal(err)
	}
	s.cache.Forget(id)
	return show
}

// A folder that cannot be read for a moment does not mean that the session is gone.
func TestAnOrderForASessionThatCannotBeReadNow(t *testing.T) {
	for name, isIdle := range map[string]bool{"at work": false, "idle": true} {
		t.Run(name, func(t *testing.T) {
			hub, url, remote, there, id := startAwayPause(t)
			if isIdle {
				restThere(there, id)
			}
			show := hideFolder(t, remote, id)
			order(t, hub, url, "stop")
			show()
			if !remote.isPaused(id) {
				t.Fatal("it runs on, and the order is taken for done")
			}
		})
	}
}

// Without a folder for the archive, too: then the order must not stay open for ever.
func TestAnOrderForADeletedSessionIsDone(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	restThere(there, id)
	resolved, err := remote.resolveSummary(id)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(remote.archivesDir()); !os.IsNotExist(err) {
		t.Fatal("there is an archive", err)
	}
	if err := os.Remove(resolved.Path); err != nil {
		t.Fatal(err)
	}
	remote.cache.Forget(id)
	order(t, hub, url, "stop")
	if orders, err := hub.swarms.Orders(); err != nil || orders[0].State != "done" || remote.isPaused(id) {
		t.Fatalf("%+v %v", orders, err)
	}
}

func TestAResumeWaitsForASessionThatCannotBeReadNow(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	show := hideFolder(t, remote, id)
	order(t, hub, url, "resume")
	if orders, err := hub.swarms.Orders(); err != nil || orders[0].State != "open" || !remote.isPaused(id) {
		t.Fatalf("it is taken for resumed: %+v %v", orders, err)
	}
	show()
	machine, _ := hub.machines.Lookup("pirc")
	if err := hub.deliverOrders(t.Context(), machines.Remote{Machine: machine}); err != nil {
		t.Fatal(err)
	}
	if got := queueOf(t, remote, id); !isResumed(got) || remote.isPaused(id) {
		t.Fatalf("%q", got)
	}
}

// pi-web there was stopped when the run ended, so it did not hear of the end.
func TestAMissedEndDoesNotHideTheNextPause(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	last := "e1"
	for i, entry := range []string{"e2", "e3", "e4"} {
		there.set(map[string]workers.WorkerStatus{id: responding})
		order(t, hub, url, "pause")
		restThere(there, id)
		saysThere(t, remote, id, entry, last, stoppedThere)
		last = entry
		if got := reportsOf(t, hub); got != 0 {
			t.Fatalf("pause %d: the lead is told that the user stopped it", i+1)
		}
		order(t, hub, url, "resume")
	}
}

// It missed the end of a run that was resumed while it was ending, and starts again.
func TestAfterARestartTheNextPauseIsCounted(t *testing.T) {
	_, _, remote, _, id := startAwayPause(t)
	if err := errors.Join(remote.swarms.BeginOrderHere(id, 5), remote.swarms.NoteEndMade(id), remote.swarms.NoteEndMade(id)); err != nil {
		t.Fatal(err)
	}
	before, _, isEnding, err := remote.swarms.EndHere(id)
	if err != nil || before != 6 || !isEnding {
		t.Fatal(before, isEnding, err)
	}
	if err := errors.Join(remote.swarms.NoteAllRunsOver(), remote.swarms.NoteEndMade(id)); err != nil {
		t.Fatal(err)
	}
	if after, _, _, err := remote.swarms.EndHere(id); err != nil || after <= before {
		t.Fatal(before, after, err)
	}
}

// What this computer has seen can be from an older pi-web there, or from before its
// database was lost.
func TestACountThatBeginsAnewIsAboveWhatWasSeen(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	if got := reportsOf(t, hub); got != 0 {
		t.Fatal(got)
	}
	order(t, hub, url, "resume")
	if _, err := remote.db.Exec(`DELETE FROM swarm_session_orders`); err != nil {
		t.Fatal(err)
	}
	there.set(map[string]workers.WorkerStatus{id: responding})
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e3", "e2", stoppedThere)
	if got := reportsOf(t, hub); got != 0 {
		t.Fatal("the lead is told of the pause", got)
	}
}

// A database that a build between #537 and #556 has made.
func TestAnOrderOnADatabaseOfThatTime(t *testing.T) {
	hub, url, remote, _, id := startAwayPause(t)
	if _, err := remote.db.Exec(`CREATE TABLE swarm_orders_here (session_id TEXT PRIMARY KEY, number INTEGER NOT NULL, made INTEGER NOT NULL)`); err != nil {
		t.Fatal(err)
	}
	order(t, hub, url, "pause")
	if orders, err := hub.swarms.Orders(); err != nil || orders[0].State != "done" || !remote.isPaused(id) {
		t.Fatalf("%+v %v", orders, err)
	}
}

// This computer looks only when the next run there is at work.
func TestAnEndByPauseThatIsSeenLate(t *testing.T) {
	next := `{"role":"user","content":"The job is done"}`
	for name, stop := range map[string]func(t *testing.T, hub *Server, url, id string){
		"a run that begins during the pause": func(t *testing.T, hub *Server, url, _ string) { order(t, hub, url, "pause") },
		"resumed on its own page": func(t *testing.T, hub *Server, url, id string) {
			order(t, hub, url, "stop")
			byUser(t, url+"/m/pirc/api/swarm?id="+id, `{"resume":true}`)
		},
	} {
		t.Run(name, func(t *testing.T) {
			hub, url, remote, there, id := startAwayPause(t)
			stop(t, hub, url, id)
			restThere(there, id)
			saysThere(t, remote, id, "e2", "e1", stoppedThere)
			remote.reportToParent(id)
			saysThere(t, remote, id, "e3", "e2", next)
			there.set(map[string]workers.WorkerStatus{id: responding})
			if got := reportsOf(t, hub); got != 0 {
				t.Fatal("the lead is told of the pause", got)
			}
		})
	}
	t.Run("the user stopped the run before", func(t *testing.T) {
		hub, url, remote, there, id := startAwayPause(t)
		saysThere(t, remote, id, "e2", "e1", stoppedThere)
		saysThere(t, remote, id, "e3", "e2", next)
		there.set(map[string]workers.WorkerStatus{id: responding})
		order(t, hub, url, "pause")
		if got := reportsOf(t, hub); got != 1 {
			t.Fatal("his own stop is hidden", got)
		}
		restThere(there, id)
		saysThere(t, remote, id, "e4", "e3", stoppedThere)
		if got := reportsOf(t, hub); got != 1 {
			t.Fatal("the lead is told of the pause", got)
		}
	})
}

// This computer has read that a run is at work there, and the end of the one before. Then
// the pause ends the run, before this computer asks for the count.
func TestAnEndOfItsOwnDoesNotUseUpTheOneOfThePause(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	saysThere(t, remote, id, "e2", "e1", builtThere)
	saysThere(t, remote, id, "e3", "e2", `{"role":"user","content":"More"}`)
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e4", "e3", stoppedThere)
	remote.reportToParent(id)
	away := swarms.Away{Machine: "pirc", SessionID: id, StartedBy: "lead.jsonl", Level: 1}
	before := sessions.End{ID: "e2", StopReason: "stop", Text: "Built."}
	if err := hub.endedAway(t.Context(), pirc(t, hub), away, before, false); err != nil {
		t.Fatal(err)
	}
	if got := reportsOf(t, hub); got != 1 {
		t.Fatal("the end of the pause is told too", got)
	}
}

// The pause has ended one run, and is ending the next one when this computer looks.
func TestTwoEndsByOnePause(t *testing.T) {
	hub, url, remote, there, id := startAwayPause(t)
	order(t, hub, url, "pause")
	restThere(there, id)
	saysThere(t, remote, id, "e2", "e1", stoppedThere)
	remote.reportToParent(id)
	saysThere(t, remote, id, "e3", "e2", `{"role":"user","content":"The job is done"}`)
	there.set(map[string]workers.WorkerStatus{id: responding})
	remote.keepPaused()
	if got := reportsOf(t, hub); got != 0 {
		t.Fatal("the first end is told", got)
	}
	restThere(there, id)
	saysThere(t, remote, id, "e4", "e3", stoppedThere)
	remote.reportToParent(id)
	if got := reportsOf(t, hub); got != 0 {
		t.Fatal("the second end is told", got)
	}
	order(t, hub, url, "resume")
	saysThere(t, remote, id, "e5", "e4", stoppedThere)
	if got := reportsOf(t, hub); got != 1 {
		t.Fatal("his own stop is hidden", got)
	}
}

func TestOnlyTheComputerThatLeadsGivesOrders(t *testing.T) {
	s, _ := startPiWeb(t, "", nil)
	for session, computer := range map[string]string{"hubs.jsonl": sourceHub, "mini.jsonl": "site mini", "pirc.jsonl": "site pirc"} {
		if err := s.swarms.NoteGuestComputer(session, computer); err != nil {
			t.Fatal(err)
		}
	}
	for _, tc := range []struct {
		computer, session string
		want              bool
	}{
		{"", "before.jsonl", true}, {sourceHub, "before.jsonl", true}, {"", "hubs.jsonl", true}, {sourceHub, "hubs.jsonl", true},
		{"site mini", "mini.jsonl", true},
		{"site mini", "pirc.jsonl", false}, {"site mini", "hubs.jsonl", false}, {"site mini", "before.jsonl", false},
		{sourceHub, "mini.jsonl", false}, {"", "mini.jsonl", false},
	} {
		if got, err := s.isLedFrom(tc.computer, tc.session); err != nil || got != tc.want {
			t.Errorf("%q orders %s: %v %v", tc.computer, tc.session, got, err)
		}
	}
}

// Only a press on a page is one. It belongs to that order, also with a new number.
func TestAnOrderKeepsWhetherTheUserPressed(t *testing.T) {
	hub, url, _, _, id := startAwayPause(t)
	isPressed := func() bool {
		orders, err := hub.swarms.Orders()
		if err != nil || len(orders) != 1 || orders[0].SessionID != id {
			t.Fatal(orders, err)
		}
		return orders[0].IsPressed
	}
	order(t, hub, url, "pause")
	if isPressed() {
		t.Fatal("a pause needs none")
	}
	order(t, hub, url, "resume")
	if !isPressed() {
		t.Fatal("his press is not kept")
	}
	orders, _ := hub.swarms.Orders()
	if _, isNewest, err := hub.swarms.Renumber(orders[0], orders[0].Number+5); err != nil || !isNewest || !isPressed() {
		t.Fatal("lost with the new number", err)
	}
	order(t, hub, url, "pause")
	if isPressed() {
		t.Fatal("it counts for a later order")
	}
	// A program that no session started, and that no page sent.
	req, _ := http.NewRequest(http.MethodPost, url+"/api/swarm?id=lead.jsonl", strings.NewReader(`{"resume":true}`))
	req.Header.Set("Authorization", "Bearer "+hubToken)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Forwarded-For", "192.0.2.1")
	if res, text := do(t, req); res.StatusCode != http.StatusOK {
		t.Fatal(res.StatusCode, text)
	}
	if isPressed() {
		t.Fatal("no page sent it")
	}
}

// Nothing else tells a page that the order has arrived. It read the swarm before.
func TestThePagesLookAgainOnceAnOrderHasArrived(t *testing.T) {
	hub, _, _, _, _ := startAwayPause(t)
	swarm, err := hub.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.OrderAway(swarm.ID, "pause", false, false); err != nil {
		t.Fatal(err)
	}
	page := hub.addClient("lead.jsonl")
	defer hub.removeClient(page)
	looks := func() (count int) {
		for {
			select {
			case msg := <-page.ch:
				if strings.Contains(msg, "swarm-look") {
					count++
					if state := hub.pausesAway(); len(state) != 1 || state[awayKey("pirc", swarmAwayID(t, hub))] != "done" {
						t.Fatal("told before it was noted", state)
					}
				}
			default:
				return count
			}
		}
	}
	off := pirc(t, hub)
	off.Machine.URL = "http://127.0.0.1:1"
	if err := hub.deliverOrders(t.Context(), off); err == nil || looks() != 0 {
		t.Fatal("told of an order that did not arrive", err)
	}
	if err := hub.deliverOrders(t.Context(), pirc(t, hub)); err != nil || looks() != 1 {
		t.Fatal("nobody was told", err)
	}
	if err := hub.deliverOrders(t.Context(), pirc(t, hub)); err != nil || looks() != 0 {
		t.Fatal("told again", err)
	}
}

func swarmAwayID(t *testing.T, hub *Server) string {
	t.Helper()
	all, err := hub.swarms.AllAway()
	if err != nil || len(all) != 1 {
		t.Fatal(all, err)
	}
	return all[0].SessionID
}
