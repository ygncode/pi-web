//go:build !windows

package app

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/server"
)

const oldPID, newPID = 100, 200

// watched is an update with a watcher that runs in this process.
type watched struct {
	updateBox
	update  *preparedUpdate
	watcher watcher
	// main is the main process of the service.
	main     atomic.Int64
	restarts atomic.Int64
	done     chan error
}

// newWatched: onRestart does what the service does with a restart.
func newWatched(t *testing.T, onRestart func(w *watched, restart int64) error) *watched {
	t.Helper()
	w := &watched{updateBox: newUpdateBox(t, "npm:@ygncode/pi-web@beta"), done: make(chan error, 1)}
	w.update = w.prepare(t)
	w.main.Store(oldPID)
	w.watcher = watcher{
		watchPlan: watchPlan{
			GOOS: "linux", Service: "test.service", PID: oldPID,
			StatePath: filepath.Join(w.home, "state.json"), Refused: filepath.Join(w.home, "refused.json"),
		},
		restart: func(goos, service string) error {
			if goos != "linux" || service != "test.service" {
				t.Errorf("restarted %s on %s", service, goos)
			}
			return onRestart(w, w.restarts.Add(1))
		},
		mainPID: func() int { return int(w.main.Load()) },
		alive:   func(pid int) bool { return int64(pid) == w.main.Load() },
		answers: func(host, port string) bool { return host == "127.0.0.1" && port == "1" },
		limit:   300 * time.Millisecond, poll: 5 * time.Millisecond,
	}
	return w
}

func (w *watched) start(_, dir string) error {
	w.watcher.dir = dir
	go func() { w.done <- w.watcher.run() }()
	return nil
}

func (w *watched) run(ctx context.Context, agreed func() error) error {
	return w.update.exchangeWatched(ctx, w.watcher.watchPlan, w.start, agreed)
}

func (w *watched) runs(t *testing.T, pid int, version, port string) {
	t.Helper()
	w.main.Store(int64(pid))
	state, _ := json.Marshal(map[string]any{"pid": pid, "host": "127.0.0.1", "port": port, "version": version})
	if err := os.WriteFile(w.watcher.StatePath, state, 0o644); err != nil {
		t.Fatal(err)
	}
}

func (w *watched) versions(t *testing.T) string {
	t.Helper()
	return programVersion(t.Context(), w.program) + " " + packageVersion(filepath.Join(w.agent, "npm"))
}

func yes() error { return nil }

func TestAWatchedUpdateThatWorks(t *testing.T) {
	w := newWatched(t, func(w *watched, _ int64) error { w.runs(t, newPID, "v1.2.3", "1"); return nil })
	ctx, cancel := context.WithCancel(t.Context())
	finished := make(chan error, 1)
	go func() { finished <- w.run(ctx, yes) }()
	if err := <-w.done; err != nil {
		t.Fatal(err)
	}
	cancel()
	<-finished
	if got := w.versions(t); got != "v1.2.3 1.2.3" || w.restarts.Load() != 1 {
		t.Errorf("versions %s after %d restarts", got, w.restarts.Load())
	}
	if kept := w.recoveries(t); len(kept) > 0 {
		t.Errorf("left over: %v", kept)
	}
	for file := range w.state(t) {
		if strings.Contains(file, ".pi-web-") {
			t.Errorf("left over: %s", file)
		}
	}
	if _, err := os.Stat(w.watcher.Refused); err == nil {
		t.Error("a version that works was refused")
	}
}

func TestAWatchedUpdateGoesBackWhenTheNewVersionDoesNotAnswer(t *testing.T) {
	for name, after := range map[string]func(w *watched){
		"it ends at once":              func(w *watched) { w.main.Store(0) },
		"it never writes its state":    func(w *watched) { w.main.Store(newPID) },
		"it does not answer":           func(w *watched) { w.runs(t, newPID, "v1.2.3", "2") },
		"another version answers":      func(w *watched) { w.runs(t, newPID, "v1.2.2", "1") },
		"another program has the port": func(w *watched) { w.runs(t, 300, "v1.2.3", "1"); w.main.Store(newPID) },
	} {
		t.Run(name, func(t *testing.T) {
			var before map[string]string
			w := newWatched(t, func(w *watched, restart int64) error {
				if restart == 1 {
					if got := w.versions(t); got != "v1.2.3 1.2.3" {
						t.Errorf("restarted with %s", got)
					}
					after(w)
					return nil
				}
				// The old version is complete, and knows why, before it starts.
				w.isAsBefore(t, before)
				if refused, _ := os.ReadFile(w.watcher.Refused); !strings.Contains(string(refused), "1.2.3") {
					t.Errorf("refused are %s", refused)
				}
				return nil
			})
			before = w.state(t)
			for file := range before {
				if strings.Contains(file, preparingPrefix) {
					delete(before, file)
				}
			}
			ctx, cancel := context.WithCancel(t.Context())
			finished := make(chan error, 1)
			go func() { finished <- w.run(ctx, yes) }()
			if err := <-w.done; err != nil {
				t.Fatal(err)
			}
			cancel()
			<-finished
			if w.restarts.Load() != 2 {
				t.Errorf("%d restarts", w.restarts.Load())
			}
		})
	}
}

func TestAWatchedUpdateWithoutARestartSaysSo(t *testing.T) {
	for name, restartErr := range map[string]error{"it fails": errors.New("no systemd"), "nothing happens": nil} {
		t.Run(name, func(t *testing.T) {
			w := newWatched(t, func(*watched, int64) error { return restartErr })
			err := w.run(t.Context(), yes)
			if err == nil || !strings.Contains(err.Error(), "did not restart") {
				t.Fatalf("err = %v", err)
			}
			if err := <-w.done; err != nil {
				t.Fatal(err)
			}
			if got := w.versions(t); got != "v1.2.2 1.2.2" || w.restarts.Load() != 1 {
				t.Errorf("versions %s after %d restarts", got, w.restarts.Load())
			}
			if _, err := os.Stat(w.watcher.Refused); err == nil {
				t.Error("the version was refused, and it never ran")
			}
		})
	}
}

func TestAWatchedUpdateThatIsNotAgreedGoesBack(t *testing.T) {
	w := newWatched(t, func(*watched, int64) error { t.Error("restarted"); return nil })
	if err := w.run(t.Context(), func() error { return errors.New("a session started") }); err == nil || err.Error() != "a session started" {
		t.Fatalf("err = %v", err)
	}
	if err := <-w.done; err != nil {
		t.Fatal(err)
	}
	if got := w.versions(t); got != "v1.2.2 1.2.2" || len(w.recoveries(t)) > 0 {
		t.Errorf("versions %s, kept %v", got, w.recoveries(t))
	}
}

func TestNothingChangesWithoutAWatcher(t *testing.T) {
	w := newWatched(t, nil)
	err := w.update.exchangeWatched(t.Context(), w.watcher.watchPlan, func(string, string) error { return errors.New("no systemd-run") }, yes)
	if err == nil || !strings.Contains(err.Error(), "no systemd-run") {
		t.Fatalf("err = %v", err)
	}
	if got := w.versions(t); got != "v1.2.2 1.2.2" || len(w.recoveries(t)) > 0 {
		t.Errorf("versions %s, kept %v", got, w.recoveries(t))
	}
}

// The old pi-web can end at every step, with and without a watcher.
func TestAnExchangeThatIsCutOff(t *testing.T) {
	type cut struct{}
	for _, watching := range []bool{false, true} {
		for _, source := range []string{"npm:@ygncode/pi-web@beta", ""} {
			for _, step := range exchangeSteps(source) {
				t.Run(fmt.Sprintf("%s watched=%v %s", step, watching, source), func(t *testing.T) {
					box := newUpdateBox(t, source)
					before := box.state(t)
					update := box.prepare(t)
					update.atStep = func(at string) error {
						if at == step {
							panic(cut{})
						}
						return nil
					}
					func() {
						defer func() {
							if _, ok := recover().(cut); !ok {
								t.Error("it was not cut off")
							}
						}()
						if err := update.begin(); err != nil {
							t.Fatal(err)
						}
						_ = update.commit()
					}()
					// pi's lock is left too. It is old by the time somebody looks.
					lock := filepath.Join(box.agent, "settings.json.lock")
					old := time.Now().Add(-time.Minute)
					if err := os.Chtimes(lock, old, old); err != nil {
						t.Fatal(err)
					}

					restarts := 0
					if watching {
						w := watcher{
							dir: update.dir, limit: time.Second, poll: time.Millisecond,
							alive:   func(int) bool { return false },
							restart: func(string, string) error { restarts++; return nil },
						}
						if err := w.run(); err != nil {
							t.Fatal(err)
						}
					}
					finishInterruptedExchange()
					if step == "program" && !watching {
						// All was done, and the program that starts is the new one.
						if got := packageVersion(filepath.Join(box.agent, "npm")); got != "1.2.3" || programVersion(t.Context(), box.program) != "v1.2.3" {
							t.Errorf("package is %s", got)
						}
					} else {
						box.isAsBefore(t, before)
					}
					if kept := box.recoveries(t); len(kept) > 0 {
						t.Errorf("left over: %v", kept)
					}
					if watching && step != "begin" && restarts != 1 {
						t.Errorf("%d restarts", restarts)
					}
				})
			}
		}
	}
}

func TestTheWatcherStartsWhileSomebodyLooksForIt(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	if err := update.begin(); err != nil {
		t.Fatal(err)
	}
	// What isWatched does, only longer.
	look, err := os.Create(filepath.Join(update.dir, watchingName))
	if err != nil {
		t.Fatal(err)
	}
	if err := lockStateFile(look); err != nil {
		t.Fatal(err)
	}
	time.AfterFunc(100*time.Millisecond, func() { look.Close() })
	if err := os.WriteFile(filepath.Join(update.dir, cancelName), nil, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := (watcher{dir: update.dir, poll: time.Millisecond}).run(); err != nil {
		t.Fatal(err)
	}
}

// pi-web was killed while it held pi's lock, and the watcher looks at once.
func TestGoingBackWaitsForTheLockOfAKilledPiWeb(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	before := box.state(t)
	update := box.prepare(t)
	if err := errors.Join(update.begin(), update.commit()); err != nil {
		t.Fatal(err)
	}
	lock := filepath.Join(box.agent, "settings.json.lock")
	if err := os.Mkdir(lock, 0o755); err != nil {
		t.Fatal(err)
	}
	// Left behind for 7 of the 10 seconds after which it counts as such.
	age := time.Now().Add(-7 * time.Second)
	if err := os.Chtimes(lock, age, age); err != nil {
		t.Fatal(err)
	}
	if err := update.record.goBack(update.dir, errors.New("killed")); err != nil {
		t.Fatal(err)
	}
	box.isAsBefore(t, before)
}

func TestTheStartLeavesAWatchedExchangeAlone(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	if err := errors.Join(update.begin(), update.commit()); err != nil {
		t.Fatal(err)
	}
	lock, err := os.Create(filepath.Join(update.dir, watchingName))
	if err != nil {
		t.Fatal(err)
	}
	if err := lockStateFile(lock); err != nil {
		t.Fatal(err)
	}
	finishInterruptedExchange()
	if len(box.recoveries(t)) != 1 {
		t.Fatal("the folder of a watched exchange is gone")
	}
	lock.Close()
	finishInterruptedExchange()
	if len(box.recoveries(t)) != 0 {
		t.Error("the folder stays")
	}
}

// Such a folder can hold the only copy of the old version.
func TestTheStartLeavesFoldersWithoutARecordAlone(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	dir := filepath.Join(box.agent, "npm", recoveryPrefix+"1")
	if err := errors.Join(os.Mkdir(dir, 0o700), os.WriteFile(filepath.Join(dir, "program"), []byte("old"), 0o755)); err != nil {
		t.Fatal(err)
	}
	finishInterruptedExchange()
	if !fileExists(filepath.Join(dir, "program")) {
		t.Error("the old program is gone")
	}
}

func TestRefuseUpdate(t *testing.T) {
	path := filepath.Join(t.TempDir(), "refused.json")
	for _, version := range []string{"v1", "v2"} {
		if err := server.RefuseUpdate(path, version, time.Now()); err != nil {
			t.Fatal(err)
		}
	}
	var refused map[string]time.Time
	if err := readJSON(path, &refused); err != nil || len(refused) != 2 {
		t.Errorf("refused are %v, %v", refused, err)
	}
}
