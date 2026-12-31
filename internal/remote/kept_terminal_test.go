//go:build unix

package remote

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync/atomic"
	"syscall"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/auth"
	"pi-web/internal/terminal"
)

// computer is one with a keeper, on which pi-web starts and stops.
type computer struct {
	t      *testing.T
	keeper *terminal.KeeperClient
	path   string // of remote.json
	off    bool   // the setting of the terminal
	// For a POST: what it does first, and its result.
	beforeStart func()
	started     chan error
}

type runningPiWeb struct {
	*fakeMachine
	stop func()
}

func newComputer(t *testing.T, config Config) *computer {
	t.Helper()
	t.Setenv("SHELL", "/bin/sh")
	t.Setenv("HOME", t.TempDir())
	dir, err := os.MkdirTemp("", "keeper") // t.TempDir can be too long for a socket
	if err != nil {
		t.Fatal(err)
	}
	socket := filepath.Join(dir, "s")
	listener, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	ended := make(chan struct{})
	go func() {
		defer close(ended)
		terminal.NewKeeper(func() bool { return true }).Serve(ctx, listener)
	}()
	t.Cleanup(func() { cancel(); <-ended; os.RemoveAll(dir) })
	c := &computer{t: t, started: make(chan error, 1), path: ConfigPath(t.TempDir()), keeper: &terminal.KeeperClient{Socket: socket, Launch: func() error { return errors.New("no launch in this test") }}}
	c.enroll(config)
	return c
}

func (c *computer) enroll(config Config) {
	c.t.Helper()
	if err := SaveConfig(c.path, config); err != nil {
		c.t.Fatal(err)
	}
}

func (c *computer) startPiWeb() *runningPiWeb {
	c.t.Helper()
	machine := newFakeMachine(nil)
	machine.handler = http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			c.beforeStart()
			_, err := machine.Start(r.Context(), auth.WebsiteTerminalOwner(r.Context()), c.t.TempDir(), 80, 24)
			c.started <- err
			return
		}
		_ = json.NewEncoder(w).Encode(machine.List(auth.WebsiteTerminalOwner(r.Context())))
	})
	machine.UseKeeper(c.keeper)
	machine.SetOn(!c.off, 0)
	if err := machine.TakeBack(); err != nil {
		c.t.Fatal(err)
	}
	client := NewClient(c.path, machine, "test")
	client.logf = func(string, ...any) {}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() { defer close(done); client.Run(ctx) }()
	p := &runningPiWeb{fakeMachine: machine, stop: func() { cancel(); <-done; machine.Close() }}
	c.t.Cleanup(p.stop)
	return p
}

// ready is the website's answer with who is signed in, or of an older one with nil.
func (e *lineEnd) ready(signedIn []string, more ...frame) {
	e.t.Helper()
	answer := map[string]any{"t": "ready", "v": ProtocolVersion}
	if signedIn != nil {
		answer["terminals"] = signedIn
	}
	frames := []any{answer}
	for _, f := range more {
		frames = append(frames, f)
	}
	data, _ := json.Marshal(frames)
	if err := e.conn.Write(e.ctx, websocket.MessageText, data); err != nil {
		e.t.Fatal(err)
	}
}

// list is what a browser of the website is told, over the line.
func (e *lineEnd) list(id uint32, who string) string {
	e.t.Helper()
	e.send(frame{T: "req", ID: id, Method: "GET", Path: terminalsPath, Who: who, Until: inAnHour()})
	for {
		typ, data, err := e.readMessage(10 * time.Second)
		if err != nil {
			e.t.Fatal(err)
		}
		if typ == websocket.MessageBinary {
			if stream, body, _ := parseBodyFrame(data); stream == id {
				return strings.TrimSpace(string(body))
			}
			continue
		}
		frames, _ := parseFrames(data)
		for _, f := range frames {
			if f.T == "fail" && f.ID == id {
				return "fail"
			}
		}
	}
}

// keptShell is one of the website that who opened, with a secret on its screen.
type keptShell struct {
	id, dir string
	pid     int
}

func (c *computer) open(p *runningPiWeb, line *lineEnd, who string) keptShell {
	c.t.Helper()
	line.list(1000, who) // says until when who is signed in
	waitFor(c.t, "the website to be allowed", func() bool { return p.OnFor(who) })
	dir := filepath.Join(c.t.TempDir(), "secret-folder")
	if err := os.Mkdir(dir, 0o700); err != nil {
		c.t.Fatal(err)
	}
	info, err := p.Start(c.t.Context(), who, dir, 80, 24)
	if err != nil {
		c.t.Fatal(err)
	}
	line.send(frame{T: "open", ID: 1001, Path: terminalSocketPath + "?viewer=v&cols=80&rows=24&id=" + info.ID, Who: who, Until: inAnHour()})
	line.keys(1001, "echo $$ > pid; echo top-se''cret\n")
	line.waitOutput(1001, "top-secret")
	data, _ := os.ReadFile(filepath.Join(dir, "pid"))
	pid, _ := strconv.Atoi(strings.TrimSpace(string(data)))
	if pid == 0 {
		c.t.Fatal("no process id")
	}
	return keptShell{info.ID, dir, pid}
}

func (s keptShell) runs() bool { return syscall.Kill(s.pid, 0) == nil }
func (s keptShell) hasEnded() bool {
	return !s.runs()
}

func (s keptShell) isHiddenFrom(t *testing.T, p *runningPiWeb, whos ...string) {
	t.Helper()
	for _, who := range whos {
		for _, info := range p.List(who) {
			if info.ID == s.id || info.Dir == s.dir {
				t.Errorf("%q sees %+v", who, info)
			}
		}
		if err := p.End(who, s.id); err == nil {
			t.Errorf("%q can reach it", who)
		}
	}
}

// before opens a shell of the browser "one", and stops pi-web.
func before(t *testing.T) (*computer, *website, keptShell) {
	t.Helper()
	w := newWebsite(t)
	c := newComputer(t, testConfig(w.server.URL))
	p := c.startPiWeb()
	line, _ := w.acceptHello()
	line.ready([]string{})
	shell := c.open(p, line, "one")
	if got := p.EndingWithPiWeb(); len(got) != 0 {
		t.Fatalf("a restart ends %v", got)
	}
	p.stop()
	if !shell.runs() {
		t.Fatal("ended with pi-web")
	}
	return c, w, shell
}

func TestAShellOfTheWebsiteComesBackToItsBrowserAfterItsYes(t *testing.T) {
	c, w, shell := before(t)
	p := c.startPiWeb()
	line, hello := w.acceptHello()
	if !slices.Equal(hello.Terminals, []string{"one"}) {
		t.Errorf("hello names %v", hello.Terminals)
	}
	shell.isHiddenFrom(t, p, "", "one", "two")
	if _, err := p.Start(t.Context(), "", shell.dir, 80, 24); err != nil {
		t.Fatal(err)
	}
	if list := p.List(""); len(list) != 1 || list[0].Number != 2 {
		t.Errorf("the waiting one has no place: %+v", list)
	}

	// Asked in the same message: it must be in the list by then, or the page takes it
	// for ended.
	line.ready([]string{"one"}, frame{T: "req", ID: 5, Method: "GET", Path: terminalsPath, Who: "one", Until: inAnHour()})
	if f := line.waitFrame(func(f frame) bool { return f.ID == 5 }); f.T == "fail" {
		t.Fatalf("%+v", f)
	}
	if list := line.list(6, "one"); !strings.Contains(list, shell.id) {
		t.Fatalf("its browser gets %s", list)
	}
	if list := line.list(7, "two"); strings.Contains(list, shell.id) || strings.Contains(list, "secret-folder") {
		t.Errorf("another browser of the website gets %s", list)
	}
	line.send(frame{T: "open", ID: 8, Path: terminalSocketPath + "?viewer=v&cols=80&rows=24&id=" + shell.id, Who: "two", Until: inAnHour()})
	line.waitFrame(func(f frame) bool { return f.T == "fail" && f.ID == 8 })
	line.send(frame{T: "open", ID: 9, Path: terminalSocketPath + "?viewer=v&cols=80&rows=24&id=" + shell.id, Who: "one", Until: inAnHour()})
	line.waitOutput(9, "top-secret")
	line.keys(9, "echo $$-again\n")
	line.waitOutput(9, fmt.Sprintf("%d-again", shell.pid))

	line.send(frame{T: "signed-out", Who: "one"})
	waitFor(t, "end after the sign-out", shell.hasEnded)
}

func TestAShellOfTheWebsiteEndsWithoutItsYes(t *testing.T) {
	for name, answer := range map[string]func(line *lineEnd){
		"not signed in":              func(line *lineEnd) { line.ready([]string{}) },
		"another one is":             func(line *lineEnd) { line.ready([]string{"two"}) },
		"an older website":           func(line *lineEnd) { line.ready(nil) },
		"signed out with the answer": func(line *lineEnd) { line.ready([]string{"one"}, frame{T: "signed-out", Who: "one"}) },
		"signed out right after it": func(line *lineEnd) {
			line.ready([]string{"one"})
			line.send(frame{T: "signed-out", Who: "one"})
		},
		"the computer was removed": func(line *lineEnd) { _ = line.conn.Close(closeDisconnected, "") },
		"the account is blocked":   func(line *lineEnd) { _ = line.conn.Close(closeBlocked, "") },
	} {
		t.Run(name, func(t *testing.T) {
			c, w, shell := before(t)
			p := c.startPiWeb()
			line, _ := w.acceptHello()
			answer(line)
			waitFor(t, "end of the shell", shell.hasEnded)
			shell.isHiddenFrom(t, p, "", "one", "two")
		})
	}
}

func TestAShellOfTheWebsiteEndsWhenTheComputerIsRefused(t *testing.T) {
	for _, status := range []int{http.StatusUnauthorized, http.StatusForbidden, http.StatusGone} {
		t.Run(http.StatusText(status), func(t *testing.T) {
			c, w, shell := before(t)
			w.server.Config.Handler = http.HandlerFunc(func(rw http.ResponseWriter, _ *http.Request) { rw.WriteHeader(status) })
			c.startPiWeb()
			waitFor(t, "end of the shell", shell.hasEnded)
		})
	}
}

func otherConfig(website string) Config {
	return Config{URL: website, MachineID: "zyxwvutsrq543210", Key: "prc_zyxwvutsrq543210_" + strings.Repeat("z", 43)}
}

// Two accounts on one computer, one after the other, or the same one after the computer
// was removed and added again: that always gives another machine and key.
func TestAShellOfTheWebsiteDoesNotGoOverToAnotherAccount(t *testing.T) {
	sameMachine := func(website string) Config {
		config := testConfig(website)
		config.Key = strings.Replace(config.Key, "kkk", "mmm", 1)
		return config
	}
	for name, next := range map[string]func(string) Config{"another account": otherConfig, "only another key": sameMachine} {
		t.Run(name+", while pi-web was down", func(t *testing.T) {
			c, w, shell := before(t)
			c.enroll(next(w.server.URL))
			p := c.startPiWeb()
			line, hello := w.acceptHello()
			if len(hello.Terminals) != 0 {
				t.Errorf("tells the other account of %v", hello.Terminals)
			}
			waitFor(t, "end before any answer", shell.hasEnded)
			line.ready([]string{"one", "two"}) // even if it says so
			for i, who := range []string{"one", "two"} {
				if list := line.list(uint32(20+i), who); list != "[]" {
					t.Errorf("%s gets %s", who, list)
				}
			}
			shell.isHiddenFrom(t, p, "", "one", "two")
		})
		t.Run(name+", while pi-web waits for the answer", func(t *testing.T) {
			c, w, shell := before(t)
			p := c.startPiWeb()
			w.acceptHello()
			shell.isHiddenFrom(t, p, "", "one", "two")
			c.enroll(next(w.server.URL))
			waitFor(t, "end of the shell", shell.hasEnded)
			line, hello := w.acceptHello()
			line.ready([]string{"one"})
			if list := line.list(30, "one"); list != "[]" || len(hello.Terminals) != 0 {
				t.Errorf("the other account gets %s, %v", list, hello.Terminals)
			}
		})
		t.Run(name+", while pi-web runs", func(t *testing.T) {
			w := newWebsite(t)
			c := newComputer(t, testConfig(w.server.URL))
			p := c.startPiWeb()
			line, _ := w.acceptHello()
			line.ready([]string{})
			shell := c.open(p, line, "one")
			c.enroll(next(w.server.URL))
			waitFor(t, "end of the shell", shell.hasEnded)
		})
	}
}

func TestAShellOfTheWebsiteEndsWhenItIsTurnedOffMeanwhile(t *testing.T) {
	for name, turnOff := range map[string]func(c *computer){
		"the website's terminal": func(c *computer) { _ = allowTerminal(c.path, false) },
		"the terminal":           func(c *computer) { c.off = true },
		"the connection":         func(c *computer) { _ = RemoveConfig(c.path) },
	} {
		t.Run(name, func(t *testing.T) {
			c, _, shell := before(t)
			turnOff(c)
			p := c.startPiWeb()
			waitFor(t, "end without any answer", shell.hasEnded)
			shell.isHiddenFrom(t, p, "", "one")
		})
		t.Run(name+", while it waits", func(t *testing.T) {
			c, w, shell := before(t)
			p := c.startPiWeb()
			w.acceptHello()
			turnOff(c)
			p.SetOn(!c.off, 0)
			waitFor(t, "end without any answer", shell.hasEnded)
		})
	}
}

func TestWebsiteTerminalOffSurvivesReenableAndRestart(t *testing.T) {
	for _, during := range []bool{false, true} {
		name := "while pi-web is stopped"
		if during {
			name = "while the keeper is unreachable"
		}
		t.Run(name, func(t *testing.T) {
			c, w, shell := before(t)
			<-w.auth
			acceptHello := func() (*lineEnd, frame) {
				line, hello := w.acceptHello()
				<-w.auth
				return line, hello
			}
			set := func(on bool) {
				t.Helper()
				if err := allowTerminal(c.path, on); err != nil {
					t.Fatal(err)
				}
			}

			if !during {
				set(false)
				set(true)
			} else {
				p := c.startPiWeb()
				line, _ := acceptHello()
				line.ready([]string{"one"})
				waitFor(t, "the shell to return", func() bool { return len(p.List("one")) == 1 })

				socket := c.keeper.Socket
				if err := os.Rename(socket, socket+"-away"); err != nil {
					t.Fatal(err)
				}
				defer os.Remove(socket + "-away")
				set(false)
				line, hello := acceptHello()
				if hello.Terminal == nil || *hello.Terminal {
					t.Fatal("the website's terminal was not turned off")
				}
				line.ready([]string{})
				set(true)
				line, _ = acceptHello()
				line.ready([]string{})
				p.stop()
				if err := os.Rename(socket+"-away", socket); err != nil {
					t.Fatal(err)
				}
			}
			if !shell.runs() {
				t.Fatal("the keeper learned of the off before the restart")
			}
			p := c.startPiWeb()
			line, hello := acceptHello()
			if len(hello.Terminals) != 0 {
				t.Errorf("hello names a revoked browser: %v", hello.Terminals)
			}
			line.ready([]string{"one"})
			if list := line.list(50, "one"); list != "[]" {
				t.Errorf("restored a shell ended by the website switch: %s", list)
			}
			waitFor(t, "end in the keeper", shell.hasEnded)

			newShell := c.open(p, line, "one")
			set(true) // Idempotent: no off in between.
			p.stop()
			p = c.startPiWeb()
			line, _ = acceptHello()
			line.ready([]string{"one"})
			if list := line.list(51, "one"); !strings.Contains(list, newShell.id) {
				t.Errorf("did not restore the shell from after re-enabling: %s", list)
			}
		})
	}
}

func TestNobodySeesAShellWhileTheWebsiteIsSilent(t *testing.T) {
	c, _, shell := before(t)
	p := c.startPiWeb()
	time.Sleep(500 * time.Millisecond)
	shell.isHiddenFrom(t, p, "", "one", "two")
	if !shell.runs() {
		t.Error("ended although the answer can still come")
	}
	// A pi-web that starts again and again asks each time.
	p.stop()
	p = c.startPiWeb()
	shell.isHiddenFrom(t, p, "", "one", "two")
	if !shell.runs() {
		t.Error("ended with the second start")
	}
}

func TestTheWebsiteCannotNameABrowserThatWasNotAsked(t *testing.T) {
	c, w, shell := before(t)
	p := c.startPiWeb()
	line, _ := w.acceptHello()
	line.ready([]string{"two", "", "three"})
	waitFor(t, "end of the shell", shell.hasEnded)
	if list := p.List(""); len(list) != 0 {
		t.Errorf("%+v", list)
	}
}

// The line comes back without a restart of pi-web.
func TestAShellOfTheWebsiteWhenTheLineComesBack(t *testing.T) {
	for name, tc := range map[string]struct {
		answer   []string
		survives bool
	}{
		"signed in":        {[]string{"one"}, true},
		"not any more":     {[]string{}, false},
		"an older website": {nil, true}, // as before there was a keeper
	} {
		t.Run(name, func(t *testing.T) {
			w := newWebsite(t)
			c := newComputer(t, testConfig(w.server.URL))
			p := c.startPiWeb()
			line, _ := w.acceptHello()
			line.ready([]string{})
			shell := c.open(p, line, "one")
			_ = line.conn.CloseNow()
			line, _ = w.acceptHello()
			line.ready(tc.answer)
			if !tc.survives {
				waitFor(t, "end of the shell", shell.hasEnded)
				return
			}
			if list := line.list(40, "one"); !strings.Contains(list, shell.id) {
				t.Errorf("its browser gets %s", list)
			}
			// The question before an update names those that would not come back.
			if ending := p.EndingWithPiWeb(); (len(ending) == 1) != (tc.answer == nil) {
				t.Errorf("a restart ends %v", ending)
			}
		})
	}
}

// Without the website's word a shell could not come back, so it ends with pi-web at once.
func TestWithAnOlderWebsiteAShellIsNotKept(t *testing.T) {
	w := newWebsite(t)
	c := newComputer(t, testConfig(w.server.URL))
	p := c.startPiWeb()
	line, _ := w.acceptHello()
	line.ready(nil)
	shell := c.open(p, line, "one")
	if ending := p.EndingWithPiWeb(); !slices.Equal(ending, []string{shell.id}) {
		t.Errorf("a restart ends %v", ending)
	}
	p.stop()
	waitFor(t, "end with pi-web", shell.hasEnded)
}

func TestTheEndOfASignInReachesAShellThatWaits(t *testing.T) {
	c, w, shell := before(t)
	p := c.startPiWeb()
	w.acceptHello()
	p.EndWebsiteTerminals("one", false)
	waitFor(t, "end of the shell", shell.hasEnded)
}

// answeredMachine counts how often the website has just answered, and notes its yes.
type answeredMachine struct {
	*fakeMachine
	answered  atomic.Int32
	confirmed atomic.Value
}

func (m *answeredMachine) WebsiteAnswered() { m.answered.Add(1) }
func (m *answeredMachine) ConfirmWebsite(owners []string, hasAnswer bool) {
	m.confirmed.Store(fmt.Sprint(owners, hasAnswer))
}
func (m *answeredMachine) WebsiteTerminalOwners() []string { return []string{"one", "three"} }

func TestTheTimeOfAShellMovesOnOnlyWhenTheWebsiteAnswers(t *testing.T) {
	before := pingInterval
	pingInterval = 50 * time.Millisecond
	t.Cleanup(func() { pingInterval = before })
	machine := &answeredMachine{fakeMachine: newFakeMachine(nil)}
	machine.SetOn(true, 0)
	w := newWebsite(t)
	path := ConfigPath(t.TempDir())
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	runClient(t, path, machine)
	line, _ := w.acceptHello()
	time.Sleep(200 * time.Millisecond)
	if n := machine.answered.Load(); n != 0 {
		t.Errorf("%d answers before ready", n)
	}
	line.ready([]string{"two", "three"})
	waitFor(t, "answers to pings", func() bool { return machine.answered.Load() > 2 })
	if got := machine.confirmed.Load(); got != "[three] true" { // of those that hello named
		t.Errorf("confirmed %v", got)
	}
}

// A request handler is not waited for when its line ends, so it can start a shell when
// somebody else has the next line.
func TestALateRequestOfAnEarlierLineStartsNothing(t *testing.T) {
	for name, next := range map[string]func(string) Config{"another account": otherConfig, "the same": testConfig} {
		t.Run(name, func(t *testing.T) {
			w := newWebsite(t)
			c := newComputer(t, testConfig(w.server.URL))
			arrived, goOn := make(chan struct{}), make(chan struct{})
			c.beforeStart = func() { close(arrived); <-goOn }
			p := c.startPiWeb()
			line, _ := w.acceptHello()
			line.ready([]string{})
			line.send(frame{T: "req", ID: 1, Method: "POST", Path: terminalsPath, Who: "one", Until: inAnHour()})
			<-arrived
			if name == "the same" {
				_ = line.conn.CloseNow()
			} else {
				c.enroll(next(w.server.URL))
			}
			line, _ = w.acceptHello()
			line.ready([]string{})
			if list := line.list(2, "two"); list != "[]" {
				t.Fatalf("before it: %s", list)
			}
			close(goOn)
			if err := <-c.started; err == nil {
				t.Error("started")
			}
			if list := line.list(3, "two"); list != "[]" || len(p.List("")) != 0 {
				t.Errorf("somebody else gets %s", list)
			}
		})
	}
}
