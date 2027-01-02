package server

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	neturl "net/url"
	"os"
	"strings"
	"sync/atomic"
	"testing"

	"pi-web/internal/machines"
)

// startLossyHub has a machine whose answer to a start gets lost. arrives: the start
// reaches it. isOff makes it answer nothing at all.
func startLossyHub(t *testing.T, arrives bool) (hub *Server, url string, remote *Server, isOff *atomic.Bool) {
	t.Helper()
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	target, err := neturl.Parse(remoteSrv.URL)
	if err != nil {
		t.Fatal(err)
	}
	isOff = &atomic.Bool{}
	line := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if isOff.Load() {
			panic(http.ErrAbortHandler)
		}
		pass := httputil.NewSingleHostReverseProxy(target)
		if r.URL.Path != "/api/new-session" {
			pass.ServeHTTP(w, r)
			return
		}
		if arrives {
			pass.ServeHTTP(httptest.NewRecorder(), r)
		}
		panic(http.ErrAbortHandler)
	}))
	t.Cleanup(line.Close)
	hub, srv := startHub(t, line.URL, func(deps *Deps) {
		deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
	})
	makeOld(t, hub, "lead.jsonl", writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl"))
	return hub, srv.URL, remote, isOff
}

func sessionsOn(t *testing.T, s *Server) int {
	t.Helper()
	all, err := s.cache.LoadAll(s.sessionsDir)
	if err != nil {
		t.Fatal(err)
	}
	return len(all)
}

func TestALostAnswerToAStartLosesNoSession(t *testing.T) {
	hub, url, remote, _ := startLossyHub(t, true)
	status, answer := askFromProgram(t, url+"/m/pirc/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "")
	id, _ := answer["id"].(string)
	if status != http.StatusOK || id == "" || answer["swarmRules"] == nil {
		t.Fatalf("%d %v", status, answer)
	}
	all, count := swarmOfLead(t, url)
	if count != 2 || len(all) != 2 || all[1].ID != id || sessionsOn(t, remote) != 1 {
		t.Fatalf("%d %+v", count, all)
	}
	if unsure, err := hub.swarms.UnsureStarts(); err != nil || len(unsure) != 0 {
		t.Fatal(unsure, err)
	}
}

func TestAStartThatNeverArrivedGivesItsPlaceBack(t *testing.T) {
	_, url, remote, _ := startLossyHub(t, false)
	status, answer := askFromProgram(t, url+"/m/pirc/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "")
	if text, _ := answer["error"].(string); status != http.StatusBadGateway || !strings.Contains(text, "You can try again") {
		t.Fatalf("%d %v", status, answer)
	}
	if _, count := swarmOfLead(t, url); count != 1 || sessionsOn(t, remote) != 0 {
		t.Fatal(count, sessionsOn(t, remote))
	}
}

// The machine is off when it is asked. It is asked again once it answers.
func TestAStartIsSettledWhenTheMachineIsBack(t *testing.T) {
	hub, url, remote, isOff := startLossyHub(t, true)
	place, err := hub.swarms.ReserveAway("lead.jsonl", "pirc", func(string, string) bool { return true })
	if err != nil {
		t.Fatal(err)
	}
	id, isNew, err := "made-there.jsonl", false, error(nil)
	if _, isNew, err = remote.swarms.BeginStart(sourceHub, place); err != nil || !isNew {
		t.Fatal(isNew, err)
	}
	writeSessionFile(t, remote.sessionsDir, "p", id)
	if err := remote.swarms.FillStart(sourceHub, place, id); err != nil {
		t.Fatal(err)
	}
	if err := hub.swarms.NoteUnsureStart(place); err != nil {
		t.Fatal(err)
	}
	machine, _ := hub.machines.Lookup("pirc")
	isOff.Store(true)
	if err := hub.settleStarts(t.Context(), machines.Remote{Machine: machine}); err == nil {
		t.Fatal("no error")
	}
	if !hub.awayMachines()["pirc"] {
		t.Fatal("nobody asks again")
	}
	isOff.Store(false)
	if err := hub.settleStarts(t.Context(), machines.Remote{Machine: machine}); err != nil {
		t.Fatal(err)
	}
	if all, _ := swarmOfLead(t, url); len(all) != 2 || all[1].ID != id {
		t.Fatalf("%+v", all)
	}
}

// One that is still on its way must not be closed by a look at the machine.
func TestAStartOnItsWayIsNotAskedFor(t *testing.T) {
	hub, _, remote, _ := startLossyHub(t, true)
	place, err := hub.swarms.ReserveAway("lead.jsonl", "pirc", func(string, string) bool { return true })
	if err != nil {
		t.Fatal(err)
	}
	machine, _ := hub.machines.Lookup("pirc")
	if err := hub.settleStarts(t.Context(), machines.Remote{Machine: machine}); err != nil {
		t.Fatal(err)
	}
	if _, isNew, err := remote.swarms.BeginStart(sourceHub, place); err != nil || !isNew {
		t.Fatal("it was closed", err)
	}
}

func TestTheSameNumberGivesTheSameSession(t *testing.T) {
	remote, srv := startPiWeb(t, "", nil)
	ask := func(path, body string) (int, string) {
		req, _ := http.NewRequest(http.MethodPost, srv.URL+path, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set(machines.HubHeader, "1")
		res, text := do(t, req)
		return res.StatusCode, text
	}
	start := func(number string) (int, string) {
		return ask("/api/new-session", fmt.Sprintf(`{"path":%q,"guest":{"rules":"R","number":%q}}`, t.TempDir(), number))
	}
	idIn := func(text string) string {
		_, rest, _ := strings.Cut(text, `"id":"`)
		id, _, _ := strings.Cut(rest, `"`)
		return id
	}
	const one, two = "AAAAAAAAAAAAAAAAAAAAAAAAAA", "BBBBBBBBBBBBBBBBBBBBBBBBBB"
	_, first := start(one)
	_, second := start(one)
	if idIn(first) == "" || idIn(first) != idIn(second) || sessionsOn(t, remote) != 1 {
		t.Fatal(first, second)
	}
	// Asked first: then none is made any more.
	if status, text := ask(machines.StartPath+"?number="+two, ""); status != http.StatusOK || idIn(text) != "" {
		t.Fatal(status, text)
	}
	if status, text := start(two); status != http.StatusConflict || sessionsOn(t, remote) != 1 {
		t.Fatal(status, text)
	}
	// Another computer can have the same number.
	if _, isNew, err := remote.swarms.BeginStart("another", one); err != nil || !isNew {
		t.Fatal(isNew, err)
	}
	if status, _ := start("no number!"); status != http.StatusBadRequest {
		t.Fatal(status)
	}
	// A start that made nothing can be sent again.
	if status, _ := ask("/api/new-session", `{"path":"relative/\u0000","guest":{"number":"CCCCCCCCCCCCCCCCCCCCCCCCCC"}}`); status < 400 {
		t.Skip("this path is fine here")
	}
	if status, text := start("CCCCCCCCCCCCCCCCCCCCCCCCCC"); status != http.StatusOK {
		t.Fatal(status, text)
	}
}

func TestOnlyAHubAsksForAStart(t *testing.T) {
	_, url := startSwarmServer(t, os.Getpid())
	t.Setenv("SWARM_TEST_HUB", "1")
	if status, _ := askFromProgram(t, url+machines.StartPath+"?number=AAAAAAAAAAAAAAAAAAAAAAAAAA", "", ""); status != http.StatusForbidden {
		t.Fatal(status)
	}
}

// The machine has made the session, and its answer breaks off or cannot be read.
func TestAnAnswerToAStartThatBreaksOffLosesNoSession(t *testing.T) {
	for name, spoil := range map[string]func(w http.ResponseWriter, whole []byte){
		"breaks off": func(w http.ResponseWriter, whole []byte) {
			w.Header().Set("Content-Type", "application/json")
			w.Header().Set("Content-Length", fmt.Sprint(len(whole)))
			_, _ = w.Write(whole[:len(whole)/2])
			_ = http.NewResponseController(w).Flush()
			panic(http.ErrAbortHandler)
		},
		"half of it, as if it were whole": func(w http.ResponseWriter, whole []byte) {
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write(whole[:len(whole)/2])
		},
	} {
		for _, broken := range []string{"/api/new-session", machines.StartPath} {
			t.Run(name+" "+broken, func(t *testing.T) {
				t.Setenv("SWARM_TEST_TOKEN", hubToken)
				remote, remoteSrv := startPiWeb(t, remoteToken, nil)
				var isSpoilt atomic.Bool // only the first answer of each path
				line := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
					rec := httptest.NewRecorder()
					remoteSrv.Config.Handler.ServeHTTP(rec, r)
					isStart := r.URL.Path == "/api/new-session"
					if isStart && broken != r.URL.Path {
						panic(http.ErrAbortHandler)
					}
					if r.URL.Path == broken && !isSpoilt.Swap(true) {
						spoil(w, rec.Body.Bytes())
						return
					}
					for key, values := range rec.Header() {
						w.Header()[key] = values
					}
					w.WriteHeader(rec.Code)
					_, _ = w.Write(rec.Body.Bytes())
				}))
				t.Cleanup(line.Close)
				hub, srv := startHub(t, line.URL, func(deps *Deps) {
					deps.ChatSender = &swarmSender{session: "lead.jsonl", pid: os.Getpid()}
				})
				makeOld(t, hub, "lead.jsonl", writeSessionFile(t, hub.sessionsDir, "p", "lead.jsonl"))
				answerText := ""
				func() {
					defer func() { _ = recover() }()
					_, answer := askFromProgram(t, srv.URL+"/m/pirc/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "")
					answerText = fmt.Sprint(answer)
				}()
				all, count := swarmOfLead(t, srv.URL)
				if len(all) != 2 || count != 2 || all[1].ID == "" || sessionsOn(t, remote) != 1 || !strings.Contains(answerText, all[1].ID) {
					t.Fatalf("answer %s, %d places, %d sessions there, %+v", answerText, count, sessionsOn(t, remote), all)
				}
			})
		}
	}
}

// The last answer in a fork is a copy, also when the fork is found later.
func TestAForkThatIsFoundLaterIsNoFinishedRun(t *testing.T) {
	hub, url, remote, isOff := startLossyHub(t, true)
	isOff.Store(true)
	status, answer := askFromProgram(t, url+"/m/pirc/api/fork-session?id=source.jsonl", `{"entryId":"c3d4e5f6"}`, "")
	if status < http.StatusInternalServerError {
		t.Fatalf("%d %v", status, answer)
	}
	unsure, err := hub.swarms.UnsureStarts()
	if err != nil || len(unsure["pirc"]) != 1 {
		t.Fatal(unsure, err)
	}
	const id = "fork.jsonl"
	if _, _, err := remote.swarms.BeginStart(sourceHub, unsure["pirc"][0]); err != nil {
		t.Fatal(err)
	}
	writeSessionFile(t, remote.sessionsDir, "p", id)
	saysThere(t, remote, id, "a1", "", builtThere)
	if err := remote.swarms.FillStart(sourceHub, unsure["pirc"][0], id); err != nil {
		t.Fatal(err)
	}
	isOff.Store(false)
	if err := hub.settleStarts(t.Context(), pirc(t, hub)); err != nil {
		t.Fatal(err)
	}
	if all, _ := swarmOfLead(t, url); len(all) != 2 || all[1].ID != id {
		t.Fatalf("%+v", all)
	}
	lookAt(t, hub)
	if got := reports(t, hub); len(got) != 0 {
		t.Fatalf("the copy is reported: %q", got)
	}
	saysThere(t, remote, id, "a2", "a1", builtThere)
	lookAt(t, hub)
	if got := reports(t, hub); len(got) != 1 {
		t.Fatalf("its own run is not: %q", got)
	}
}

// It must be in the swarm, or no pause reaches it.
func TestAFoundSessionThatCannotBeReadIsInTheSwarm(t *testing.T) {
	for _, status := range []int{http.StatusNotFound, http.StatusInternalServerError, http.StatusBadGateway} {
		hub, _ := startHubOf(t, func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path == machines.StartPath {
				writeJSON(w, 0, map[string]any{"ok": true, "id": "copy.jsonl"})
				return
			}
			writeJSONError(w, status, "the session cannot be read")
		})
		place, err := hub.swarms.ReserveAway("lead.jsonl", "pirc", func(string, string) bool { return true })
		if err != nil {
			t.Fatal(err)
		}
		if err := hub.swarms.NoteUnsureStart(place); err != nil {
			t.Fatal(err)
		}
		_ = hub.settleStarts(t.Context(), pirc(t, hub))
		all, err := hub.swarms.AllAway()
		unsure, unsureErr := hub.swarms.UnsureStarts()
		if err != nil || unsureErr != nil || len(all) != 1 || len(unsure) != 0 {
			t.Errorf("%d: in the swarm %v, asked again %v", status, all, unsure)
		}
	}
}
