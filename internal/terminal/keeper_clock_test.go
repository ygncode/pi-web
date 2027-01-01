//go:build !windows

package terminal

import (
	"context"
	"net"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"
)

// fakeClock stands still unless a test moves it.
type fakeClock struct {
	mu   sync.Mutex
	boot time.Duration
	wall time.Time
}

func (c *fakeClock) pass(boot, wall time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.boot, c.wall = c.boot+boot, c.wall.Add(wall)
}

func startKeeperAt(t *testing.T) (*KeeperClient, *fakeClock) {
	c := &fakeClock{boot: time.Hour, wall: time.Date(2027, 1, 1, 12, 0, 0, 0, time.UTC)}
	keeper, _ := startKeeper(t, func(k *Keeper) {
		k.clock = keeperClock{
			boot: func() time.Duration { c.mu.Lock(); defer c.mu.Unlock(); return c.boot },
			wall: func() time.Time { c.mu.Lock(); defer c.mu.Unlock(); return c.wall },
		}
	})
	return keeper, c
}

func startForWebsite(t *testing.T, keeper *KeeperClient, id string, left KeptLeft) *keptShell {
	t.Helper()
	sh, err := keeper.startSupported(Kept{Info: Info{ID: id, Dir: t.TempDir()}, Kind: keptWebsite,
		Website: &KeptWebsite{Enrollment: "here", Owner: "one", KeptLeft: left}}, os.Environ())
	if err != nil {
		t.Fatal(err)
	}
	return sh
}

func TestAShellOfTheWebsiteEndsInTime(t *testing.T) {
	const minute = time.Minute
	left := KeptLeft{LineLeft: 10 * minute, SignInLeft: 30 * minute}
	for name, tc := range map[string]struct {
		happens func(c *fakeClock, sh *keptShell)
		goesOn  bool
	}{
		"9 minutes":                  {func(c *fakeClock, _ *keptShell) { c.pass(9*minute, 9*minute) }, true},
		"10 minutes without a line":  {func(c *fakeClock, _ *keptShell) { c.pass(10*minute, 10*minute) }, false},
		"asleep for 3 hours":         {func(c *fakeClock, _ *keptShell) { c.pass(3*time.Hour, 3*time.Hour) }, false},
		"the wall clock set back":    {func(c *fakeClock, _ *keptShell) { c.pass(10*minute, -5*time.Hour) }, false},
		"the wall clock set forward": {func(c *fakeClock, _ *keptShell) { c.pass(0, 5*time.Hour) }, false},
		"the website answered": {func(c *fakeClock, sh *keptShell) {
			for range 2 {
				c.pass(9*minute, 9*minute)
				_ = sh.extend(KeptLeft{LineLeft: 10 * minute})
				time.Sleep(100 * time.Millisecond)
			}
		}, true},
		"the sign-in ended meanwhile": {func(c *fakeClock, sh *keptShell) {
			for range 4 {
				c.pass(9*minute, 9*minute)
				_ = sh.extend(KeptLeft{LineLeft: 10 * minute})
				time.Sleep(100 * time.Millisecond)
			}
		}, false},
		"the sign-in was renewed": {func(c *fakeClock, sh *keptShell) {
			for range 4 {
				c.pass(9*minute, 9*minute)
				_ = sh.extend(KeptLeft{LineLeft: 10 * minute, SignInLeft: 30 * minute})
				time.Sleep(100 * time.Millisecond)
			}
		}, true},
		"nobody can ask for more than 10 minutes": {func(c *fakeClock, sh *keptShell) {
			_ = sh.extend(KeptLeft{LineLeft: 5 * time.Hour})
			time.Sleep(100 * time.Millisecond)
			c.pass(11*minute, 11*minute)
		}, false},
		"woken, and pi-web believes in its line": {func(c *fakeClock, sh *keptShell) {
			c.pass(3*time.Hour, 3*time.Hour)
			_ = sh.extend(KeptLeft{LineLeft: 10 * minute, SignInLeft: time.Hour})
		}, false},
		"past, and then the clock is set back": {func(c *fakeClock, sh *keptShell) {
			c.pass(0, time.Hour)
			_, _ = sh.client.list() // the keeper looks at its clock
			c.pass(0, -time.Hour)
		}, false},
	} {
		t.Run(name, func(t *testing.T) {
			keeper, clock := startKeeperAt(t)
			sh := startForWebsite(t, keeper, "x", left)
			defer sh.Close()
			kept, _ := keeper.list()
			_, _ = sh.Write([]byte("echo $$ > pid\r"))
			pid := 0
			waitFor(t, "process id", func() bool {
				data, _ := os.ReadFile(filepath.Join(kept[0].Dir, "pid"))
				pid, _ = strconv.Atoi(strings.TrimSpace(string(data)))
				return pid > 0
			})
			tc.happens(clock, sh)
			if !tc.goesOn {
				waitFor(t, "end", holds(t, keeper, 0))
				if _, _, err := keeper.attach("x"); err == nil {
					t.Error("still given out")
				}
				waitFor(t, "end of the process", gone(pid)) // the list alone only hides it
				return
			}
			time.Sleep(1500 * time.Millisecond) // longer than the keeper's own look
			if !holds(t, keeper, 1)() {
				t.Error("ended too early")
			}
		})
	}
}

// The computer can fall asleep anywhere, also in the middle of an extension. Asleep for
// 2 minutes, only the end of the line is past, and not yet the one that is asked for.
func TestAnExtensionNeverRevivesAShell(t *testing.T) {
	for _, sleep := range []time.Duration{2 * time.Minute, 3 * time.Hour} {
		for asleepAfter := 0; ; asleepAfter++ { // readings of a clock
			c := &fakeClock{boot: time.Hour, wall: time.Date(2027, 1, 1, 12, 0, 0, 0, time.UTC)}
			awake := keeperClock{boot: func() time.Duration { return c.boot }, wall: func() time.Time { return c.wall }}
			h := &heldShell{Kept: Kept{Website: &KeptWebsite{}}, line: awake.in(time.Minute), signIn: awake.in(time.Hour)}
			readings := 0
			look := func() {
				if readings == asleepAfter {
					c.pass(sleep, sleep)
				}
				readings++
			}
			h.extendLocked(keeperClock{
				boot: func() time.Duration { look(); return c.boot },
				wall: func() time.Time { look(); return c.wall },
			}, KeptLeft{LineLeft: 10 * time.Minute, SignInLeft: 24 * time.Hour})
			if asleepAfter >= readings { // after the last one it was extended in time
				if readings < 4 {
					t.Fatalf("only %d readings", readings)
				}
				break
			}
			if !h.isPastLocked(awake) {
				t.Errorf("asleep for %v after %d readings: it goes on", sleep, asleepAfter)
			}
		}
	}
}

// Right after waking, before the keeper has looked by itself.
func TestNothingGoesInOrOutAfterTheEnd(t *testing.T) {
	keeper, clock := startKeeperAt(t)
	sh := startForWebsite(t, keeper, "x", KeptLeft{LineLeft: time.Minute, SignInLeft: time.Hour})
	dir := t.TempDir()
	if _, err := sh.Write([]byte("while echo out; do sleep 0.02; done & cd " + dir + "; echo $! > loop\r")); err != nil {
		t.Fatal(err)
	}
	buf := make([]byte, 4096)
	for got := ""; !strings.Contains(got, "out\r\nout"); {
		n, err := sh.Read(buf)
		if err != nil {
			t.Fatal(err)
		}
		got += string(buf[:n])
	}
	clock.pass(time.Hour, time.Hour)
	_, _ = sh.Write([]byte("touch typed\r"))
	rest := 0
	for {
		n, err := sh.Read(buf)
		if err != nil {
			break
		}
		rest += n
	}
	if rest > 2000 { // what was under way
		t.Errorf("%d more bytes", rest)
	}
	waitFor(t, "end", holds(t, keeper, 0))
	if _, err := os.Stat(dir + "/typed"); err == nil {
		t.Error("typed after the end")
	}
	// A job in the background is not ended with the shell. This one ends by itself.
	loop, err := strconv.Atoi(strings.TrimSpace(readFile(t, dir+"/loop")))
	if err != nil {
		t.Fatal(err)
	}
	waitFor(t, "end of the loop", gone(loop))
}

// The shell writes nothing here, so only the input can notice the clock.
func TestNothingIsTypedIntoAShellAfterItsEnd(t *testing.T) {
	keeper, clock := startKeeperAt(t)
	sh := startForWebsite(t, keeper, "x", KeptLeft{LineLeft: time.Minute, SignInLeft: time.Hour})
	dir := t.TempDir()
	typed := func(name string) bool { _, err := os.Stat(filepath.Join(dir, name)); return err == nil }
	_, _ = sh.Write([]byte("cd " + dir + "; stty -echo; PS1=; touch before\r"))
	waitFor(t, "the first command", func() bool { return typed("before") })
	time.Sleep(200 * time.Millisecond)
	clock.pass(time.Hour, time.Hour)
	_, _ = sh.Write([]byte("touch after\r"))
	time.Sleep(300 * time.Millisecond)
	if typed("after") {
		t.Error("typed after the end")
	}
}

func TestAKeeperRefusesAShellOfNobodyKnowsWhom(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	good := KeptWebsite{Enrollment: "here", Owner: "one", KeptLeft: KeptLeft{LineLeft: time.Minute, SignInLeft: time.Minute}}
	for name, change := range map[string]func(w *KeptWebsite){
		"no owner": func(w *KeptWebsite) { w.Owner = "" }, "no connection": func(w *KeptWebsite) { w.Enrollment = "" },
		"no end of the line": func(w *KeptWebsite) { w.LineLeft = 0 }, "a sign-in that is over": func(w *KeptWebsite) { w.SignInLeft = -1 },
	} {
		bad := good
		change(&bad)
		if _, err := keeper.start(Kept{Info: Info{ID: name, Dir: t.TempDir()}, Kind: keptWebsite, Website: &bad}, os.Environ()); err == nil {
			t.Errorf("took one with %s", name)
		}
	}
	if _, err := keeper.start(Kept{Info: Info{ID: "own", Dir: t.TempDir()}, Kind: keptOwn, Website: &good}, os.Environ()); err == nil {
		t.Error("took one of the website as this computer's own")
	}
}

// As the first pi-web with a keeper would have it: it ends such a shell only after 10
// minutes, and never with the sign-in.
func TestAnOlderKeeperGetsNoShellOfTheWebsite(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	older := &KeeperClient{Socket: startOlderKeeper(t, keeper.Socket), Launch: keeper.Launch}
	_, err := older.startSupported(Kept{Info: Info{ID: "x", Dir: t.TempDir()}, Kind: keptWebsite,
		Website: &KeptWebsite{Enrollment: "here", Owner: "one", KeptLeft: KeptLeft{LineLeft: time.Minute, SignInLeft: time.Minute}}}, os.Environ())
	if err == nil || !strings.Contains(err.Error(), "from before") || !holds(t, keeper, 0)() {
		t.Errorf("err = %v", err)
	}
}

func TestAnOlderKeeperGetsNoLocalShellAfterOff(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	older := &KeeperClient{Socket: startOlderKeeper(t, keeper.Socket), Launch: keeper.Launch}
	_, err := older.startSupported(Kept{Info: Info{ID: "x", Dir: t.TempDir()}, Kind: keptOwn, LocalOffRevision: 1}, os.Environ())
	if err == nil || !strings.Contains(err.Error(), "does not know the local terminal revision") {
		t.Errorf("err = %v", err)
	}
}

// startOlderKeeper answers without either of the terminal capabilities.
func startOlderKeeper(t *testing.T, socket string) string {
	t.Helper()
	listener, err := net.Listen("unix", socket+"o")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { listener.Close() })
	go func() {
		for {
			conn, err := listener.Accept()
			if err != nil {
				return
			}
			_, _, _ = readFrame(conn, maxRequest)
			_ = writeFrame(conn, frameAnswer, []byte(`{"Error":"","Kept":[],"Backlog":0}`))
			conn.Close()
		}
	}()
	return socket + "o"
}

func TestASignOutWhilePiWebTakesTheShellBack(t *testing.T) {
	for name, happens := range map[string]func(m *Manager){
		"signed out":                 func(m *Manager) { m.EndOwned("one", true) },
		"off and on again":           func(m *Manager) { m.SetOn(false, 0); m.SetOn(true, 0) },
		"the terminal is turned off": func(m *Manager) { m.SetOn(false, 0) },
		"the website is turned off":  func(m *Manager) { m.AllowWebsite(false) },
		"another connection by now":  func(m *Manager) { m.WebsiteConnects("elsewhere") },
		"nothing, and it is shown":   func(*Manager) {},
		"pi-web stops, and it waits": func(m *Manager) { m.Close() },
	} {
		t.Run(name, func(t *testing.T) {
			keeper, _ := startKeeper(t, nil)
			sh := startForWebsite(t, keeper, "x", KeptLeft{LineLeft: time.Minute, SignInLeft: time.Hour})
			// Closed at once, the keeper can take it for one that pi-web never got.
			_, _ = sh.Write([]byte("echo $((40+2))\r"))
			buf := make([]byte, 1024)
			for got := ""; !strings.Contains(got, "42"); {
				n, err := sh.Read(buf)
				if err != nil {
					t.Fatal(err)
				}
				got += string(buf[:n])
			}
			sh.Close()
			r, slow := startRelay(t, keeper)
			slow.timeout = 5 * time.Second
			m := piWeb(t, slow)
			m.WebsiteConnects("here")
			if owners := m.Owners(); len(owners) != 1 {
				t.Fatalf("waiting for %v", owners)
			}
			r.hold(true)
			done := make(chan struct{})
			go func() { defer close(done); m.ConfirmWebsite([]string{"one"}, true) }()
			time.Sleep(200 * time.Millisecond)
			go happens(m)
			time.Sleep(200 * time.Millisecond)
			r.hold(false)
			waitFor(t, "the end of the look", closed(done))
			switch list := m.List(""); {
			case strings.HasPrefix(name, "nothing"):
				if len(list) != 1 || !holds(t, keeper, 1)() {
					t.Errorf("shows %v", list)
				}
			case strings.HasPrefix(name, "pi-web stops"):
				if len(list) != 0 || !holds(t, keeper, 1)() {
					t.Errorf("shows %v", list)
				}
			default:
				waitFor(t, "end", holds(t, keeper, 0))
				if list := m.List(""); len(list) != 0 {
					t.Errorf("shows %v", list)
				}
			}
		})
	}
}

func TestOffWinsEvenFromAnOlderSettingsRevision(t *testing.T) {
	t.Setenv("SHELL", "/bin/sh")
	m := NewManager(func() {})
	t.Cleanup(m.Close)
	m.SetOn(true, 5)
	m.AllowWebsite(true)
	startIn(t, m, "")
	startIn(t, m, "one")

	m.SetOn(false, 2)
	if m.OnFor("") || len(m.List("")) != 0 {
		t.Error("an off from an older revision left the terminals on")
	}
	m.SetOn(true, 2)
	if m.OnFor("") {
		t.Error("an on from an older revision turned the terminals back on")
	}
	m.SetOn(true, 5)
	if !m.OnFor("") {
		t.Error("the current revision could not turn the terminals back on")
	}
}

func TestOffAndOnAgainEndsAShellThatWaits(t *testing.T) {
	for _, isConnected := range []bool{false, true} {
		keeper, _ := startKeeper(t, nil)
		m := piWebThatFinds(t, keeper)
		if isConnected {
			m.WebsiteConnects("here")
		}
		m.SetOn(false, 0)
		m.SetOn(true, 0)
		if !isConnected {
			m.WebsiteConnects("here")
		}
		m.ConfirmWebsite([]string{"one"}, true)
		m.AllowWebsite(true)
		waitFor(t, "end", holds(t, keeper, 0))
		if list := m.List("one"); len(list) != 0 {
			t.Errorf("connected %v: shows %v", isConnected, list)
		}
	}
}

// piWebThatFinds is as after a restart, with one shell of the website that waits.
func piWebThatFinds(t *testing.T, keeper *KeeperClient) *Manager {
	t.Helper()
	before := piWeb(t, keeper)
	before.WebsiteConnects("here")
	before.ConfirmWebsite(nil, true)
	before.AllowWebsite(true)
	before.NoteWebsiteSignIn("one", time.Now().Add(time.Hour))
	startIn(t, before, "one")
	dies(before)
	return piWeb(t, keeper)
}

// A start can take seconds, because the keeper may have to start first.
func TestAStartWhoseLineHasEndedLeavesNoShell(t *testing.T) {
	for name, tc := range map[string]struct {
		happens func(m *Manager, lineEnds func())
		stays   bool
	}{
		"another account by now": {happens: func(m *Manager, lineEnds func()) {
			lineEnds()
			m.AllowWebsite(false)
			m.WebsiteConnects("elsewhere")
			m.ConfirmWebsite([]string{}, true)
			m.AllowWebsite(true)
		}},
		"the same account, signed out without a line": {happens: func(m *Manager, lineEnds func()) {
			lineEnds()
			m.WebsiteConnects("here")
			m.ConfirmWebsite([]string{}, true)
			m.AllowWebsite(true)
		}},
		"an older website": {happens: func(m *Manager, lineEnds func()) {
			lineEnds()
			m.WebsiteConnects("here")
			m.ConfirmWebsite([]string{}, false)
			m.AllowWebsite(true)
		}},
		"signed out over the line": {happens: func(m *Manager, _ func()) { m.EndOwned("one", true) }},
		"nothing":                  {happens: func(*Manager, func()) {}, stays: true},
	} {
		// The second: the keeper does not answer in time, and the shell becomes a child of pi-web.
		for _, wait := range []time.Duration{300 * time.Millisecond, 1500 * time.Millisecond} {
			t.Run(name+", "+wait.String(), func(t *testing.T) {
				keeper, _ := startKeeper(t, nil)
				r, slow := startRelay(t, keeper)
				slow.timeout = time.Second
				m := piWeb(t, slow)
				m.WebsiteConnects("here")
				m.ConfirmWebsite([]string{}, true)
				m.AllowWebsite(true)
				m.NoteWebsiteSignIn("one", time.Now().Add(time.Hour))
				time.Sleep(200 * time.Millisecond)
				r.hold(true)
				line, lineEnds := context.WithCancel(t.Context())
				defer lineEnds()
				dir := t.TempDir()
				started, happened := make(chan error, 1), make(chan struct{})
				go func() { _, err := m.Start(line, "one", dir, 80, 24); started <- err }()
				time.Sleep(100 * time.Millisecond)
				go func() { defer close(happened); tc.happens(m, lineEnds) }()
				time.Sleep(wait)
				r.hold(false)
				err := <-started
				<-happened
				if tc.stays {
					if list := m.List("one"); err != nil || len(list) != 1 {
						t.Errorf("%v, %v", err, list)
					}
					return
				}
				if err == nil {
					t.Error("started")
				}
				for _, who := range []string{"", "one", "somebody else"} {
					if list := m.List(who); len(list) > 0 {
						t.Errorf("%q sees %v", who, list)
					}
				}
				waitFor(t, "end in the keeper", holds(t, keeper, 0))
			})
		}
	}
}
