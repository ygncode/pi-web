//go:build !windows

package app

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/server"
)

const oldPID, newPID = 100, 200

// fakeService stands in for systemd, and for the pi-web that it runs.
type fakeService struct {
	mu         sync.Mutex
	pid        int
	calls      []string
	restartErr error
	stopErr    error
	// onRestart runs at a restart, onAsk each time that somebody asks for the process.
	onRestart func(ctx context.Context)
	onStart   func()
	onAsk     func()
}

func (s *fakeService) call(name string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.calls = append(s.calls, name)
}

func (s *fakeService) called() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	return strings.Join(s.calls, " ")
}

func (s *fakeService) set(pid int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.pid = pid
}

type watched struct {
	updateBox
	update  *preparedUpdate
	watcher watcher
	service *fakeService
	before  map[string]string
	done    chan error
	stateMu sync.Mutex
	lock    *os.File
}

func newWatched(t *testing.T) *watched {
	t.Helper()
	w := &watched{updateBox: newUpdateBox(t, "npm:@ygncode/pi-web@beta"), done: make(chan error, 1), service: &fakeService{pid: oldPID}}
	w.before = w.state(t)
	w.update = w.prepare(t)
	s := w.service
	w.watcher = watcher{
		watchPlan: watchPlan{
			GOOS: "linux", Service: "test.service", PID: oldPID,
			StatePath: filepath.Join(w.home, "state.json"), Refused: filepath.Join(w.home, "refused.json"),
		},
		restart: func(ctx context.Context) error {
			s.call("restart")
			if s.onRestart != nil {
				s.onRestart(ctx)
			}
			return s.restartErr
		},
		stop: func(context.Context) error {
			s.call("stop")
			if s.stopErr == nil {
				s.set(0)
			}
			return s.stopErr
		},
		start: func(context.Context) error {
			s.call("start")
			if s.onStart != nil {
				s.onStart()
			}
			return nil
		},
		mainPID: func() (int, error) {
			if s.onAsk != nil {
				s.onAsk()
			}
			s.mu.Lock()
			defer s.mu.Unlock()
			return s.pid, nil
		},
		limit: 400 * time.Millisecond, stopLimit: 300 * time.Millisecond, poll: 5 * time.Millisecond,
	}
	return w
}

func (w *watched) start(_, dir string) error {
	w.watcher.dir = dir
	go func() { w.done <- w.watcher.run() }()
	return nil
}

func yes(string) error { return nil }

// run lets the service end pi-web once the watcher is done.
func (w *watched) run(t *testing.T) (watcherErr error) {
	t.Helper()
	ctx, cancel := context.WithCancel(t.Context())
	finished := make(chan error, 1)
	go func() { finished <- w.update.exchangeWatched(ctx, w.watcher.watchPlan, w.start, yes) }()
	err := <-w.done
	cancel()
	<-finished
	return err
}

func (w *watched) writesState(t *testing.T, pid int, version string) {
	w.stateMu.Lock()
	defer w.stateMu.Unlock()
	content, _ := json.Marshal(readyNote{PID: pid, Version: version})
	file, err := os.Create(w.watcher.StatePath)
	if err != nil {
		t.Error(err)
		return
	}
	_, _ = file.Write(content)
	if err := lockStateFile(file); err != nil {
		t.Error(err)
	}
	w.lock = file
	t.Cleanup(func() { file.Close() })
}

func (w *watched) saysReady(t *testing.T, pid int, version string) {
	if err := writeJSONWhole(filepath.Join(w.watcher.dir, readyName), readyNote{PID: pid, Version: version}); err != nil {
		t.Error(err)
	}
}

func (b updateBox) versions(t *testing.T) string {
	t.Helper()
	return programVersion(t.Context(), b.program) + " " + packageVersion(filepath.Join(b.agent, "npm"), b.name)
}

func (b updateBox) nothingLeft(t *testing.T) {
	t.Helper()
	for file := range b.state(t) {
		if strings.Contains(file, ".pi-web-") {
			t.Errorf("left over: %s", file)
		}
	}
}

func TestAWatchedUpdateThatWorks(t *testing.T) {
	w := newWatched(t)
	w.service.onRestart = func(context.Context) {
		w.service.set(newPID)
		w.writesState(t, newPID, "v1.2.3")
		w.saysReady(t, newPID, "v1.2.3")
	}
	if err := w.run(t); err != nil {
		t.Fatal(err)
	}
	if got, calls := w.versions(t), w.service.called(); got != "v1.2.3 1.2.3" || calls != "restart" {
		t.Errorf("versions %s after %s", got, calls)
	}
	w.nothingLeft(t)
	if fileExists(w.watcher.Refused) {
		t.Error("a version that works was refused")
	}
}

func TestAWatchedUpdateGoesBackWhenTheNewVersionIsNotReady(t *testing.T) {
	for name, after := range map[string]func(t *testing.T, w *watched){
		"it ends at once":    func(_ *testing.T, w *watched) { w.service.set(0) },
		"it hangs":           func(_ *testing.T, w *watched) { w.service.set(newPID) },
		"it does not say so": func(t *testing.T, w *watched) { w.service.set(newPID); w.writesState(t, newPID, "v1.2.3") },
		"another version says so": func(t *testing.T, w *watched) {
			w.service.set(newPID)
			w.writesState(t, newPID, "v1.2.2")
			w.saysReady(t, newPID, "v1.2.2")
		},
		"another process says so": func(t *testing.T, w *watched) {
			w.service.set(newPID)
			w.writesState(t, 300, "v1.2.3")
			w.saysReady(t, 300, "v1.2.3")
		},
		"it lost the state file": func(t *testing.T, w *watched) {
			w.service.set(newPID)
			w.writesState(t, newPID, "v1.2.3")
			w.lock.Close()
			w.saysReady(t, newPID, "v1.2.3")
		},
		"it ends while it is asked": func(t *testing.T, w *watched) {
			w.service.set(newPID)
			w.writesState(t, newPID, "v1.2.3")
			w.service.onAsk = func() { w.service.set(0) }
			w.saysReady(t, newPID, "v1.2.3")
		},
	} {
		t.Run(name, func(t *testing.T) {
			w := newWatched(t)
			w.service.onRestart = func(context.Context) {
				if got := w.versions(t); got != "v1.2.3 1.2.3" {
					t.Errorf("restarted with %s", got)
				}
				after(t, w)
			}
			w.service.onStart = func() {
				// The old version is complete, and knows why, before it starts.
				w.isAsBefore(t, w.before)
				if refused, _ := os.ReadFile(w.watcher.Refused); !strings.Contains(string(refused), "1.2.3") {
					t.Errorf("refused are %s", refused)
				}
			}
			if err := w.run(t); err == nil || !strings.Contains(err.Error(), "did not start within") {
				t.Fatalf("err = %v", err)
			}
			if got := w.service.called(); got != "restart stop start" {
				t.Errorf("calls are %s", got)
			}
		})
	}
}

// The limit is for the restart too, and a restart that waits is taken back before
// anything changes.
func TestARestartThatHangsIsBounded(t *testing.T) {
	w := newWatched(t)
	w.service.onRestart = func(ctx context.Context) {
		select {
		case <-ctx.Done():
		case <-time.After(10 * time.Second):
			t.Error("the restart was not ended")
		}
	}
	w.service.onStart = func() { w.isAsBefore(t, w.before) }
	started := time.Now()
	if err := w.run(t); err == nil {
		t.Fatal("no error")
	}
	if took := time.Since(started); took > 5*time.Second {
		t.Errorf("took %v", took)
	}
	if got := w.service.called(); got != "restart stop start" {
		t.Errorf("calls are %s", got)
	}
	if fileExists(w.watcher.Refused) {
		t.Error("the version was refused, and it never ran")
	}
}

func TestARestartThatIsRefusedGoesBack(t *testing.T) {
	w := newWatched(t)
	w.service.restartErr = errors.New("no systemd")
	err := w.update.exchangeWatched(t.Context(), w.watcher.watchPlan, w.start, yes)
	if err == nil || !strings.Contains(err.Error(), "the old version is back in place") {
		t.Fatalf("err = %v", err)
	}
	if err := <-w.done; err == nil || !strings.Contains(err.Error(), "no systemd") {
		t.Errorf("the watcher says %v", err)
	}
	w.isAsBefore(t, w.before)
	if got := w.service.called(); got != "restart" || fileExists(w.watcher.Refused) {
		t.Errorf("calls are %s", got)
	}
}

func TestNothingChangesUnderAPiWebThatCannotBeStopped(t *testing.T) {
	w := newWatched(t)
	w.service.onRestart = func(context.Context) { w.service.set(newPID) }
	w.service.stopErr = errors.New("no answer")
	if err := w.run(t); err == nil || !strings.Contains(err.Error(), "nothing was changed") {
		t.Fatalf("err = %v", err)
	}
	if got := w.versions(t); got != "v1.2.3 1.2.3" || w.service.called() != "restart stop" {
		t.Errorf("versions %s after %s", got, w.service.called())
	}
	// It comes up after all, and makes the update final.
	if restart, err := recoverExchanges("v1.2.3", 0); restart || err != nil {
		t.Fatal(restart, err)
	}
	if err := finishOne(w.watcher.dir, "v1.2.3"); err != nil {
		t.Fatal(err)
	}
	w.nothingLeft(t)
}

// launchctl bootout can say "Operation now in progress" while the service still ends.
func TestAStopThatReportsAnErrorIsWaitedFor(t *testing.T) {
	w := newWatched(t)
	w.service.onRestart = func(context.Context) { w.service.set(newPID) }
	w.service.stopErr = errors.New("Boot-out failed: 36: Operation now in progress")
	stop := w.watcher.stop
	w.watcher.stop = func(ctx context.Context) error {
		time.AfterFunc(60*time.Millisecond, func() { w.service.set(0) })
		return stop(ctx)
	}
	w.service.onStart = func() { w.isAsBefore(t, w.before) }
	if err := w.run(t); err == nil || !strings.Contains(err.Error(), "did not start within") {
		t.Fatalf("err = %v", err)
	}
	if got := w.service.called(); got != "restart stop start" {
		t.Errorf("calls are %s", got)
	}
}

// pi or the user can write its settings while the new version is tried.
func TestGoingBackTakesOutOnlyWhatTheUpdateAdded(t *testing.T) {
	change := func(t *testing.T, path, from, to string) {
		t.Helper()
		content, err := os.ReadFile(path)
		if err != nil || !strings.Contains(string(content), from) {
			t.Fatalf("%s has no %q: %s, %v", path, from, content, err)
		}
		if err := os.WriteFile(path, []byte(strings.Replace(string(content), from, to, 1)), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	for _, cutOff := range []bool{false, true} {
		t.Run(fmt.Sprintf("the first package, cut off=%v", cutOff), func(t *testing.T) {
			box := newUpdateBox(t, "")
			update := box.prepare(t)
			if err := errors.Join(update.begin(), update.commit()); err != nil {
				t.Fatal(err)
			}
			change(t, filepath.Join(box.agent, "settings.json"), "{", `{"defaultModel":"m",`)
			change(t, filepath.Join(box.agent, "npm", "package.json"), "{", `{"mine":1,`)
			if cutOff {
				update.record.atStep = func(at string) {
					if at == "settings.json" {
						panic(cut{})
					}
				}
				box.cutOff(t, update, func() { _, _ = update.record.goBack(update.dir, errors.New("not ready")) })
				if _, err := recoverExchanges("v1.2.2", 0); err != nil {
					t.Fatal(err)
				}
			} else if restored, err := update.record.goBack(update.dir, errors.New("not ready")); !restored || err.Error() != "not ready" {
				t.Fatal(restored, err)
			}
			after := box.state(t)
			for file, mine := range map[string]string{"settings.json": `"defaultModel": "m"`, "npm/package.json": `"mine": 1`} {
				if !strings.Contains(after[file], mine) || strings.Contains(after[file], "@ygncode/pi-web") {
					t.Errorf("%s is %s", file, after[file])
				}
			}
			if !strings.Contains(after["settings.json"], `"theme": "x"`) || after[box.packageJSON()] != "" {
				t.Errorf("settings %s, package %s", after["settings.json"], after[box.packageJSON()])
			}
			box.nothingLeft(t)
		})
	}
	t.Run("a package from before", func(t *testing.T) {
		box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
		update := box.prepare(t)
		if err := errors.Join(update.begin(), update.commit()); err != nil {
			t.Fatal(err)
		}
		change(t, filepath.Join(box.agent, "npm", "package.json"), "{", `{"mine":1,`)
		if restored, err := update.record.goBack(update.dir, errors.New("not ready")); !restored || err.Error() != "not ready" {
			t.Fatal(restored, err)
		}
		if got := box.state(t)["npm/package.json"]; !strings.Contains(got, `"mine": 1`) || !strings.Contains(got, "^1.2.2") {
			t.Errorf("package.json is %s", got)
		}
	})
	t.Run("another entry of the user stays", func(t *testing.T) {
		box := newUpdateBox(t, "")
		update := box.prepare(t)
		if err := errors.Join(update.begin(), update.commit()); err != nil {
			t.Fatal(err)
		}
		change(t, filepath.Join(box.agent, "settings.json"), "@beta", "@1.0.0")
		restored, err := update.record.goBack(update.dir, errors.New("not ready"))
		if !restored || !errors.Is(err, server.ErrGoingBackFailed) || !strings.Contains(err.Error(), "@1.0.0") {
			t.Fatal(restored, err)
		}
		if got := box.state(t)["settings.json"]; !strings.Contains(got, "@1.0.0") {
			t.Errorf("settings are %s", got)
		}
	})
}

func TestNothingStartsWhenGoingBackFailed(t *testing.T) {
	w := newWatched(t)
	w.service.onRestart = func(context.Context) {
		w.service.set(0)
		if err := os.WriteFile(w.program, []byte("an edit"), 0o755); err != nil {
			t.Error(err)
		}
	}
	err := w.run(t)
	if !errors.Is(err, server.ErrGoingBackFailed) || !strings.Contains(err.Error(), "was not started") {
		t.Fatalf("err = %v", err)
	}
	if got := w.service.called(); got != "restart stop" {
		t.Errorf("calls are %s", got)
	}
	if fileExists(w.watcher.Refused) {
		t.Error("it says that the old version is back")
	}
	if got, _ := os.ReadFile(w.program); string(got) != "an edit" {
		t.Errorf("the edit is %q", got)
	}
}

// A damaged list of refused versions must not get in the way of going back.
func TestADamagedListOfRefusedVersions(t *testing.T) {
	for _, content := range []string{"null", "[]", "{", ""} {
		w := newWatched(t)
		if err := os.WriteFile(w.watcher.Refused, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
		w.service.onRestart = func(context.Context) { w.service.set(0) }
		if err := w.run(t); err == nil {
			t.Fatal("no error")
		}
		w.isAsBefore(t, w.before)
		var refused map[string]time.Time
		if err := readJSON(w.watcher.Refused, &refused); err != nil || len(refused) != 1 {
			t.Errorf("%q became %v, %v", content, refused, err)
		}
	}
	// It cannot be written: the old version starts all the same.
	w := newWatched(t)
	w.watcher.Refused = filepath.Join(w.home, "missing", "refused.json")
	w.service.onRestart = func(context.Context) { w.service.set(0) }
	if err := w.run(t); err == nil || !strings.Contains(err.Error(), "missing") {
		t.Fatalf("err = %v", err)
	}
	w.isAsBefore(t, w.before)
	if got := w.service.called(); got != "restart stop start" {
		t.Errorf("calls are %s", got)
	}
}

// watcherThatEnds is there when pi-web looks for it, and gone at the restart.
func (w *watched) watcherThatEnds(t *testing.T, begins bool) (start func(string, string) error, agreed func(string) error) {
	var lock *os.File
	start = func(_, dir string) (err error) {
		w.watcher.dir = dir
		if lock, err = os.Create(filepath.Join(dir, watchingName)); err != nil {
			return err
		}
		return lockStateFile(lock)
	}
	return start, func(string) error {
		if begins {
			if err := os.WriteFile(filepath.Join(w.watcher.dir, restartingName), nil, 0o600); err != nil {
				t.Error(err)
			}
		}
		return lock.Close()
	}
}

func TestPiWebGoesBackWhenTheWatcherIsGone(t *testing.T) {
	w := newWatched(t)
	start, agreed := w.watcherThatEnds(t, false)
	err := w.update.exchangeWatched(t.Context(), w.watcher.watchPlan, start, agreed)
	if err == nil || errors.Is(err, server.ErrUpdatePending) || errors.Is(err, server.ErrGoingBackFailed) {
		t.Fatalf("err = %v", err)
	}
	w.isAsBefore(t, w.before)
}

func TestPiWebDoesNotTouchARestartThatIsOnItsWay(t *testing.T) {
	w := newWatched(t)
	start, agreed := w.watcherThatEnds(t, true)
	err := w.update.exchangeWatched(t.Context(), w.watcher.watchPlan, start, agreed)
	if !errors.Is(err, server.ErrUpdatePending) || !strings.Contains(err.Error(), w.watcher.dir) {
		t.Fatalf("err = %v", err)
	}
	if got := w.versions(t); got != "v1.2.3 1.2.3" {
		t.Errorf("versions %s", got)
	}
	// The new version starts, and does what the watcher would have done.
	if restart, err := recoverExchanges("v1.2.3", 0); restart || err != nil {
		t.Fatal(restart, err)
	}
	if err := finishOne(w.watcher.dir, "v1.2.3"); err != nil {
		t.Fatal(err)
	}
	w.nothingLeft(t)
	if got := w.versions(t); got != "v1.2.3 1.2.3" {
		t.Errorf("versions %s", got)
	}
}

func TestAWatchedUpdateThatIsNotAgreedGoesBack(t *testing.T) {
	w := newWatched(t)
	err := w.update.exchangeWatched(t.Context(), w.watcher.watchPlan, w.start, func(version string) error {
		return errors.New("a session started before " + version)
	})
	if err == nil || err.Error() != "a session started before v1.2.3" {
		t.Fatalf("err = %v", err)
	}
	if err := <-w.done; err != nil {
		t.Fatal(err)
	}
	w.isAsBefore(t, w.before)
	if got := w.service.called(); got != "" {
		t.Errorf("calls are %s", got)
	}
}

func TestNothingChangesWithoutAWatcher(t *testing.T) {
	w := newWatched(t)
	err := w.update.exchangeWatched(t.Context(), w.watcher.watchPlan, func(string, string) error { return errors.New("no systemd-run") }, yes)
	if err == nil || !strings.Contains(err.Error(), "no systemd-run") {
		t.Fatalf("err = %v", err)
	}
	w.isAsBefore(t, w.before)
}

type cut struct{}

// cutOff runs what ends in the middle, as when pi-web is killed or the computer goes
// off, and gives back its claim.
func (b updateBox) cutOff(t *testing.T, update *preparedUpdate, run func()) {
	t.Helper()
	func() {
		defer func() {
			if _, ok := recover().(cut); !ok {
				t.Error("it was not cut off")
			}
		}()
		run()
	}()
	update.release()
	// pi's lock is left too. It is old by the time somebody looks.
	old := time.Now().Add(-time.Minute)
	if err := os.Chtimes(filepath.Join(b.agent, "settings.json.lock"), old, old); err != nil && !os.IsNotExist(err) {
		t.Fatal(err)
	}
}

// installed123 makes program 1.2.3 the installed one, so that an update only repairs
// the package. Old and new program then have the same bytes.
func (b updateBox) installed123(t *testing.T) {
	t.Helper()
	if err := os.WriteFile(b.program, []byte("#!/bin/sh\necho v1.2.3\n"), 0o755); err != nil {
		t.Fatal(err)
	}
}

// The old pi-web can end at every step, with and without a watcher, also when only
// the package changes.
func TestAnExchangeThatIsCutOff(t *testing.T) {
	for _, repair := range []bool{false, true} {
		for _, watching := range []bool{false, true} {
			for _, source := range []string{"npm:@ygncode/pi-web@beta", ""} {
				for _, step := range exchangeSteps(source) {
					t.Run(fmt.Sprintf("%s repair=%v watched=%v %s", step, repair, watching, source), func(t *testing.T) {
						box := newUpdateBox(t, source)
						if repair {
							box.installed123(t)
						}
						before := box.state(t)
						update := box.prepare(t)
						update.atStep = func(at string) error {
							if at == step {
								panic(cut{})
							}
							return nil
						}
						box.cutOff(t, update, func() {
							if err := update.begin(); err != nil {
								t.Fatal(err)
							}
							_ = update.commit()
						})
						// What systemd starts now.
						version := programVersion(t.Context(), box.program)
						isNew := update.record.programSide() == sideNew
						wantRestart := isNew
						if watching {
							wantRestart = false
							s := &fakeService{}
							w := watcher{
								dir: update.dir, limit: time.Second, stopLimit: time.Second, poll: time.Millisecond,
								stop:    func(context.Context) error { s.call("stop"); return nil },
								start:   func(context.Context) error { box.isAsBefore(t, before); s.call("start"); return nil },
								mainPID: func() (int, error) { return 0, nil },
							}
							if err := w.run(); err == nil || s.called() != "stop start" {
								t.Errorf("%v after %s", err, s.called())
							}
						}
						restart, err := recoverExchanges(version, 0)
						if err != nil || restart != wantRestart {
							t.Errorf("restart = %v, %v", restart, err)
						}
						box.isAsBefore(t, before)
					})
				}
			}
		}
	}
}

// Going back can be cut off too, also more than once.
func TestGoingBackThatIsCutOff(t *testing.T) {
	for _, repair := range []bool{false, true} {
		for _, source := range []string{"npm:@ygncode/pi-web@beta", ""} {
			for _, step := range exchangeSteps(source)[1:] {
				t.Run(fmt.Sprintf("%s repair=%v %s", step, repair, source), func(t *testing.T) {
					box := newUpdateBox(t, source)
					if repair {
						box.installed123(t)
					}
					before := box.state(t)
					update := box.prepare(t)
					if err := errors.Join(update.begin(), update.commit()); err != nil {
						t.Fatal(err)
					}
					for range 2 {
						record, err := readRecord(update.dir)
						if err != nil {
							t.Fatal(err)
						}
						record.atStep = func(at string) {
							if at == step {
								panic(cut{})
							}
						}
						box.cutOff(t, update, func() { _, _ = record.goBack(update.dir, errors.New("first try")) })
					}
					if _, err := recoverExchanges("v1.2.2", 0); err != nil {
						t.Fatal(err)
					}
					box.isAsBefore(t, before)
				})
			}
		}
	}
}

func TestACompleteUpdateIsFinishedByTheNewVersion(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	if err := errors.Join(update.begin(), update.commit()); err != nil {
		t.Fatal(err)
	}
	update.release()
	if restart, err := recoverExchanges("v1.2.3", 0); restart || err != nil {
		t.Fatal(restart, err)
	}
	if len(box.recoveries(t)) != 1 {
		t.Fatal("the old version was deleted before the new one serves")
	}

	isFinal := func() bool {
		ctx, cancel := context.WithTimeout(t.Context(), 200*time.Millisecond)
		defer cancel()
		waitUntilFinal(ctx, "v1.2.3")
		return ctx.Err() == nil
	}
	if isFinal() {
		t.Error("final before it serves")
	}
	kept := filepath.Join(box.recoveries(t)[0], keptName)
	if err := os.WriteFile(kept, nil, 0o600); err != nil {
		t.Fatal(err)
	}
	if !isFinal() {
		t.Error("waits for files that somebody has to look at")
	}
	if err := os.Remove(kept); err != nil {
		t.Fatal(err)
	}

	// A version that the watcher may still take back starts no pi.
	held, released := false, false
	hold := func() func() { held = true; return func() { released = true } }
	final := holdUntilFinal("v1.2.3", hold)
	if final(false); !held || released {
		t.Errorf("held %v, released %v by a version that does not answer", held, released)
	}

	check := newSelfCheck(http.NotFoundHandler())
	served := httptest.NewServer(check)
	defer served.Close()
	isReady := finishCommitted(check, served.Listener.Addr(), "v1.2.3")
	if final(isReady); !isReady || !released {
		t.Errorf("ready %v, released %v", isReady, released)
	}
	waitUntilFinal(t.Context(), "v1.2.3")
	held = false
	holdUntilFinal("v1.2.3", hold)(true)
	if held {
		t.Error("held without an update")
	}
	box.nothingLeft(t)
	if got := box.versions(t); got != "v1.2.3 1.2.3" {
		t.Errorf("versions %s", got)
	}
}

func TestACompleteUpdateThatSomebodyChangedIsKept(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	if err := errors.Join(update.begin(), update.commit()); err != nil {
		t.Fatal(err)
	}
	update.release()
	folder := packageFolder(filepath.Join(box.agent, "npm"), box.name)
	if err := errors.Join(os.RemoveAll(folder), os.Mkdir(folder, 0o755), os.WriteFile(filepath.Join(folder, "package.json"), []byte(`{"version":"1.1.0"}`), 0o644)); err != nil {
		t.Fatal(err)
	}
	if err := finishOne(update.dir, "v1.2.3"); err == nil {
		t.Fatal("no error")
	}
	if got := packageVersion(filepath.Join(update.dir, "packages"), box.name); got != "1.2.2" {
		t.Errorf("the kept package is %q", got)
	}
	// Program and package do not belong together: pi-web says so, and does no work.
	if _, err := recoverExchanges("v1.2.3", 0); err == nil || !strings.Contains(err.Error(), "v1.1.0") {
		t.Errorf("err = %v", err)
	}
}

func TestTheStartWaitsForWhoeverHasTheClaim(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	before := box.state(t)
	update := box.prepare(t)
	update.atStep = func(at string) error {
		if at == "package.json" {
			panic(cut{})
		}
		return nil
	}
	box.cutOff(t, update, func() { _ = errors.Join(update.begin(), update.commit()) })
	claim, err := claimFolder(update.dir)
	if err != nil || claim == nil {
		t.Fatal(claim, err)
	}
	during := box.state(t)
	delete(during, "npm/.gitignore")
	if _, err := recoverExchanges("v1.2.2", 50*time.Millisecond); err == nil {
		t.Error("nothing says that program and package do not belong together")
	}
	box.isAsBefore(t, during)
	claim.Close()
	if _, err := recoverExchanges("v1.2.2", 0); err != nil {
		t.Fatal(err)
	}
	box.isAsBefore(t, before)
}

// Such a folder can have the only copy of the old version.
func TestTheStartLeavesFoldersItDoesNotUnderstandAlone(t *testing.T) {
	for name, record := range map[string]string{"none": "", "damaged": "{", "empty": "{}", "null": "null"} {
		t.Run(name, func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
			dir := filepath.Join(box.agent, "npm", recoveryPrefix+"1")
			if err := errors.Join(os.Mkdir(dir, 0o700), os.WriteFile(filepath.Join(dir, "program"), []byte("old"), 0o755)); err != nil {
				t.Fatal(err)
			}
			if record != "" {
				if err := os.WriteFile(filepath.Join(dir, recordName), []byte(record), 0o600); err != nil {
					t.Fatal(err)
				}
			}
			if _, err := recoverExchanges("v1.2.2", 0); err != nil {
				t.Error(err) // program and package belong together
			}
			if !fileExists(filepath.Join(dir, "program")) {
				t.Error("the old program is gone")
			}
		})
	}
}

// The link itself counts, not whether it leads anywhere.
func TestALinkedProgramIsKeptWhenItsTargetIsGone(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	if err := errors.Join(os.Rename(box.program, box.program+"-real"), os.Symlink("pi-web-real", box.program)); err != nil {
		t.Fatal(err)
	}
	update := box.prepare(t)
	update.atStep = func(step string) error {
		if step != "program" {
			return nil
		}
		return errors.Join(os.Remove(box.program+"-real"), os.WriteFile(box.program, []byte("an edit"), 0o755), errors.New("broken here"))
	}
	err := update.exchange()
	if !errors.Is(err, server.ErrGoingBackFailed) || !strings.Contains(err.Error(), update.record.StagedProgram) {
		t.Fatalf("err = %v", err)
	}
	if target, err := os.Readlink(update.record.StagedProgram); err != nil || target != "pi-web-real" {
		t.Errorf("the kept program is a link to %q, %v", target, err)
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
	update.release()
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
	if restored, err := update.record.goBack(update.dir, errors.New("killed")); !restored || err.Error() != "killed" {
		t.Fatal(restored, err)
	}
	box.isAsBefore(t, before)
}

func TestSelfCheck(t *testing.T) {
	check := newSelfCheck(http.NotFoundHandler())
	own := httptest.NewServer(check)
	defer own.Close()
	if !check.answers(own.Listener.Addr()) {
		t.Error("does not find itself")
	}
	for name, handler := range map[string]http.HandlerFunc{
		"yes to everything": func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusOK) },
		"sends elsewhere": func(w http.ResponseWriter, r *http.Request) {
			http.Redirect(w, r, own.URL+r.URL.Path, http.StatusFound)
		},
		"another pi-web": newSelfCheck(http.NotFoundHandler()).ServeHTTP,
	} {
		other := httptest.NewServer(handler)
		if check.answers(other.Listener.Addr()) {
			t.Errorf("%s: takes another program for itself", name)
		}
		other.Close()
	}
	if check.answers(&net.TCPAddr{IP: net.IPv4(127, 0, 0, 1), Port: 1}) {
		t.Error("nobody answers")
	}
}

func TestQueryServicePID(t *testing.T) {
	fakeServices(t, map[string]int{"a": testPID})
	for goos, missing := range map[string]string{"linux": "b", "darwin": "b"} {
		if pid, err := queryServicePID(t.Context(), goos, "a"); pid != testPID || err != nil {
			t.Errorf("%s: %d, %v", goos, pid, err)
		}
		if pid, err := queryServicePID(t.Context(), goos, missing); pid != 0 || err != nil {
			t.Errorf("%s without the service: %d, %v", goos, pid, err)
		}
	}
	t.Setenv("PATH", t.TempDir())
	for _, goos := range []string{"linux", "darwin"} {
		if _, err := queryServicePID(t.Context(), goos, "a"); err == nil {
			t.Errorf("%s: no manager is not the same as nothing runs", goos)
		}
	}
}

// The watcher went back, kept the folder and still has the claim, or keeps it only
// while the old version already waits for the claim.
func TestAKeptFolderStaysAlsoWhenItIsStillClaimed(t *testing.T) {
	for _, keptLater := range []bool{false, true} {
		t.Run(fmt.Sprintf("kept later=%v", keptLater), func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
			update := box.prepare(t)
			if err := errors.Join(update.begin(), update.commit()); err != nil {
				t.Fatal(err)
			}
			if err := update.record.setPhase(update.dir, phaseUndoing); err != nil {
				t.Fatal(err)
			}
			why := errors.New("somebody has to look")
			if !keptLater {
				_ = keep(update.dir, why)
			}
			time.AfterFunc(200*time.Millisecond, func() {
				if keptLater {
					_ = keep(update.dir, why)
				}
				update.release()
			})
			before := box.state(t)[box.packageJSON()]
			_, _ = recoverExchanges("v1.2.2", 5*time.Second)
			if len(box.recoveries(t)) != 1 || box.state(t)[box.packageJSON()] != before {
				t.Errorf("%d folders, package %s", len(box.recoveries(t)), box.state(t)[box.packageJSON()])
			}
			time.Sleep(300 * time.Millisecond) // the claim is given back before the folder goes
		})
	}
}

// What was cut off belongs to the package in its record, whatever pi's settings and
// folders say by the next start.
func TestAnInterruptedUpdateOfPiRemoteBesidePiWeb(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-remote@beta")
	const webFile = "npm/node_modules/@ygncode/pi-web/package.json"
	update := box.prepare(t)
	box.write(t, webFile, `{"version":"1.1.1"}`)
	if err := update.begin(); err != nil {
		t.Fatal(err)
	}
	if err := update.killAt("program"); err != nil {
		t.Fatal(err)
	}
	update.release()
	box.write(t, "settings.json", `{"packages":["npm:@ygncode/pi-remote@beta","npm:@ygncode/pi-web@beta"]}`)
	if _, err := recoverExchanges("v1.2.2", 0); err != nil {
		t.Fatal(err)
	}
	after := box.state(t)
	if got := box.versions(t); got != "v1.2.2 1.2.2" {
		t.Errorf("program and pi-remote are %s", got)
	}
	if after[webFile] != `{"version":"1.1.1"}` || !strings.Contains(after["settings.json"], "pi-web@beta") {
		t.Errorf("pi-web is %s, settings %s", after[webFile], after["settings.json"])
	}
	box.nothingLeft(t)
}

func TestThePackageOfARecord(t *testing.T) {
	for name, want := range map[string]string{
		"":                   "@ygncode/pi-web", // of a pi-web that knew only one
		"@ygncode/pi-web":    "@ygncode/pi-web",
		"@ygncode/pi-remote": "@ygncode/pi-remote",
		"@ygncode/other":     "",
		"../../../../bin":    "",
	} {
		box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
		dir := filepath.Join(box.agent, "npm", recoveryPrefix+"1")
		if err := os.Mkdir(dir, 0o700); err != nil {
			t.Fatal(err)
		}
		record := exchangeRecord{Package: name, Phase: phaseChanging, Program: box.program, NpmRoot: "x", NewProgram: 1}
		if err := writeJSONWhole(filepath.Join(dir, recordName), record); err != nil {
			t.Fatal(err)
		}
		got, err := readRecord(dir)
		if want == "" {
			if err == nil || !needsPerson(dir) {
				t.Errorf("%q: err = %v, needs a person: %v", name, err, needsPerson(dir))
			}
		} else if err != nil || got.Package != want {
			t.Errorf("%q: %q, %v", name, got.Package, err)
		}
	}
}

func TestAPinnedOrDeniedPackageIsAProblemForTheWebsite(t *testing.T) {
	if runtime.GOOS != "linux" {
		t.Skip("the stand-in is for systemctl")
	}
	for _, name := range []string{"@ygncode/pi-web", "@ygncode/pi-remote"} {
		for problem, source := range map[string]string{"": "@beta", "pinned": "@1.2.2", "installer_denied": "@beta"} {
			box := newPackageBox(t, "npm:"+name+source)
			systemctl := filepath.Join(filepath.Dir(box.log), "path", "systemctl")
			if err := os.WriteFile(systemctl, fmt.Appendf(nil, "#!/bin/sh\necho %d\n", os.Getpid()), 0o755); err != nil {
				t.Fatal(err)
			}
			if problem == "installer_denied" {
				box.write(t, "npm/package.json", `{"allowScripts":{"`+name+`":false}}`)
			}
			if got := watchedUpdateProblem(); got != problem {
				t.Errorf("%s%s: %q, want %q", name, source, got, problem)
			}
		}
	}
}
