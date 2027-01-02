package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/provenance"
	"pi-web/internal/sessions"
	"pi-web/internal/updater"
	"pi-web/internal/workers"
)

const (
	oldRelease = "0.0.1-beta.44"
	newRelease = "0.0.1-beta.99"
)

// updatableRemote answers like the pi-web of beta.44, with a stubbed install.
type updatableRemote struct {
	mu         sync.Mutex
	token      string
	current    string
	latest     string
	isDev      bool
	npmPackage string // "": a version that knows only pi-web
	canRestart *bool
	pid        int
	uptime     float64
	running    []string
	terminals  []string // nil: a version that does not report them
	jobs       int      // of an idle session
	down       bool
	missing    map[string]bool
	errors     map[string]string // path -> error it answers with
	onInstall  func(*updatableRemote)
	onRestart  func(*updatableRemote)
	writes     []string
}

func newUpdatableRemote() *updatableRemote {
	return &updatableRemote{
		token: remoteToken, current: oldRelease, latest: newRelease, pid: 100, uptime: 5000,
		onRestart: func(r *updatableRemote) {
			r.current, r.pid, r.uptime, r.running = r.latest, r.pid+1, 1, nil
			r.terminals = nil
		},
	}
}

func (r *updatableRemote) start(t *testing.T) string {
	t.Helper()
	t.Setenv(machines.AllowLoopbackEnv, "1")
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv.URL
}

func (r *updatableRemote) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	r.mu.Lock()
	defer r.mu.Unlock()
	path := req.URL.Path
	switch {
	case r.down:
		http.Error(w, "bad gateway", http.StatusBadGateway)
		return
	case req.Header.Get("Authorization") != "Bearer "+r.token:
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	case r.missing[path]:
		http.NotFound(w, req)
		return
	}
	if path == "/api/update" || path == "/api/restart" {
		r.writes = append(r.writes, path)
	}
	if message := r.errors[path]; message != "" {
		writeJSONError(w, http.StatusInternalServerError, message)
		return
	}
	switch path {
	case "/api/version", "/api/check-update":
		writeJSON(w, 0, machines.Release{
			Current: r.current, Latest: r.latest, IsDev: r.isDev, CanRestart: r.canRestart, Package: r.npmPackage,
			HasUpdate: !r.isDev && updater.Newer(r.latest, r.current),
		})
	case "/api/metrics":
		snapshot := []map[string]any{{"session_id": "idle.jsonl", "state": "idle"}}
		if r.jobs != 0 {
			snapshot[0]["background_jobs"] = r.jobs
		}
		for _, id := range r.running {
			snapshot = append(snapshot, map[string]any{"session_id": id, "state": "running"})
		}
		metrics := map[string]any{"process": map[string]any{"pid": r.pid, "uptime_s": r.uptime}, "workers": snapshot}
		if r.terminals != nil {
			metrics["terminals"] = r.terminals
		}
		writeJSON(w, 0, metrics)
	case "/api/update":
		if r.onInstall != nil {
			r.onInstall(r)
		}
		writeJSON(w, 0, map[string]any{"status": "updated"})
	case "/api/restart":
		if r.onRestart != nil {
			r.onRestart(r)
		}
		writeJSON(w, 0, map[string]any{"status": "restarting"})
	default:
		http.NotFound(w, req)
	}
}

func (r *updatableRemote) writeCalls() []string {
	r.mu.Lock()
	defer r.mu.Unlock()
	return slices.Clone(r.writes)
}

type registryTransport struct{ next http.RoundTripper }

func (rt registryTransport) RoundTrip(req *http.Request) (*http.Response, error) {
	body := ""
	switch req.URL.Host {
	case "registry.npmjs.org":
		body = `{"dist-tags":{"beta":"` + newRelease + `"}}`
	case "api.github.com":
		body = `{"body":"notes"}`
	default:
		return rt.next.RoundTrip(req)
	}
	return &http.Response{StatusCode: 200, Header: http.Header{}, Body: io.NopCloser(strings.NewReader(body)), Request: req}, nil
}

// useStubRegistry keeps the updater of a real Server off the network.
func useStubRegistry(t *testing.T) {
	t.Helper()
	real := http.DefaultTransport
	http.DefaultTransport = registryTransport{real}
	t.Cleanup(func() { http.DefaultTransport = real })
}

type runningSender struct {
	*fakeSender
	running func() []string
}

func (s runningSender) Snapshot() []workers.WorkerSnapshot {
	out := []workers.WorkerSnapshot{{SessionID: "idle.jsonl", State: workers.WorkerStateIdle}}
	for _, id := range s.running() {
		out = append(out, workers.WorkerSnapshot{SessionID: id, State: workers.WorkerStateRunning})
	}
	return out
}

func newUpdaterOf(version string) *updater.Checker {
	return updater.New(version, func() string { return provenance.PiWeb })
}

type updateHub struct {
	*Server
	mux  *http.ServeMux
	deps Deps
}

func newUpdateHub(t *testing.T, change func(*Deps), remotes map[string]string) *updateHub {
	t.Helper()
	useStubRegistry(t)
	dir := t.TempDir()
	deps := Deps{
		AgentDir: dir, SessionsDir: dir, Auth: auth.New(hubToken), Cache: sessions.NewCache(),
		Updater:      newUpdaterOf(oldRelease),
		TailscaleDNS: func(context.Context) (string, error) { return "mini.tail1.ts.net", nil },
		RunInstall:   func(context.Context) error { t.Error("the hub was updated"); return nil },
		RunRestart:   func() error { t.Error("the hub was restarted"); return nil },
	}
	if change != nil {
		change(&deps)
	}
	list := []machines.Machine{}
	for id, url := range remotes {
		list = append(list, machines.Machine{ID: id, Name: strings.ToUpper(id), URL: url, Token: remoteToken})
	}
	data, _ := json.Marshal(list)
	if err := os.MkdirAll(filepath.Join(dir, "pi-web"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "pi-web", "machines.json"), data, 0o600); err != nil {
		t.Fatal(err)
	}
	return startUpdateHub(t, deps)
}

func startUpdateHub(t *testing.T, deps Deps) *updateHub {
	t.Helper()
	s, err := New(deps)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(s.Shutdown)
	s.machineUpdate.returnLimit, s.machineUpdate.returnPoll = 30*time.Second, 5*time.Millisecond
	s.ResumeMachineUpdate(nil, nil)
	mux := http.NewServeMux()
	s.Register(mux)
	return &updateHub{s, mux, deps}
}

func (h *updateHub) begin(t *testing.T, body string) (int, map[string]any) {
	t.Helper()
	return callHub(t, h.mux, http.MethodPost, "/api/machines/update", body)
}

// finish waits for the run and returns "id=result" per machine, in run order.
func (h *updateHub) finish(t *testing.T) ([]string, *machineUpdate) {
	t.Helper()
	deadline := time.Now().Add(40 * time.Second)
	for h.machineUpdate.active() {
		if time.Now().After(deadline) {
			t.Fatalf("still running: %+v", h.machineUpdate.snapshot())
		}
		time.Sleep(2 * time.Millisecond)
	}
	run := h.machineUpdate.snapshot()
	return resultsOf(run), run
}

func resultsOf(run *machineUpdate) []string {
	var results []string
	for _, m := range run.Machines {
		results = append(results, m.ID+"="+m.Result)
	}
	return results
}

func TestMachineUpdateResults(t *testing.T) {
	no := false
	both := []string{"/api/update", "/api/restart"}
	installOnly := both[:1]
	for _, tc := range []struct {
		name    string
		change  func(*updatableRemote)
		confirm string
		want    string
		writes  []string
		check   func(machineUpdateStatus) bool
	}{
		{name: "updated", want: resultUpdated, writes: both, check: func(m machineUpdateStatus) bool {
			return m.From == oldRelease && m.To == newRelease && m.Version == newRelease
		}},
		{name: "updated to something newer still", want: resultUpdated, writes: both, change: func(r *updatableRemote) {
			r.onRestart = func(r *updatableRemote) { r.current, r.pid = "0.0.1-beta.100", 7 }
		}},
		{name: "already up to date", want: resultUpToDate, change: func(r *updatableRemote) { r.current = newRelease }},
		{name: "development build", want: resultDevBuild, change: func(r *updatableRemote) { r.isDev = true }},
		{name: "offline", want: resultOffline, change: func(r *updatableRemote) { r.down = true }},
		{name: "token rejected", want: resultUnauthorized, change: func(r *updatableRemote) { r.token = "changed" }},
		{name: "too old", want: resultUnsupported, change: func(r *updatableRemote) { r.missing = map[string]bool{"/api/check-update": true} }},
		{name: "no release registry", want: resultCheckFailed, change: func(r *updatableRemote) {
			r.errors = map[string]string{"/api/check-update": "no network"}
		}, check: func(m machineUpdateStatus) bool { return m.Error == "no network" }},
		{name: "install fails", want: resultInstallFailed, writes: installOnly, change: func(r *updatableRemote) {
			r.errors = map[string]string{"/api/update": "npm: no space"}
		}, check: func(m machineUpdateStatus) bool { return m.Error == "npm: no space" && !m.Installed }},
		{name: "offline during the install", want: resultConnectionLost, writes: installOnly, change: func(r *updatableRemote) {
			r.onInstall = func(*updatableRemote) { panic(http.ErrAbortHandler) }
		}},
		{name: "offline after the install", want: resultConnectionLost, writes: installOnly, change: func(r *updatableRemote) {
			r.onInstall = func(r *updatableRemote) { r.down = true }
		}, check: func(m machineUpdateStatus) bool { return m.Installed }},
		{name: "restart refused", want: resultRestartFailed, writes: both, change: func(r *updatableRemote) {
			r.errors = map[string]string{"/api/restart": "restart is not available"}
		}},
		{name: "restart answer lost", want: resultUpdated, writes: both, change: func(r *updatableRemote) {
			restart := r.onRestart
			r.onRestart = func(r *updatableRemote) { restart(r); panic(http.ErrAbortHandler) }
		}},
		{name: "never restarts", want: resultNotRestarted, writes: both, change: func(r *updatableRemote) { r.onRestart = nil }},
		{name: "never comes back", want: resultNoReturn, writes: both, change: func(r *updatableRemote) {
			r.onRestart = func(r *updatableRemote) { r.down = true }
		}},
		{name: "comes back on the old version", want: resultOldVersion, writes: both, change: func(r *updatableRemote) {
			r.onRestart = func(r *updatableRemote) { r.pid++ }
		}, check: func(m machineUpdateStatus) bool { return m.Version == oldRelease }},
		{name: "not run as a service", want: resultRestartNeeded, writes: installOnly, change: func(r *updatableRemote) { r.canRestart = &no }},
		{name: "unconfirmed session", want: resultSessionsRunning, change: func(r *updatableRemote) { r.running = []string{"a"} },
			check: func(m machineUpdateStatus) bool { return !m.Installed }},
		{name: "confirmed session", confirm: `,"stopSessions":["a"]`, want: resultUpdated, writes: both,
			change: func(r *updatableRemote) { r.running = []string{"a"} }},
		{name: "session starts during the install", confirm: `,"stopSessions":["a"]`, want: resultSessionsRunning, writes: installOnly,
			change: func(r *updatableRemote) {
				r.onInstall = func(r *updatableRemote) { r.running = []string{"a", "b"} }
			}, check: func(m machineUpdateStatus) bool { return m.Installed }},
		{name: "unconfirmed terminal", want: resultTerminalOpened, change: func(r *updatableRemote) { r.terminals = []string{"T1"} },
			check: func(m machineUpdateStatus) bool { return !m.Installed }},
		{name: "confirmed terminal", confirm: `,"endTerminals":["T1"]`, want: resultUpdated, writes: both,
			change: func(r *updatableRemote) { r.terminals = []string{"T1"} }},
		{name: "terminal opened during the install", confirm: `,"endTerminals":["T1"]`, want: resultTerminalOpened, writes: installOnly,
			change: func(r *updatableRemote) {
				r.terminals = []string{"T1"}
				r.onInstall = func(r *updatableRemote) { r.terminals = []string{"T2"} }
			}, check: func(m machineUpdateStatus) bool { return m.Installed }},
	} {
		t.Run(tc.name, func(t *testing.T) {
			remote := newUpdatableRemote()
			if tc.change != nil {
				tc.change(remote)
			}
			hub := newUpdateHub(t, nil, map[string]string{"pirc": remote.start(t)})
			if tc.want == resultNoReturn || tc.want == resultNotRestarted {
				hub.machineUpdate.returnLimit = 200 * time.Millisecond
			}
			if code, got := hub.begin(t, `{"machines":[{"id":"pirc"`+tc.confirm+`}]}`); code != 202 {
				t.Fatalf("%d %v", code, got)
			}
			results, run := hub.finish(t)
			if results[0] != "pirc="+tc.want {
				t.Errorf("result %v, want %s (%+v)", results, tc.want, run.Machines[0])
			}
			if got := remote.writeCalls(); !slices.Equal(got, tc.writes) {
				t.Errorf("writes %v, want %v", got, tc.writes)
			}
			if tc.check != nil && !tc.check(run.Machines[0]) {
				t.Errorf("unexpected details: %+v", run.Machines[0])
			}
			saved, _ := os.ReadFile(hub.machineUpdate.path)
			if strings.Contains(string(saved), remoteToken) {
				t.Error("the token was saved with the run")
			}
		})
	}
}

func TestMachineUpdateHubGoesLastAndSurvivesItsRestart(t *testing.T) {
	remote := newUpdatableRemote()
	remoteWasDone, restarted := false, make(chan struct{})
	hub := newUpdateHub(t, func(d *Deps) {
		d.RunInstall = func(context.Context) error {
			remote.mu.Lock()
			defer remote.mu.Unlock()
			remoteWasDone = remote.current == newRelease
			return nil
		}
		d.RunRestart = func() error { close(restarted); return nil }
	}, map[string]string{"pirc": remote.start(t)})
	if code, got := hub.begin(t, `{"machines":[{"id":""},{"id":"pirc"}]}`); code != 202 {
		t.Fatalf("%d %v", code, got)
	}
	<-restarted
	if !remoteWasDone {
		t.Error("the hub was installed before the other machine was done")
	}
	if !hub.machineUpdate.active() {
		t.Error("the run ended before the hub came back")
	}
	hub.Shutdown()

	for _, tc := range []struct{ version, want string }{
		{newRelease, resultUpdated},
		{oldRelease, resultOldVersion},
	} {
		saved, err := os.ReadFile(hub.machineUpdate.path)
		if err != nil {
			t.Fatal(err)
		}
		deps := hub.deps
		deps.Updater = updater.New(tc.version, noPackage)
		next := startUpdateHub(t, deps)
		_, got := callHub(t, next.mux, http.MethodGet, "/api/machines/update", "")
		if results := resultsOf(next.machineUpdate.snapshot()); !slices.Equal(results, []string{"pirc=updated", "=" + tc.want}) {
			t.Errorf("after coming back on %s: %v", tc.version, got)
		}
		next.Shutdown()
		if err := os.WriteFile(hub.machineUpdate.path, saved, 0o600); err != nil {
			t.Fatal(err)
		}
	}
}

func TestAnInstallThatTakesTooLongSaysSo(t *testing.T) {
	before := downloadLimit
	downloadLimit = 20 * time.Millisecond
	t.Cleanup(func() { downloadLimit = before })
	hub := newUpdateHub(t, func(d *Deps) {
		d.RunInstall = func(ctx context.Context) error { <-ctx.Done(); return context.Cause(ctx) }
	}, nil)
	code, answer := callHub(t, hub.mux, http.MethodPost, "/api/update", "")
	if text, _ := answer["error"].(string); code != http.StatusInternalServerError || !strings.Contains(text, "longer than 5 minutes") {
		t.Errorf("%d %v", code, answer)
	}
	hub.begin(t, `{"machines":[{"id":""}]}`)
	if _, run := hub.finish(t); run.Machines[0].Result != resultTooSlow || run.Machines[0].Error != "" || run.Machines[0].Installed {
		t.Errorf("%+v", run.Machines[0])
	}
}

func TestMachineUpdateOfTheHubIsWatched(t *testing.T) {
	sender := func(ids ...string) func(*Deps) {
		return func(d *Deps) { d.ChatSender = runningSender{&fakeSender{}, func() []string { return ids }} }
	}
	for _, tc := range []struct {
		name   string
		change func(*Deps)
		// install stands in for the app; it gets what the server agrees to.
		install func(agreed func(string) error) error
		want    string
	}{
		{"install fails", nil, func(func(string) error) error { return errors.New("npm broke") }, resultInstallFailed},
		{"no restart", nil, func(agreed func(string) error) error { return errors.Join(agreed(newRelease), errors.New("went back")) }, resultInstallFailed},
		{"an earlier update is in the way", nil, func(func(string) error) error { return fmt.Errorf("%w: see a folder", ErrUpdateBlocked) }, resultBlocked},
		{"the download takes too long", nil, func(func(string) error) error { return ErrUpdateTooSlow }, resultTooSlow},
		{"nobody watches the restart", nil, func(agreed func(string) error) error { return errors.Join(agreed(newRelease), ErrUpdatePending) }, resultNotRestarted},
		{"a session runs before", sender("mine.jsonl"), nil, resultSessionsRunning},
	} {
		t.Run(tc.name, func(t *testing.T) {
			hub := newUpdateHub(t, func(d *Deps) {
				d.RunInstall = func(context.Context) error { t.Error("installed without a watcher"); return nil }
				d.CanRestart = func() (bool, error) { return true, nil }
				d.CanInstallWatched = func() bool { return true }
				d.InstallWatched = func(_ context.Context, _ SettledRelease, agreed func(string) error) error { return tc.install(agreed) }
				if tc.change != nil {
					tc.change(d)
				}
			}, nil)
			hub.begin(t, `{"machines":[{"id":""}]}`)
			results, run := hub.finish(t)
			if results[0] != "="+tc.want || run.Machines[0].Installed != (tc.want == resultNotRestarted) {
				t.Errorf("%+v, want %s", run.Machines[0], tc.want)
			}
		})
	}
	t.Run("a session starts meanwhile", func(t *testing.T) {
		var running []string
		var mu sync.Mutex
		var refused error
		hub := newUpdateHub(t, func(d *Deps) {
			d.CanRestart = func() (bool, error) { return true, nil }
			d.CanInstallWatched = func() bool { return true }
			d.ChatSender = runningSender{&fakeSender{}, func() []string { mu.Lock(); defer mu.Unlock(); return running }}
			d.InstallWatched = func(_ context.Context, _ SettledRelease, agreed func(string) error) error {
				mu.Lock()
				running = []string{"new.jsonl"}
				mu.Unlock()
				refused = agreed(newRelease)
				return refused
			}
		}, nil)
		hub.begin(t, `{"machines":[{"id":""}]}`)
		if results, _ := hub.finish(t); results[0] != "="+resultSessionsRunning || refused == nil {
			t.Errorf("results %v, agreed said %v", results, refused)
		}
	})
}

func TestAWatchedUpdateNamesWhatWasInstalled(t *testing.T) {
	broken := false
	hub := newUpdateHub(t, func(d *Deps) {
		d.CanRestart = func() (bool, error) { return true, nil }
		d.CanInstallWatched = func() bool { return true }
		d.InstallWatched = func(_ context.Context, _ SettledRelease, agreed func(string) error) error {
			err := agreed("v9.9.9") // npm has a newer one than the check found
			if broken {
				err = fmt.Errorf("a session started; %w: the files are in a folder", ErrGoingBackFailed)
			}
			return errors.Join(err, errors.New("went back"))
		}
	}, nil)
	hub.begin(t, `{"machines":[{"id":""}]}`)
	if _, run := hub.finish(t); run.Machines[0].To != "v9.9.9" {
		t.Errorf("%+v", run.Machines[0])
	}
	// It must not be hidden behind the session that started.
	broken = true
	hub.chatSender = runningSender{&fakeSender{}, func() []string { return nil }}
	hub.begin(t, `{"machines":[{"id":""}]}`)
	if _, run := hub.finish(t); run.Machines[0].Result != resultInstallFailed || !strings.Contains(run.Machines[0].Error, "in a folder") {
		t.Errorf("%+v", run.Machines[0])
	}
}

func TestAProblemWithTheFilesOfAnUpdateIsShown(t *testing.T) {
	hub := newUpdateHub(t, nil, nil)
	hub.ResumeMachineUpdate(errors.New("program and package do not belong together"), nil)
	if got := hub.machineUpdate.snapshot().Machines[0]; got.Result != resultInterrupted || !strings.Contains(got.Error, "belong together") {
		t.Errorf("%+v", got)
	}
}

func TestAnUpdateThatWentBackSaysSo(t *testing.T) {
	hub := newUpdateHub(t, func(d *Deps) {
		d.CanRestart = func() (bool, error) { return true, nil }
		d.CanInstallWatched = func() bool { return true }
		d.InstallWatched = func(ctx context.Context, _ SettledRelease, agreed func(string) error) error {
			if err := agreed(newRelease); err != nil {
				return err
			}
			<-ctx.Done() // the service ends it
			return nil
		}
	}, nil)
	hub.begin(t, `{"machines":[{"id":""}]}`)
	for hub.machineUpdate.snapshot().Machines[0].State != updateRestarting {
		time.Sleep(time.Millisecond)
	}
	hub.Shutdown()
	saved, err := os.ReadFile(hub.machineUpdate.path)
	if err != nil {
		t.Fatal(err)
	}
	fromNpm := strings.ReplaceAll(string(saved), `"to":"v`, `"to":"`)
	if err := os.WriteFile(hub.machineUpdate.path, []byte(fromNpm), 0o600); err != nil {
		t.Fatal(err)
	}
	come := func(version string) machineUpdateStatus {
		deps := hub.deps
		deps.Updater = updater.New(version, noPackage)
		next := startUpdateHub(t, deps)
		defer next.Shutdown()
		return next.machineUpdate.snapshot().Machines[0]
	}
	// The new version starts, notes that it runs, and does not answer.
	if got := come(newRelease); got.Result != resultUpdated {
		t.Fatalf("%+v", got)
	}
	if got := come(oldRelease); got.Result != resultUpdated {
		t.Errorf("without a note of the watcher: %+v", got)
	}
	path := RefusedUpdatesPath(hub.deps.AgentDir)
	if err := RefuseUpdate(path, newRelease, time.Now().Add(-24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	if got := come(oldRelease); got.Result != resultUpdated {
		t.Errorf("refused another time: %+v", got)
	}
	// The watcher has the version from the program, the record has it from npm.
	if err := RefuseUpdate(path, "v"+strings.TrimPrefix(newRelease, "v"), time.Now()); err != nil {
		t.Fatal(err)
	}
	if got := come(oldRelease); got.Result != resultRolledBack || got.Version != oldRelease {
		t.Errorf("%+v", got)
	}
}

// The watcher may still take the new version back.
func TestAnUpdateIsFinishedOnceTheNewVersionIsFinal(t *testing.T) {
	record := `{"startedAt":"2027-01-01T00:00:00Z","automatic":true,"machines":[{"id":"","state":"restarting","from":"` + oldRelease + `","to":"` + newRelease + `"}]}`
	start := func(t *testing.T, version string, wait func(context.Context), problem error) *Server {
		hub := newUpdateHub(t, func(d *Deps) { d.Updater = updater.New(version, noPackage) }, nil)
		if err := os.WriteFile(hub.machineUpdate.path, []byte(record), 0o600); err != nil {
			t.Fatal(err)
		}
		hub.ResumeMachineUpdate(problem, wait)
		return hub.Server
	}
	final := make(chan struct{})
	wait := func(ctx context.Context) {
		select {
		case <-final:
		case <-ctx.Done():
		}
	}

	s := start(t, newRelease, wait, nil)
	if got := s.machineUpdate.snapshot().Machines[0]; !s.machineUpdate.busy() || got.State != updateRestarting || got.Result != "" {
		t.Errorf("told too early: %+v", got)
	}
	if last := s.autoUpdates.read().Last; last != nil {
		t.Errorf("the notice came too early: %+v", last)
	}
	s.Shutdown() // as the watcher does
	if data, _ := os.ReadFile(s.machineUpdate.path); string(data) != record {
		t.Errorf("the version before finds %s", data)
	}

	if s = start(t, oldRelease, wait, nil); s.machineUpdate.active() {
		t.Error("the version before waits")
	}
	if s = start(t, newRelease, wait, errors.New("files")); s.machineUpdate.snapshot().Machines[0].Result != resultInterrupted {
		t.Error("a problem has to wait")
	}

	s = start(t, newRelease, wait, nil)
	mux := http.NewServeMux()
	s.Register(mux)
	isUpdating := func() any {
		_, status := callHub(t, mux, http.MethodGet, "/api/auto-update", "")
		return status["updating"]
	}
	if isUpdating() != true {
		t.Error("a page cannot know that it has to ask again")
	}
	if err := os.Remove(s.machineUpdate.path); err != nil { // it is in memory
		t.Fatal(err)
	}
	close(final)
	for deadline := time.Now().Add(10 * time.Second); s.autoUpdates.read().Last == nil; time.Sleep(time.Millisecond) {
		if time.Now().After(deadline) {
			t.Fatalf("not finished: %+v", s.machineUpdate.snapshot())
		}
	}
	if got := s.machineUpdate.snapshot(); got.FinishedAt.IsZero() || got.Machines[0].Result != resultUpdated || got.Machines[0].Version != newRelease {
		t.Errorf("%+v", got)
	}
	if isUpdating() != nil {
		t.Error("still updating")
	}
}

func TestMachineUpdateStopsAfterAFailure(t *testing.T) {
	broken, fine := newUpdatableRemote(), newUpdatableRemote()
	broken.onRestart = func(r *updatableRemote) { r.down = true }
	hub := newUpdateHub(t, nil, map[string]string{"a": broken.start(t), "b": fine.start(t)})
	hub.machineUpdate.returnLimit = 200 * time.Millisecond
	hub.begin(t, `{"machines":[{"id":""},{"id":"a"},{"id":"b"}]}`)
	if results, _ := hub.finish(t); !slices.Equal(results, []string{"a=no_return", "b=not_started", "=not_started"}) {
		t.Errorf("results %v", results)
	}
	if got := fine.writeCalls(); len(got) != 0 {
		t.Errorf("the next machine got %v", got)
	}
}

func TestMachineUpdateOfTheHubAlone(t *testing.T) {
	for _, tc := range []struct {
		name   string
		change func(*Deps)
		want   string
	}{
		{"install fails", func(d *Deps) { d.RunInstall = func(context.Context) error { return errors.New("npm broke") } }, resultInstallFailed},
		{"restart fails", func(d *Deps) { d.RunRestart = func() error { return errors.New("no systemd") } }, resultRestartFailed},
		{"no service", func(d *Deps) { d.CanRestart = func() (bool, error) { return false, nil } }, resultRestartNeeded},
		{"development build", func(d *Deps) { d.Updater = updater.New("dev", noPackage) }, resultDevBuild},
		{"running session", func(d *Deps) {
			d.ChatSender = runningSender{&fakeSender{}, func() []string { return []string{"mine.jsonl"} }}
		}, resultSessionsRunning},
	} {
		t.Run(tc.name, func(t *testing.T) {
			hub := newUpdateHub(t, func(d *Deps) {
				d.RunInstall = func(context.Context) error { return nil }
				tc.change(d)
			}, nil)
			hub.begin(t, `{"machines":[{"id":""}]}`)
			if results, run := hub.finish(t); results[0] != "="+tc.want {
				t.Errorf("%+v, want %s", run.Machines[0], tc.want)
			}
		})
	}
}

func TestMachineUpdateRunsOnce(t *testing.T) {
	remote := newUpdatableRemote()
	installing, release := make(chan struct{}), make(chan struct{})
	remote.onInstall = func(*updatableRemote) { close(installing); <-release }
	hub := newUpdateHub(t, nil, map[string]string{"pirc": remote.start(t)})

	const clicks = 8
	codes := make(chan int, clicks)
	for range clicks {
		go func() {
			req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1/api/machines/update", strings.NewReader(`{"machines":[{"id":"pirc"}]}`))
			req.Header.Set("Authorization", "Bearer "+hubToken)
			w := httptest.NewRecorder()
			hub.mux.ServeHTTP(w, req)
			codes <- w.Code
		}()
	}
	accepted := 0
	for range clicks {
		switch code := <-codes; code {
		case http.StatusAccepted:
			accepted++
		case http.StatusConflict:
		default:
			t.Errorf("status %d", code)
		}
	}
	if accepted != 1 {
		t.Errorf("%d runs started, want 1", accepted)
	}
	<-installing
	code, got := hub.begin(t, `{"machines":[{"id":"pirc"}]}`)
	if code != http.StatusConflict || got["update"].(map[string]any)["machines"] == nil {
		t.Errorf("second tab: %d %v", code, got)
	}
	// The hub's own controls would end the run halfway.
	for _, path := range []string{"/api/update", "/api/restart"} {
		if code, _ := callHub(t, hub.mux, http.MethodPost, path, ""); code != http.StatusConflict {
			t.Errorf("%s = %d during a run", path, code)
		}
	}
	close(release)
	if results, _ := hub.finish(t); results[0] != "pirc=updated" {
		t.Errorf("results %v", results)
	}
	if got := remote.writeCalls(); len(got) != 2 {
		t.Errorf("writes %v", got)
	}
}

func TestMachineUpdateInterruptedByTheHubStopping(t *testing.T) {
	remote := newUpdatableRemote()
	installing := make(chan struct{})
	release := make(chan struct{})
	remote.onInstall = func(*updatableRemote) { close(installing); <-release }
	hub := newUpdateHub(t, nil, map[string]string{"a": remote.start(t), "b": "http://127.0.0.1:1"})
	hub.begin(t, `{"machines":[{"id":"a"},{"id":"b"}]}`)
	<-installing
	hub.Shutdown()
	close(release)
	next := startUpdateHub(t, hub.deps)
	if results, _ := next.finish(t); !slices.Equal(results, []string{"a=interrupted", "b=not_started"}) {
		t.Errorf("results %v", results)
	}
}

func TestMachineUpdateRefusesBadRequests(t *testing.T) {
	remote := newUpdatableRemote()
	remotes := map[string]string{"pirc": remote.start(t)}
	hub := newUpdateHub(t, nil, remotes)
	for body, want := range map[string]int{
		`{}`:                           400,
		`{"machines":[{}]}`:            400,
		`{"machines":[{"id":"nope"}]}`: 404,
		`{"machines":[{"id":"pirc"},{"id":"pirc"}]}`: 400,
	} {
		if code, got := hub.begin(t, body); code != want {
			t.Errorf("%s = %d %v, want %d", body, code, got, want)
		}
	}
	if code, _ := callHub(t, hub.mux, http.MethodDelete, "/api/machines/update", ""); code != 405 {
		t.Errorf("DELETE = %d", code)
	}

	// Machines from before the hub's token was removed stay out of reach.
	open := newUpdateHub(t, func(d *Deps) { d.Auth = auth.New("") }, remotes)
	if code, _ := open.begin(t, `{"machines":[{"id":"pirc"}]}`); code != 404 {
		t.Errorf("without a token: %d", code)
	}
	if _, got := callHub(t, open.mux, http.MethodGet, "/api/machines/versions", ""); len(got["machines"].([]any)) != 1 {
		t.Errorf("without a token: %v", got)
	}
	if got := remote.writeCalls(); len(got) != 0 {
		t.Errorf("writes %v", got)
	}

	headless := newUpdateHub(t, func(d *Deps) { d.Headless = true }, remotes)
	if code, _ := headless.begin(t, `{"machines":[{"id":""}]}`); code != 403 {
		t.Errorf("headless = %d", code)
	}
}

func TestMachineVersions(t *testing.T) {
	yes := true
	busy, rejected, dev := newUpdatableRemote(), newUpdatableRemote(), newUpdatableRemote()
	busy.running, busy.canRestart, busy.latest = []string{"a"}, &yes, ""
	busy.terminals, busy.jobs = []string{"T1"}, 2
	rejected.token = "changed"
	dev.isDev, dev.current = true, "dev"
	hub := newUpdateHub(t, func(d *Deps) {
		d.CanRestart = func() (bool, error) { return true, nil }
		d.ChatSender = runningSender{&fakeSender{}, func() []string { return []string{"mine.jsonl"} }}
	}, map[string]string{"busy": busy.start(t), "rejected": rejected.start(t), "dev": dev.start(t), "off": "http://127.0.0.1:1"})

	read := func(method string) map[string]machineVersion {
		req := httptest.NewRequest(method, "http://127.0.0.1/api/machines/versions", nil)
		req.Header.Set("Authorization", "Bearer "+hubToken)
		w := httptest.NewRecorder()
		hub.mux.ServeHTTP(w, req)
		var got struct{ Machines []machineVersion }
		if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
			t.Fatalf("%d %s", w.Code, w.Body)
		}
		if got.Machines[0].ID != "" {
			t.Error("this pi-web is not first")
		}
		byID := map[string]machineVersion{}
		for _, m := range got.Machines {
			byID[m.ID] = m
		}
		return byID
	}
	got := read(http.MethodPost)
	if m := got[""]; m.Name != "mini" || !m.HasUpdate || m.Latest != newRelease || m.CanRestart == nil || !*m.CanRestart || !slices.Equal(m.RunningSessions, []string{"mine.jsonl"}) {
		t.Errorf("hub: %+v", m)
	}
	// It has not looked for a release itself, but the hub has.
	if m := got["busy"]; !m.HasUpdate || m.Latest != newRelease || !slices.Equal(m.RunningSessions, []string{"a"}) || m.Error != "" {
		t.Errorf("busy: %+v", m)
	}
	if m := got["busy"]; !slices.Equal(m.OpenTerminals, []string{"T1"}) {
		t.Errorf("terminals of busy: %v", m.OpenTerminals)
	}
	if got["busy"].BackgroundJobs != 2 || got["dev"].BackgroundJobs != 0 {
		t.Errorf("background jobs: %d %d", got["busy"].BackgroundJobs, got["dev"].BackgroundJobs)
	}
	// None is known for this pi-web; the version of dev does not say.
	if got[""].OpenTerminals == nil || len(got[""].OpenTerminals) != 0 || got["dev"].OpenTerminals != nil {
		t.Errorf("terminals: %v %v", got[""].OpenTerminals, got["dev"].OpenTerminals)
	}
	if m := got["dev"]; m.HasUpdate || !m.IsDev || m.CanRestart != nil {
		t.Errorf("dev: %+v", m)
	}
	if got["rejected"].Error != resultUnauthorized || got["off"].Error != resultOffline {
		t.Errorf("errors: %+v %+v", got["rejected"], got["off"])
	}

	busy.mu.Lock()
	busy.errors = map[string]string{"/api/check-update": "no network"}
	busy.mu.Unlock()
	if m := read(http.MethodPost)["busy"]; m.Error != resultCheckFailed || m.Current != oldRelease {
		t.Errorf("failed check: %+v", m)
	}
	if m := read(http.MethodGet)["busy"]; m.Error != "" {
		t.Errorf("GET asked for a check: %+v", m)
	}
}

// pi-web is published and pi-remote is not, or not yet.
func TestAHalfReleaseIsOfferedOnlyWhereItIsOut(t *testing.T) {
	web, remote := newUpdatableRemote(), newUpdatableRemote()
	web.latest, web.npmPackage = oldRelease, provenance.PiWeb
	remote.latest, remote.npmPackage = oldRelease, provenance.PiRemote
	hub := newUpdateHub(t, nil, map[string]string{"web": web.start(t), "remote": remote.start(t)})
	req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1/api/machines/versions", nil)
	req.Header.Set("Authorization", "Bearer "+hubToken)
	w := httptest.NewRecorder()
	hub.mux.ServeHTTP(w, req)
	var got struct{ Machines []machineVersion }
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	for _, m := range got.Machines {
		if m.HasUpdate != (m.ID != "remote") {
			t.Errorf("%q: has an update: %v", m.ID, m.HasUpdate)
		}
	}
}

// TestMachineUpdateOfARealServer keeps the fake above honest: the remote is
// this version's own Server, and its restart is a new one on the same address.
func TestMachineUpdateOfARealServer(t *testing.T) {
	useStubRegistry(t)
	t.Setenv(machines.AllowLoopbackEnv, "1")
	var mu sync.Mutex
	var handler http.Handler
	installs := 0
	var boot func(version string) *Server
	boot = func(version string) *Server {
		dir := t.TempDir()
		mux := http.NewServeMux()
		s, err := New(Deps{
			AgentDir: dir, SessionsDir: dir, Auth: auth.New(remoteToken), Cache: sessions.NewCache(), Headless: true,
			Updater:    updater.New(version, noPackage),
			RunInstall: func(context.Context) error { installs++; return nil },
			CanRestart: func() (bool, error) { return true, nil },
			RunRestart: func() error {
				boot(newRelease)
				return nil
			},
		})
		if err != nil {
			t.Error(err)
			return nil
		}
		t.Cleanup(s.Shutdown)
		s.Register(mux)
		mu.Lock()
		handler = mux
		mu.Unlock()
		return s
	}
	// The PID stays the same here, so the uptime has to tell them apart.
	boot(oldRelease).metrics.startedAt = time.Now().Add(-time.Hour)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		current := handler
		mu.Unlock()
		current.ServeHTTP(w, r)
	}))
	t.Cleanup(srv.Close)

	hub := newUpdateHub(t, nil, map[string]string{"pirc": srv.URL})
	hub.begin(t, `{"machines":[{"id":"pirc"}]}`)
	results, run := hub.finish(t)
	if results[0] != "pirc=updated" || run.Machines[0].Version != newRelease || installs != 1 {
		t.Errorf("%+v, %d installs", run.Machines[0], installs)
	}
}

func TestMachineUpdateDoesNotStartWhileThisPiWebRestarts(t *testing.T) {
	remote := newUpdatableRemote()
	restarted := make(chan struct{})
	hub := newUpdateHub(t, func(d *Deps) {
		d.RunRestart = func() error { close(restarted); return nil }
	}, map[string]string{"pirc": remote.start(t)})
	if code, _ := callHub(t, hub.mux, http.MethodPost, "/api/restart", ""); code != 200 {
		t.Fatalf("restart = %d", code)
	}
	if code, _ := hub.begin(t, `{"machines":[{"id":"pirc"}]}`); code != http.StatusConflict {
		t.Errorf("begin = %d before the restart command ran", code)
	}
	<-restarted
	if code, _ := hub.begin(t, `{"machines":[{"id":"pirc"}]}`); code != http.StatusConflict {
		t.Errorf("begin = %d after the restart command ran", code)
	}
	hub.machineUpdate.restartFailed()
	if code, _ := hub.begin(t, `{"machines":[{"id":"pirc"}]}`); code != 202 {
		t.Errorf("begin = %d after a failed restart", code)
	}
	hub.finish(t)
}

func TestMachineUpdateSecondLaunchLeavesTheRecordAlone(t *testing.T) {
	remote := newUpdatableRemote()
	installing, release := make(chan struct{}), make(chan struct{})
	remote.onInstall = func(*updatableRemote) { close(installing); <-release }
	hub := newUpdateHub(t, nil, map[string]string{"pirc": remote.start(t)})
	hub.begin(t, `{"machines":[{"id":"pirc"}]}`)
	<-installing
	before, _ := os.ReadFile(hub.machineUpdate.path)
	// A second pi-web gets this far before it finds its port taken.
	second, err := New(hub.deps)
	if err != nil {
		t.Fatal(err)
	}
	second.Shutdown()
	if after, _ := os.ReadFile(hub.machineUpdate.path); string(after) != string(before) {
		t.Errorf("the record changed from %s to %s", before, after)
	}
	close(release)
	hub.finish(t)
}

func TestVersionLeavesOutAnUnknownServiceState(t *testing.T) {
	s := &Server{updater: updater.New("1.0.0", noPackage), canRestart: func() (bool, error) { return false, context.DeadlineExceeded }}
	w := httptest.NewRecorder()
	s.handleVersion(w, httptest.NewRequest(http.MethodGet, "/api/version", nil))
	if strings.Contains(w.Body.String(), "canRestart") {
		t.Errorf("got %s", w.Body)
	}
}

func TestARestartThroughAHubNeedsAService(t *testing.T) {
	yes, no := func() (bool, error) { return true, nil }, func() (bool, error) { return false, nil }
	unknown := func() (bool, error) { return true, errors.New("the service manager did not answer") }
	for name, tc := range map[string]struct {
		canRestart func() (bool, error)
		throughHub bool
		want       int
	}{
		"a hub, and a service":            {yes, true, http.StatusOK},
		"a hub, and no service":           {no, true, http.StatusConflict},
		"a hub, and no answer":            {unknown, true, http.StatusConflict},
		"a hub, and nothing that can ask": {nil, true, http.StatusConflict},
		"here, and no service":            {no, false, http.StatusOK},
	} {
		t.Run(name, func(t *testing.T) {
			restarted := make(chan struct{})
			box := newUpdateHub(t, func(d *Deps) {
				d.CanRestart = tc.canRestart
				d.RunRestart = func() error { close(restarted); return nil }
			}, nil)
			r := httptest.NewRequest(http.MethodPost, "/api/restart", nil)
			r.Header.Set("Authorization", "Bearer "+hubToken)
			if tc.throughHub {
				r.Header.Set(machines.HubHeader, "1")
			}
			w := httptest.NewRecorder()
			box.mux.ServeHTTP(w, r)
			if w.Code != tc.want {
				t.Fatalf("%d %s, want %d", w.Code, w.Body, tc.want)
			}
			if tc.want == http.StatusOK {
				<-restarted
			} else if box.machineUpdate.busy() {
				t.Error("it still counts as restarting")
			}
		})
	}
}
