package server

import (
	"context"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/auth"
	"pi-web/internal/chat"
	"pi-web/internal/control"
	"pi-web/internal/remote"
	"pi-web/internal/workers"
)

// controlWebsite does what the website has to do between two computers, and no more: the
// contract of docs/architecture/machine-control.md as a program.
type controlWebsite struct {
	t      *testing.T
	server *httptest.Server

	mu      sync.Mutex
	lines   map[string]*websocket.Conn // by machine id
	answers map[uint32]chan lineFrame
	nextID  uint32
	asked   []string
	// lose drops the answer to the next request.
	lose bool
}

type lineFrame struct {
	T         string          `json:"t"`
	V         int             `json:"v,omitempty"`
	ID        uint32          `json:"id,omitempty"`
	From      string          `json:"from,omitempty"`
	To        string          `json:"to,omitempty"`
	Method    string          `json:"method,omitempty"`
	Path      string          `json:"path,omitempty"`
	Body      bool            `json:"body,omitempty"`
	Status    int             `json:"status,omitempty"`
	Code      string          `json:"code,omitempty"`
	Number    string          `json:"number,omitempty"`
	Session   string          `json:"session,omitempty"`
	State     string          `json:"state,omitempty"`
	Control   int             `json:"control,omitempty"`
	ControlOn *bool           `json:"controlOn,omitempty"`
	Callers   json.RawMessage `json:"callers,omitempty"`
	content   []byte
}

const controlWinID, controlMiniID = "winwinwinwinwin0", "miniminiminimini"

func newControlWebsite(t *testing.T) *controlWebsite {
	site := &controlWebsite{t: t, lines: map[string]*websocket.Conn{}, answers: map[uint32]chan lineFrame{}}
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
		_, _ = w.Write([]byte(`{"available":true,"computers":["mini"]}`))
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
	status := map[uint32]int{}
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
				if f.Control != 1 {
					site.t.Errorf("hello of %s: %s", id, data)
				}
				callers := "[]"
				if id == controlMiniID {
					callers = `[{"id":"` + controlWinID + `","name":"win"}]`
				}
				site.send(id, lineFrame{T: "ready", V: 1, Callers: json.RawMessage(callers)})
			case "res":
				status[f.ID] = f.Status
			case "end", "fail":
				f.content, f.Status = content[f.ID], status[f.ID]
				site.mu.Lock()
				site.answers[f.ID] <- f
				site.mu.Unlock()
			case "control-news":
				site.send(f.To, lineFrame{T: "control-news", From: "mini", Number: f.Number, Session: f.Session, State: f.State})
			}
		}
	}
}

func (site *controlWebsite) relay(w http.ResponseWriter, r *http.Request, from string) {
	var ask struct {
		To, Method, Path string
		Body             json.RawMessage
	}
	_ = json.NewDecoder(r.Body).Decode(&ask)
	site.mu.Lock()
	site.nextID++
	id, answer := site.nextID, make(chan lineFrame, 1)
	site.answers[id] = answer
	path, _, _ := strings.Cut(ask.Path, "?")
	site.asked = append(site.asked, ask.Method+" "+path)
	lose := site.lose
	site.lose = false
	site.mu.Unlock()
	site.send(controlMiniID, lineFrame{T: "control", ID: id, From: from, Method: ask.Method, Path: ask.Path, Body: ask.Body != nil})
	if ask.Body != nil {
		site.mu.Lock()
		conn := site.lines[controlMiniID]
		site.mu.Unlock()
		_ = conn.Write(r.Context(), websocket.MessageBinary, append(binary.BigEndian.AppendUint32(nil, id), ask.Body...))
		site.send(controlMiniID, lineFrame{T: "end", ID: id})
	}
	f := <-answer
	if lose {
		panic(http.ErrAbortHandler)
	}
	if f.T == "fail" {
		w.WriteHeader(http.StatusForbidden)
		fmt.Fprintf(w, `{"error":"x","code":%q}`, f.Code)
		return
	}
	w.Header().Set("X-Pi-Control-Answer", "1")
	w.WriteHeader(f.Status)
	_, _ = w.Write(f.content)
}

func (site *controlWebsite) connect(s *Server, id string) {
	site.t.Helper()
	path := remote.ConfigPath(s.agentDir)
	if err := remote.SaveConfig(path, remote.Config{URL: site.server.URL, MachineID: id, Key: "prc_" + id + "_" + strings.Repeat("k", 43)}); err != nil {
		site.t.Fatal(err)
	}
	if id == controlMiniID {
		if remote.Command([]string{"control", "on"}, remote.AgentDirs{Default: s.agentDir}, nil, io.Discard, io.Discard) != 0 {
			site.t.Fatal("could not switch it on")
		}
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
		s.controlCallers.mu.Lock()
		defer s.controlCallers.mu.Unlock()
		return s.controlCallers.allowed != nil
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
func TestPiWebCtlWorksOnAnotherComputerThroughTheWebsite(t *testing.T) {
	site := newControlWebsite(t)
	sender := &workingSender{fakeSender: &fakeSender{}, told: map[string]bool{}}
	mini, _ := startPiWeb(t, remoteToken, sender, func(deps *Deps) { deps.DisableBackgroundJobs = false })
	win, winSrv := startPiWeb(t, hubToken, nil)
	if err := win.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	site.connect(mini, controlMiniID)
	site.connect(win, controlWinID)
	ctl := newPiWebCtl(t, win.agentDir, winSrv.URL, hubToken, t.TempDir(), "")
	project := t.TempDir()

	answered := make(chan error, 1)
	go func() { // the user, in a browser
		for range 1000 {
			jobs, _ := mini.controlJobsToShow()
			if len(jobs) == 1 {
				r := httptest.NewRequest(http.MethodPost, "/api/control/jobs", strings.NewReader(`{"id":"`+jobs[0].ID+`","yes":true}`))
				w := httptest.NewRecorder()
				mini.handleControlJobs(w, r.WithContext(auth.WithRemoteLine(r.Context(), "x")))
				if w.Code != http.StatusOK {
					answered <- fmt.Errorf("%d %s", w.Code, w.Body)
					return
				}
				waitFor := time.Now().Add(10 * time.Second)
				for time.Now().Before(waitFor) {
					if job, err := mini.control.Get(jobs[0].Caller, jobs[0].Number); err == nil && job.SessionID != "" && sender.sentTo(job.SessionID) {
						mini.notifyResponseDone(job.SessionID) // its run is over
						answered <- nil
						return
					}
					time.Sleep(10 * time.Millisecond)
				}
				answered <- fmt.Errorf("pi got nothing")
				return
			}
			time.Sleep(10 * time.Millisecond)
		}
		answered <- fmt.Errorf("nothing was asked")
	}()
	done := ctl.json("session", "new", "--machine", "mini", "--project", project, "--message", "run the tests", "--wait", "--timeout", "60")
	if err := <-answered; err != nil {
		t.Fatal(err)
	}
	id, _ := done["sessionId"].(string)
	reply, _ := done["reply"].(string)
	if done["status"] != "done" || id == "" || !strings.HasPrefix(reply, `echo: [Sent from the computer "win" (`) || !strings.HasSuffix(reply, "run the tests") {
		t.Fatalf("%v", done)
	}
	site.mu.Lock()
	asked := len(site.asked)
	site.lose = true
	site.mu.Unlock()
	if asked > 5 {
		t.Errorf("%d requests through the website: %v", asked, site.asked)
	}
	// The answer gets lost: it is looked up, and nothing is started twice.
	sent := ctl.json("session", "send", id, "--machine", "mini", "--message", "again")
	if sent["state"] != "started" {
		t.Fatalf("%v", sent)
	}
	if text, err := ctl.run("session", "read", id, "--machine", "mini"); err != nil || !strings.Contains(text, "run the tests") {
		t.Fatalf("read: %s", text)
	}
	if listed := ctl.json("session", "list", "--machine", "mini"); len(listed["sessions"].([]any)) != 1 {
		t.Fatalf("list: %v", listed)
	}
	site.mu.Lock()
	defer site.mu.Unlock()
	posts := 0
	for _, each := range site.asked {
		if each == "POST /message" {
			posts++
		}
	}
	if posts != 1 {
		t.Errorf("sent %d times: %v", posts, site.asked)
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
		"a hub":          func(r *http.Request) *http.Request { r.Header.Set("X-Forwarded-For", "100.64.0.1"); return r },
		"another device": func(r *http.Request) *http.Request { r.RemoteAddr = "192.168.1.5:5000"; return r },
		"a page":         func(r *http.Request) *http.Request { r.Header.Del("X-Pi-Local-Cli"); return r },
	} {
		for _, asked := range []string{"GET /api/ui/control", "POST /api/ui/control", "GET /api/ui/control/wait"} {
			method, path, _ := strings.Cut(asked, " ")
			r := httptest.NewRequest(method, path, strings.NewReader(`{"computer":"mini","method":"GET","path":"/sessions"}`))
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

// Work that came from another computer must not go on to a third one.
func TestASessionOfAnotherComputerIsNoStepToAThird(t *testing.T) {
	s, _ := startSwarmServer(t, os.Getpid())
	if isForeign, err := s.fromAnotherComputer("lead.jsonl"); err != nil || isForeign {
		t.Fatalf("%v %v", isForeign, err)
	}
	job, _, err := s.control.Ask(control.Job{Caller: control.Caller{ID: "x win"}, Number: "1", Kind: control.KindStart}, true)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.control.Began(job, "lead.jsonl", false); err != nil {
		t.Fatal(err)
	}
	node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err != nil {
		t.Fatal(err)
	}
	if err := s.swarms.Fill(node, "below.jsonl"); err != nil {
		t.Fatal(err)
	}
	for _, id := range []string{"lead.jsonl", "below.jsonl"} {
		if isForeign, err := s.fromAnotherComputer(id); err != nil || !isForeign {
			t.Errorf("%s: %v %v", id, isForeign, err)
		}
	}
}

func TestNewsIsNotMissed(t *testing.T) {
	in := newControlNewsIn()
	s := &Server{controlIn: in}
	before := in.position()
	s.HearControlNews(&remote.ControlNews{Computer: "other", Number: "1", State: "started"})
	s.HearControlNews(&remote.ControlNews{Computer: "Mini", Number: "1", SessionID: "s", State: "started"})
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

func TestNewsWaitsForTheLineOfItsConnection(t *testing.T) {
	s, _ := startPiWeb(t, "", nil)
	tell := func(enrollment, number string) {
		s.tellController(control.Job{Caller: control.Caller{ID: remote.ControlCaller{ID: controlWinID}.Scope(enrollment)}, Number: number, State: control.No})
	}
	tell("website:old", "1")
	tell("website:now", "2")
	got := make(chan remote.ControlNews, 5)
	ctx, cancel := context.WithCancel(t.Context())
	done := make(chan struct{})
	go func() {
		s.FollowControlNews(ctx, "website:now", func(news remote.ControlNews) { got <- news })
		close(done)
	}()
	tell("website:now", "3")
	for _, number := range []string{"2", "3"} {
		if news := <-got; news.Number != number || news.Computer != controlWinID || news.State != "refused" {
			t.Fatalf("%+v, want %s", news, number)
		}
	}
	cancel()
	<-done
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
