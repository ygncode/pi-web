package server

import (
	"context"
	"encoding/json"
	"errors"
	"maps"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/control"
	"pi-web/internal/updater"
	"pi-web/internal/workers"
)

// selfUpdateBox is a pi-web whose updates are watched, with a stand-in for the app.
type selfUpdateBox struct {
	*updateHub
	mu       sync.Mutex
	running  []string
	problem  string
	installs int
	// onInstall runs before the server is asked whether the restart is all right.
	onInstall func()
	version   string // what npm gives
}

func newSelfUpdateBox(t *testing.T, change func(*Deps)) *selfUpdateBox {
	t.Helper()
	box := &selfUpdateBox{version: newRelease}
	box.updateHub = newUpdateHub(t, func(d *Deps) {
		d.CanRestart = func() (bool, error) { return true, nil }
		d.CanInstallWatched = func() bool { return true }
		d.WatchedUpdateProblem = func() string { box.mu.Lock(); defer box.mu.Unlock(); return box.problem }
		d.ChatSender = runningSender{&fakeSender{}, func() []string { box.mu.Lock(); defer box.mu.Unlock(); return box.running }}
		d.InstallWatched = func(_ context.Context, _ SettledRelease, agreed func(string) error) error {
			box.mu.Lock()
			box.installs++
			hook := box.onInstall
			box.mu.Unlock()
			if hook != nil {
				hook()
			}
			if err := agreed(box.version); err != nil {
				return err
			}
			return errors.New("npm says /home/me/secret is full")
		}
		if change != nil {
			change(d)
		}
	}, map[string]string{"pirc": newUpdatableRemote().start(t)})
	box.websiteUpdates.poll, box.websiteUpdates.settle = time.Millisecond, 10*time.Millisecond
	return box
}

func (b *selfUpdateBox) runs(ids ...string) {
	b.mu.Lock()
	defer b.mu.Unlock()
	b.running = ids
}

func (b *selfUpdateBox) installed() int {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.installs
}

func (b *selfUpdateBox) ask(t *testing.T, method, body string) (int, map[string]any) {
	t.Helper()
	r := httptest.NewRequest(method, "/api/self-update", strings.NewReader(body))
	w := httptest.NewRecorder()
	b.mux.ServeHTTP(w, r.WithContext(auth.WithRemoteLine(r.Context(), "website:test")))
	var answer map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &answer); err != nil {
		t.Fatalf("%s: %d %q", method, w.Code, w.Body)
	}
	return w.Code, answer
}

func (b *selfUpdateBox) job(t *testing.T) (state, result string) {
	t.Helper()
	_, answer := b.ask(t, http.MethodGet, "")
	job, _ := answer["job"].(map[string]any)
	state, _ = job["state"].(string)
	result, _ = job["result"].(string)
	return state, result
}

func TestSelfUpdateIsOnlyForTheWebsite(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	for _, method := range []string{http.MethodGet, http.MethodPost, http.MethodDelete} {
		if code, _ := callHub(t, box.mux, method, "/api/self-update", `{"when":"now"}`); code != http.StatusForbidden {
			t.Errorf("%s with the token: %d", method, code)
		}
	}
	if box.installed() != 0 {
		t.Error("it installed something")
	}
}

func TestSelfUpdateTakesNoVersionAddressOrCommand(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	for _, body := range []string{
		``, `{}`, `null`, `[]`, `{"when":""}`, `{"when":"later"}`, `{"when":"now"}{}`, `{"when":"now"} x`,
		`{"when":"now","version":"0.0.1-beta.1"}`, `{"when":"now","url":"https://example.test"}`,
		`{"when":"now","channel":"latest"}`, `{"when":"now","command":"id"}`, `{"when":"now","machines":[{"id":"pirc"}]}`,
		`{"when":"idle","stopSessions":["a"]}`, `{"when":"idle","endTerminals":["a"]}`,
		`{"when":"now","stopSessions":["` + strings.Repeat("a", maxSelfUpdateRequest) + `"]}`,
	} {
		if code, _ := box.ask(t, http.MethodPost, body); code != http.StatusBadRequest {
			t.Errorf("%.60s: %d", body, code)
		}
	}
	r := httptest.NewRequest(http.MethodPost, "/api/self-update?version=1", strings.NewReader(`{"when":"now"}`))
	w := httptest.NewRecorder()
	box.mux.ServeHTTP(w, r.WithContext(auth.WithRemoteLine(r.Context(), "website:test")))
	if w.Code != http.StatusBadRequest {
		t.Errorf("with a query: %d", w.Code)
	}
	if box.installed() != 0 || box.machineUpdate.snapshot() != nil {
		t.Error("it started something")
	}
}

func TestSelfUpdateNow(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	_, before := box.ask(t, http.MethodGet, "")
	if before["version"] != oldRelease || before["latest"] != newRelease || before["hasUpdate"] != true || before["refused"] != nil || before["job"] != nil {
		t.Errorf("before: %v", before)
	}
	if code, answer := box.ask(t, http.MethodPost, `{"when":"now"}`); code != http.StatusAccepted || answer["refused"] != refusedBusy {
		t.Fatalf("%d %v", code, answer)
	}
	_, run := box.finish(t)
	if len(run.Machines) != 1 || run.Machines[0].ID != "" || box.installed() != 1 {
		t.Errorf("%+v", run)
	}
	_, after := box.ask(t, http.MethodGet, "")
	text, _ := json.Marshal(after)
	if state, result := box.job(t); state != updateDone || result != resultInstallFailed || strings.Contains(string(text), "secret") {
		t.Errorf("%s", text)
	}
}

// The website learns only what this test names.
func TestSelfUpdateAnswerHasNothingElse(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.runs("a.jsonl")
	// An update of other machines, started here.
	code, _ := box.begin(t, `{"machines":[{"id":"pirc"}]}`)
	if code != http.StatusAccepted {
		t.Fatal(code)
	}
	_, during := box.ask(t, http.MethodGet, "")
	box.finish(t)
	_, after := box.ask(t, http.MethodGet, "")
	for name, answer := range map[string]map[string]any{"during": during, "after": after} {
		text, _ := json.Marshal(answer)
		if answer["job"] != nil || strings.Contains(strings.ToLower(string(text)), "pirc") {
			t.Errorf("%s: %s", name, text)
		}
		keys := slices.Sorted(maps.Keys(answer))
		keys = slices.DeleteFunc(keys, func(key string) bool { return key == "refused" })
		if want := []string{"hasUpdate", "latest", "openTerminals", "runningSessions", "version"}; !slices.Equal(keys, want) {
			t.Errorf("%s has %v", name, keys)
		}
	}
	if during["refused"] != refusedBusy {
		t.Errorf("during: %v", during)
	}
}

func TestSelfUpdateNeedsAgreementForWhatRuns(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.runs("a.jsonl", "b.jsonl")
	if code, answer := box.ask(t, http.MethodPost, `{"when":"now","stopSessions":["a.jsonl"]}`); code != http.StatusConflict || answer["code"] != resultSessionsRunning {
		t.Fatalf("%d %v", code, answer)
	}
	if box.installed() != 0 {
		t.Fatal("it installed something")
	}
	if code, _ := box.ask(t, http.MethodPost, `{"when":"now","stopSessions":["a.jsonl","b.jsonl"]}`); code != http.StatusAccepted {
		t.Fatal(code)
	}
	box.finish(t)
	if box.installed() != 1 {
		t.Error("it was not installed")
	}
}

func TestSelfUpdateNamesTerminalsByHash(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", true)
	s.updater = updater.New(oldRelease, noPackage)
	own := startShell(t, srv)
	hash := terminalHash(own.ID)
	status := s.selfUpdateStatus()
	if !slices.Equal(status.OpenTerminals, []string{hash}) || strings.Contains(hash, own.ID) {
		t.Fatalf("%v for %s", status.OpenTerminals, own.ID)
	}
}

func TestSelfUpdateIsRefused(t *testing.T) {
	for name, tc := range map[string]struct {
		change  func(*Deps)
		prepare func(t *testing.T, box *selfUpdateBox)
		want    string
	}{
		"a reason of the app": {nil, func(_ *testing.T, box *selfUpdateBox) { box.problem = "pinned" }, "pinned"},
		"no way back":         {func(d *Deps) { d.InstallWatched = nil }, nil, refusedUnsupported},
		"did not start before": {nil, func(t *testing.T, box *selfUpdateBox) {
			if err := RefuseUpdate(RefusedUpdatesPath(box.deps.AgentDir), newRelease, time.Now().Add(-1000*time.Hour)); err != nil {
				t.Fatal(err)
			}
		}, refusedDidNotStart},
		"pi-web restarts": {nil, func(_ *testing.T, box *selfUpdateBox) { box.machineUpdate.beginRestart() }, refusedBusy},
	} {
		t.Run(name, func(t *testing.T) {
			box := newSelfUpdateBox(t, tc.change)
			if tc.prepare != nil {
				tc.prepare(t, box)
			}
			if _, answer := box.ask(t, http.MethodGet, ""); answer["refused"] != tc.want {
				t.Errorf("GET says %v", answer["refused"])
			}
			for _, when := range []string{"now", "idle"} {
				if code, answer := box.ask(t, http.MethodPost, `{"when":"`+when+`"}`); code != http.StatusConflict || answer["code"] != tc.want {
					t.Errorf("%s: %d %v", when, code, answer)
				}
			}
			if box.installed() != 0 {
				t.Error("it installed something")
			}
		})
	}
}

// npm can have a newer release by the time of the install, which was tried before.
func TestSelfUpdateGoesBackFromAReleaseThatDidNotStartBefore(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.version = "v9.9.9"
	if err := RefuseUpdate(RefusedUpdatesPath(box.deps.AgentDir), "9.9.9", time.Now()); err != nil {
		t.Fatal(err)
	}
	box.ask(t, http.MethodPost, `{"when":"now"}`)
	if _, run := box.finish(t); run.Machines[0].State != updateDone || !strings.Contains(run.Machines[0].Error, "did not start here before") {
		t.Errorf("%+v", run.Machines[0])
	}
}

// Without the way back the website gets no update, also not the older way.
func TestSelfUpdateNeverFallsBackToAnUncheckedInstall(t *testing.T) {
	box := newSelfUpdateBox(t, func(d *Deps) { d.CanInstallWatched = func() bool { return false } })
	box.ask(t, http.MethodPost, `{"when":"now"}`)
	if results, _ := box.finish(t); results[0] != "="+resultUnsupported || box.installed() != 0 {
		t.Errorf("results %v", results)
	}
}

func TestSelfUpdateThatCannotBeSavedIsNotCounted(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	good := box.machineUpdate.path
	// No folder can be made below a file, on any system and for any user.
	box.machineUpdate.path = filepath.Join(filepath.Dir(good), "machines.json", "machine-update.json")
	for range websiteStartsPerHour + 1 {
		if code, answer := box.ask(t, http.MethodPost, `{"when":"now"}`); code != http.StatusConflict || answer["code"] != refusedNotSaved {
			t.Errorf("%d %v", code, answer)
		}
	}
	box.ask(t, http.MethodPost, `{"when":"idle"}`)
	deadline := time.Now().Add(10 * time.Second)
	for state, result := box.job(t); state != updateDone || result != refusedNotSaved; state, result = box.job(t) {
		if time.Now().After(deadline) {
			t.Fatalf("the wait: %s %s", state, result)
		}
		time.Sleep(2 * time.Millisecond)
	}
	if box.installed() != 0 {
		t.Errorf("%d installs without a record", box.installed())
	}
	box.machineUpdate.path = good
	for i := range websiteStartsPerHour {
		if code, answer := box.ask(t, http.MethodPost, `{"when":"now"}`); code != http.StatusAccepted {
			t.Errorf("start %d: %d %v", i, code, answer)
		}
		box.finish(t)
	}
}

func TestSelfUpdateIsLimited(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	for i := range websiteStartsPerHour {
		if code, answer := box.ask(t, http.MethodPost, `{"when":"now"}`); code != http.StatusAccepted {
			t.Fatalf("start %d: %d %v", i, code, answer)
		}
		box.finish(t)
	}
	if code, answer := box.ask(t, http.MethodPost, `{"when":"now"}`); code != http.StatusConflict || answer["code"] != refusedTooOften {
		t.Errorf("%d %v", code, answer)
	}
	// Somebody here is not limited by that.
	box.begin(t, `{"machines":[{"id":""}]}`)
	box.finish(t)
	if box.installed() != websiteStartsPerHour+1 {
		t.Errorf("%d installs", box.installed())
	}
	box.websiteUpdates.mu.Lock()
	for i := range box.websiteUpdates.starts {
		box.websiteUpdates.starts[i] = time.Now().Add(-time.Hour)
	}
	box.websiteUpdates.mu.Unlock()
	if code, answer := box.ask(t, http.MethodPost, `{"when":"now"}`); code != http.StatusAccepted {
		t.Errorf("an hour later: %d %v", code, answer)
	}
	box.finish(t)
}

func TestTheWebsiteCannotMakeThisComputerAskNpmAllTheTime(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	asked := 0
	before := http.DefaultTransport
	http.DefaultTransport = countingTransport{before, func() { asked++ }}
	t.Cleanup(func() { http.DefaultTransport = before })
	for range 5 {
		box.ask(t, http.MethodGet, "")
	}
	if asked > 2 { // npm, and GitHub for the notes
		t.Errorf("%d requests", asked)
	}
}

type countingTransport struct {
	next  http.RoundTripper
	count func()
}

func (c countingTransport) RoundTrip(r *http.Request) (*http.Response, error) {
	c.count()
	return c.next.RoundTrip(r)
}

func TestSelfUpdateWaitsUntilNothingRuns(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.runs("a.jsonl")
	if code, answer := box.ask(t, http.MethodPost, `{"when":"idle"}`); code != http.StatusAccepted {
		t.Fatalf("%d %v", code, answer)
	}
	time.Sleep(50 * time.Millisecond)
	if state, _ := box.job(t); state != updateWaiting || box.installed() != 0 {
		t.Fatalf("state %s after %d installs", state, box.installed())
	}
	box.runs()
	eventually(t, "the update", func() bool { state, result := box.job(t); return state == updateDone && result == resultInstallFailed })
	if box.installed() != 1 {
		t.Errorf("%d installs", box.installed())
	}
}

// jobSender has an idle session with background jobs.
type jobSender struct {
	*fakeSender
	jobs *atomic.Int32
}

func (s jobSender) Snapshot() []workers.WorkerSnapshot {
	return []workers.WorkerSnapshot{{SessionID: "idle.jsonl", State: workers.WorkerStateIdle, BackgroundJobs: int(s.jobs.Load())}}
}

func TestSelfUpdateWaitsForBackgroundJobsOnlyWhenAskedTo(t *testing.T) {
	var jobs atomic.Int32
	jobs.Store(2)
	box := newSelfUpdateBox(t, func(d *Deps) { d.ChatSender = jobSender{&fakeSender{}, &jobs} })
	if _, answer := box.ask(t, http.MethodGet, ""); answer["backgroundJobs"] != 2.0 {
		t.Errorf("answer %v", answer)
	}
	// One that starts during the update counts too.
	box.onInstall = func() {
		if box.installed() == 1 {
			jobs.Store(1)
		}
	}
	box.ask(t, http.MethodPost, `{"when":"idle"}`)
	time.Sleep(50 * time.Millisecond)
	if state, _ := box.job(t); state != updateWaiting || box.installed() != 0 {
		t.Fatalf("state %s after %d installs", state, box.installed())
	}
	jobs.Store(0)
	eventually(t, "the first try", func() bool { return box.installed() == 1 && !box.machineUpdate.active() })
	time.Sleep(50 * time.Millisecond)
	if state, _ := box.job(t); state != updateWaiting || box.installed() != 1 {
		t.Fatalf("state %s after %d installs", state, box.installed())
	}
	box.ask(t, http.MethodPost, `{"when":"now"}`)
	eventually(t, "the update now", func() bool { state, _ := box.job(t); return state == updateDone })
	if box.installed() != 2 {
		t.Errorf("%d installs", box.installed())
	}
	jobs.Store(0)
	if _, answer := box.ask(t, http.MethodGet, ""); answer["backgroundJobs"] != nil {
		t.Errorf("without a job: %v", answer["backgroundJobs"])
	}
}

func TestSelfUpdateWaitsAgainWhenSomethingStartsMeanwhile(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.onInstall = func() {
		if box.installed() == 1 {
			box.runs("late.jsonl")
		}
	}
	box.ask(t, http.MethodPost, `{"when":"idle"}`)
	eventually(t, "the first try", func() bool { return box.installed() == 1 && !box.machineUpdate.active() })
	time.Sleep(50 * time.Millisecond)
	if state, _ := box.job(t); state != updateWaiting || box.installed() != 1 {
		t.Fatalf("state %s after %d installs", state, box.installed())
	}
	box.runs()
	eventually(t, "the second try", func() bool { state, _ := box.job(t); return state == updateDone })
	if box.installed() != 2 {
		t.Errorf("%d installs", box.installed())
	}
}

func TestAWaitOfTheWebsiteEnds(t *testing.T) {
	for name, end := range map[string]func(t *testing.T, box *selfUpdateBox){
		"by the website":       func(t *testing.T, box *selfUpdateBox) { box.ask(t, http.MethodDelete, "") },
		"by a disconnect":      func(_ *testing.T, box *selfUpdateBox) { box.EndWebsiteUpdateWait() },
		"by an update of here": func(t *testing.T, box *selfUpdateBox) { box.begin(t, `{"machines":[{"id":"pirc"}]}`); box.finish(t) },
		"by a restart of here": func(t *testing.T, box *selfUpdateBox) { callHub(t, box.mux, http.MethodPost, "/api/restart", "") },
	} {
		t.Run(name, func(t *testing.T) {
			box := newSelfUpdateBox(t, func(d *Deps) { d.RunRestart = func() error { return nil } })
			box.runs("a.jsonl")
			box.ask(t, http.MethodPost, `{"when":"idle"}`)
			end(t, box)
			if state, _ := box.job(t); state == updateWaiting {
				t.Error("it still waits")
			}
			box.runs()
			time.Sleep(50 * time.Millisecond)
			if box.installed() != 0 {
				t.Error("it was installed all the same")
			}
		})
	}
}

func TestWaitsAskedForAtOnceCanAllBeEnded(t *testing.T) {
	for range 20 {
		box := newSelfUpdateBox(t, nil)
		box.runs("a.jsonl")
		box.ask(t, http.MethodGet, "") // the look for a release is done
		var all sync.WaitGroup
		for range 6 {
			all.Go(func() {
				r := httptest.NewRequest(http.MethodPost, "/api/self-update", strings.NewReader(`{"when":"idle"}`))
				box.mux.ServeHTTP(httptest.NewRecorder(), r.WithContext(auth.WithRemoteLine(r.Context(), "website:test")))
			})
		}
		all.Wait()
		box.EndWebsiteUpdateWait()
		box.runs()
		time.Sleep(40 * time.Millisecond)
		if box.installed() > 0 {
			t.Fatal("an update began although the wait was ended")
		}
	}
}

// The line goes while a request is still being handled, and its wait or update must
// not come after the disconnect.
func TestARequestOfALineThatIsGoneStartsNothing(t *testing.T) {
	for _, when := range []string{whenNow, whenFinished} {
		box := newSelfUpdateBox(t, nil)
		box.ask(t, http.MethodGet, "")
		line, disconnect := context.WithCancel(auth.WithRemoteLine(t.Context(), "website:test"))
		disconnect()
		box.EndWebsiteUpdateWait()
		r := httptest.NewRequest(http.MethodPost, "/api/self-update", strings.NewReader(`{"when":"`+when+`"}`))
		w := httptest.NewRecorder()
		box.mux.ServeHTTP(w, r.WithContext(line))
		time.Sleep(50 * time.Millisecond)
		if w.Code != http.StatusConflict || box.installed() != 0 || box.machineUpdate.snapshot() != nil {
			t.Errorf("%s: status %d, %d installs", when, w.Code, box.installed())
		}
	}
}

// Ending a wait is a promise also at the moment when it would start.
func TestAWaitThatIsEndedNeverStarts(t *testing.T) {
	s := &Server{}
	first, cancelFirst := context.WithCancel(t.Context())
	second, cancelSecond := context.WithCancel(t.Context())
	s.websiteUpdates.replaceWait(t.Context(), &websiteWait{cancel: cancelFirst})
	s.websiteUpdates.replaceWait(t.Context(), &websiteWait{cancel: cancelSecond})
	if refused := s.websiteUpdates.start(first, time.Now()); refused != refusedEnded {
		t.Errorf("a replaced wait: %q", refused)
	}
	s.EndWebsiteUpdateWait()
	if refused := s.websiteUpdates.start(second, time.Now()); refused != refusedEnded {
		t.Errorf("an ended wait: %q", refused)
	}
}

func TestAWaitOfTheWebsiteHasALimit(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.runs("a.jsonl")
	var mu sync.Mutex
	ahead := time.Duration(0)
	box.now = func() time.Time { mu.Lock(); defer mu.Unlock(); return time.Now().Add(ahead) }
	box.ask(t, http.MethodPost, `{"when":"idle"}`)
	mu.Lock()
	ahead = websiteIdleWaitLimit + time.Minute
	mu.Unlock()
	eventually(t, "the end of the wait", func() bool { _, result := box.job(t); return result == resultNotIdle })
}

// A pi-web that restarts for the update says afterwards what the website asked for.
func TestSelfUpdateIsStillKnownAfterTheRestart(t *testing.T) {
	box := newSelfUpdateBox(t, func(d *Deps) {
		d.InstallWatched = func(ctx context.Context, _ SettledRelease, agreed func(string) error) error {
			if err := agreed(newRelease); err != nil {
				return err
			}
			<-ctx.Done()
			return nil
		}
	})
	box.ask(t, http.MethodPost, `{"when":"now"}`)
	eventually(t, "the restart", func() bool { state, _ := box.job(t); return state == updateRestarting })
	box.Shutdown()
	saved, err := os.ReadFile(filepath.Join(box.deps.AgentDir, "pi-web", "machine-update.json"))
	if err != nil || !strings.Contains(string(saved), `"website":true`) {
		t.Fatalf("%s, %v", saved, err)
	}
	next := startUpdateHub(t, box.deps)
	if job := next.websiteJob(); job == nil || job.State != updateDone || job.Result != resultOldVersion {
		t.Errorf("%+v", job)
	}
}

// askAsOther is ask for another computer of the account, as internal/remote marks it.
func (b *selfUpdateBox) askAsOther(t *testing.T, method, body string) (int, map[string]any) {
	t.Helper()
	w := askAsWin(b.Server, b.mux, method, "/api/self-update", body)
	var answer map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &answer); err != nil {
		t.Fatalf("%s: %d %q", method, w.Code, w.Body)
	}
	return w.Code, answer
}

// `pi-web-ctl server update --machine` for a computer of the website: what its button does
// at once, with the same checks and limits, and in the log.
func TestAnotherComputerUpdatesThisOneAsTheWebsiteDoes(t *testing.T) {
	box := newSelfUpdateBox(t, nil)
	box.runs("a.jsonl")
	if code, answer := box.askAsOther(t, http.MethodGet, ""); code != http.StatusOK || answer["version"] != oldRelease || answer["refused"] != nil {
		t.Fatalf("%d %v", code, answer)
	}
	for _, body := range []string{`{"when":"idle"}`, `{"when":"now","version":"0.0.1"}`} {
		if code, _ := box.askAsOther(t, http.MethodPost, body); code != http.StatusBadRequest {
			t.Errorf("%s: %d", body, code)
		}
	}
	if code, _ := box.askAsOther(t, http.MethodDelete, ""); code != http.StatusForbidden {
		t.Errorf("DELETE: %d", code)
	}
	// Never what the user did not agree to end.
	if code, answer := box.askAsOther(t, http.MethodPost, `{"when":"now"}`); code != http.StatusConflict || answer["code"] != resultSessionsRunning {
		t.Fatalf("%d %v", code, answer)
	}
	if box.installed() != 0 {
		t.Fatal("it installed something")
	}
	if code, answer := box.askAsOther(t, http.MethodPost, `{"when":"now","stopSessions":["a.jsonl"]}`); code != http.StatusAccepted {
		t.Fatalf("%d %v", code, answer)
	}
	_, run := box.finish(t)
	if len(run.Machines) != 1 || run.Machines[0].ID != "" || !run.Website || box.installed() != 1 {
		t.Errorf("%+v", run)
	}
	// It counts as the website's: 3 starts an hour together.
	if state, _ := box.job(t); state != updateDone {
		t.Errorf("the website does not see it: %s", state)
	}
	log, err := box.control.Log(10)
	if err != nil {
		t.Fatal(err)
	}
	updated := slices.ContainsFunc(log, func(entry control.Entry) bool { return entry.Kind == control.Updated && entry.Name == "win" })
	if !updated {
		t.Errorf("not in the log: %+v", log)
	}
}
