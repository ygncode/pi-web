package remote

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/machines"
	"pi-web/internal/terminal"
)

// dialTestLine returns a line of its own, without a client around it.
func dialTestLine(t *testing.T, machine Machine) *line {
	t.Helper()
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		conn, err := websocket.Accept(w, r, nil)
		if err != nil {
			return
		}
		defer conn.CloseNow()
		for {
			if _, _, err := conn.Read(r.Context()); err != nil {
				return
			}
		}
	}))
	t.Cleanup(site.Close)
	ctx, cancel := context.WithCancelCause(t.Context())
	t.Cleanup(func() { cancel(nil) })
	conn, _, err := websocket.Dial(ctx, site.URL, nil)
	if err != nil {
		t.Fatal(err)
	}
	return newLine(ctx, cancel, conn, machine, func() bool { return true }, t.Logf)
}

// An event callback holds its topic's lock and wants the line's, so the line
// must not hold its own lock while it stops topics.
func TestCloseStopsTopicsWithoutTheLineLock(t *testing.T) {
	l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
	lockFree := false
	l.topics["s1"] = &topic{name: "s1", line: l, cancel: func() {
		if lockFree = l.mu.TryLock(); lockFree {
			l.mu.Unlock()
		}
	}}
	l.close()
	if !lockFree {
		t.Fatal("close holds the line's lock while it stops a topic")
	}
}

// floodMachine sends events for every topic without a pause.
type floodMachine struct{ *fakeMachine }

func (floodMachine) FollowEvents(ctx context.Context, topic string, onEvent func(machines.Event)) {
	for i := 0; ctx.Err() == nil; i++ {
		onEvent(machines.Event{Name: "chat-preview", Data: fmt.Sprintf(`{"content":"%d","done":%t}`, i, i%3 == 0)})
		onEvent(machines.Event{Name: "run", Data: "{}"})
	}
}

func TestCloseEndsWhileEventsArrive(t *testing.T) {
	setTiming(t, &textInterval, time.Millisecond)
	for range 40 {
		l := dialTestLine(t, floodMachine{newFakeMachine(http.NotFoundHandler())})
		go l.writeLoop()
		for _, name := range []string{"s1", "s2", "s3", "__all__"} {
			l.subscribe(name)
		}
		time.Sleep(5 * time.Millisecond)
		closed := make(chan struct{})
		go func() {
			l.close()
			close(closed)
		}()
		select {
		case <-closed:
		case <-time.After(5 * time.Second):
			stacks := make([]byte, 1<<20)
			t.Fatalf("close hangs:\n%s", stacks[:runtime.Stack(stacks, true)])
		}
	}
}

func TestCancelEndsAHandlerThatReadsItsBody(t *testing.T) {
	started, finished := make(chan struct{}), make(chan error, 1)
	end := connect(t, newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		close(started)
		_, err := io.Copy(io.Discard, r.Body)
		finished <- err
	})))
	end.send(frame{T: "req", ID: 1, Method: "POST", Path: "/api/chat", Body: true})
	<-started
	end.send(frame{T: "cancel", ID: 1})
	select {
	case err := <-finished:
		if err == nil {
			t.Fatal("a cancelled body looks complete")
		}
	case <-time.After(time.Second):
		t.Fatal("the handler still reads the body")
	}
}

// A request may be cancelled, or this computer disconnected, after the request
// was accepted and before its goroutine runs.
func TestARequestThatEndedBeforeItStartedIsNotCarriedOut(t *testing.T) {
	for _, name := range []string{"cancelled", "disconnected"} {
		t.Run(name, func(t *testing.T) {
			called := false
			l := dialTestLine(t, newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true })))
			defer l.close()
			ctx, cancel := context.WithCancel(l.ctx)
			defer cancel()
			s := &stream{id: 1, line: l, ctx: ctx, cancel: cancel, credit: initialCredit, room: make(chan struct{}, 1)}
			s.body = newRequestBody(ctx, l, 1, false)
			l.streams[1] = s
			if name == "cancelled" {
				_ = l.handle(frame{T: "cancel", ID: 1})
			} else {
				l.enrolled = func() bool { return false }
			}
			s.serve(http.MethodPost, "/api/bash", "", http.Header{}, "")
			if called {
				t.Fatal("the handler was called")
			}
			if name == "disconnected" && l.ctx.Err() == nil {
				t.Fatal("the line stays open")
			}
		})
	}
}

func TestCancelEndsAHandlerThatWaitsToWrite(t *testing.T) {
	full, finished := make(chan struct{}), make(chan time.Time, 1)
	end := connect(t, newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain")
		w.Write(make([]byte, initialCredit+maxBufferedResponse))
		close(full)
		w.Write([]byte("more"))
		finished <- time.Now()
	})))
	end.send(frame{T: "req", ID: 1, Method: "GET", Path: "/api/session"})
	<-full
	time.Sleep(100 * time.Millisecond)
	cancelled := time.Now()
	end.send(frame{T: "cancel", ID: 1})
	select {
	case at := <-finished:
		if waited := at.Sub(cancelled); waited > 400*time.Millisecond {
			t.Fatalf("the handler went on waiting for %v", waited)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("the handler still waits to write")
	}
}

// A handler that ignores its context must not keep the key or the line.
func TestAStuckHandlerDoesNotDelayTheDisconnect(t *testing.T) {
	started, release := make(chan struct{}), make(chan struct{})
	w := newWebsite(t)
	path := startClient(t, w, newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		close(started)
		<-release
	})))
	t.Cleanup(func() { close(release) })
	end := w.accept()
	end.send(frame{T: "req", ID: 1, Method: "GET", Path: "/api/sessions"})
	<-started
	end.conn.Close(closeDisconnected, "disconnected")
	waitFor(t, "remote.json is removed", func() bool {
		_, err := os.Stat(path)
		return os.IsNotExist(err)
	})
}

// While live text is held to leave in one message, a body must wait too: it
// would overtake the res that announces it.
func TestNoBodyLeavesBeforeItsAnswerWhileTextIsHeld(t *testing.T) {
	l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
	defer l.close()
	s := &stream{id: 1, line: l, cancel: func() {}, credit: initialCredit, room: make(chan struct{}, 1)}
	l.streams[1] = s
	l.holdWrites()
	l.queue(frame{T: "res", ID: 1, Status: 200})
	l.mu.Lock()
	s.out = []byte("body")
	s.enqueue()
	l.mu.Unlock()
	if message, _, _, _ := l.nextMessage(); message != nil {
		t.Fatalf("sent %q before res", message)
	}
	l.releaseWrites()
	if message, _, _, _ := l.nextMessage(); !strings.Contains(string(message), `"res"`) {
		t.Fatalf("first message %q", message)
	}
	if message, binary, _, _ := l.nextMessage(); !binary || !strings.HasSuffix(string(message), "body") {
		t.Fatalf("second message %q", message)
	}
}

// An event can be on its way to a topic that stops.
func TestAnEventAfterStopIsNotSent(t *testing.T) {
	for _, name := range []string{"s1", "__all__"} {
		l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
		late := &topic{name: name, line: l, cancel: func() {}, lastAsk: time.Now()}
		late.stop(false)
		late.onEvent(machines.Event{Name: "run", Data: "{}"})
		late.onEvent(machines.Event{Name: "chat-preview", Data: `{"content":"a","done":true}`})
		if message, _, _, _ := l.nextMessage(); message != nil {
			t.Fatalf("%s: sent %s", name, message)
		}
		l.close()
	}
}

// Events can wait behind a slow connection when the last page goes away.
func TestUnsubDropsWhatIsNotSentYet(t *testing.T) {
	l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
	defer l.close()
	follow := func(name string) *topic {
		watched := &topic{name: name, line: l, cancel: func() {}, lastAsk: time.Now()}
		l.topics[name] = watched
		return watched
	}
	gone, stays := follow("s1"), follow("s2")
	for _, topic := range []*topic{gone, stays} {
		topic.onEvent(machines.Event{Name: "run", Data: "{}"})
		topic.onEvent(machines.Event{Name: "chat-preview", Data: `{"content":"a","done":true}`})
	}
	if err := l.handle(frame{T: "unsub", Topic: "s1"}); err != nil {
		t.Fatal(err)
	}
	message, _, _, _ := l.nextMessage()
	frames, _ := parseFrames(message)
	if len(frames) != 2 || frames[0].Topic != "s2" || frames[1].Topic != "s2" {
		t.Fatalf("sent %s", message)
	}
	if l.outBytes != 0 {
		t.Fatalf("%d bytes counted in an empty queue", l.outBytes)
	}
}

// A second page subscribes to a topic that the first one still watches.
func TestASecondSubLosesNoEvents(t *testing.T) {
	for _, name := range []string{"s1", "__all__"} {
		l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
		first := &topic{name: name, line: l, cancel: func() {}, lastAsk: time.Now()}
		l.topics[name] = first
		for range 3 {
			first.onEvent(machines.Event{Name: "run", Data: "{}"})
		}
		l.subscribe(name)
		message, _, _, _ := l.nextMessage()
		if frames, _ := parseFrames(message); len(frames) != 3 {
			t.Fatalf("%s: sent %s", name, message)
		}
		l.close()
	}
}

// What the first subscription left in the queue belongs to the second one.
func TestUnsubAfterASecondSubDropsEverything(t *testing.T) {
	l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
	defer l.close()
	first := &topic{name: "s1", line: l, cancel: func() {}, lastAsk: time.Now()}
	l.topics["s1"] = first
	first.onEvent(machines.Event{Name: "run", Data: "{}"})
	l.subscribe("s1")
	if err := l.handle(frame{T: "unsub", Topic: "s1"}); err != nil {
		t.Fatal(err)
	}
	if message, _, _, _ := l.nextMessage(); message != nil {
		t.Fatalf("sent %s", message)
	}
}

// The website closes the line on a message above its limit, which counts the
// encoded bytes: quotes and brackets take up to six.
func TestNoMessageIsLargerThanTheWebsiteAccepts(t *testing.T) {
	l := dialTestLine(t, newFakeMachine(http.NotFoundHandler()))
	defer l.close()
	s1 := &topic{name: "s1", line: l, cancel: func() {}, lastAsk: time.Now()}
	s1.onEvent(machines.Event{Name: "scratchpad", Data: strings.Repeat("\x01", 300_000)})
	answer := strings.Repeat("\x01<b>é", 250_000)
	data, _ := json.Marshal(chatPreview{Content: answer, Done: true})
	s1.onEvent(machines.Event{Name: "chat-preview", Data: string(data)})
	text, next, done, reloaded := "", 0, false, false
	for {
		message, _, _, _ := l.nextMessage()
		if message == nil {
			break
		}
		if len(message) > maxOutgoingJSON {
			t.Fatalf("message of %d bytes", len(message))
		}
		frames, err := parseFrames(message)
		if err != nil {
			t.Fatal(err)
		}
		for _, f := range frames {
			switch {
			case f.T == "ev":
				reloaded = f.Name == "reload-topic"
			case *f.N != next:
				t.Fatalf("piece %d, want %d", *f.N, next)
			case f.Full != nil:
				text = *f.Full
				next++
			default:
				text += *f.Add
				next++
			}
			done = f.Done
		}
	}
	if !reloaded || text != answer || !done {
		t.Fatalf("reload-topic %v, %d of %d bytes, done %v", reloaded, len(text), len(answer), done)
	}
}

// ── Enrolment ───────────────────────────────────────────────────────────────

// readyWithRequest answers a hello and asks for work in the same message.
func readyWithRequest(t *testing.T, conn *websocket.Conn) {
	t.Helper()
	data, _ := json.Marshal([]frame{
		{T: "ready", V: ProtocolVersion},
		{T: "req", ID: 1, Method: "GET", Path: "/api/machine-info"},
		{T: "sub", Topic: "s1"},
	})
	_ = conn.Write(t.Context(), websocket.MessageText, data)
}

func TestNoWorkAfterADisconnectDuringTheHandshake(t *testing.T) {
	// Longer than the test: the check must not depend on the next look at the file.
	setTiming(t, &configCheck, time.Minute)
	for name, change := range map[string]func(path string) error{
		"disconnected": RemoveConfig,
		"enrolled again": func(path string) error {
			config := testConfig("http://127.0.0.1:1")
			return SaveConfig(path, config)
		},
	} {
		t.Run(name, func(t *testing.T) {
			w := newWebsite(t)
			var called atomic.Bool
			machine := newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called.Store(true) }))
			path := startClient(t, w, machine)
			conn := <-w.conns
			defer conn.CloseNow()
			if _, _, err := conn.Read(t.Context()); err != nil {
				t.Fatal(err)
			}
			if err := change(path); err != nil {
				t.Fatal(err)
			}
			readyWithRequest(t, conn)
			ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
			defer cancel()
			if _, message, err := conn.Read(ctx); err == nil || ctx.Err() != nil {
				t.Fatalf("the line stays open (%s, %v)", message, err)
			}
			if called.Load() || machine.followCount("s1") != 0 {
				t.Fatal("the website reached this computer after the disconnect")
			}
		})
	}
}

func TestNoWorkOnAnOpenLineAfterADisconnect(t *testing.T) {
	setTiming(t, &configCheck, time.Minute)
	w := newWebsite(t)
	var called atomic.Bool
	path := startClient(t, w, newFakeMachine(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called.Store(true) })))
	end := w.accept()
	if err := RemoveConfig(path); err != nil {
		t.Fatal(err)
	}
	end.send(frame{T: "req", ID: 1, Method: "POST", Path: "/api/bash", Body: false})
	waitFor(t, "the line ends", func() bool {
		_, _, err := end.readMessage(time.Millisecond)
		return err != nil && err.Error() == "closed"
	})
	if called.Load() {
		t.Fatal("the request was carried out")
	}
}

func TestADisconnectEndsAHandshakeTheWebsiteNeverAnswers(t *testing.T) {
	setTiming(t, &configCheck, 20*time.Millisecond)
	for _, stage := range []string{"dial", "ready"} {
		t.Run(stage, func(t *testing.T) {
			reached, ended := make(chan struct{}, 1), make(chan struct{}, 1)
			site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if stage == "dial" {
					reached <- struct{}{}
					<-r.Context().Done()
				} else if conn, err := websocket.Accept(w, r, nil); err == nil {
					defer conn.CloseNow()
					_, _, _ = conn.Read(context.Background()) // hello
					reached <- struct{}{}
					_, _, _ = conn.Read(context.Background())
				}
				ended <- struct{}{}
			}))
			t.Cleanup(site.Close)
			t.Cleanup(site.CloseClientConnections) // before Close, which would wait for them without a limit
			path := filepath.Join(t.TempDir(), "remote.json")
			if err := SaveConfig(path, testConfig(site.URL)); err != nil {
				t.Fatal(err)
			}
			runClient(t, path, newFakeMachine(http.NotFoundHandler()))
			<-reached
			if err := RemoveConfig(path); err != nil {
				t.Fatal(err)
			}
			select {
			case <-ended:
			case <-time.After(3 * time.Second):
				t.Fatal("still connecting after the disconnect")
			}
		})
	}
}

// "Disconnected" is about the key that opened the line, not about the one that a
// later `pi-web remote connect` saved.
func TestALateDisconnectKeepsANewerEnrolment(t *testing.T) {
	setTiming(t, &configCheck, time.Minute)
	w := newWebsite(t)
	path := startClient(t, w, newFakeMachine(http.NotFoundHandler()))
	end := w.accept()
	<-w.auth
	newer := testConfig(w.server.URL)
	newer.Key = "prc_abcdefghij012345_" + strings.Repeat("n", 43)
	if err := SaveConfig(path, newer); err != nil {
		t.Fatal(err)
	}
	end.conn.Close(closeDisconnected, "disconnected")
	select {
	case got := <-w.auth:
		if got != "Bearer "+newer.Key {
			t.Fatalf("connected again with %q", got)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("no connection with the newer key")
	}
	if config, err := LoadConfig(path); err != nil || config != newer {
		t.Fatalf("the newer enrolment is gone: %v", err)
	}
}

// replaceAtTheSameTime saves another key of the same length in one step, with the
// modification time of the first one, as if both had been saved at once.
func replaceAtTheSameTime(t *testing.T, path string, config Config) {
	t.Helper()
	info, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	next := filepath.Join(t.TempDir(), "remote.json")
	if err := SaveConfig(next, config); err != nil {
		t.Fatal(err)
	}
	if err := os.Chtimes(next, info.ModTime(), info.ModTime()); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(next, path); err != nil {
		t.Fatal(err)
	}
	if after, err := os.Stat(path); err != nil || !after.ModTime().Equal(info.ModTime()) || after.Size() != info.Size() {
		t.Fatalf("the files can be told apart without their content: %v", err)
	}
}

func TestAKeySavedAtTheSameTimeIsAnotherKey(t *testing.T) {
	for name, tc := range map[string]struct {
		check      time.Duration
		disconnect bool
	}{
		"it is noticed":                        {20 * time.Millisecond, false},
		"a late disconnect does not remove it": {time.Minute, true},
	} {
		t.Run(name, func(t *testing.T) {
			setTiming(t, &configCheck, tc.check)
			w := newWebsite(t)
			path := startClient(t, w, newFakeMachine(http.NotFoundHandler()))
			end := w.accept()
			<-w.auth
			newer := testConfig(w.server.URL)
			newer.Key = "prc_abcdefghij012345_" + strings.Repeat("n", 43)
			replaceAtTheSameTime(t, path, newer)
			if tc.disconnect {
				end.conn.Close(closeDisconnected, "disconnected")
			}
			select {
			case got := <-w.auth:
				if got != "Bearer "+newer.Key {
					t.Fatal("connected again with the older key")
				}
			case <-time.After(5 * time.Second):
				t.Fatal("no connection with the newer key")
			}
			if config, err := LoadConfig(path); err != nil || config != newer {
				t.Fatalf("the newer key is gone: %v", err)
			}
		})
	}
}

func TestAKeyThatCannotBeRemovedDoesNotCauseARushOfConnections(t *testing.T) {
	if runtime.GOOS == "windows" || os.Geteuid() == 0 {
		t.Skip("needs a directory this user cannot write to")
	}
	var dials atomic.Int32
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		dials.Add(1)
		w.WriteHeader(http.StatusGone)
	}))
	t.Cleanup(site.Close)
	path := filepath.Join(t.TempDir(), "remote.json")
	if err := SaveConfig(path, testConfig(site.URL)); err != nil {
		t.Fatal(err)
	}
	if err := os.Chmod(filepath.Dir(path), 0o500); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.Chmod(filepath.Dir(path), 0o700) })
	runClient(t, path, newFakeMachine(http.NotFoundHandler()))
	waitFor(t, "a connection", func() bool { return dials.Load() > 0 })
	time.Sleep(300 * time.Millisecond)
	if n := dials.Load(); n != 1 {
		t.Fatalf("%d connections in 300 ms", n)
	}
}

func TestAKeyThatOthersCanReadIsRefused(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("no file modes")
	}
	setTiming(t, &configCheck, 20*time.Millisecond)
	w := newWebsite(t)
	path := filepath.Join(t.TempDir(), "remote.json")
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	for _, mode := range []os.FileMode{0o640, 0o604, 0o620} {
		if err := os.Chmod(path, mode); err != nil {
			t.Fatal(err)
		}
		if _, err := LoadConfig(path); err == nil || !strings.Contains(err.Error(), "chmod 600") {
			t.Fatalf("mode %o: %v", mode, err)
		}
	}
	runClient(t, path, newFakeMachine(http.NotFoundHandler()))
	select {
	case <-w.auth:
		t.Fatal("connected with a key others can read")
	case <-time.After(200 * time.Millisecond):
	}
	if err := os.Chmod(path, 0o600); err != nil {
		t.Fatal(err)
	}
	w.accept()
}

type countingTransport struct{ requests atomic.Int32 }

func (c *countingTransport) RoundTrip(*http.Request) (*http.Response, error) {
	c.requests.Add(1)
	return nil, fmt.Errorf("no network in this test")
}

// Whoever never connects this computer gets no connection, and no work.
func TestNothingHappensWithoutAnEnrolment(t *testing.T) {
	setTiming(t, &configCheck, 5*time.Millisecond)
	transport := &countingTransport{}
	before := http.DefaultTransport
	http.DefaultTransport = transport
	t.Cleanup(func() { http.DefaultTransport = before })
	machine := &untouchedMachine{t: t}
	path := filepath.Join(t.TempDir(), "remote.json")
	runClient(t, path, machine)
	time.Sleep(200 * time.Millisecond)
	if n := transport.requests.Load(); n != 0 {
		t.Fatalf("%d requests", n)
	}
	// The same client does connect once there is an enrolment.
	if err := SaveConfig(path, testConfig(DefaultURL)); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "a connection", func() bool { return transport.requests.Load() > 0 })
}

type untouchedMachine struct{ t *testing.T }

func (m *untouchedMachine) NoteControl(*http.Request, string, ControlCaller) bool {
	m.t.Error("served another computer")
	return false
}

func (m *untouchedMachine) NoteControlRefused(string, ControlCaller) {
	m.t.Error("asked by another computer")
}
func (m *untouchedMachine) SetControlCallers(string, []string) { m.t.Error("got a list of computers") }

func (m *untouchedMachine) TerminalsOn() bool {
	m.t.Error("asked about the terminal")
	return false
}
func (m *untouchedMachine) AllowWebsiteTerminals(allowed bool) {
	if allowed {
		m.t.Error("allowed the website a terminal")
	}
}
func (m *untouchedMachine) EndWebsiteTerminals(string, bool)    {}
func (m *untouchedMachine) WebsiteConnects(string)              {}
func (m *untouchedMachine) ConfirmWebsite([]string, bool)       {}
func (m *untouchedMachine) WebsiteAnswered()                    {}
func (m *untouchedMachine) NoteWebsiteSignIn(string, time.Time) {}
func (m *untouchedMachine) EndWebsiteUpdateWait()               {}
func (m *untouchedMachine) WebsiteTerminalOwners() []string     { return nil }
func (m *untouchedMachine) ServeWebsiteTerminal(context.Context, string, url.Values, terminal.Conn) error {
	m.t.Error("served a terminal")
	return nil
}

func (m *untouchedMachine) HearControlNews(*ControlNews) {}
func (m *untouchedMachine) FollowControlNews(context.Context, string, func(ControlNews)) {
	m.t.Error("followed news for other computers")
}

func (m *untouchedMachine) Handler() http.Handler {
	m.t.Error("asked for the handler")
	return http.NotFoundHandler()
}
func (m *untouchedMachine) FollowEvents(context.Context, string, func(machines.Event)) {
	m.t.Error("followed events")
}
func (m *untouchedMachine) FollowRunEnds(context.Context, func(string)) {
	m.t.Error("followed run ends")
}
func (m *untouchedMachine) MachineInfo(context.Context) machines.Info {
	m.t.Error("asked about the machine")
	return machines.Info{}
}
