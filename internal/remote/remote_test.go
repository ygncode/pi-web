package remote

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/terminal"
)

// fakeMachine stands in for the running pi-web.
type fakeMachine struct {
	refused, callers []string // under mu
	handler          http.Handler
	mu               sync.Mutex
	events           map[string]chan machines.Event
	follows          map[string]int
	*terminal.Manager
	waitsEnded atomic.Int64
	news       chan ControlNews // for computers that asked here
	heard      []*ControlNews
	note       func(r *http.Request, enrollment string, caller ControlCaller) bool
}

func (m *fakeMachine) EndWebsiteUpdateWait() { m.waitsEnded.Add(1) }

func newFakeMachine(handler http.Handler) *fakeMachine {
	return &fakeMachine{handler: handler, events: map[string]chan machines.Event{}, follows: map[string]int{}, news: make(chan ControlNews, 10), Manager: terminal.NewManager(func() {})}
}

func (m *fakeMachine) Handler() http.Handler { return m.handler }

func (m *fakeMachine) topic(name string) chan machines.Event {
	m.mu.Lock()
	defer m.mu.Unlock()
	ch, ok := m.events[name]
	if !ok {
		ch = make(chan machines.Event, 100)
		m.events[name] = ch
	}
	return ch
}

func (m *fakeMachine) FollowEvents(ctx context.Context, topic string, onEvent func(machines.Event)) {
	m.mu.Lock()
	m.follows[topic]++
	m.mu.Unlock()
	ch := m.topic(topic)
	for {
		select {
		case <-ctx.Done():
			return
		case event := <-ch:
			onEvent(event)
		}
	}
}

func (m *fakeMachine) followCount(topic string) int {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.follows[topic]
}

func (m *fakeMachine) FollowRunEnds(ctx context.Context, onEnd func(string)) { <-ctx.Done() }

func (m *fakeMachine) MachineInfo(context.Context) machines.Info {
	return machines.Info{APIVersion: 1, Hostname: "box", PiReady: true}
}

func (m *fakeMachine) NoteControl(r *http.Request, enrollment string, caller ControlCaller) bool {
	return m.note == nil || m.note(r, enrollment, caller)
}

func (m *fakeMachine) NoteControlRefused(_ string, caller ControlCaller) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.refused = append(m.refused, caller.ID)
}

func (m *fakeMachine) SetControlCallers(_ string, ids []string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.callers = ids
}

func (m *fakeMachine) FollowControlNews(ctx context.Context, _ string, onNews func(ControlNews)) {
	for {
		select {
		case <-ctx.Done():
			return
		case news := <-m.news:
			onNews(news)
		}
	}
}

func (m *fakeMachine) HearControlNews(news *ControlNews) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.heard = append(m.heard, news)
}

func (m *fakeMachine) TerminalsOn() bool                  { return m.OnFor("") }
func (m *fakeMachine) AllowWebsiteTerminals(allowed bool) { m.AllowWebsite(allowed) }
func (m *fakeMachine) EndWebsiteTerminals(owner string, signedOut bool) {
	m.EndOwned(owner, signedOut)
}
func (m *fakeMachine) WebsiteTerminalOwners() []string { return m.Owners() }
func (m *fakeMachine) ServeWebsiteTerminal(ctx context.Context, owner string, query url.Values, conn terminal.Conn) error {
	return m.Serve(ctx, owner, query, conn)
}

// website is the other end of the line.
type website struct {
	passesFiles bool
	t           *testing.T
	server      *httptest.Server
	conns       chan *websocket.Conn
	auth        chan string
}

func newWebsite(t *testing.T) *website {
	w := &website{t: t, conns: make(chan *websocket.Conn, 4), auth: make(chan string, 4)}
	w.server = httptest.NewServer(http.HandlerFunc(func(rw http.ResponseWriter, r *http.Request) {
		w.auth <- r.Header.Get("Authorization")
		conn, err := websocket.Accept(rw, r, nil)
		if err != nil {
			return
		}
		w.conns <- conn
		<-r.Context().Done()
	}))
	t.Cleanup(w.server.Close)
	return w
}

type lineEnd struct {
	t        *testing.T
	conn     *websocket.Conn
	ctx      context.Context
	messages chan message
}

type message struct {
	typ  websocket.MessageType
	data []byte
}

func (w *website) accept() *lineEnd {
	end, _ := w.acceptHello()
	end.send(frame{T: "ready", V: ProtocolVersion, Files: w.passesFiles})
	return end
}

// acceptHello leaves the answer to the test.
func (w *website) acceptHello() (*lineEnd, frame) {
	select {
	case conn := <-w.conns:
		conn.SetReadLimit(maxBodyFrame + 4)
		end := &lineEnd{t: w.t, conn: conn, ctx: context.Background(), messages: make(chan message, 1024)}
		// One reader: coder/websocket closes the connection when a Read's
		// context ends, so reads with a timeout must not reach it.
		go func() {
			defer close(end.messages)
			for {
				typ, data, err := conn.Read(end.ctx)
				if err != nil {
					return
				}
				end.messages <- message{typ, data}
			}
		}()
		hello := end.read()
		if hello.T != "hello" || hello.V != ProtocolVersion || hello.Update != 1 || hello.AutoUpdate != 1 {
			w.t.Fatalf("first message %+v", hello)
		}
		return end, hello
	case <-time.After(5 * time.Second):
		w.t.Fatal("no line")
		return nil, frame{}
	}
}

func (e *lineEnd) send(frames ...frame) {
	e.t.Helper()
	data, _ := json.Marshal(frames)
	if len(frames) == 1 {
		data, _ = json.Marshal(frames[0])
	}
	if err := e.conn.Write(e.ctx, websocket.MessageText, data); err != nil {
		e.t.Fatal(err)
	}
}

func (e *lineEnd) keys(id uint32, text string) {
	e.t.Helper()
	if err := e.conn.Write(e.ctx, websocket.MessageBinary, bodyFrame(id, []byte(text))); err != nil {
		e.t.Fatal(err)
	}
}

func (e *lineEnd) waitFrame(match func(frame) bool) frame {
	e.t.Helper()
	deadline := time.Now().Add(10 * time.Second)
	for time.Now().Before(deadline) {
		typ, data, err := e.readMessage(time.Until(deadline))
		if err != nil {
			break
		}
		if typ != websocket.MessageText {
			continue
		}
		frames, _ := parseFrames(data)
		for _, f := range frames {
			if match(f) {
				return f
			}
		}
	}
	e.t.Fatal("the frame did not come")
	return frame{}
}

func (e *lineEnd) readMessage(timeout time.Duration) (websocket.MessageType, []byte, error) {
	select {
	case m, ok := <-e.messages:
		if !ok {
			return 0, nil, errors.New("closed")
		}
		return m.typ, m.data, nil
	case <-time.After(timeout):
		return 0, nil, errors.New("timeout")
	}
}

func (e *lineEnd) read() frame {
	e.t.Helper()
	for {
		typ, data, err := e.readMessage(5 * time.Second)
		if err != nil {
			e.t.Fatal(err)
		}
		if typ != websocket.MessageText {
			continue
		}
		frames, err := parseFrames(data)
		if err != nil || len(frames) == 0 {
			e.t.Fatalf("bad message %s", data)
		}
		return frames[0]
	}
}

// readAll returns every frame and body frame that arrives within d.
func (e *lineEnd) readAll(d time.Duration) (frames []frame, bodies [][]byte) {
	deadline := time.Now().Add(d)
	for time.Now().Before(deadline) {
		typ, data, err := e.readMessage(time.Until(deadline))
		if err != nil {
			return
		}
		if typ == websocket.MessageBinary {
			_, body, _ := parseBodyFrame(data)
			bodies = append(bodies, body)
			continue
		}
		parsed, _ := parseFrames(data)
		frames = append(frames, parsed...)
	}
	return
}

// setTiming changes one of the line's intervals. Call it before the client
// starts: it is put back after the client stopped.
func setTiming(t *testing.T, interval *time.Duration, d time.Duration) {
	t.Helper()
	before := *interval
	*interval = d
	t.Cleanup(func() { *interval = before })
}

func testConfig(website string) Config {
	return Config{URL: website, MachineID: "abcdefghij012345", Key: "prc_abcdefghij012345_" + strings.Repeat("k", 43)}
}

// startClient enrols a client with w and returns the path of its remote.json.
func startClient(t *testing.T, w *website, machine Machine) string {
	t.Helper()
	path := filepath.Join(t.TempDir(), "remote.json")
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	runClient(t, path, machine)
	return path
}

func runClient(t *testing.T, path string, machine Machine) {
	t.Helper()
	client := NewClient(path, machine, "test")
	client.logf = func(string, ...any) {}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() {
		client.Run(ctx)
		close(done)
	}()
	t.Cleanup(func() {
		cancel()
		select {
		case <-done:
		case <-time.After(10 * time.Second):
			t.Error("the client did not stop")
		}
	})
}

func connect(t *testing.T, machine Machine) *lineEnd {
	t.Helper()
	w := newWebsite(t)
	startClient(t, w, machine)
	end := w.accept()
	if got, want := <-w.auth, "Bearer "+testConfig("").Key; got != want {
		t.Fatalf("authorization %q", got)
	}
	return end
}

func TestRequestIsAnsweredByTheHandlerWithTheMark(t *testing.T) {
	var marked bool
	var gotHeader http.Header
	machine := newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		marked = auth.FromRemoteLine(r.Context())
		gotHeader = r.Header.Clone()
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Set-Cookie", "a=b")
		w.Write([]byte(`{"path":"` + r.URL.Path + `","q":"` + r.URL.RawQuery + `"}`))
	}))
	end := connect(t, machine)
	end.send(frame{T: "req", ID: 1, Method: "GET", Path: "/api/sessions?limit=1", Headers: map[string]string{"Cookie": "x", "Content-Type": "text/plain"}})
	frames, bodies := end.readAll(time.Second)
	if len(frames) < 2 || frames[0].T != "res" || frames[0].Status != 200 || frames[len(frames)-1].T != "end" {
		t.Fatalf("frames %+v", frames)
	}
	if _, ok := frames[0].Headers["Set-Cookie"]; ok {
		t.Fatal("Set-Cookie passed on")
	}
	if body := string(bodies[0]); body != `{"path":"/api/sessions","q":"limit=1"}` {
		t.Fatalf("body %s", body)
	}
	if !marked {
		t.Fatal("request without the remote-line mark")
	}
	if gotHeader.Get("Cookie") != "" || gotHeader.Get("Content-Type") != "text/plain" {
		t.Fatalf("headers %v", gotHeader)
	}
}

func TestARevisionIsPassedOnOnlyForSaving(t *testing.T) {
	for _, passes := range []bool{true, false} {
		type seen struct {
			match  string
			marked bool
		}
		got := make(chan seen, 1)
		w := newWebsite(t)
		w.passesFiles = passes
		startClient(t, w, newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			got <- seen{r.Header.Get("If-Match"), auth.WebsitePassesFiles(r.Context())}
		})))
		end := w.accept()
		for i, request := range []struct{ method, path, match string }{
			{"PUT", "/api/project-files?file=a", `"r"`},
			{"GET", "/api/project-files?file=a", ""},
			{"POST", "/api/project-file-actions", ""},
			{"PUT", "/api/scratchpad", ""},
		} {
			end.send(frame{T: "req", ID: uint32(i + 1), Method: request.method, Path: request.path, Headers: map[string]string{"If-Match": `"r"`}})
			select {
			case found := <-got:
				if found != (seen{request.match, passes}) {
					t.Errorf("website passes files: %v, %s %s: %+v", passes, request.method, request.path, found)
				}
			case <-time.After(5 * time.Second):
				t.Fatalf("%s %s did not arrive", request.method, request.path)
			}
		}
	}
}

func TestRequestForAPathTheHubWouldNotForwardFails(t *testing.T) {
	called := false
	machine := newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { called = true }))
	end := connect(t, machine)
	for i, path := range []string{
		"/events?id=x", "/m/other/api/sessions", "/api/machines", "/api/machines/update", "/api/previews",
		"/api/restart", "/api/update", "/api/version", "/api/metrics", "/api/debug/pprof/", "/api/push/subscribe",
		"/api/terminals", "/api/terminals/socket", "/api/themes", "/session", "/", "api/sessions", "//api/sessions",
		"/api/../api/restart", "/api/project-files", "/api/self-update/", "/api/self-update/x", "/api/check-update",
	} {
		end.send(frame{T: "req", ID: uint32(i + 1), Method: "POST", Path: path})
		if f := end.read(); f.T != "fail" || f.Code != machines.CodePathForbidden {
			t.Fatalf("%s: %+v", path, f)
		}
	}
	if called {
		t.Fatal("handler was called")
	}
}

func TestLargeResponseWaitsForCredit(t *testing.T) {
	big := strings.Repeat("x", 3<<20)
	machine := newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain")
		w.Write([]byte(big))
	}))
	end := connect(t, machine)
	end.send(frame{T: "req", ID: 7, Method: "GET", Path: "/api/session"})
	_, bodies := end.readAll(500 * time.Millisecond)
	got := 0
	for _, b := range bodies {
		got += len(b)
	}
	if got != initialCredit {
		t.Fatalf("sent %d bytes before credit, want %d", got, initialCredit)
	}
	received := got
	for received < len(big) {
		end.send(frame{T: "credit", ID: 7, Bytes: int64(got)})
		frames, bodies := end.readAll(300 * time.Millisecond)
		got = 0
		for _, b := range bodies {
			got += len(b)
		}
		received += got
		if len(frames) > 0 && frames[len(frames)-1].T == "end" {
			break
		}
		if got == 0 {
			t.Fatalf("stalled at %d", received)
		}
	}
	if received != len(big) {
		t.Fatalf("received %d of %d", received, len(big))
	}
}

func TestRequestBodyArrivesInPieces(t *testing.T) {
	got := make(chan string, 1)
	machine := newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		data := make([]byte, 0)
		buf := make([]byte, 1000)
		for {
			n, err := r.Body.Read(buf)
			data = append(data, buf[:n]...)
			if err != nil {
				break
			}
		}
		got <- string(data)
		w.WriteHeader(http.StatusAccepted)
	}))
	end := connect(t, machine)
	end.send(frame{T: "req", ID: 3, Method: "POST", Path: "/api/chat?id=s", Body: true})
	body := strings.Repeat("y", 200<<10)
	for i := 0; i < len(body); i += maxBodyFrame {
		end.conn.Write(end.ctx, websocket.MessageBinary, bodyFrame(3, []byte(body[i:min(i+maxBodyFrame, len(body))])))
	}
	end.send(frame{T: "end", ID: 3})
	select {
	case received := <-got:
		if received != body {
			t.Fatalf("got %d bytes", len(received))
		}
	case <-time.After(3 * time.Second):
		t.Fatal("handler did not get the body")
	}
}

// Without a sub, the machine sends nothing about a topic.
func TestNothingIsSentForATopicWithoutSub(t *testing.T) {
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	for range 50 {
		machine.topic("s1") <- machines.Event{Name: "chat-preview", Data: `{"content":"secret","done":false}`}
	}
	frames, _ := end.readAll(500 * time.Millisecond)
	if len(frames) != 0 {
		t.Fatalf("sent %+v", frames)
	}
	if machine.followCount("s1") != 0 {
		t.Fatal("followed a topic nobody asked for")
	}
}

func TestLiveTextTravelsAsWhatIsNew(t *testing.T) {
	setTiming(t, &textInterval, 30*time.Millisecond)
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "s1"})
	time.Sleep(50 * time.Millisecond)
	ch := machine.topic("s1")
	content := ""
	for i := range 20 {
		content += " w" + string(rune('a'+i))
		data, _ := json.Marshal(map[string]any{"content": content})
		ch <- machines.Event{Name: "chat-preview", Data: string(data)}
		time.Sleep(5 * time.Millisecond)
	}
	data, _ := json.Marshal(map[string]any{"content": content, "done": true})
	ch <- machines.Event{Name: "chat-preview", Data: string(data)}
	frames, _ := end.readAll(500 * time.Millisecond)
	text, sent := "", 0
	for _, f := range frames {
		if f.T != "text" {
			continue
		}
		if f.Full != nil {
			text = *f.Full
			sent += len(*f.Full)
		} else {
			text += *f.Add
			sent += len(*f.Add)
		}
	}
	if text != content {
		t.Fatalf("text %q, want %q", text, content)
	}
	if sent != len(content) {
		t.Fatalf("sent %d characters for %d", sent, len(content))
	}
	if len(frames) >= 20 {
		t.Fatalf("%d messages: not batched", len(frames))
	}
	if !frames[len(frames)-1].Done {
		t.Fatal("last text not done")
	}
}

func TestUnsubStopsTheTopic(t *testing.T) {
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "s1"})
	time.Sleep(50 * time.Millisecond)
	machine.topic("s1") <- machines.Event{Name: "run", Data: "{}"}
	if f := end.read(); f.T != "ev" || f.Topic != "s1" {
		t.Fatalf("%+v", f)
	}
	end.send(frame{T: "unsub", Topic: "s1"})
	time.Sleep(50 * time.Millisecond)
	machine.topic("s1") <- machines.Event{Name: "run", Data: "{}"}
	if frames, _ := end.readAll(300 * time.Millisecond); len(frames) != 0 {
		t.Fatalf("sent after unsub: %+v", frames)
	}
}

func TestATopicNobodyConfirmsIsPaused(t *testing.T) {
	setTiming(t, &askInterval, 100*time.Millisecond)
	setTiming(t, &seenTimeout, 300*time.Millisecond)
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "s1"})
	time.Sleep(150 * time.Millisecond)
	stop := make(chan struct{})
	go func() {
		for {
			select {
			case <-stop:
				return
			case <-time.After(20 * time.Millisecond):
				machine.topic("s1") <- machines.Event{Name: "x", Data: "1"}
			}
		}
	}()
	defer close(stop)
	frames, _ := end.readAll(2500 * time.Millisecond)
	asked, paused, afterPause := 0, false, 0
	for _, f := range frames {
		if paused {
			afterPause++
		}
		if f.Ask {
			asked++
		}
		if f.T == "paused" {
			paused = true
		}
	}
	if asked != 1 || !paused || afterPause != 0 {
		t.Fatalf("asked %d, paused %v, after %d", asked, paused, afterPause)
	}
}

func TestSeenKeepsATopicGoing(t *testing.T) {
	setTiming(t, &askInterval, 100*time.Millisecond)
	setTiming(t, &seenTimeout, 300*time.Millisecond)
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "s1"})
	time.Sleep(150 * time.Millisecond)
	deadline := time.Now().Add(1500 * time.Millisecond)
	paused := false
	for time.Now().Before(deadline) {
		machine.topic("s1") <- machines.Event{Name: "x", Data: "1"}
		frames, _ := end.readAll(30 * time.Millisecond)
		for _, f := range frames {
			if f.Ask {
				end.send(frame{T: "seen", Topic: "s1"})
			}
			if f.T == "paused" {
				paused = true
			}
		}
	}
	if paused {
		t.Fatal("paused although confirmed")
	}
}

func TestARepeatedSessionIndexHelloStaysOffTheLine(t *testing.T) {
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "__all__"})
	time.Sleep(50 * time.Millisecond)
	hello := `{"type":"hello","epoch":"e1","seq":4}`
	ch := machine.topic("__all__")
	ch <- machines.Event{Name: "session-index", Data: hello}
	ch <- machines.Event{Name: "session-index", Data: hello}
	ch <- machines.Event{Name: "session-index", Data: hello}
	ch <- machines.Event{Name: "session-index", Data: `{"type":"upsert","epoch":"e1","seq":5}`}
	ch <- machines.Event{Name: "session-index", Data: `{"type":"hello","epoch":"e1","seq":5}`}
	frames, _ := end.readAll(allEventsInterval + 500*time.Millisecond)
	if len(frames) != 2 {
		t.Fatalf("frames %+v", frames)
	}
}

func waitFor(t *testing.T, what string, reached func() bool) {
	t.Helper()
	for deadline := time.Now().Add(5 * time.Second); time.Now().Before(deadline); time.Sleep(10 * time.Millisecond) {
		if reached() {
			return
		}
	}
	t.Fatalf("not within 5 s: %s", what)
}

func TestTheWebsiteMayAskForAnUpdateOfThisPiWeb(t *testing.T) {
	var asked []string
	machine := newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !auth.FromRemoteLine(r.Context()) {
			t.Error("without the mark of the line")
		}
		asked = append(asked, r.Method)
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("{}"))
	}))
	end := connect(t, machine)
	for i, method := range []string{"GET", "POST", "DELETE"} {
		end.send(frame{T: "req", ID: uint32(i + 1), Method: method, Path: "/api/self-update"})
		if f := end.read(); f.T != "res" || f.Status != http.StatusOK {
			t.Fatalf("%s: %+v", method, f)
		}
		for end.read().T != "end" {
		}
	}
	end.send(frame{T: "req", ID: 9, Method: "PUT", Path: "/api/self-update"})
	if f := end.read(); f.T != "fail" {
		t.Errorf("PUT: %+v", f)
	}
	if got := strings.Join(asked, " "); got != "GET POST DELETE" {
		t.Errorf("asked %s", got)
	}
}

func TestTheWebsiteReachesTheSwitchForAutomaticUpdates(t *testing.T) {
	end := connect(t, newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !auth.FromRemoteLine(r.Context()) || r.URL.Path != "/api/auto-update" {
			t.Errorf("%s without the mark of the line", r.URL.Path)
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("{}"))
	})))
	for i, method := range []string{"GET", "POST"} {
		end.send(frame{T: "req", ID: uint32(i + 1), Method: method, Path: "/api/auto-update"})
		if f := end.read(); f.T != "res" || f.Status != http.StatusOK {
			t.Fatalf("%s: %+v", method, f)
		}
		for end.read().T != "end" {
		}
	}
	for i, path := range []string{"/api/auto-update/", "/api/auto-update/x"} {
		end.send(frame{T: "req", ID: uint32(i + 5), Method: "POST", Path: path})
		if f := end.read(); f.T != "fail" {
			t.Errorf("%s: %+v", path, f)
		}
	}
	end.send(frame{T: "req", ID: 9, Method: "DELETE", Path: "/api/auto-update"})
	if f := end.read(); f.T != "fail" {
		t.Errorf("DELETE: %+v", f)
	}
}

func TestDisconnectedByTheOwnerRemovesTheKey(t *testing.T) {
	w := newWebsite(t)
	path := startClient(t, w, newFakeMachine(http.NotFoundHandler()))
	w.accept().conn.Close(closeDisconnected, "disconnected")
	waitFor(t, "remote.json is removed", func() bool {
		_, err := os.Stat(path)
		return os.IsNotExist(err)
	})
}

func TestConfigIsPrivateAndChecked(t *testing.T) {
	path := filepath.Join(t.TempDir(), "pi-web", "remote.json")
	good := testConfig(DefaultURL)
	if err := SaveConfig(path, good); err != nil {
		t.Fatal(err)
	}
	info, _ := os.Stat(path)
	if runtime.GOOS != "windows" && info.Mode().Perm() != 0o600 {
		t.Fatalf("mode %v", info.Mode())
	}
	for _, bad := range []Config{
		{URL: "http://example.com", MachineID: good.MachineID, Key: good.Key},
		{URL: "https://user@example.com", MachineID: good.MachineID, Key: good.Key},
		{URL: good.URL, MachineID: "short", Key: good.Key},
		{URL: good.URL, MachineID: good.MachineID, Key: "prc_other0123456789_" + strings.Repeat("k", 43)},
	} {
		if err := SaveConfig(path, bad); err == nil {
			t.Fatalf("accepted %+v", bad)
		}
	}
	if err := SaveConfig(path, Config{URL: "http://127.0.0.1:8787", MachineID: good.MachineID, Key: good.Key}); err != nil {
		t.Fatalf("loopback refused: %v", err)
	}
}

// A topic comes from a page, which a link can open. One the machine cannot use
// is answered paused; the line stays.
func TestAnInvalidSubDoesNotCloseTheLine(t *testing.T) {
	end := connect(t, newFakeMachine(http.NotFoundHandler()))
	end.send(frame{T: "sub", Topic: strings.Repeat("é", 150)})
	frames, _ := end.readAll(800 * time.Millisecond)
	paused := false
	for _, f := range frames {
		if f.T == "paused" {
			paused = true
		}
	}
	if !paused {
		t.Fatalf("no paused for an invalid topic: %+v", frames)
	}
	if _, _, err := end.readMessage(200 * time.Millisecond); err != nil && err.Error() == "closed" {
		t.Fatal("the line was closed")
	}
}

// A block can be undone, so the machine keeps its key.
func TestBlockedKeepsTheKey(t *testing.T) {
	w := newWebsite(t)
	path := startClient(t, w, newFakeMachine(http.NotFoundHandler()))
	w.accept().conn.Close(closeBlocked, "account blocked")
	time.Sleep(700 * time.Millisecond)
	if _, err := os.Stat(path); err != nil {
		t.Fatalf("remote.json removed on a block: %v", err)
	}
}

// While agents work, events of __all__ go out together at most
// every allEventsInterval, all of them and in order.
func TestAllEventsGoOutTogether(t *testing.T) {
	setTiming(t, &allEventsInterval, 600*time.Millisecond)
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "__all__"})
	time.Sleep(50 * time.Millisecond)
	ch := machine.topic("__all__")
	for i := 0; i < 10; i++ {
		ch <- machines.Event{Name: "status-delta", Data: fmt.Sprintf(`{"n":%d}`, i)}
		time.Sleep(20 * time.Millisecond)
	}
	var messages [][]frame
	deadline := time.Now().Add(1500 * time.Millisecond)
	for time.Now().Before(deadline) {
		typ, data, err := end.readMessage(time.Until(deadline))
		if err != nil {
			break
		}
		if typ != websocket.MessageText {
			continue
		}
		parsed, _ := parseFrames(data)
		messages = append(messages, parsed)
	}
	var got []string
	for _, m := range messages {
		for _, f := range m {
			if f.T == "ev" {
				got = append(got, *f.Data)
			}
		}
	}
	if len(got) != 10 {
		t.Fatalf("got %d events: %v", len(got), got)
	}
	for i, d := range got {
		if d != fmt.Sprintf(`{"n":%d}`, i) {
			t.Fatalf("order: %v", got)
		}
	}
	if len(messages) > 2 {
		t.Fatalf("%d messages for 10 events within %v", len(messages), allEventsInterval)
	}
}

// Live text of several watched sessions leaves in one message
// per textInterval, not one per session.
func TestTextOfManyTopicsSharesOneTick(t *testing.T) {
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	names := []string{"s1", "s2", "s3", "s4"}
	for _, n := range names {
		end.send(frame{T: "sub", Topic: n})
	}
	time.Sleep(100 * time.Millisecond)
	stop := time.Now().Add(3 * time.Second)
	go func() {
		content := ""
		for time.Now().Before(stop) {
			content += "w "
			for _, n := range names {
				machine.topic(n) <- machines.Event{Name: "chat-preview", Data: fmt.Sprintf(`{"content":%q}`, content)}
			}
			time.Sleep(40 * time.Millisecond)
		}
	}()
	messages := 0
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		typ, data, err := end.readMessage(time.Until(deadline))
		if err != nil {
			break
		}
		if typ != websocket.MessageText {
			continue
		}
		parsed, _ := parseFrames(data)
		for _, f := range parsed {
			if f.T == "text" {
				messages++
				break
			}
		}
	}
	// 3 s at one tick per 150 ms is 20; one message per topic would be 80.
	if messages > 30 {
		t.Fatalf("%d messages with text in 3 s", messages)
	}
}

// After unsub nothing of the topic leaves, also text that was waiting for the
// shared tick.
func TestNothingAfterUnsubEvenTextWaitingForTheTick(t *testing.T) {
	setTiming(t, &textInterval, 300*time.Millisecond)
	machine := newFakeMachine(http.NotFoundHandler())
	end := connect(t, machine)
	end.send(frame{T: "sub", Topic: "s1"})
	time.Sleep(100 * time.Millisecond)
	machine.topic("s1") <- machines.Event{Name: "chat-preview", Data: `{"content":"a"}`}
	time.Sleep(20 * time.Millisecond)
	end.send(frame{T: "unsub", Topic: "s1"})
	frames, _ := end.readAll(800 * time.Millisecond)
	for _, f := range frames {
		if f.Topic == "s1" {
			t.Fatalf("sent after unsub: %+v", f)
		}
	}
}
