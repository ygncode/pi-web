package remote

import (
	"bytes"
	"crypto/rand"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
)

const winID, macID = "winwinwinwinwin0", "macmacmacmacmac0"

type controlAnswer struct {
	path, body, enrollment string
	caller                 ControlCaller
	marked                 bool
}

// controlled is a computer with a line, and what its control handler got.
func controlled(t *testing.T, on bool, ready frame) (end *lineEnd, path string, asked chan controlAnswer) {
	t.Helper()
	asked = make(chan controlAnswer, 100)
	machine := newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		t.Error("a request of another computer reached the user's handlers")
	}))
	machine.control = func(w http.ResponseWriter, r *http.Request, enrollment string, caller ControlCaller) {
		body, _ := io.ReadAll(r.Body)
		asked <- controlAnswer{r.URL.RequestURI(), string(body), enrollment, caller, auth.FromRemoteLine(r.Context())}
		if r.URL.Path == "/wait" {
			<-r.Context().Done()
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("{}"))
	}
	setTiming(t, &configCheck, 20*time.Millisecond)
	w := newWebsite(t)
	path = startClientWith(t, w, machine, on)
	end, hello := w.acceptHello()
	if hello.Control != 1 || hello.ControlOn == nil || *hello.ControlOn != on {
		t.Fatalf("hello %+v", hello)
	}
	ready.T, ready.V = "ready", ProtocolVersion
	end.send(ready)
	return end, path, asked
}

func startClientWith(t *testing.T, w *website, machine Machine, on bool) string {
	t.Helper()
	path := ConfigPath(t.TempDir())
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	if on {
		switchControlOn(t, path)
	}
	runClient(t, path, machine)
	return path
}

func switchControlOn(t *testing.T, path string) {
	t.Helper()
	config, err := LoadConfig(path)
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(controlOnPath(path), []byte(config.Enrollment()+"\n"+rand.Text()+"\n"), 0o600); err != nil {
		t.Fatal(err)
	}
}

func callers(list ...ControlCaller) *[]ControlCaller { return &list }

func (e *lineEnd) refused(t *testing.T, id uint32, code string) {
	t.Helper()
	if f := e.read(); f.T != "fail" || f.ID != id || f.Code != code {
		t.Fatalf("want %s, got %+v", code, f)
	}
}

func TestAnotherComputerNeedsTheSwitchAndThePair(t *testing.T) {
	win := ControlCaller{ID: winID, Name: "win"}
	for name, tc := range map[string]struct {
		on    bool
		ready frame
		from  string
		code  string
	}{
		"allowed":                     {true, frame{Callers: callers(win)}, winID, ""},
		"switched off here":           {false, frame{Callers: callers(win)}, winID, codeControlOff},
		"another computer":            {true, frame{Callers: callers(win)}, macID, codeControlRefused},
		"no computer named":           {true, frame{Callers: callers(win)}, "", codeControlRefused},
		"nobody is allowed":           {true, frame{Callers: callers()}, winID, codeControlRefused},
		"the website has no list yet": {true, frame{}, winID, codeControlRefused},
		"an id that cannot be one":    {true, frame{Callers: callers(ControlCaller{ID: "x"})}, "x", codeControlRefused},
	} {
		t.Run(name, func(t *testing.T) {
			end, path, asked := controlled(t, tc.on, tc.ready)
			end.send(frame{T: "control", ID: 1, From: tc.from, Method: "GET", Path: "/sessions?a=1"})
			if tc.code != "" {
				end.refused(t, 1, tc.code)
				if len(asked) != 0 {
					t.Fatal("the handler was asked")
				}
				return
			}
			if f := end.read(); f.T != "res" || f.Status != http.StatusOK {
				t.Fatalf("%+v", f)
			}
			config, _ := LoadConfig(path)
			got := <-asked
			if got.path != "/sessions?a=1" || got.caller.ID != win.ID || got.caller.Name != win.Name || got.caller.Grant == "" || got.enrollment != config.Enrollment() || got.marked {
				t.Fatalf("%+v", got)
			}
		})
	}
}

func TestEndingControlCutsWhatIsOpen(t *testing.T) {
	both := frame{Callers: callers(ControlCaller{ID: winID, Name: "win"}, ControlCaller{ID: macID, Name: "mac"})}
	open := func(end *lineEnd, asked chan controlAnswer) {
		end.send(frame{T: "control", ID: 1, From: winID, Method: "GET", Path: "/wait"},
			frame{T: "control", ID: 2, From: macID, Method: "GET", Path: "/wait"})
		<-asked
		<-asked
	}
	t.Run("one computer, on the website", func(t *testing.T) {
		end, _, asked := controlled(t, true, both)
		open(end, asked)
		end.send(frame{T: "callers", Callers: callers(ControlCaller{ID: macID, Name: "mac"})})
		end.refused(t, 1, codeControlRefused)
		end.send(frame{T: "control", ID: 3, From: winID, Method: "GET", Path: "/sessions"})
		end.refused(t, 3, codeControlRefused)
		end.send(frame{T: "control", ID: 4, From: macID, Method: "GET", Path: "/sessions"})
		if f := end.read(); f.T != "res" || f.ID != 4 {
			t.Fatalf("the other one: %+v", f)
		}
	})
	t.Run("all, here", func(t *testing.T) {
		end, path, asked := controlled(t, true, both)
		open(end, asked)
		if err := forbidControl(path); err != nil {
			t.Fatal(err)
		}
		ended, told := 0, false
		frames, _ := end.readAll(time.Second)
		for _, f := range frames {
			if f.T == "fail" && f.Code == codeControlOff {
				ended++
			}
			told = told || f.T == "state" && f.ControlOn != nil && !*f.ControlOn && f.PiReady != nil && *f.PiReady && f.Terminal != nil
		}
		if ended != 2 || !told {
			t.Fatalf("%+v", frames)
		}
	})
}

func TestAtMostAFewRequestsOfOtherComputersAtOnce(t *testing.T) {
	end, _, asked := controlled(t, true, frame{Callers: callers(ControlCaller{ID: winID, Name: "win"}, ControlCaller{ID: macID, Name: "mac"})})
	for id := range maxControlRequests {
		end.send(frame{T: "control", ID: uint32(id + 1), From: winID, Method: "GET", Path: "/wait"})
		<-asked
	}
	end.send(frame{T: "control", ID: 99, From: winID, Method: "GET", Path: "/wait"})
	end.refused(t, 99, codeControlBusy)
	end.send(frame{T: "control", ID: 100, From: macID, Method: "GET", Path: "/sessions"})
	if f := end.read(); f.T != "res" || f.ID != 100 {
		t.Fatalf("another computer: %+v", f)
	}
}

func TestAControlPathIsOnlyAPath(t *testing.T) {
	end, _, _ := controlled(t, true, frame{Callers: callers(ControlCaller{ID: winID, Name: "win"})})
	for i, path := range []string{"", "sessions", "http://x/sessions", "//x/sessions"} {
		end.send(frame{T: "control", ID: uint32(i + 1), From: winID, Method: "GET", Path: path})
		end.refused(t, uint32(i+1), machines.CodePathForbidden)
	}
}

func TestControlIsOffAfterConnectingAnew(t *testing.T) {
	path := ConfigPath(t.TempDir())
	config := testConfig(DefaultURL)
	if err := SaveConfig(path, config); err != nil {
		t.Fatal(err)
	}
	if ControlAllowed(path) {
		t.Fatal("on without a choice")
	}
	switchControlOn(t, path)
	if !ControlAllowed(path) {
		t.Fatal("not on")
	}
	other := config
	other.Key = "prc_" + config.MachineID + "_" + strings.Repeat("z", 43)
	if err := SaveConfig(path, other); err != nil {
		t.Fatal(err)
	}
	if ControlAllowed(path) {
		t.Fatal("still on with another key")
	}
	switchControlOn(t, path)
	if err := RemoveConfig(path); err != nil {
		t.Fatal(err)
	}
	if err := SaveConfig(path, other); err != nil {
		t.Fatal(err)
	}
	if ControlAllowed(path) {
		t.Fatal("on again after a disconnect")
	}
}

func TestControlIsSwitchedOnOnlyWhenTheWebsiteOffersIt(t *testing.T) {
	for name, tc := range map[string]struct {
		status int
		body   string
		on     bool
	}{
		"offered":                  {http.StatusOK, `{"available":true}`, true},
		"an older website":         {http.StatusNotFound, ``, false},
		"no two-step sign-in yet":  {http.StatusOK, `{"available":false}`, false},
		"an answer without a word": {http.StatusOK, `{}`, false},
		"a page":                   {http.StatusOK, `<html>`, false},
		"the key does not count":   {http.StatusUnauthorized, `{"available":true}`, false},
		"a redirect":               {http.StatusFound, `{"available":true}`, false},
	} {
		t.Run(name, func(t *testing.T) {
			site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if r.Method != http.MethodGet || r.URL.Path != "/line/control" {
					t.Errorf("asked %s %s", r.Method, r.URL)
				}
				w.WriteHeader(tc.status)
				_, _ = w.Write([]byte(tc.body))
			}))
			defer site.Close()
			dir := t.TempDir()
			path := ConfigPath(dir)
			if err := SaveConfig(path, testConfig(site.URL)); err != nil {
				t.Fatal(err)
			}
			run := func(word string) (int, string) {
				var out bytes.Buffer
				status := Command([]string{"control", word}, AgentDirs{Default: dir}, nil, &out, &out)
				return status, out.String()
			}
			status, said := run("on")
			if (status == 0) != tc.on || ControlAllowed(path) != tc.on {
				t.Fatalf("%d %v: %s", status, ControlAllowed(path), said)
			}
			site.Close()
			if status, said := run("off"); status != 0 || ControlAllowed(path) {
				t.Fatalf("off without the website: %d %s", status, said)
			}
		})
	}
	var out bytes.Buffer
	if status := Command([]string{"control", "on"}, AgentDirs{Default: t.TempDir()}, nil, &out, &out); status != 1 {
		t.Fatalf("without a connection: %d %s", status, out.String())
	}
}

// A pi-web from before this must do nothing with such a request. It drops frames that
// it does not know, so this may never become a "req".
func TestARequestOfAnotherComputerIsAFrameOfItsOwn(t *testing.T) {
	end := connect(t, newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		t.Error("an unknown frame was run")
	})))
	end.send(frame{T: "control-of-tomorrow", ID: 1, From: winID, Method: "GET", Path: "/api/sessions"})
	if frames, _ := end.readAll(200 * time.Millisecond); len(frames) != 0 {
		data, _ := json.Marshal(frames)
		t.Fatalf("answered: %s", data)
	}
}

func TestTheMachineHearsWhoMayAsk(t *testing.T) {
	machine := newFakeMachine(http.NotFoundHandler())
	setTiming(t, &configCheck, 20*time.Millisecond)
	w := newWebsite(t)
	path := startClientWith(t, w, machine, true)
	end, _ := w.acceptHello()
	end.send(frame{T: "ready", V: ProtocolVersion, Callers: callers(ControlCaller{ID: winID, Name: "win"})})
	told := func(want string) {
		t.Helper()
		waitFor(t, want, func() bool {
			machine.mu.Lock()
			defer machine.mu.Unlock()
			if len(machine.callers) == 0 {
				return false
			}
			last := machine.callers[len(machine.callers)-1]
			switch want {
			case "one":
				return len(last) == 1 && !last[0].WithoutAsking
			case "without asking":
				return len(last) == 1 && last[0].WithoutAsking
			case "nobody":
				return last != nil && len(last) == 0
			}
			return last == nil
		})
	}
	told("one")
	end.send(frame{T: "callers", Callers: callers(ControlCaller{ID: winID, Name: "win", WithoutAsking: true})})
	told("without asking")
	if err := forbidControl(path); err != nil {
		t.Fatal(err)
	}
	told("nobody")
	switchControlOn(t, path)
	told("without asking")
	end.conn.CloseNow()
	told("no line")
}

// What the user agreed to before must not count after he switched it off and on, also when
// nobody was there to see that it was off.
func TestEachSwitchOnAndEachPermissionIsANewGrant(t *testing.T) {
	end, path, asked := controlled(t, true, frame{Callers: callers(ControlCaller{ID: winID, Name: "win", Grant: "g1"})})
	id := uint32(0)
	grant := func() string {
		t.Helper()
		id++
		end.send(frame{T: "control", ID: id, From: winID, Method: "GET", Path: "/sessions"})
		select {
		case got := <-asked:
			return got.caller.Grant
		case <-time.After(5 * time.Second):
			t.Fatal("not asked")
			return ""
		}
	}
	first := grant()
	if first != grant() || !strings.HasPrefix(first, "g1/") {
		t.Fatalf("%q", first)
	}
	switchControlOn(t, path) // off and on, unseen
	second := grant()
	end.send(frame{T: "callers", Callers: callers(ControlCaller{ID: winID, Name: "win", Grant: "g2"})})
	third := grant()
	if second == first || third == second || !strings.HasPrefix(third, "g2/") {
		t.Fatalf("%q %q %q", first, second, third)
	}
}

func TestNewsGoesOnlyToThoseWhoMayAsk(t *testing.T) {
	machine := newFakeMachine(http.NotFoundHandler())
	w := newWebsite(t)
	startClientWith(t, w, machine, true)
	end, _ := w.acceptHello()
	end.send(frame{T: "ready", V: ProtocolVersion, Callers: callers(ControlCaller{ID: winID, Name: "win"})})
	machine.news <- ControlNews{Computer: macID, SessionID: "s", State: "finished"}
	machine.news <- ControlNews{Computer: winID, Number: "1", SessionID: "s", State: "started"}
	if f := end.read(); f.T != "control-news" || f.To != winID || f.Number != "1" || f.Session != "s" || f.State != "started" {
		t.Fatalf("%+v", f)
	}
	// Another computer must not be able to close this one's line.
	end.send(frame{T: "control-news", From: "mini", Session: strings.Repeat("a", 201), State: "finished"})
	end.send(frame{T: "control-news", From: "mini\x1b", Number: "2", State: "refused"})
	waitFor(t, "the news", func() bool {
		machine.mu.Lock()
		defer machine.mu.Unlock()
		// nil first: the line is up.
		return len(machine.heard) == 2 && machine.heard[0] == nil && machine.heard[1].Computer == "mini" && machine.heard[1].Number == "2"
	})
}

func TestAskingAnotherComputer(t *testing.T) {
	for name, tc := range map[string]struct {
		status int
		body   string
		want   ControlAnswer
		says   string
	}{
		"its answer":           {202, `{"state":"waiting"}`, ControlAnswer{Status: 202, Body: []byte(`{"state":"waiting"}`)}, ""},
		"its refusal":          {403, `{"error":"may not"}`, ControlAnswer{Status: 403}, "may not"},
		"the website's":        {403, `{"error":"words of the website","code":"control_off"}`, ControlAnswer{Status: 403}, "remote control on"},
		"an unknown code":      {418, `{"error":"words of the website","code":"new"}`, ControlAnswer{Status: 418}, "could not answer"},
		"its own fault":        {500, `{"error":"nothing was started"}`, ControlAnswer{Status: 500}, `{"error":"nothing was started"}`},
		"a brake in between":   {429, `error code: 1015`, ControlAnswer{Status: 429}, codeControlWebsite},
		"JSON of a stranger":   {403, `{"error":"words of the website"}`, ControlAnswer{Status: 403}, codeControlWebsite},
		"a 200 of a stranger":  {200, `{"state":"started"}`, ControlAnswer{Status: 502}, CodeControlUnconfirmed},
		"an older website":     {404, `not found`, ControlAnswer{Status: 404}, "does not offer"},
		"a page":               {200, `<html>`, ControlAnswer{Status: 502}, CodeControlUnconfirmed},
		"a proxy in between":   {502, `<html>`, ControlAnswer{Status: 502}, CodeControlUnconfirmed},
		"a proxy that gave up": {524, ``, ControlAnswer{Status: 524}, CodeControlUnconfirmed},
		"a fault there":        {500, `{"error":"internal error"}`, ControlAnswer{Status: 500}, CodeControlUnconfirmed},
		"too long":             {413, `{"error":"x","code":"control_too_large"}`, ControlAnswer{Status: 413}, "64 KiB"},
		"paused":               {403, `{"error":"x","code":"account_paused"}`, ControlAnswer{Status: 403}, "live time"},
		"offline, said so":     {502, `{"error":"x","code":"machine_offline"}`, ControlAnswer{Status: 502}, "not connected"},
		"a key that ended":     {401, `{"error":"unauthorized"}`, ControlAnswer{Status: 401}, "does not accept"},
		"not known if it came": {504, `{"code":"machine_unconfirmed"}`, ControlAnswer{Status: 504}, "not known"},
	} {
		t.Run(name, func(t *testing.T) {
			path, _ := connectedTo(t, func(w http.ResponseWriter, r *http.Request) {
				body, _ := io.ReadAll(r.Body)
				if r.Method != http.MethodPost || r.URL.String() != "/line/control" || string(body) != `{"to":"mini","method":"POST","path":"/start","body":{"a":1}}` {
					t.Errorf("%s %s %s", r.Method, r.URL, body)
				}
				if strings.HasPrefix(name, "its ") {
					w.Header().Set(controlAnswerHeader, "1")
				}
				w.WriteHeader(tc.status)
				_, _ = w.Write([]byte(tc.body))
			})
			got, err := Control(t.Context(), path, "mini", "POST", "/start", []byte(`{"a":1}`))
			if err != nil || got.Status != tc.want.Status || tc.want.Body != nil && string(got.Body) != string(tc.want.Body) ||
				!strings.Contains(string(got.Body), tc.says) || strings.Contains(string(got.Body), "words of the website") {
				t.Fatalf("%d %s %v", got.Status, got.Body, err)
			}
		})
	}
	if _, err := Control(t.Context(), ConfigPath(t.TempDir()), "mini", "GET", "/sessions", nil); err == nil {
		t.Fatal("asked without a connection")
	}
}

func TestALostAnswerIsNotAFailure(t *testing.T) {
	path, _ := connectedTo(t, func(http.ResponseWriter, *http.Request) { panic(http.ErrAbortHandler) })
	got, err := Control(t.Context(), path, "mini", "POST", "/start", []byte(`{}`))
	if err != nil || !strings.Contains(string(got.Body), CodeControlUnconfirmed) {
		t.Fatalf("%d %s %v", got.Status, got.Body, err)
	}
}
