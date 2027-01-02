package server

import (
	"bytes"
	"context"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/auth"
	"pi-web/internal/chat"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

// controlWebsite does what the website has to do between two computers, and no more: the
// contract of docs/architecture/machine-control.md as a program.
type controlWebsite struct {
	openOrders, mostOrders int // to sessions of a swarm, under mu
	t                      *testing.T
	server                 *httptest.Server

	mu      sync.Mutex
	lines   map[string]*websocket.Conn // by machine id
	ready   map[string]bool
	answers map[uint32]chan lineFrame
	nextID  uint32
	asked   []string
	// lose drops the answer to the next request.
	lose bool
}

type lineFrame struct {
	T         string            `json:"t"`
	V         int               `json:"v,omitempty"`
	ID        uint32            `json:"id,omitempty"`
	From      string            `json:"from,omitempty"`
	FromName  string            `json:"fromName,omitempty"`
	Headers   map[string]string `json:"headers,omitempty"`
	To        string            `json:"to,omitempty"`
	Method    string            `json:"method,omitempty"`
	Path      string            `json:"path,omitempty"`
	Body      bool              `json:"body,omitempty"`
	Status    int               `json:"status,omitempty"`
	Code      string            `json:"code,omitempty"`
	Number    string            `json:"number,omitempty"`
	Session   string            `json:"session,omitempty"`
	ByUser    bool              `json:"byUser,omitempty"`
	State     string            `json:"state,omitempty"`
	Control   int               `json:"control,omitempty"`
	ControlOn *bool             `json:"controlOn,omitempty"`
	content   []byte
}

const controlWinID, controlMiniID = "winwinwinwinwin0", "miniminiminimini"

func newControlWebsite(t *testing.T) *controlWebsite {
	site := &controlWebsite{t: t, lines: map[string]*websocket.Conn{}, ready: map[string]bool{}, answers: map[uint32]chan lineFrame{}}
	site.server = httptest.NewServer(http.HandlerFunc(site.serve))
	t.Cleanup(site.server.Close)
	return site
}

func (site *controlWebsite) serve(w http.ResponseWriter, r *http.Request) {
	id := strings.Split(r.Header.Get("Authorization"), "_")[1]
	switch r.Method + " " + r.URL.Path {
	case "GET /line/v1":
		conn, err := websocket.Accept(w, r, nil)
		if err != nil {
			return
		}
		conn.SetReadLimit(1 << 21)
		site.mu.Lock()
		site.lines[id] = conn
		site.mu.Unlock()
		site.read(id, conn)
	case "GET /line/control":
		_, _ = w.Write([]byte(`{"available":true,"computers":[{"id":"` + controlMiniID + `","name":"mini"}]}`))
	case "POST /line/control":
		site.relay(w, r, id)
	default:
		w.WriteHeader(http.StatusNotFound)
	}
}

func (site *controlWebsite) send(id string, frame any) {
	data, _ := json.Marshal(frame)
	site.mu.Lock()
	conn := site.lines[id]
	site.mu.Unlock()
	_ = conn.Write(context.Background(), websocket.MessageText, data)
}

func (site *controlWebsite) read(id string, conn *websocket.Conn) {
	content := map[uint32][]byte{}
	status, types := map[uint32]int{}, map[uint32]string{}
	for {
		typ, data, err := conn.Read(context.Background())
		if err != nil {
			return
		}
		if typ == websocket.MessageBinary {
			stream := binary.BigEndian.Uint32(data)
			content[stream] = append(content[stream], data[4:]...)
			continue
		}
		var frames []lineFrame
		if json.Unmarshal(data, &frames) != nil {
			frames = make([]lineFrame, 1)
			_ = json.Unmarshal(data, &frames[0])
		}
		for _, f := range frames {
			switch f.T {
			case "hello":
				if f.Control != 2 {
					site.t.Errorf("hello of %s: %s", id, data)
				}
				site.send(id, lineFrame{T: "ready", V: 1})
				site.send(id, map[string]any{"t": "control-callers", "ids": []string{controlWinID, controlMiniID}})
				site.mu.Lock()
				site.ready[id] = true
				site.mu.Unlock()
			case "res":
				status[f.ID], types[f.ID] = f.Status, f.Headers["Content-Type"]
			case "end", "fail":
				f.content, f.Status = content[f.ID], status[f.ID]
				f.Headers = map[string]string{"Content-Type": types[f.ID]}
				site.mu.Lock()
				site.answers[f.ID] <- f
				site.mu.Unlock()
			case "control-news":
				site.send(f.To, lineFrame{T: "control-news", From: controlMiniID, Number: f.Number, Session: f.Session, State: f.State})
			}
		}
	}
}

func (site *controlWebsite) relay(w http.ResponseWriter, r *http.Request, from string) {
	var ask struct {
		To, Method, Path string
		Headers          map[string]string
		ByUser           bool
	}
	content, _ := io.ReadAll(r.Body)
	head, body, _ := bytes.Cut(content, []byte("\n"))
	_ = json.Unmarshal(head, &ask)
	hasBody := ask.Method != http.MethodGet
	site.mu.Lock()
	site.nextID++
	id, answer := site.nextID, make(chan lineFrame, 1)
	site.answers[id] = answer
	path, _, _ := strings.Cut(ask.Path, "?")
	site.asked = append(site.asked, ask.Method+" "+path)
	lose := site.lose
	site.lose = false
	isOrder := ask.Method == http.MethodPost && path == machines.PausePath
	if isOrder {
		site.openOrders++
		site.mostOrders = max(site.mostOrders, site.openOrders)
	}
	site.mu.Unlock()
	if isOrder {
		time.Sleep(50 * time.Millisecond) // so that those sent together are open together
		defer func() {
			site.mu.Lock()
			site.openOrders--
			site.mu.Unlock()
		}()
	}
	site.send(controlMiniID, lineFrame{T: "control", ID: id, From: from, FromName: "win", Method: ask.Method, Path: ask.Path, Headers: ask.Headers, Body: hasBody, ByUser: ask.ByUser})
	if hasBody {
		site.mu.Lock()
		conn := site.lines[controlMiniID]
		site.mu.Unlock()
		_ = conn.Write(r.Context(), websocket.MessageBinary, append(binary.BigEndian.AppendUint32(nil, id), body...))
		site.send(controlMiniID, lineFrame{T: "end", ID: id})
	}
	var f lineFrame
	select {
	case f = <-answer:
	case <-r.Context().Done(): // who asked is gone; the computer may be, too
		return
	}
	if lose {
		panic(http.ErrAbortHandler)
	}
	if f.T == "fail" {
		w.WriteHeader(http.StatusForbidden)
		fmt.Fprintf(w, `{"error":"x","code":%q}`, f.Code)
		return
	}
	w.Header().Set("X-Pi-Control-Answer", "1")
	w.Header().Set("Content-Type", f.Headers["Content-Type"])
	w.WriteHeader(f.Status)
	_, _ = w.Write(f.content)
}

func (site *controlWebsite) connect(s *Server, id string) {
	site.t.Helper()
	path := remote.ConfigPath(s.agentDir)
	if err := remote.SaveConfig(path, remote.Config{URL: site.server.URL, MachineID: id, Key: "prc_" + id + "_" + strings.Repeat("k", 43)}); err != nil {
		site.t.Fatal(err)
	}
	mux := http.NewServeMux()
	s.Register(mux)
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() {
		remote.NewClient(path, lineMachine{s, mux}, "test").Run(ctx)
		close(done)
	}()
	site.t.Cleanup(func() { cancel(); <-done })
	waitUntil(site.t, "the line of "+id, func() bool {
		site.mu.Lock()
		defer site.mu.Unlock()
		return site.ready[id]
	})
}

func waitUntil(t *testing.T, what string, reached func() bool) {
	t.Helper()
	for deadline := time.Now().Add(15 * time.Second); time.Now().Before(deadline); time.Sleep(10 * time.Millisecond) {
		if reached() {
			return
		}
	}
	t.Fatalf("not reached: %s", what)
}

// Two whole pi-webs, pi-web-ctl on one of them, and a program in the place of the website.
func TestPiWebCtlUsesAnotherComputerThroughTheWebsite(t *testing.T) {
	site := newControlWebsite(t)
	sender := &workingSender{fakeSender: &fakeSender{commandsReady: true}, told: map[string]bool{}}
	mini, _ := startPiWeb(t, remoteToken, sender, func(deps *Deps) { deps.DisableBackgroundJobs = false })
	win, winSrv := startPiWeb(t, hubToken, nil)
	if err := win.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	site.connect(mini, controlMiniID)
	site.connect(win, controlWinID)
	ctl := newPiWebCtl(t, win.agentDir, winSrv.URL, hubToken, t.TempDir(), "")
	project := t.TempDir()

	// The end of its run, which the sender of this test does not report by itself.
	go func() {
		for range 1500 {
			sender.mu.Lock()
			var told []string
			for id := range sender.told {
				told = append(told, id)
			}
			sender.mu.Unlock()
			if len(told) > 0 {
				mini.notifyResponseDone(told[0])
				return
			}
			time.Sleep(10 * time.Millisecond)
		}
	}()
	done := ctl.json("session", "new", "--machine", "mini", "--project", project, "--name", "Far", "--message", "run the tests", "--wait", "--timeout", "60")
	id, _ := done["id"].(string)
	if reply, _ := done["reply"].(string); done["status"] != "done" || !strings.HasSuffix(reply, "run the tests") {
		t.Fatalf("%v", done)
	}
	if _, err := sessions.ResolveByID(mini.sessionsDir, id); err != nil {
		t.Fatalf("not on mini: %v", err)
	}
	if text, err := ctl.run("session", "read", "Far", "--machine", "mini"); err != nil || !strings.Contains(text, "run the tests") {
		t.Errorf("read: %s", text)
	}
	ctl.json("notes", "append", "--text", "remember", "--project", project, "--machine", "mini")
	if got, _ := mini.lookupScratchpad(project); got != "remember" {
		t.Errorf("note = %q", got)
	}
	ctl.json("theme", "add", "dusk", "--css", `[data-theme="dusk"] { --body-bg: #101010; }`, "--use", "--machine", "mini")
	if here, there := win.getSetting("pi-web-theme", ""), mini.getSetting("pi-web-theme", ""); here == "dusk" || there != "dusk" {
		t.Errorf("theme here %q, there %q", here, there)
	}
	for _, refused := range [][]string{
		{"api", "POST", "/api/update", "--machine", "mini"}, {"api", "GET", "/api/control", "--machine", "mini"},
		{"settings", "set", "terminal", "off", "--machine", "mini"}, {"server", "restart", "--yes", "--machine", "mini"},
	} {
		if out, err := ctl.run(refused...); err == nil {
			t.Errorf("%v: %s", refused, out)
		}
	}
	log, err := mini.control.Log(50)
	if err != nil {
		t.Fatal(err)
	}
	kinds := map[string]bool{}
	for _, entry := range log {
		kinds[string(entry.Kind)] = entry.Name == "win"
	}
	for _, kind := range []string{"looked", "started", "message", "changed"} {
		if !kinds[kind] {
			t.Errorf("the log has no %s: %+v", kind, log)
		}
	}

	// The answer gets lost: it is said, and nothing is done twice.
	site.mu.Lock()
	site.asked, site.lose = nil, true
	site.mu.Unlock()
	out, err := ctl.run("session", "new", "--machine", "mini", "--project", project, "--message", "again")
	site.mu.Lock()
	asked := len(site.asked)
	site.mu.Unlock()
	if err == nil || !strings.Contains(out, "not known whether this was done") || asked != 1 {
		t.Errorf("%d requests: %s", asked, out)
	}

	if remote.Command([]string{"control", "off"}, remote.AgentDirs{Default: mini.agentDir}, nil, io.Discard, io.Discard) != 0 {
		t.Fatal("could not switch it off")
	}
	if out, err := ctl.run("session", "list", "--machine", "mini"); err == nil || !strings.Contains(out, "switched this off") {
		t.Errorf("switched off: %s", out)
	}
}

func TestOnlyPiWebCtlHereAsksOtherComputers(t *testing.T) {
	s, _ := startPiWeb(t, remoteToken, nil)
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	connectToWebsite(t, s, func(http.ResponseWriter, *http.Request) { t.Error("the website was asked") })
	mux := http.NewServeMux()
	s.Register(mux)
	for name, change := range map[string]func(*http.Request) *http.Request{
		"the website's line": func(r *http.Request) *http.Request {
			return r.WithContext(auth.WithRemoteLine(r.Context(), "website:test"))
		},
		"a hub":            func(r *http.Request) *http.Request { r.Header.Set("X-Forwarded-For", "100.64.0.1"); return r },
		"another computer": fromWin,
		"another device":   func(r *http.Request) *http.Request { r.RemoteAddr = "192.168.1.5:5000"; return r },
		"a page":           func(r *http.Request) *http.Request { r.Header.Del("X-Pi-Local-Cli"); return r },
	} {
		for _, asked := range []string{"GET /api/ui/control", "POST /api/ui/control", "GET /api/ui/control/wait"} {
			method, path, _ := strings.Cut(asked, " ")
			r := httptest.NewRequest(method, path, strings.NewReader(`{"to":"mini","method":"GET","path":"/api/sessions"}`+"\n"))
			r.RemoteAddr = "127.0.0.1:5000"
			r.Header.Set("X-Pi-Token", remoteToken)
			r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
			w := httptest.NewRecorder()
			mux.ServeHTTP(w, change(r))
			if w.Code != http.StatusForbidden {
				t.Errorf("%s, %s: %d %s", name, asked, w.Code, w.Body)
			}
		}
	}
}

// Half an answer must not look like a whole one.
func TestAnAnswerThatBreaksOffIsNotPassedOnAsWhole(t *testing.T) {
	s, srv := startPiWeb(t, remoteToken, nil)
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	connectToWebsite(t, s, func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("X-Pi-Control-Answer", "1")
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"ok":true}`))
		_ = http.NewResponseController(w).Flush()
		panic(http.ErrAbortHandler)
	})
	r, err := http.NewRequest(http.MethodPost, srv.URL+"/api/ui/control", strings.NewReader(`{"to":"mini","method":"POST","path":"/api/new-session"}`+"\n{}"))
	if err != nil {
		t.Fatal(err)
	}
	r.Header.Set("X-Pi-Token", remoteToken)
	r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
	res, err := http.DefaultClient.Do(r)
	if err != nil {
		return // it broke before the headers, which is as good
	}
	defer res.Body.Close()
	if body, err := io.ReadAll(res.Body); err == nil {
		t.Fatalf("%d %s, and no error", res.StatusCode, body)
	}
}

func TestNewsIsNotMissed(t *testing.T) {
	in := newControlNewsIn()
	s := &Server{controlIn: in}
	before := in.position()
	s.HearControlNews(&remote.ControlNews{Computer: "other", Number: "1", State: "started"})
	s.HearControlNews(&remote.ControlNews{Computer: "mini", Number: "1", SessionID: "s", State: "started"})
	s.HearControlNews(&remote.ControlNews{Computer: "mini", SessionID: "s", State: "finished"})
	view, _ := in.next(before, "mini", "1", "")
	if view.State != "started" || view.SessionID != "s" {
		t.Fatalf("%+v", view)
	}
	if view, _ = in.next(view.After, "mini", "1", "s"); view.State != "finished" {
		t.Fatalf("%+v", view)
	}
	view, added := in.next(view.After, "mini", "1", "s")
	if view.State != "" || added == nil {
		t.Fatalf("%+v", view)
	}
	s.HearControlNews(&remote.ControlNews{Computer: "other", State: remote.ControlLook})
	s.HearControlNews(&remote.ControlNews{Computer: "mini", State: remote.ControlLook})
	if view, _ = in.next(view.After, "mini", "1", "s"); view.State != "look" {
		t.Fatalf("after a look: %+v", view)
	}
	s.HearControlNews(nil)
	if next, _ := in.next(view.After, "mini", "1", "s"); next.State != "look" {
		t.Fatalf("after a lost line: %+v", next)
	}
	for range maxControlNews + 5 {
		s.HearControlNews(&remote.ControlNews{Computer: "x"})
	}
	for name, after := range map[string]string{"too far behind": view.After, "before a restart": "old.3", "no position": ""} {
		if next, _ := in.next(after, "mini", "1", "s"); next.State != "look" {
			t.Errorf("%s: %+v", name, next)
		}
	}
}

// workingSender is a pi that writes what it was told and an answer to it.
type workingSender struct {
	*fakeSender
	entries int
	told    map[string]bool
}

func (w *workingSender) StartSend(sessionID, sessionPath string, message chat.Request) (func(context.Context, func(error)) error, error) {
	return func(context.Context, func(error)) error { return w.work(sessionID, sessionPath, message.Message) }, nil
}

func (w *workingSender) StartRun(sessionID, sessionPath string, run workers.NewRun) (func(context.Context) error, error) {
	return func(context.Context) error { return w.work(sessionID, sessionPath, run.Request.Message) }, nil
}

func (w *workingSender) work(sessionID, sessionPath, message string) error {
	w.mu.Lock()
	defer w.mu.Unlock()
	file, err := os.OpenFile(sessionPath, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		return err
	}
	defer file.Close()
	if err := w.write(file, "user", message); err != nil {
		return err
	}
	w.told[sessionID] = true
	return w.write(file, "assistant", "echo: "+message)
}

func (w *workingSender) write(file *os.File, role, text string) error {
	content, _ := json.Marshal(text)
	parent := "null"
	if w.entries > 0 {
		parent = fmt.Sprintf(`"%08d"`, w.entries)
	}
	w.entries++
	_, err := fmt.Fprintf(file, `{"type":"message","id":"%08d","parentId":%s,"timestamp":"2026-05-06T00:00:02.000Z","message":{"role":%q,"content":[{"type":"text","text":%s}]}}`+"\n", w.entries, parent, role, content)
	return err
}

func (w *workingSender) sentTo(sessionID string) bool {
	w.mu.Lock()
	defer w.mu.Unlock()
	return w.told[sessionID]
}

// TestHelperAskComputer is a program of a session that asks as pi-web-ctl does.
func TestHelperAskComputer(t *testing.T) {
	address := os.Getenv("CONTROL_TEST_URL")
	if address == "" {
		t.Skip("only as a program of another test")
	}
	req, _ := http.NewRequest(http.MethodPost, address+"/api/ui/control", strings.NewReader(os.Getenv("CONTROL_TEST_BODY")))
	req.Header.Set("X-Pi-Token", hubToken)
	req.Header.Set("X-Pi-Local-Cli", os.Getenv("CONTROL_TEST_KEY"))
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(res.Body)
	fmt.Printf("ANSWER %d %s\n", res.StatusCode, body)
}

func TestAStartThroughTheWebsiteTakesAPlaceInTheSwarm(t *testing.T) {
	const made = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	problem := func(status int, code string) http.HandlerFunc {
		return func(w http.ResponseWriter, _ *http.Request) {
			writeJSON(w, status, map[string]string{"error": "x", "code": code})
		}
	}
	answer := func(status int, body string) http.HandlerFunc {
		return func(w http.ResponseWriter, _ *http.Request) {
			w.Header().Set("X-Pi-Control-Answer", "1")
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(status)
			_, _ = io.WriteString(w, body)
		}
	}
	for name, tc := range map[string]struct {
		website http.HandlerFunc
		places  int
		id      string
	}{
		"made":             {answer(200, `{"ok":true,"id":"`+made+`"}`), 2, made},
		"refused there":    {answer(400, `{"error":"no such folder"}`), 1, ""},
		"switched off":     {problem(403, "control_off"), 1, ""},
		"away, never sent": {problem(502, "machine_offline"), 1, ""},
		"busy, never sent": {problem(503, "machine_busy"), 1, ""},
		"not known":        {problem(502, "machine_unconfirmed"), 2, ""},
		"not known, late":  {problem(504, "machine_unconfirmed"), 2, ""},
		"a broken line":    {func(http.ResponseWriter, *http.Request) { panic(http.ErrAbortHandler) }, 2, ""},
		"half an answer": {func(w http.ResponseWriter, r *http.Request) {
			answer(200, `{"ok":true`)(w, r)
			_ = http.NewResponseController(w).Flush()
			panic(http.ErrAbortHandler)
		}, 2, ""},
	} {
		t.Run(name, func(t *testing.T) {
			hub, url := startHubOf(t, func(w http.ResponseWriter, r *http.Request) { http.NotFound(w, r) })
			if err := hub.EnableLocalCLI(); err != nil {
				t.Fatal(err)
			}
			starts, guestNumber := 0, ""
			connectToWebsite(t, hub, func(w http.ResponseWriter, r *http.Request) {
				head, body, _ := bytes.Cut(must(io.ReadAll(r.Body)), []byte("\n"))
				if !bytes.Contains(head, []byte("/api/new-session")) {
					http.NotFound(w, r)
					return
				}
				starts++
				var sent struct{ Guest guest }
				_ = json.Unmarshal(body, &sent)
				guestNumber = sent.Guest.Number
				tc.website(w, r)
			})
			program := exec.Command(os.Args[0], "-test.run=^TestHelperAskComputer$", "-test.v")
			program.Env = append(os.Environ(), "CONTROL_TEST_URL="+url, "CONTROL_TEST_KEY="+hub.localCLIKey,
				`CONTROL_TEST_BODY={"to":"`+controlMiniID+`","method":"POST","path":"/api/new-session","headers":{"Content-Type":"application/json"}}`+"\n"+`{"path":"/tmp"}`)
			out, err := program.CombinedOutput()
			if err != nil {
				t.Fatalf("%v %s", err, out)
			}
			if starts != 1 || guestNumber == "" {
				t.Errorf("%d starts, number %q: %s", starts, guestNumber, out)
			}
			if _, count := swarmOfLead(t, url); count != tc.places {
				t.Errorf("%d places, want %d: %s", count, tc.places, out)
			}
			all, err := hub.swarms.AllAway()
			if err != nil {
				t.Fatal(err)
			}
			if tc.id == "" {
				return
			}
			config, _ := remote.LoadConfig(remote.ConfigPath(hub.agentDir))
			if len(all) != 1 || all[0].SessionID != tc.id || all[0].Machine != config.Enrollment()+" "+controlMiniID || !bytes.Contains(out, []byte(tc.id)) {
				t.Errorf("%+v %s", all, out)
			}
		})
	}
}

func must[T any](value T, err error) T {
	if err != nil {
		panic(err)
	}
	return value
}
