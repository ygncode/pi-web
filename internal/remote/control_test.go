package remote

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
)

const winID, macID = "winwinwinwinwin0", "macmacmacmacmac0"

type controlRequest struct {
	method, uri, body string
	header            http.Header
	computer          auth.OtherComputer
	isOther, isSite   bool
}

// used is a computer with a line, and what its handler got from other computers.
func used(t *testing.T, on bool) (end *lineEnd, path string, asked chan controlRequest, machine *fakeMachine) {
	t.Helper()
	asked = make(chan controlRequest, 100)
	machine = newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		got := controlRequest{method: r.Method, uri: r.URL.RequestURI(), header: r.Header, isSite: auth.FromRemoteLine(r.Context())}
		got.computer, got.isOther = auth.FromOtherComputer(r.Context())
		if strings.HasSuffix(r.URL.RawQuery, "wait") {
			asked <- got
			<-r.Context().Done()
			return
		}
		body, _ := io.ReadAll(r.Body)
		got.body = string(body)
		asked <- got
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("{}"))
	}))
	setTiming(t, &configCheck, 20*time.Millisecond)
	w := newWebsite(t)
	path = ConfigPath(t.TempDir())
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	if !on {
		if err := allowControl(path, false); err != nil {
			t.Fatal(err)
		}
	}
	runClient(t, path, machine)
	end, hello := w.acceptHello()
	if hello.Control != 2 || hello.ControlOn == nil || *hello.ControlOn != on {
		t.Fatalf("hello %+v", hello)
	}
	end.send(frame{T: "ready", V: ProtocolVersion})
	return end, path, asked, machine
}

func control(id uint32, from, method, path string) frame {
	return frame{T: "control", ID: id, From: from, FromName: "win", Method: method, Path: path}
}

func (e *lineEnd) refused(t *testing.T, id uint32, code string) {
	t.Helper()
	if f := e.read(); f.T != "fail" || f.ID != id || f.Code != code {
		t.Fatalf("want %s, got %+v", code, f)
	}
}

func TestARequestOfAnotherComputerHasAMarkOfItsOwn(t *testing.T) {
	end, path, asked, machine := used(t, true)
	noted := make(chan string, 1)
	machine.note = func(r *http.Request, enrollment string, caller ControlCaller) bool {
		noted <- r.Method + " " + r.URL.Path + " " + caller.Name
		return true
	}
	request := control(1, winID, "post", "/api/chat?id=a")
	request.Body = true
	request.Headers = map[string]string{"Content-Type": "text/x", "Cookie": "a=b", "Authorization": "x", machines.HubHeader: "1", machines.AgentHeader: "1", "Origin": "http://x"}
	end.send(request)
	end.keys(1, "hello")
	end.send(frame{T: "end", ID: 1})
	got := <-asked
	config, _ := LoadConfig(path)
	want := auth.OtherComputer{ID: config.Enrollment() + " " + winID, Name: "win"}
	if got.method != "POST" || got.uri != "/api/chat?id=a" || got.body != "hello" || !got.isOther || got.isSite || got.computer != want {
		t.Errorf("%+v", got)
	}
	if got.header.Get("Content-Type") != "text/x" || len(got.header) != 1 {
		t.Errorf("headers %v", got.header)
	}
	if said := <-noted; said != "POST /api/chat win" {
		t.Errorf("log: %s", said)
	}
	if f := end.read(); f.T != "res" || f.Status != 200 {
		t.Errorf("%+v", f)
	}
}

func TestWhatCannotBeLoggedIsNotDone(t *testing.T) {
	end, _, asked, machine := used(t, true)
	machine.note = func(*http.Request, string, ControlCaller) bool { return false }
	end.send(control(1, winID, "POST", "/api/restart"))
	if f := end.read(); f.T != "res" || f.Status != http.StatusInternalServerError {
		t.Fatalf("%+v", f)
	}
	if len(asked) != 0 {
		t.Fatal("it was carried out")
	}
}

func TestAnotherComputerReachesWhatAHubDoesAndNoEvents(t *testing.T) {
	end, _, asked, _ := used(t, true)
	for i, request := range []string{
		"GET /events", "GET /events?id=x", "GET /", "GET /session", "GET /m/other/api/sessions", "POST /api/machines", "DELETE /api/machines",
		"POST /api/machines/update", "POST /api/update", "DELETE /api/self-update", "GET /api/control", "GET /api/ui/control", "GET /api/terminals",
		"GET /api/push/vapid", "GET /api/debug/pprof/", "GET /api/restart", "GET ", "GET api/sessions", "GET //api/sessions", "GET http://x/api/sessions", "GET /api/../api/sessions",
	} {
		method, path, _ := strings.Cut(request, " ")
		end.send(control(uint32(i+1), winID, method, path))
		end.refused(t, uint32(i+1), machines.CodePathForbidden)
	}
	end.send(control(90, "no id", "GET", "/api/sessions"))
	end.refused(t, 90, machines.CodePathForbidden)
	if len(asked) != 0 {
		t.Fatalf("carried out: %+v", <-asked)
	}
	for _, request := range []string{"GET /api/session?id=a", "POST /api/bash", "POST /api/restart", "GET /api/themes", "GET /api/machines", "GET /api/self-update", "POST /api/self-update"} {
		method, path, _ := strings.Cut(request, " ")
		end.send(control(100, winID, method, path))
		if got := <-asked; got.method+" "+got.uri != request {
			t.Errorf("%s: %+v", request, got)
		}
		end.waitFrame(func(f frame) bool { return f.T == "end" })
	}
}

func TestSwitchingItOffEndsWhatIsOpenAndHolds(t *testing.T) {
	end, path, asked, _ := used(t, true)
	end.send(control(1, winID, "GET", "/api/session?wait"), control(2, macID, "GET", "/api/session?wait"),
		frame{T: "req", ID: 3, Method: "GET", Path: "/api/session?wait"})
	for range 3 {
		<-asked
	}
	if err := allowControl(path, false); err != nil {
		t.Fatal(err)
	}
	ended, told := map[uint32]bool{}, false
	frames, _ := end.readAll(time.Second)
	for _, f := range frames {
		if f.T == "fail" && f.Code == codeControlOff {
			ended[f.ID] = true
		}
		told = told || f.T == "state" && f.ControlOn != nil && !*f.ControlOn && f.PiReady != nil && *f.PiReady && f.Terminal != nil
	}
	// The user's own request goes on.
	if len(ended) != 2 || ended[3] || !told {
		t.Fatalf("%+v", frames)
	}
}

func TestNothingRunsWhileItIsOff(t *testing.T) {
	end, _, asked, _ := used(t, false)
	end.send(control(1, winID, "GET", "/api/sessions"), control(2, winID, "POST", "/api/self-update"))
	end.refused(t, 1, codeControlOff)
	end.refused(t, 2, codeControlOff) // an update too
	if len(asked) != 0 {
		t.Fatal("it was carried out")
	}
}

func TestTheSwitchStaysOff(t *testing.T) {
	dir := t.TempDir()
	path := ConfigPath(dir)
	run := func(word string) (int, string) {
		var out bytes.Buffer
		status := Command([]string{"control", word}, AgentDirs{Default: dir}, nil, &out, &out)
		return status, out.String()
	}
	if !ControlAllowed(path) {
		t.Fatal("off without a choice")
	}
	// Before the first connection, and through a new one.
	if status, said := run("off"); status != 0 || ControlAllowed(path) {
		t.Fatalf("%d %s", status, said)
	}
	config := testConfig(DefaultURL)
	for range 2 {
		if err := SaveConfig(path, config); err != nil {
			t.Fatal(err)
		}
		if ControlAllowed(path) {
			t.Fatal("on after connecting")
		}
		if err := RemoveConfig(path); err != nil {
			t.Fatal(err)
		}
	}
	if status, said := run("on"); status != 0 || !ControlAllowed(path) {
		t.Fatalf("%d %s", status, said)
	}
	if status, _ := run("maybe"); status != 2 || !ControlAllowed(path) {
		t.Fatal(status)
	}
	// The file of the form before, which meant "on" for one connection, means nothing.
	if err := os.WriteFile(strings.TrimSuffix(path, "remote.json")+"remote-control-on", nil, 0o600); err != nil {
		t.Fatal(err)
	}
	if _, _ = run("off"); ControlAllowed(path) {
		t.Fatal("the old file counts")
	}
}

func TestAtMostAFewRequestsOfOtherComputersAtOnce(t *testing.T) {
	end, _, asked, _ := used(t, true)
	for id := range maxControlRequests {
		end.send(control(uint32(id+1), winID, "GET", "/api/session?wait"))
		<-asked
	}
	end.send(control(99, winID, "GET", "/api/sessions"))
	end.refused(t, 99, codeControlBusy)
	end.send(control(100, macID, "GET", "/api/sessions"))
	if f := end.read(); f.T != "res" || f.ID != 100 {
		t.Fatalf("another computer: %+v", f)
	}
}

// A pi-web from before this must do nothing with such a request. It drops frames that
// it does not know, so this may never become a "req".
func TestAnUnknownFrameIsDropped(t *testing.T) {
	end := connect(t, newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		t.Error("an unknown frame was run")
	})))
	end.send(frame{T: "control-of-tomorrow", ID: 1, From: winID, Method: "GET", Path: "/api/sessions"})
	if frames, _ := end.readAll(200 * time.Millisecond); len(frames) != 0 {
		data, _ := json.Marshal(frames)
		t.Fatalf("answered: %s", data)
	}
}

func TestNewsOfAndForOtherComputers(t *testing.T) {
	end, path, _, machine := used(t, true)
	machine.news <- ControlNews{Computer: winID, SessionID: "s", State: "finished"}
	if f := end.read(); f.T != "control-news" || f.To != winID || f.Session != "s" || f.State != "finished" {
		t.Fatalf("%+v", f)
	}
	// Another computer must not be able to close this one's line.
	end.send(frame{T: "control-news", From: winID, Session: strings.Repeat("a", 201), State: "finished"})
	end.send(frame{T: "control-news", From: "mini", Number: "1", State: "refused"}, frame{T: "control-news", From: macID, Number: "2", State: "refused"})
	waitFor(t, "the news", func() bool {
		machine.mu.Lock()
		defer machine.mu.Unlock()
		// nil first: the line is up.
		return len(machine.heard) == 2 && machine.heard[0] == nil && machine.heard[1].Computer == macID && machine.heard[1].Number == "2"
	})
	if err := allowControl(path, false); err != nil {
		t.Fatal(err)
	}
	machine.news <- ControlNews{Computer: winID, SessionID: "t", State: "finished"}
	frames, _ := end.readAll(300 * time.Millisecond)
	for _, f := range frames {
		if f.T == "control-news" {
			t.Errorf("told while it is off: %+v", f)
		}
	}
}

func TestUsingAnotherComputer(t *testing.T) {
	for name, tc := range map[string]struct {
		status int
		body   string
		want   int
		code   string
	}{
		"its answer":           {202, "text of a session", 202, ""},
		"its refusal":          {403, `{"error":"may not"}`, 403, ""},
		"its own fault":        {500, `{"error":"x"}`, 500, ""},
		"the website's":        {403, `{"error":"words of the website","code":"control_off"}`, 403, "control_off"},
		"an unknown code":      {418, `{"error":"words of the website","code":"new"}`, 502, codeControlWebsite},
		"a brake in between":   {429, `error code: 1015`, 502, codeControlWebsite},
		"a 200 of a stranger":  {200, `{"ok":true}`, 504, CodeControlUnconfirmed},
		"a proxy in between":   {502, `<html>`, 504, CodeControlUnconfirmed},
		"an upload that broke": {499, ``, 504, CodeControlUnconfirmed},
		"an older website":     {404, `not found`, 404, codeControlWebsite},
		"a key that ended":     {401, `{"error":"unauthorized"}`, 401, codeControlWebsite},
		"offline, said so":     {502, `{"error":"x","code":"machine_offline"}`, 502, "machine_offline"},
		"not known if it came": {504, `{"code":"machine_unconfirmed"}`, 504, CodeControlUnconfirmed},
	} {
		t.Run(name, func(t *testing.T) {
			path, _ := connectedTo(t, func(w http.ResponseWriter, r *http.Request) {
				body, _ := io.ReadAll(r.Body)
				if r.Method != http.MethodPost || r.URL.String() != "/line/control" || string(body) != `{"to":"mini","method":"POST","path":"/api/chat","headers":{"Content-Type":"x"}}`+"\nraw\nbody" {
					t.Errorf("%s %s %s", r.Method, r.URL, body)
				}
				if strings.HasPrefix(name, "its ") {
					w.Header().Set(controlAnswerHeader, "1")
				}
				w.WriteHeader(tc.status)
				_, _ = w.Write([]byte(tc.body))
			})
			res, err := Control(t.Context(), path, ControlRequest{Computer: "mini", Method: "POST", Path: "/api/chat", Headers: map[string]string{"Content-Type": "x"}, Body: strings.NewReader("raw\nbody")})
			if tc.code == "" {
				if err != nil {
					t.Fatal(err)
				}
				defer res.Body.Close()
				if body, _ := io.ReadAll(res.Body); res.StatusCode != tc.want || string(body) != tc.body {
					t.Fatalf("%d %s", res.StatusCode, body)
				}
				return
			}
			var problem ControlProblem
			if !errors.As(err, &problem) || problem.Status != tc.want || problem.Code != tc.code || problem.Text == "" || problem.IsUnknown() != (tc.code == CodeControlUnconfirmed) || problem.IsRefused() != (tc.code == codeControlOff) || strings.Contains(problem.Text, "words of the website") {
				t.Fatalf("%+v %v", problem, err)
			}
		})
	}
	if _, err := Control(t.Context(), ConfigPath(t.TempDir()), ControlRequest{Computer: "mini", Method: "GET", Path: "/api/sessions"}); err == nil {
		t.Fatal("asked without a connection")
	}
}

func TestALostAnswerToAChangeIsNotAFailure(t *testing.T) {
	path, _ := connectedTo(t, func(http.ResponseWriter, *http.Request) { panic(http.ErrAbortHandler) })
	for method, code := range map[string]string{"POST": CodeControlUnconfirmed, "DELETE": CodeControlUnconfirmed, "GET": codeControlWebsite} {
		var problem ControlProblem
		if _, err := Control(t.Context(), path, ControlRequest{Computer: "mini", Method: method, Path: "/api/session"}); !errors.As(err, &problem) || problem.Code != code {
			t.Errorf("%s: %v", method, err)
		}
	}
}

func TestTheOtherComputersByName(t *testing.T) {
	path, _ := connectedTo(t, func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte(`{"available":true,"computers":[{"id":"` + macID + `","name":"mini\u001b"},{"id":"a/b","name":"x"}],"off":[{"id":"` + winID + `","name":"win"}]}`))
	})
	computers, off, err := ControlComputers(t.Context(), path)
	if err != nil || len(computers) != 1 || computers[0] != (OtherComputer{macID, "mini"}) || len(off) != 1 || off[0] != (OtherComputer{winID, "win"}) {
		t.Fatalf("%v %v %v", computers, off, err)
	}
}

// machines.Remote keeps only errors of its own package; any other one counts as offline
// there and is tried again.
func TestAProblemIsAnErrorThatMachinesKnows(t *testing.T) {
	for code, want := range map[string]error{
		codeControlOff: machines.ErrUnauthorized, "control_not_allowed": machines.ErrUnauthorized, "machine_unknown": machines.ErrUnauthorized,
		"control_too_old": machines.ErrUnsupported, "machine_offline": nil, "machine_busy": nil, CodeControlUnconfirmed: nil,
	} {
		send := func(context.Context, string, string, http.Header, io.Reader) (*http.Response, error) {
			return nil, ControlProblem{Code: code}
		}
		_, err := machines.Remote{Send: send}.Order(t.Context(), "a.jsonl", "pause", 1)
		var problem ControlProblem
		if want == nil {
			if !errors.Is(err, machines.ErrOffline) {
				t.Errorf("%s: %v", code, err)
			}
		} else if !errors.Is(err, want) || !errors.As(err, &problem) || problem.Code != code {
			t.Errorf("%s: %v, want %v", code, err, want)
		}
	}
}

func TestTheWebsitesListAndRefusalsReachPiWeb(t *testing.T) {
	end, _, _, machine := used(t, false)
	end.send(frame{T: "control-callers", IDs: []string{winID}})
	end.send(control(1, winID, "GET", "/api/sessions"))
	end.refused(t, 1, codeControlOff)
	waitFor(t, "the list and the refusal", func() bool {
		machine.mu.Lock()
		defer machine.mu.Unlock()
		return slices.Equal(machine.callers, []string{winID}) && slices.Equal(machine.refused, []string{winID})
	})
}

func TestARenewedKeyIsTheSameConnection(t *testing.T) {
	end, path, _, machine := used(t, true)
	before, err := LoadConfig(path)
	if err != nil {
		t.Fatal(err)
	}
	stamp := configStamp(path)
	end.send(frame{T: "renew-key", Due: 7})
	asked := end.waitFrame(func(f frame) bool { return f.T == "new-key" })
	waiting, err := LoadConfig(path)
	if err != nil || waiting.Key != before.Key || waiting.NextKey == "" || asked.Hash != keyHash(waiting.NextKey, waiting.MachineID) {
		t.Fatalf("%+v %v, hash %q", waiting, err, asked.Hash)
	}
	// Asked again, it is the same key, and a word about another one counts for nothing.
	end.send(frame{T: "renew-key", Due: 7}, frame{T: "key-renewed", Hash: "other"})
	if again := end.waitFrame(func(f frame) bool { return f.T == "new-key" }); again.Hash != asked.Hash {
		t.Errorf("another key: %q", again.Hash)
	}
	end.send(frame{T: "key-renewed", Hash: asked.Hash})
	waitFor(t, "the new key", func() bool {
		now, err := LoadConfig(path)
		return err == nil && now.Key == waiting.NextKey && now.NextKey == ""
	})
	if now, _ := LoadConfig(path); now.Enrollment() != before.Enrollment() || configStamp(path) != stamp {
		t.Error("it counts as connected anew")
	}
	// The line is still there.
	time.Sleep(5 * configCheck)
	end.send(frame{T: "control-callers", IDs: []string{winID}})
	waitFor(t, "a frame on the same line", func() bool {
		machine.mu.Lock()
		defer machine.mu.Unlock()
		return len(machine.callers) == 1
	})
}

// The website may still take the key of before, so another one must not replace it.
func TestALaterLineSendsTheSameNewKey(t *testing.T) {
	w := newWebsite(t)
	setTiming(t, &minRetry, 10*time.Millisecond)
	path := ConfigPath(t.TempDir())
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	runClient(t, path, newFakeMachine(http.NotFoundHandler()))
	ask := func(due int64) (hash string, config Config) {
		t.Helper()
		end := w.accept()
		end.send(frame{T: "renew-key", Due: due})
		got := end.waitFrame(func(f frame) bool { return f.T == "new-key" })
		config, err := LoadConfig(path)
		if err != nil || got.Due != due || got.Hash != keyHash(config.NextKey, config.MachineID) {
			t.Fatalf("%+v, file %+v %v", got, config, err)
		}
		_ = end.conn.CloseNow() // the confirmation never comes
		return got.Hash, config
	}
	first, before := ask(7)
	again, after := ask(7)
	if again != first || after.Key != before.Key {
		t.Error("the same renewal got another key")
	}
	// After another removal: the computer removed then could have read the waiting key too.
	if later, _ := ask(8); later == first {
		t.Error("a later renewal got the key of before")
	}
}

func TestTheNextKeyIsTriedWhenTheOldOneOpensNothing(t *testing.T) {
	config := testConfig("")
	next := strings.Repeat("n", 43)
	w := newWebsite(t)
	refuse := httptest.NewServer(http.HandlerFunc(func(rw http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") == "Bearer "+config.Key {
			rw.WriteHeader(http.StatusUnauthorized)
			return
		}
		w.server.Config.Handler.ServeHTTP(rw, r)
	}))
	t.Cleanup(refuse.Close)
	config.URL = refuse.URL
	first := config.Enrollment()
	config.NextKey = "prc_" + config.MachineID + "_" + next
	path := ConfigPath(t.TempDir())
	if err := SaveConfig(path, config); err != nil {
		t.Fatal(err)
	}
	runClient(t, path, newFakeMachine(http.NotFoundHandler()))
	w.accept()
	waitFor(t, "the new key in the file", func() bool {
		now, err := LoadConfig(path)
		return err == nil && now.Key == config.NextKey && now.NextKey == "" && now.Enrollment() == first
	})
}
