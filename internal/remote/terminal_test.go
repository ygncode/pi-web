//go:build unix

package remote

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/auth"
)

const browser = "browser-one"

func inAnHour() int64 { return time.Now().Add(time.Hour).UnixMilli() }

// startTerminalLine connects a machine whose user allows the terminal or not.
func startTerminalLine(t *testing.T, allowed bool) (*website, *fakeMachine, *lineEnd, string) {
	t.Helper()
	t.Setenv("SHELL", "/bin/sh")
	machine := newFakeMachine(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte("owner=" + auth.WebsiteTerminalOwner(r.Context())))
	}))
	machine.SetOn(true, 0)
	t.Cleanup(machine.Close)
	w := newWebsite(t)
	path := ConfigPath(t.TempDir())
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	if err := allowTerminal(path, allowed); err != nil {
		t.Fatal(err)
	}
	runClient(t, path, machine)
	return w, machine, w.accept(), path
}

// agentDirsOf is what `pi-web remote` finds for the remote.json at path.
func agentDirsOf(path string) AgentDirs {
	return AgentDirs{Default: filepath.Dir(filepath.Dir(path))}
}

func startShell(t *testing.T, machine *fakeMachine, owner string) string {
	t.Helper()
	waitFor(t, "the website to be allowed", func() bool { return machine.OnFor("x") })
	info, err := machine.Start(t.Context(), owner, t.TempDir(), 80, 24)
	if err != nil {
		t.Fatal(err)
	}
	return info.ID
}

func open(id uint32, terminalID string) frame {
	return frame{T: "open", ID: id, Path: terminalSocketPath + "?viewer=v&cols=80&rows=24&id=" + terminalID, Who: browser, Until: inAnHour()}
}

func (e *lineEnd) keys(id uint32, text string) {
	e.t.Helper()
	if err := e.conn.Write(e.ctx, websocket.MessageBinary, bodyFrame(id, []byte(text))); err != nil {
		e.t.Fatal(err)
	}
}

func (e *lineEnd) confirm(id uint32, n int) {
	text, _ := json.Marshal(map[string]any{"type": "ack", "bytes": n})
	e.send(frame{T: "msg", ID: id, Text: string(text)})
}

// waitOutput reads until the output of any view contains want.
func (e *lineEnd) waitOutput(id uint32, want string) {
	e.t.Helper()
	var output bytes.Buffer
	deadline := time.Now().Add(10 * time.Second)
	for time.Now().Before(deadline) {
		typ, data, err := e.readMessage(time.Until(deadline))
		if err != nil {
			break
		}
		if typ != websocket.MessageBinary {
			continue
		}
		_, body, _ := parseBodyFrame(data)
		output.Write(body)
		e.confirm(id, len(body))
		if strings.Contains(output.String(), want) {
			return
		}
	}
	e.t.Fatalf("no %q in %q", want, output.String())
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

func TestATerminalWorksOverTheLine(t *testing.T) {
	_, machine, line, _ := startTerminalLine(t, true)
	id := startShell(t, machine, browser)
	line.send(open(1, id))
	line.keys(1, "echo mark$((40+2))\n")
	line.waitOutput(1, "mark42")
	line.keys(1, "exit\n")
	line.waitFrame(func(f frame) bool { return f.T == "end" && f.ID == 1 })
}

func TestTheWebsiteHasNoTerminalWhereItIsTurnedOff(t *testing.T) {
	w, machine, line, path := startTerminalLine(t, false)
	line.send(frame{T: "req", ID: 1, Method: "GET", Path: terminalsPath, Who: browser, Until: inAnHour()})
	if f := line.read(); f.T != "fail" || f.ID != 1 {
		t.Fatalf("the list was answered: %+v", f)
	}
	line.send(open(2, "X"))
	if f := line.read(); f.T != "fail" || f.ID != 2 {
		t.Fatalf("a terminal was opened: %+v", f)
	}
	if _, err := machine.Start(t.Context(), browser, t.TempDir(), 80, 24); err == nil {
		t.Fatal("a shell started")
	}
	var out, errs bytes.Buffer
	if code := Command([]string{"terminal", "on"}, agentDirsOf(path), nil, &out, &errs); code != 0 {
		t.Fatal(code, errs.String())
	}
	for _, text := range []string{"a real shell", "limits set inside pi do not apply", "passwords", " remote terminal off"} {
		if !strings.Contains(out.String(), text) {
			t.Errorf("%q is missing: %s", text, out.String())
		}
	}
	w.accept() // It connects again and says so.
	waitFor(t, "the website to be allowed", func() bool { return machine.OnFor(browser) })
}

func TestARequestAboutTerminalsCarriesItsBrowser(t *testing.T) {
	_, _, line, _ := startTerminalLine(t, true)
	line.send(frame{T: "req", ID: 1, Method: "GET", Path: terminalsPath, Who: browser, Until: inAnHour()})
	_, bodies := line.readAll(500 * time.Millisecond)
	if len(bodies) != 1 || string(bodies[0]) != "owner="+browser {
		t.Fatalf("%q", bodies)
	}
	for id, f := range map[uint32]frame{
		2: {Method: "GET", Path: terminalsPath},                                       // nobody
		3: {Method: "GET", Path: terminalsPath, Who: browser, Until: 1},               // signed out by time
		4: {Method: "GET", Path: terminalSocketPath, Who: browser, Until: inAnHour()}, // only as open
		5: {Method: "PUT", Path: terminalsPath, Who: browser, Until: inAnHour()},
	} {
		f.T, f.ID = "req", id
		line.send(f)
		if got := line.waitFrame(func(f frame) bool { return f.ID == id }); got.T != "fail" {
			t.Fatalf("%d: %+v", id, got)
		}
	}
}

func TestNothingIsSentWhileNobodyWatches(t *testing.T) {
	_, machine, line, _ := startTerminalLine(t, true)
	id := startShell(t, machine, browser)
	line.send(open(1, id))
	line.keys(1, "while :; do echo tick; sleep 0.02; done\n")
	line.waitOutput(1, "tick\r\ntick")
	line.send(frame{T: "cancel", ID: 1})
	line.readAll(300 * time.Millisecond)
	if frames, bodies := line.readAll(700 * time.Millisecond); len(frames)+len(bodies) != 0 {
		t.Fatalf("%d messages after the page left", len(frames)+len(bodies))
	}
	if len(machine.List("")) != 1 {
		t.Fatal("the shell ended with its page")
	}
}

func TestAPageThatStopsConfirmingGetsNoMore(t *testing.T) {
	setTiming(t, &terminalAckTimeout, 300*time.Millisecond)
	_, machine, line, _ := startTerminalLine(t, true)
	id := startShell(t, machine, browser)
	line.send(open(1, id))
	line.keys(1, "while :; do echo tick; sleep 0.02; done\n")
	line.waitFrame(func(f frame) bool { return f.T == "end" && f.ID == 1 })
	if _, bodies := line.readAll(400 * time.Millisecond); len(bodies) != 0 {
		t.Fatalf("%d messages after giving up", len(bodies))
	}
}

func TestFastOutputLeavesInFewMessages(t *testing.T) {
	_, machine, line, _ := startTerminalLine(t, true)
	id := startShell(t, machine, browser)
	line.send(open(1, id))
	line.keys(1, "while :; do echo tick; done\n")
	messages := 0
	for end := time.Now().Add(3 * time.Second); time.Now().Before(end); {
		typ, data, err := line.readMessage(time.Second)
		if err != nil {
			t.Fatal(err)
		}
		messages++
		if typ == websocket.MessageBinary {
			line.confirm(1, len(data)-4)
		}
	}
	if limit := terminalMessageBurst + 3*terminalMessageRate + 5; messages > limit {
		t.Fatalf("%d messages in 3 seconds, more than %d", messages, limit)
	}
}

func TestShellsOfTheWebsiteEnd(t *testing.T) {
	var out bytes.Buffer
	for name, act := range map[string]func(t *testing.T, line *lineEnd, path string){
		"when the browser signs out": func(_ *testing.T, line *lineEnd, _ string) {
			line.send(frame{T: "signed-out", Who: browser})
		},
		"when it is turned off here": func(_ *testing.T, _ *lineEnd, path string) {
			Command([]string{"terminal", "off"}, agentDirsOf(path), nil, &out, &out)
		},
		"when this computer is disconnected here": func(t *testing.T, _ *lineEnd, path string) {
			if err := RemoveConfig(path); err != nil {
				t.Error(err)
			}
		},
		"when the website removes this computer": func(_ *testing.T, line *lineEnd, _ string) {
			_ = line.conn.Close(closeDisconnected, "")
		},
	} {
		t.Run(name, func(t *testing.T) {
			setTiming(t, &configCheck, 50*time.Millisecond)
			_, machine, line, path := startTerminalLine(t, true)
			startShell(t, machine, browser)
			own := startShell(t, machine, "")
			act(t, line, path)
			waitFor(t, "the shell of the website to end", func() bool { return len(machine.List("")) == 1 })
			if machine.List("")[0].ID != own {
				t.Fatal("ended the shell of this computer")
			}
			if _, err := machine.Start(t.Context(), browser, t.TempDir(), 80, 24); err == nil {
				t.Fatal("the website started another one")
			}
		})
	}
}

func TestShellsEndWithTheirSignInAndSomeTimeAfterTheLine(t *testing.T) {
	setTiming(t, &terminalExpiryGrace, 0)
	setTiming(t, &terminalLineGrace, 300*time.Millisecond)
	w, machine, line, _ := startTerminalLine(t, true)
	startShell(t, machine, browser)
	line.send(frame{T: "req", ID: 1, Method: "GET", Path: terminalsPath, Who: browser, Until: time.Now().Add(400 * time.Millisecond).UnixMilli()})
	waitFor(t, "the sign-in to run out", func() bool { return len(machine.List("")) == 0 })

	startShell(t, machine, "browser-two")
	w.server.Listener.Close() // It cannot come back.
	_ = line.conn.CloseNow()
	waitFor(t, "the time without a line to run out", func() bool { return len(machine.List("")) == 0 })
}

func connectHere(t *testing.T, agentDir string) string {
	t.Helper()
	var out bytes.Buffer
	key := testConfig("").Key + "\n"
	if code := Command([]string{"connect", "--key-stdin", "--url", "https://example.test"}, AgentDirs{Default: agentDir}, strings.NewReader(key), &out, &out); code != 0 {
		t.Fatal(out.String())
	}
	return out.String()
}

func TestTheTerminalIsOnAndConnectSaysSoFirst(t *testing.T) {
	agentDir := t.TempDir()
	said := connectHere(t, agentDir)
	if !TerminalAllowed(ConfigPath(agentDir)) {
		t.Fatal("off after a new connection")
	}
	before, _, _ := strings.Cut(said, "Connected to")
	for _, text := range []string{"a real shell with the rights of your user", "No session", "limits set inside pi do not apply", "passwords you type", "pass through the website", ownCommand("", "terminal", "off") + "\n", ownCommand("", "disconnect") + "\n"} {
		if !strings.Contains(before, text) {
			t.Errorf("%q is not said before connecting: %s", text, said)
		}
	}
}

// What pi-web wrote before there was a terminal through the website.
func TestAnOlderRemoteJSONAllowsTheTerminal(t *testing.T) {
	path := ConfigPath(t.TempDir())
	if err := SaveConfig(path, testConfig("https://example.test")); err != nil {
		t.Fatal(err)
	}
	content, err := os.ReadFile(path)
	if err != nil || strings.Contains(string(content), "terminal") {
		t.Fatalf("not like an older file: %v", err)
	}
	if !TerminalAllowed(path) {
		t.Fatal("off")
	}
}

func TestOffHoldsWhenConnectedAgain(t *testing.T) {
	for name, remove := range map[string]func(agentDir string) error{
		"connected over the old key": func(string) error { return nil },
		"disconnected here": func(agentDir string) error {
			var out bytes.Buffer
			if Command([]string{"disconnect"}, AgentDirs{Default: agentDir}, nil, &out, &out) != 0 {
				return errors.New(out.String())
			}
			return nil
		},
		"removed on the website": func(agentDir string) error { return RemoveConfig(ConfigPath(agentDir)) },
	} {
		t.Run(name, func(t *testing.T) {
			agentDir := t.TempDir()
			connectHere(t, agentDir)
			var out bytes.Buffer
			if code := Command([]string{"terminal", "off"}, AgentDirs{Default: agentDir}, nil, &out, &out); code != 0 {
				t.Fatal(out.String())
			}
			if err := remove(agentDir); err != nil {
				t.Fatal(err)
			}
			said := connectHere(t, agentDir)
			if TerminalAllowed(ConfigPath(agentDir)) {
				t.Fatal("on again")
			}
			if !strings.Contains(said, "cannot open a terminal here") {
				t.Errorf("connect does not say that it is off: %s", said)
			}
		})
	}
}

func TestTheTerminalCanBeTurnedOffBeforeConnecting(t *testing.T) {
	agentDir := filepath.Join(t.TempDir(), "not there yet")
	var out bytes.Buffer
	if code := Command([]string{"terminal", "off"}, AgentDirs{Default: agentDir}, nil, &out, &out); code != 0 {
		t.Fatal(out.String())
	}
	connectHere(t, agentDir)
	if TerminalAllowed(ConfigPath(agentDir)) {
		t.Fatal("on after connecting")
	}
}

func TestAChoiceThatCannotBeReadCountsAsOff(t *testing.T) {
	file := filepath.Join(t.TempDir(), "file")
	if err := os.WriteFile(file, nil, 0o600); err != nil {
		t.Fatal(err)
	}
	if TerminalAllowed(filepath.Join(file, "remote.json")) {
		t.Fatal("on")
	}
}

func TestTerminalOnDoesNotReportSuccessWhenTheRevisionCannotBeRead(t *testing.T) {
	dir := t.TempDir()
	path := ConfigPath(dir)
	revision := terminalRevisionPath(path)
	// A directory in place of the file makes the read fail even as root.
	if err := os.MkdirAll(revision, 0o700); err != nil {
		t.Fatal(err)
	}
	var stdout, stderr bytes.Buffer
	args := []string{"terminal", "on"}
	dirs := AgentDirs{Default: dir}
	if code := Command(args, dirs, nil, &stdout, &stderr); code != 1 || TerminalAllowed(path) || stdout.Len() != 0 || !strings.Contains(stderr.String(), "the terminal is still off") {
		t.Fatalf("exit %d, stdout %q, stderr %q", code, stdout.String(), stderr.String())
	}
	if err := os.Remove(revision); err != nil {
		t.Fatal(err)
	}
	if code := Command(args, dirs, nil, &stdout, &stderr); code != 0 || !TerminalAllowed(path) {
		t.Fatalf("without the unreadable revision: exit %d, stderr %q", code, stderr.String())
	}
}

func TestTheWebsiteHasNoTerminalWhileThisComputersOwnIsOff(t *testing.T) {
	_, machine, line, _ := startTerminalLine(t, true)
	startShell(t, machine, browser)
	machine.SetOn(false, 0)
	if machine.OnFor(browser) || len(machine.List("")) != 0 {
		t.Fatal("still there")
	}
	line.send(open(1, "X"))
	if f := line.waitFrame(func(f frame) bool { return f.ID == 1 }); f.T != "fail" {
		t.Fatalf("a terminal was opened: %+v", f)
	}
}

func TestTheTerminalIsSwitchedWhereTheKeyIs(t *testing.T) {
	for name, tc := range map[string]struct {
		dirs   string   // which are set: s(hell), e(nv file)
		keys   []string // where a key is
		choose string   // --agent-dir
		target string   // whose terminal is switched; empty: none
	}{
		"nothing set":                      {"", []string{"default"}, "", "default"},
		"only the service has a folder":    {"e", []string{"env"}, "", "env"},
		"the service moved, key left over": {"e", []string{"default"}, "", "default"},
		"only the shell has a folder":      {"s", []string{"shell"}, "", "shell"},
		"both differ, key of the service":  {"se", []string{"env"}, "", "env"},
		"keys in two folders":              {"se", []string{"shell", "env"}, "", ""},
		"keys in two folders, one chosen":  {"se", []string{"shell", "env"}, "env", "env"},
		"no key yet":                       {"e", nil, "", "env"},
		"no key yet, two folders":          {"se", nil, "", ""},
	} {
		t.Run(name, func(t *testing.T) {
			root := t.TempDir()
			dirs := AgentDirs{Default: filepath.Join(root, "default")}
			if strings.Contains(tc.dirs, "s") {
				dirs.Shell = filepath.Join(root, "shell")
			}
			if strings.Contains(tc.dirs, "e") {
				dirs.Service = filepath.Join(root, "env")
			}
			for _, key := range tc.keys {
				if err := SaveConfig(ConfigPath(filepath.Join(root, key)), testConfig(DefaultURL)); err != nil {
					t.Fatal(err)
				}
			}
			run := func(word string) (int, string) {
				args := []string{"terminal", word}
				if tc.choose != "" {
					args = append(args, "--agent-dir", filepath.Join(root, tc.choose))
				}
				var out bytes.Buffer
				status := Command(args, dirs, nil, &out, &out)
				return status, out.String()
			}
			for _, word := range []string{"off", "on"} {
				status, said := run(word)
				if (status == 0) != (tc.target != "") {
					t.Fatalf("%s: %d %s", word, status, said)
				}
				if tc.target != "" && !strings.Contains(said, filepath.Join(root, tc.target)) {
					t.Errorf("%s does not name the folder: %s", word, said)
				}
				for _, dir := range []string{"shell", "env", "default"} {
					allowed := word == "on" || dir != tc.target
					if TerminalAllowed(ConfigPath(filepath.Join(root, dir))) != allowed {
						t.Errorf("%s, %s: %v", word, dir, !allowed)
					}
				}
			}
		})
	}
	for _, args := range [][]string{{}, {"yes"}, {"on", "off"}, {"on", "--wrong"}} {
		var out bytes.Buffer
		if status := Command(append([]string{"terminal"}, args...), AgentDirs{Default: t.TempDir()}, nil, &out, &out); status != 2 {
			t.Errorf("%v: %d", args, status)
		}
	}
}

// It is pasted into a terminal in which pi-web may not be found.
func TestThePrintedCommandsNameThisProgramAndItsFolder(t *testing.T) {
	program, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	root := t.TempDir()
	usual, other := filepath.Join(root, "usual"), filepath.Join(root, "an other's")
	dirs := AgentDirs{Default: usual}
	if got, want := dirs.commandFor(usual, "terminal", "off"), program+" remote terminal off"; got != want {
		t.Errorf("got %s, want %s", got, want)
	}
	if err := os.MkdirAll(other, 0o700); err != nil {
		t.Fatal(err)
	}
	command := dirs.commandFor(other, "terminal", "off")
	words, err := exec.Command("sh", "-c", "printf '%s\\n' "+command).Output()
	if err != nil || string(words) != program+"\nremote\nterminal\noff\n--agent-dir\n"+other+"\n" {
		t.Errorf("%s is read as %q %v", command, words, err)
	}
	for word, want := range map[string]string{`C:\pi\pi-web.exe`: `C:\pi\pi-web.exe`, `C:\My User\pi-web.exe`: `'C:\My User\pi-web.exe'`} {
		if got := quoteWord("windows", word); got != want {
			t.Errorf("windows: %s, want %s", got, want)
		}
	}
}

func TestOffEndsTheShellsWhileTheWebsiteCannotBeReached(t *testing.T) {
	setTiming(t, &configCheck, 50*time.Millisecond)
	setTiming(t, &minRetry, time.Minute)
	setTiming(t, &maxRetry, 2*time.Minute)
	w, machine, line, path := startTerminalLine(t, true)
	startShell(t, machine, browser)
	own := startShell(t, machine, "")
	w.server.Listener.Close() // It cannot come back.
	_ = line.conn.CloseNow()
	time.Sleep(300 * time.Millisecond)
	if len(machine.List("")) != 2 {
		t.Fatal("the shells ended with the line")
	}
	var out bytes.Buffer
	if code := Command([]string{"terminal", "off"}, agentDirsOf(path), nil, &out, &out); code != 0 {
		t.Fatal(out.String())
	}
	waitFor(t, "the shell of the website to end", func() bool { return len(machine.List("")) == 1 })
	if machine.List("")[0].ID != own || machine.OnFor(browser) {
		t.Fatal("the wrong shell ended, or the website is still allowed")
	}
}

// The command as printed, in a terminal that does not find pi-web.
func TestThePrintedCommandRunsWithoutPiWebInThePath(t *testing.T) {
	agentDir := filepath.Join(t.TempDir(), "with space")
	if err := SaveConfig(ConfigPath(agentDir), testConfig(DefaultURL)); err != nil {
		t.Fatal(err)
	}
	command := exec.Command("/bin/sh", "-c", ownCommand(agentDir, "terminal", "off"))
	command.Env = []string{"PATH=/nowhere", "PI_WEB_TEST_AS_COMMAND=1"}
	if out, err := command.CombinedOutput(); err != nil || TerminalAllowed(ConfigPath(agentDir)) {
		t.Fatalf("%v: %s", err, out)
	}
}

// TestMain lets this program stand in for pi-web in the test above.
func TestMain(m *testing.M) {
	if os.Getenv("PI_WEB_TEST_AS_COMMAND") == "1" && len(os.Args) > 1 && os.Args[1] == "remote" {
		os.Exit(Command(os.Args[2:], AgentDirs{}, os.Stdin, os.Stdout, os.Stderr))
	}
	os.Exit(m.Run())
}

func TestShellsDoNotGoOverToAnotherWebsite(t *testing.T) {
	setTiming(t, &configCheck, 20*time.Millisecond)
	w, machine, line, path := startTerminalLine(t, true)
	startShell(t, machine, browser)
	w.server.Listener.Close()
	_ = line.conn.CloseNow()
	time.Sleep(200 * time.Millisecond)
	other := newWebsite(t)
	if err := SaveConfig(path, testConfig(other.server.URL)); err != nil {
		t.Fatal(err)
	}
	other.accept()
	if left := machine.List(""); len(left) != 0 {
		t.Fatalf("the next website found %d shells of the first one", len(left))
	}
}

// Off, on while the connection is made, and off again before anybody looked.
func TestAChoiceThatChangedWhileConnectingIsNotMissed(t *testing.T) {
	path := ConfigPath(t.TempDir())
	machine := newFakeMachine(http.NotFoundHandler())
	machine.SetOn(true, 0)
	t.Cleanup(machine.Close)
	w := newWebsite(t)
	upgrade := w.server.Config.Handler
	var once sync.Once
	w.server.Config.Handler = http.HandlerFunc(func(rw http.ResponseWriter, r *http.Request) {
		once.Do(func() { _ = allowTerminal(path, true) })
		upgrade.ServeHTTP(rw, r)
	})
	if err := SaveConfig(path, testConfig(w.server.URL)); err != nil {
		t.Fatal(err)
	}
	if err := allowTerminal(path, false); err != nil {
		t.Fatal(err)
	}
	setTiming(t, &configCheck, 500*time.Millisecond)
	runClient(t, path, machine)
	w.accept()
	if err := allowTerminal(path, false); err != nil {
		t.Fatal(err)
	}
	for end := time.Now().Add(1500 * time.Millisecond); time.Now().Before(end); time.Sleep(20 * time.Millisecond) {
		if machine.OnFor(browser) {
			t.Fatal("the website may open a terminal although it is off")
		}
	}
}

// The website can make this computer wait for minutes before it tries again.
func TestOffActsDuringALongWait(t *testing.T) {
	for name, code := range map[string]websocket.StatusCode{"replaced": closeReplaced, "protocol": closeProtocol, "version": closeVersion} {
		t.Run(name, func(t *testing.T) {
			setTiming(t, &configCheck, 50*time.Millisecond)
			_, machine, line, path := startTerminalLine(t, true)
			startShell(t, machine, browser)
			_ = line.conn.Close(code, "")
			time.Sleep(200 * time.Millisecond)
			if len(machine.List("")) != 1 {
				t.Fatal("the shell ended with the line")
			}
			if err := allowTerminal(path, false); err != nil {
				t.Fatal(err)
			}
			waitFor(t, "the shell to end", func() bool { return len(machine.List("")) == 0 })
		})
	}
}

func TestOffActsWhileATryHangs(t *testing.T) {
	setTiming(t, &configCheck, 50*time.Millisecond)
	setTiming(t, &minRetry, 20*time.Millisecond)
	w := newWebsite(t)
	hangs, ended := make(chan struct{}, 9), make(chan struct{})
	t.Cleanup(func() { close(ended) })
	upgrade := w.server.Config.Handler
	var tries atomic.Int32
	w.server.Config.Handler = http.HandlerFunc(func(rw http.ResponseWriter, r *http.Request) {
		if tries.Add(1) > 1 {
			hangs <- struct{}{}
			<-ended
			return
		}
		upgrade.ServeHTTP(rw, r)
	})
	t.Setenv("SHELL", "/bin/sh")
	machine := newFakeMachine(http.NotFoundHandler())
	machine.SetOn(true, 0)
	t.Cleanup(machine.Close)
	path := startClient(t, w, machine)
	line := w.accept()
	startShell(t, machine, browser)
	_ = line.conn.CloseNow()
	<-hangs
	if err := allowTerminal(path, false); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "the shell to end", func() bool { return len(machine.List("")) == 0 })
}
