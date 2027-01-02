package server

import (
	"cmp"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/schedules"
	"pi-web/internal/workers"
)

// quietNight is on this computer's clock, which is not UTC.
var quietNight = time.Date(2027, 1, 5, 3, 0, 0, 0, time.FixedZone("here", 8*3600))

// autoUpdateBox is a pi-web at night, on which nothing has run for a day.
type autoUpdateBox struct {
	*updateHub
	mu       sync.Mutex
	at       time.Time
	latest   string
	offered  string // by npm on this computer, when that is another one
	released time.Time
	note     string // of npm, see Info.Withdrawn
	offline  bool
	running  []string
	jobs     int
	survive  bool // a keeper holds the pis
	problem  string
	installs []string      // the versions that were asked for
	before   time.Time     // what they need has to be older than this
	npmClock time.Duration // ahead of the clock here
	// install is what the app does after the server agreed.
	install    func(ctx context.Context) error
	onInstall  func()
	restarting bool
}

func newAutoUpdateBox(t *testing.T) *autoUpdateBox {
	t.Helper()
	box := &autoUpdateBox{at: quietNight.Add(-24 * time.Hour), latest: newRelease, released: quietNight.Add(-13 * time.Hour)}
	box.install = func(ctx context.Context) error {
		box.set(func() { box.restarting = true })
		<-ctx.Done()
		return nil
	}
	box.updateHub = newUpdateHub(t, func(d *Deps) {
		d.Now = func() time.Time { box.mu.Lock(); defer box.mu.Unlock(); return box.at }
		d.CanRestart = func() (bool, error) { return true, nil }
		d.CanInstallWatched = func() bool { return true }
		d.WatchedUpdateProblem = func() string { box.mu.Lock(); defer box.mu.Unlock(); return box.problem }
		d.ChatSender = autoSender{&fakeSender{}, box}
		d.InstallWatched = func(ctx context.Context, only SettledRelease, agreed func(string) error) error {
			box.mu.Lock()
			box.installs, box.before = append(box.installs, only.Version), only.Before
			offered, hook, install := cmp.Or(box.offered, box.latest), box.onInstall, box.install
			box.mu.Unlock()
			if offered != only.Version {
				return ErrOtherRelease
			}
			if hook != nil {
				hook()
			}
			if err := agreed(only.Version); err != nil {
				return err
			}
			return install(ctx)
		}
	}, nil)
	http.DefaultTransport = box // useStubRegistry puts the real one back
	box.set(func() { box.at = quietNight })
	return box
}

type autoSender struct {
	*fakeSender
	box *autoUpdateBox
}

func (s autoSender) Snapshot() []workers.WorkerSnapshot {
	s.box.mu.Lock()
	defer s.box.mu.Unlock()
	out := []workers.WorkerSnapshot{{SessionID: "idle.jsonl", State: workers.WorkerStateIdle, BackgroundJobs: s.box.jobs, SurvivesRestart: s.box.survive}}
	for _, id := range s.box.running {
		out = append(out, workers.WorkerSnapshot{SessionID: id, State: workers.WorkerStateRunning, SurvivesRestart: s.box.survive})
	}
	return out
}

func (b *autoUpdateBox) RoundTrip(r *http.Request) (*http.Response, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.offline {
		return nil, errors.New("no network")
	}
	body := `{"body":"notes"}`
	if r.URL.Host == "registry.npmjs.org" {
		body = fmt.Sprintf(`{"dist-tags":{"beta":%q},"time":{%q:%q},"versions":{%q:{"deprecated":%q}}}`,
			b.latest, b.latest, b.released.UTC().Format("2006-01-02T15:04:05.000Z"), b.latest, b.note)
	}
	return &http.Response{StatusCode: 200, Header: http.Header{"Date": {b.at.Add(b.npmClock).UTC().Format(http.TimeFormat)}}, Body: io.NopCloser(strings.NewReader(body)), Request: r}, nil
}

func (b *autoUpdateBox) set(change func()) {
	b.mu.Lock()
	defer b.mu.Unlock()
	change()
}

func (b *autoUpdateBox) asked() []string {
	b.mu.Lock()
	defer b.mu.Unlock()
	return append([]string{}, b.installs...)
}

func (b *autoUpdateBox) request(t *testing.T, line bool, method, body string) (int, autoUpdateStatus) {
	t.Helper()
	r := httptest.NewRequest(method, "/api/auto-update", strings.NewReader(body))
	if line {
		r = r.WithContext(auth.WithRemoteLine(r.Context(), "website:test"))
	} else {
		r.Header.Set("Authorization", "Bearer "+hubToken)
	}
	w := httptest.NewRecorder()
	b.mux.ServeHTTP(w, r)
	var status autoUpdateStatus
	if err := json.Unmarshal(w.Body.Bytes(), &status); err != nil {
		t.Fatalf("%s %s: %d %q", method, body, w.Code, w.Body)
	}
	return w.Code, status
}

func (b *autoUpdateBox) switchOn(t *testing.T) {
	t.Helper()
	if code, status := b.request(t, false, http.MethodPost, `{"on":true}`); code != http.StatusOK || !status.On {
		t.Fatalf("switching it on: %d %+v", code, status)
	}
}

// look is one look at whether to update, with all that follows from it.
func (b *autoUpdateBox) look(t *testing.T) {
	t.Helper()
	b.autoUpdates.mu.Lock()
	b.autoUpdates.lookedAt = time.Time{}
	b.autoUpdates.mu.Unlock()
	if !b.mayUpdateItselfNow() {
		return
	}
	done := make(chan struct{})
	b.startTask(func(ctx context.Context) { defer close(done); b.tryAutoUpdate(ctx) })
	eventually(t, "the look", func() bool {
		select {
		case <-done:
			return true
		default:
			return b.isRestarting()
		}
	})
}

func (b *autoUpdateBox) isRestarting() bool {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.restarting
}

func TestAutoUpdateOfASwitchThatIsOn(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.switchOn(t)
	if _, status := box.request(t, false, http.MethodGet, ""); status.ByDefault || status.Tell || status.From != "02:00" || status.Until != "05:00" || status.ReleaseHours != 12 || status.IdleMinutes != 30 {
		t.Errorf("%+v", status)
	}
	box.look(t)
	eventually(t, "the restart", box.isRestarting)
	if got := box.asked(); len(got) != 1 || got[0] != newRelease {
		t.Errorf("asked for %v", got)
	}
	if !box.before.Equal(quietNight.Add(-12 * time.Hour)) {
		t.Errorf("what it needs may be from %v", box.before)
	}
}

func (b *autoUpdateBox) tellsDefault(t *testing.T) bool {
	t.Helper()
	_, answer := callHub(t, b.mux, http.MethodGet, "/api/version", "")
	return answer["autoUpdateDefault"] != nil
}

// On by default, but nobody's pi-web changes by itself before he was told.
func TestAutoUpdateByDefaultTellsFirst(t *testing.T) {
	for _, fromWebsite := range []bool{false, true} {
		box := newAutoUpdateBox(t)
		if _, status := box.request(t, fromWebsite, http.MethodGet, ""); !status.On || !status.ByDefault || !status.Tell || !box.tellsDefault(t) {
			t.Fatalf("%+v", status)
		}
		// Nobody opens it, for ten nights.
		for day := range 10 {
			box.set(func() { box.at = quietNight.AddDate(0, 0, day) })
			box.look(t)
		}
		if got := box.asked(); len(got) != 0 {
			t.Fatalf("installed %v before anybody was told", got)
		}
		told := quietNight.AddDate(0, 0, 9)
		box.request(t, fromWebsite, http.MethodPost, `{"told":"shown"}`)
		box.awaitToldAt(t)
		if _, status := box.request(t, false, http.MethodGet, ""); (status.ToldBy == changedByWebsite) != fromWebsite || !status.ToldAt.Equal(told) {
			t.Errorf("who told it: %+v", status)
		}
		for _, after := range []time.Duration{time.Minute, 23*time.Hour + 59*time.Minute} {
			box.set(func() { box.at = told.Add(after) })
			box.request(t, fromWebsite, http.MethodPost, `{"told":"shown"}`) // again: the first counts
			if box.look(t); len(box.asked()) != 0 {
				t.Fatalf("installed %v after it was told", after)
			}
		}
		if !box.tellsDefault(t) {
			t.Error("the notice is gone although nobody closed it")
		}
		box.request(t, fromWebsite, http.MethodPost, `{"told":"closed"}`)
		if _, status := box.request(t, fromWebsite, http.MethodGet, ""); !status.On || !status.ByDefault || status.Tell || box.tellsDefault(t) {
			t.Errorf("after closing: %+v", status)
		}
		box.set(func() { box.at = told.Add(24 * time.Hour) })
		box.look(t)
		eventually(t, "the restart", box.isRestarting)
	}
}

func (b *autoUpdateBox) awaitToldAt(t *testing.T) {
	t.Helper()
	eventually(t, "the time by npm's clock", func() bool { return !b.autoUpdates.read().ToldAt.IsZero() })
}

// The clock of a computer without a battery is wrong until the network puts it right.
func TestAutoUpdateCountsFromTheNoticeByNpmsClock(t *testing.T) {
	for name, wrong := range map[string]time.Duration{"a year behind": -365 * 24 * time.Hour, "two days behind": -48 * time.Hour, "ahead": 48 * time.Hour} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			box.set(func() { box.at, box.npmClock = quietNight.Add(wrong), -wrong })
			box.request(t, false, http.MethodPost, `{"told":"shown"}`)
			box.awaitToldAt(t)
			box.set(func() { box.at, box.npmClock = quietNight.Add(time.Hour), 0 })
			if box.look(t); len(box.asked()) != 0 {
				t.Fatal("it began an hour after it was told")
			}
			box.set(func() { box.at = quietNight.Add(24 * time.Hour) })
			if box.look(t); len(box.asked()) != 1 {
				t.Error("it did not begin after a day")
			}
		})
	}
}

func TestAutoUpdateToldWithoutANetworkCountsFromTheNextAnswer(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.set(func() { box.offline = true })
	box.request(t, false, http.MethodPost, `{"told":"shown"}`)
	box.set(func() { box.at = quietNight.Add(24 * time.Hour) })
	box.look(t)
	if file := box.autoUpdates.read(); !file.ToldAt.IsZero() {
		t.Fatalf("%+v", file)
	}
	box.set(func() { box.offline, box.at = false, quietNight.Add(48*time.Hour) })
	if box.look(t); len(box.asked()) != 0 {
		t.Fatal("it began with the first answer")
	}
	box.set(func() { box.at = quietNight.Add(72 * time.Hour) })
	if box.look(t); len(box.asked()) != 1 {
		t.Error("it did not begin a day after the first answer")
	}
}

func TestAutoUpdateThatWasSwitchedOffStaysOff(t *testing.T) {
	day := `,"changedAt":"2027-01-01T00:00:00Z","changedBy":"here"`
	for name, content := range map[string]string{
		"here, now":                    "",
		"in beta.63":                   `{"on":false` + day + `,"tried":{"version":"","night":"","tries":0,"nights":0}}`,
		"in beta.63, while it was off": `{"on":false}`,
		"in beta.63, after an update":  `{"on":false` + day + `,"last":{"at":"2027-01-01T00:00:00Z","result":"updated","to":"0.0.1-beta.44","read":true}}`,
	} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			if content == "" {
				box.request(t, false, http.MethodPost, `{"told":"shown"}`)
				box.request(t, false, http.MethodPost, `{"on":false}`)
			} else if err := os.WriteFile(box.autoUpdates.path, []byte(content), 0o600); err != nil {
				t.Fatal(err)
			}
			// A page that is still open, and the next version.
			box.request(t, true, http.MethodPost, `{"told":"closed"}`)
			box.Shutdown()
			next := startUpdateHub(t, box.deps)
			box.updateHub = next
			box.set(func() { box.at = quietNight.AddDate(0, 0, 3) })
			box.look(t)
			if _, status := box.request(t, false, http.MethodGet, ""); status.On || status.ByDefault || status.Tell || box.tellsDefault(t) || len(box.asked()) != 0 {
				t.Errorf("%+v, installs %v", status, box.asked())
			}
		})
	}
}

// beta.63 reads "on" alone, also after going back to it.
func TestAutoUpdateByDefaultIsOffForBeta63(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.request(t, false, http.MethodPost, `{"told":"shown"}`)
	data, err := os.ReadFile(box.autoUpdates.path)
	var old struct{ On bool }
	if err != nil || json.Unmarshal(data, &old) != nil || old.On {
		t.Errorf("%s, %v", data, err)
	}
}

// Where it cannot work, the default says and does nothing.
func TestAutoUpdateByDefaultOnlyWhereItWorks(t *testing.T) {
	for _, problem := range []string{"platform", "no_service", "pinned"} {
		box := newAutoUpdateBox(t)
		box.set(func() { box.problem = problem })
		if _, status := box.request(t, false, http.MethodGet, ""); status.On || status.ByDefault || status.Tell || status.Problem != problem || box.tellsDefault(t) {
			t.Errorf("%+v", status)
		}
		if _, status := box.request(t, false, http.MethodPost, `{"on":false}`); status.On {
			t.Errorf("%+v", status)
		}
		box.set(func() { box.problem = "" })
		if _, status := box.request(t, false, http.MethodGet, ""); status.On {
			t.Errorf("%s: off is forgotten once it works: %+v", problem, status)
		}
	}
}

func TestAutoUpdateFileThatIsDamagedMeansOff(t *testing.T) {
	for _, content := range []string{"", "{", `{"on":"true"}`, `[]`} {
		box := newAutoUpdateBox(t)
		if err := os.WriteFile(box.autoUpdates.path, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
		box.look(t)
		if got := box.asked(); len(got) != 0 {
			t.Errorf("%q: installed %v", content, got)
		}
		if _, status := box.request(t, false, http.MethodGet, ""); status.On || box.tellsDefault(t) {
			t.Errorf("%q: %+v", content, status)
		}
	}
	box := newAutoUpdateBox(t)
	if err := os.Symlink("nowhere", box.autoUpdates.path); err == nil && box.autoUpdates.read().ByDefault {
		t.Error("a link to nothing means on")
	}
}

func TestAutoUpdateWaitsForTheRightMoment(t *testing.T) {
	clock := func(hour, minute int) func(*testing.T, *autoUpdateBox) {
		return func(_ *testing.T, box *autoUpdateBox) {
			box.at = time.Date(2027, 1, 5, hour, minute, 0, 0, quietNight.Location())
			box.released = box.at.Add(-13 * time.Hour)
		}
	}
	for name, tc := range map[string]struct {
		change func(t *testing.T, box *autoUpdateBox)
		want   bool
	}{
		"at 02:00":                 {clock(2, 0), true},
		"at 04:44":                 {clock(4, 44), true},
		"at 01:59":                 {clock(1, 59), false},
		"at 04:45":                 {clock(4, 45), false},
		"in the afternoon":         {clock(15, 0), false},
		"a release of 11 hours":    {func(_ *testing.T, box *autoUpdateBox) { box.released = box.at.Add(-11*time.Hour - 59*time.Minute) }, false},
		"a release of 12 hours":    {func(_ *testing.T, box *autoUpdateBox) { box.released = box.at.Add(-12 * time.Hour) }, true},
		"a release from tomorrow":  {func(_ *testing.T, box *autoUpdateBox) { box.released = box.at.Add(24 * time.Hour) }, false},
		"a release without a time": {func(_ *testing.T, box *autoUpdateBox) { box.released = time.Time{} }, false},
		"a clock here that is a day ahead": {func(_ *testing.T, box *autoUpdateBox) {
			box.npmClock, box.released = -24*time.Hour, box.at.Add(-25*time.Hour)
		}, false},
		"a clock here that is a day behind": {func(_ *testing.T, box *autoUpdateBox) {
			box.npmClock, box.released = 24*time.Hour, box.at.Add(11*time.Hour)
		}, true},
		"a withdrawn release":                   {func(_ *testing.T, box *autoUpdateBox) { box.note = "broken, do not use" }, false},
		"the tag back to this version":          {func(_ *testing.T, box *autoUpdateBox) { box.latest = oldRelease }, false},
		"the tag back to an older one":          {func(_ *testing.T, box *autoUpdateBox) { box.latest = "0.0.1-beta.1" }, false},
		"no network":                            {func(_ *testing.T, box *autoUpdateBox) { box.offline = true }, false},
		"a running session":                     {func(_ *testing.T, box *autoUpdateBox) { box.running = []string{"a.jsonl"} }, false},
		"a background job":                      {func(_ *testing.T, box *autoUpdateBox) { box.jobs = 1 }, false},
		"a running session that goes on":        {func(_ *testing.T, box *autoUpdateBox) { box.survive, box.running = true, []string{"a.jsonl"} }, false},
		"a background job of a pi that goes on": {func(_ *testing.T, box *autoUpdateBox) { box.survive, box.jobs = true, 1 }, false},
		"an idle pi in a keeper":                {func(_ *testing.T, box *autoUpdateBox) { box.survive = true }, true},
		"a pi in a terminal runs": {func(_ *testing.T, box *autoUpdateBox) {
			box.lastKnown["terminal.jsonl"] = struct{}{}
		}, false},
		"a session changed 20 minutes ago": {func(_ *testing.T, box *autoUpdateBox) {
			box.fileMod["a.jsonl"] = box.at.Add(-20 * time.Minute)
		}, false},
		"a session changed 40 minutes ago": {func(_ *testing.T, box *autoUpdateBox) {
			box.fileMod["a.jsonl"] = box.at.Add(-40 * time.Minute)
		}, true},
		"started by hand": {func(_ *testing.T, box *autoUpdateBox) { box.problem = "no_service" }, false},
		"it did not start here before": {func(t *testing.T, box *autoUpdateBox) {
			if err := RefuseUpdate(RefusedUpdatesPath(box.agentDir), "v"+newRelease, box.at.Add(-48*time.Hour)); err != nil {
				t.Error(err)
			}
		}, false},
	} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			box.switchOn(t)
			box.set(func() { tc.change(t, box) })
			box.look(t)
			if got := box.asked(); (len(got) == 1) != tc.want {
				t.Errorf("installs: %v", got)
			}
		})
	}
}

func TestAutoUpdateWaitsHalfAnHourAfterTheLastWork(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.switchOn(t)
	box.set(func() { box.running = []string{"a.jsonl"} })
	box.look(t)
	box.set(func() { box.running, box.at = nil, box.at.Add(29*time.Minute) })
	box.look(t)
	if got := box.asked(); len(got) != 0 {
		t.Fatalf("after 29 minutes: %v", got)
	}
	box.set(func() { box.at = box.at.Add(time.Minute) })
	box.look(t)
	if got := box.asked(); len(got) != 1 {
		t.Errorf("after 30 minutes: %v", got)
	}
}

func TestAutoUpdateLooksEveryTenMinutes(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.switchOn(t)
	looks := 0
	for range 60 * 60 / 5 { // an hour of ticks
		if box.mayUpdateItselfNow() {
			looks++
		}
		box.set(func() { box.at = box.at.Add(5 * time.Second) })
	}
	if looks != 6 {
		t.Errorf("%d looks", looks)
	}
}

func TestAutoUpdateLeavesTimeForASchedule(t *testing.T) {
	for name, tc := range map[string]struct {
		cron    string
		enabled bool
		want    bool
	}{
		"in 10 minutes":        {"10 3 * * *", true, false},
		"in 20 minutes":        {"20 3 * * *", true, true},
		"one that is off":      {"10 3 * * *", false, true},
		"one started by hand":  {"", true, true},
		"10 minutes ago":       {"50 2 * * *", true, true},
		"every ten minutes":    {"*/10 * * * *", true, false},
		"in another time zone": {"10 19 * * *", true, true}, // 19:10 in Bangkok
	} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			zone := "Asia/Singapore"
			if name == "in another time zone" {
				zone = "Asia/Bangkok"
			}
			if _, err := box.schedules.Create(schedules.Schedule{Name: name, Instructions: "x", ProjectPath: "/tmp", CronExpr: tc.cron, Timezone: zone, Enabled: tc.enabled}); err != nil {
				t.Fatal(err)
			}
			box.switchOn(t)
			box.look(t)
			if got := box.asked(); (len(got) == 1) != tc.want {
				t.Errorf("installs: %v", got)
			}
		})
	}
}

// The download takes minutes. Whatever changes meanwhile counts.
func TestAutoUpdateIsStoppedRightBeforeTheRestart(t *testing.T) {
	for name, meanwhile := range map[string]func(t *testing.T, box *autoUpdateBox){
		"switched off": func(t *testing.T, box *autoUpdateBox) { box.request(t, false, http.MethodPost, `{"on":false}`) },
		"a session":    func(_ *testing.T, box *autoUpdateBox) { box.set(func() { box.running = []string{"late.jsonl"} }) },
		"a session that is over again": func(_ *testing.T, box *autoUpdateBox) {
			box.fileModMu.Lock()
			box.fileMod["short.jsonl"] = quietNight.Add(-time.Second)
			box.fileModMu.Unlock()
		},
	} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			box.switchOn(t)
			box.onInstall = func() { meanwhile(t, box) }
			box.look(t)
			if box.isRestarting() || len(box.asked()) != 1 {
				t.Fatalf("%+v", box.machineUpdate.snapshot())
			}
			file := box.autoUpdates.read()
			if file.Last != nil || file.Tried.Tries != 1 {
				t.Errorf("it is told, or not counted: %+v", file)
			}
		})
	}
}

func TestAutoUpdateInstallsOnlyTheReleaseItLookedAt(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.switchOn(t)
	box.set(func() { box.at = quietNight })
	// npm gets a newer one between the look and the download.
	box.updateByItself(t.Context(), SettledRelease{Version: "0.0.1-beta.98"})
	if got := box.asked(); len(got) != 0 {
		t.Errorf("it asked for %v", got)
	}
	if file := box.autoUpdates.read(); file.Last != nil {
		t.Errorf("%+v", file)
	}
}

func TestAutoUpdateTriesAFaultyReleaseOnThreeNights(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.install = func(context.Context) error { return errors.New("npm says /home/me/secret is full") }
	box.switchOn(t)
	for day := range 5 {
		box.set(func() { box.at = quietNight.AddDate(0, 0, day) })
		box.look(t)
		box.look(t) // the same night
	}
	if got := box.asked(); len(got) != 3 {
		t.Fatalf("%d installs", len(got))
	}
	box.set(func() { box.latest, box.released = "0.0.1-beta.100", box.at.Add(-13*time.Hour) })
	box.look(t)
	if got := box.asked(); len(got) != 4 || got[3] != "0.0.1-beta.100" {
		t.Errorf("the next release: %v", got)
	}
}

// What is tried again in the same night has an end too, and is told then.
func TestAutoUpdateThatNeverComesToItIsGivenUp(t *testing.T) {
	for want, never := range map[string]func(box *autoUpdateBox){
		// A session begins during every download.
		resultSessionsRunning: func(box *autoUpdateBox) {
			box.onInstall = func() { box.set(func() { box.running = []string{"late.jsonl"} }) }
		},
		// npm on this computer offers another one than the registry, as with a mirror.
		resultOtherRelease: func(box *autoUpdateBox) { box.offered = "0.0.1-beta.98" },
	} {
		t.Run(want, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			box.switchOn(t)
			never(box)
			for day := range 6 {
				for try := range 5 {
					box.set(func() {
						box.running, box.at = nil, quietNight.AddDate(0, 0, day).Add(time.Duration(try*31-59)*time.Minute)
					})
					box.look(t)
				}
				if notice := box.notice(t); day < 2 && notice != nil || day >= 2 && notice["result"] != want {
					t.Errorf("night %d: notice %v", day+1, notice)
				}
			}
			if got := box.asked(); len(got) != 9 {
				t.Errorf("%d tries", len(got))
			}
			box.request(t, false, http.MethodPost, `{"read":"`+box.notice(t)["at"].(string)+`"}`)
			box.set(func() {
				box.latest, box.offered, box.released = "0.0.1-beta.100", "", box.at.Add(-13*time.Hour)
				box.running = nil
				box.onInstall = nil
				box.at = box.at.AddDate(0, 0, 1)
			})
			box.look(t)
			if got := box.asked(); len(got) != 10 || !box.isRestarting() {
				t.Errorf("the next release: %v", got)
			}
		})
	}
}

func TestAutoUpdateLooksAtNpmAgainAfterTheDownload(t *testing.T) {
	for name, meanwhile := range map[string]func(box *autoUpdateBox){
		"deprecated":      func(box *autoUpdateBox) { box.note = "broken" },
		"a newer one":     func(box *autoUpdateBox) { box.latest = "0.0.1-beta.100" },
		"the tag is back": func(box *autoUpdateBox) { box.latest = oldRelease },
		"no answer":       func(box *autoUpdateBox) { box.offline = true },
	} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			box.switchOn(t)
			box.onInstall = func() { box.set(func() { meanwhile(box) }) }
			box.look(t)
			if len(box.asked()) != 1 || box.isRestarting() || box.notice(t) != nil {
				t.Errorf("installs %v, restarting %v, notice %v", box.asked(), box.isRestarting(), box.notice(t))
			}
		})
	}
}

func TestAutoUpdateNeverTakesTheWayWithoutTheChecks(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.switchOn(t)
	box.canInstallWatched = func() bool { return false }
	box.look(t) // RunInstall of the box fails the test
	run := box.machineUpdate.snapshot()
	if run == nil || !run.Automatic || run.Machines[0].Result != resultUnsupported || run.Machines[0].Installed || len(box.asked()) != 0 {
		t.Errorf("%+v", run)
	}
}

func (b *autoUpdateBox) notice(t *testing.T) map[string]any {
	t.Helper()
	_, answer := callHub(t, b.mux, http.MethodGet, "/api/version", "")
	notice, _ := answer["autoUpdate"].(map[string]any)
	return notice
}

func TestAutoUpdateFailureIsToldOnce(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.install = func(context.Context) error { return errors.New("npm says /home/me/secret is full") }
	box.switchOn(t)
	if box.notice(t) != nil {
		t.Error("a notice before anything happened")
	}
	box.look(t)
	notice := box.notice(t)
	if notice["result"] != resultInstallFailed || notice["to"] != newRelease || !strings.Contains(notice["error"].(string), "secret") {
		t.Fatalf("%v", notice)
	}
	if _, status := box.request(t, true, http.MethodGet, ""); status.Last == nil || status.Last.Result != resultInstallFailed || status.Last.Error != "" || !status.Unread {
		t.Errorf("the website gets %+v", status.Last)
	}
	if box.request(t, false, http.MethodPost, `{"read":"2020-01-01T00:00:00Z"}`); box.notice(t) == nil {
		t.Error("the notice of another update was closed")
	}
	if box.request(t, true, http.MethodPost, `{"read":"`+notice["at"].(string)+`"}`); box.notice(t) != nil {
		t.Error("it is still shown")
	}
	box.set(func() { box.at = quietNight.AddDate(0, 0, 1) })
	box.look(t)
	if len(box.asked()) != 2 || box.notice(t) != nil {
		t.Errorf("after the second night: %d installs, notice %v", len(box.asked()), box.notice(t))
	}
}

// The process that begins an update is not the one that tells about it.
func TestAutoUpdateIsToldAfterTheRestart(t *testing.T) {
	for name, tc := range map[string]struct {
		runs    string
		refused bool
		want    string
	}{
		"the new version runs":  {newRelease, false, resultUpdated},
		"it did not start":      {oldRelease, true, resultRolledBack},
		"nothing was restarted": {oldRelease, false, resultOldVersion},
	} {
		t.Run(name, func(t *testing.T) {
			box := newAutoUpdateBox(t)
			box.switchOn(t)
			box.look(t)
			eventually(t, "the restart", box.isRestarting)
			box.Shutdown()
			if tc.refused {
				if err := RefuseUpdate(RefusedUpdatesPath(box.agentDir), newRelease, quietNight.Add(time.Minute)); err != nil {
					t.Fatal(err)
				}
			}
			deps := box.deps
			deps.Updater = newUpdaterOf(tc.runs)
			next := &autoUpdateBox{updateHub: startUpdateHub(t, deps)}
			notice := next.notice(t)
			if notice["result"] != tc.want || notice["from"] != oldRelease || notice["to"] != newRelease {
				t.Fatalf("%v", notice)
			}
			if _, status := next.request(t, false, http.MethodGet, ""); !status.On {
				t.Error("the switch is off after the update")
			}
			// Another update takes the place of the record, not of the notice.
			next.machineUpdate.run = nil
			if next.notice(t) == nil {
				t.Error("the notice is gone")
			}
		})
	}
}

// Nobody has closed the notice about the default by then.
func TestAutoUpdateResultReplacesTheNoticeAboutTheDefault(t *testing.T) {
	for _, fromWebsite := range []bool{false, true} {
		for want, runs := range map[string]string{resultUpdated: newRelease, resultOldVersion: oldRelease} {
			box := newAutoUpdateBox(t)
			box.request(t, fromWebsite, http.MethodPost, `{"told":"shown"}`)
			box.awaitToldAt(t)
			box.set(func() { box.at = quietNight.Add(24 * time.Hour) })
			if !box.tellsDefault(t) {
				t.Fatal("the notice is gone before the update")
			}
			box.look(t)
			eventually(t, "the restart", box.isRestarting)
			box.Shutdown()
			deps := box.deps
			deps.Updater = newUpdaterOf(runs)
			next := &autoUpdateBox{updateHub: startUpdateHub(t, deps)}
			notice := next.notice(t)
			if _, status := next.request(t, fromWebsite, http.MethodGet, ""); notice["result"] != want || next.tellsDefault(t) || status.Tell || !status.Unread || !status.On || !status.ByDefault {
				t.Fatalf("%v, %+v", notice, status)
			}
			next.request(t, fromWebsite, http.MethodPost, `{"read":"`+notice["at"].(string)+`"}`)
			if _, status := next.request(t, fromWebsite, http.MethodGet, ""); next.notice(t) != nil || next.tellsDefault(t) || status.Tell || status.Unread || !status.On {
				t.Errorf("after closing the result: %+v", status)
			}
		}
	}
}

// uninstall.sh removes auto-update.json but not the record of the update, from which the next
// pi-web takes the result again. Its owner has not been told then.
func TestAutoUpdateOldResultDoesNotHideTheNoticeAboutTheDefault(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.request(t, false, http.MethodPost, `{"told":"shown"}`)
	box.awaitToldAt(t)
	box.set(func() { box.at = quietNight.Add(24 * time.Hour) })
	box.look(t)
	eventually(t, "the restart", box.isRestarting)
	box.Shutdown()
	if err := os.Remove(box.autoUpdates.path); err != nil {
		t.Fatal(err)
	}
	deps := box.deps
	deps.Updater = newUpdaterOf(newRelease)
	box.updateHub = startUpdateHub(t, deps)
	box.set(func() { box.at = quietNight.Add(48 * time.Hour) })
	tells := func(when string) {
		t.Helper()
		_, status := box.request(t, false, http.MethodGet, "")
		if file := box.autoUpdates.read(); file.Last == nil || !status.Tell || !box.tellsDefault(t) {
			t.Errorf("%s: %+v, %+v", when, file, status)
		}
	}
	tells("before it was shown")
	box.request(t, false, http.MethodPost, `{"told":"shown"}`)
	tells("shown, not closed")
	box.awaitToldAt(t)
	tells("shown, not closed, and npm has answered")
	box.request(t, false, http.MethodPost, `{"told":"closed"}`)
	if box.tellsDefault(t) {
		t.Error("closed, and still shown")
	}
}

func TestAutoUpdateFailureIsOverOnceTheVersionRuns(t *testing.T) {
	box := newAutoUpdateBox(t)
	failed := autoUpdateResult{At: quietNight, To: newRelease, Result: resultInstallFailed}
	if err := box.autoUpdates.change(func(file *autoUpdateFile) { file.Last = &failed }); err != nil {
		t.Fatal(err)
	}
	if box.unreadAutoUpdate(oldRelease) == nil || box.unreadAutoUpdate("v"+newRelease) != nil {
		t.Error("wrong notice")
	}
}

func TestAutoUpdateSaysWhoSwitchedIt(t *testing.T) {
	box := newAutoUpdateBox(t)
	code, status := box.request(t, true, http.MethodPost, `{"on":true}`)
	if code != http.StatusOK || !status.On || status.ChangedBy != changedByWebsite || !status.ChangedAt.Equal(quietNight) {
		t.Fatalf("%d %+v", code, status)
	}
	box.set(func() { box.at = box.at.Add(time.Hour) })
	if _, status = box.request(t, false, http.MethodPost, `{"on":true}`); status.ChangedBy != changedByWebsite || !status.ChangedAt.Equal(quietNight) {
		t.Errorf("nothing was changed: %+v", status)
	}
	if _, status = box.request(t, false, http.MethodPost, `{"on":false}`); status.On || status.ChangedBy != changedHere {
		t.Errorf("%+v", status)
	}
	info, err := os.Stat(filepath.Join(box.agentDir, "pi-web", "auto-update.json"))
	if err != nil || runtime.GOOS != "windows" && info.Mode().Perm() != 0o600 {
		t.Errorf("%v %v", info, err)
	}
}

func TestAutoUpdateCannotBeSwitchedOnWhereItDoesNothing(t *testing.T) {
	box := newAutoUpdateBox(t)
	box.switchOn(t)
	for _, problem := range []string{"no_service", "platform", "pinned", "npm_command"} {
		box.set(func() { box.problem = problem })
		if _, status := box.request(t, false, http.MethodGet, ""); !status.On || status.Problem != problem {
			t.Errorf("while it is on: %+v", status)
		}
		if code, _ := callHub(t, box.mux, http.MethodPost, "/api/auto-update", `{"on":false}`); code != http.StatusOK {
			t.Errorf("%s: off answers %d", problem, code)
		}
		if code, answer := callHub(t, box.mux, http.MethodPost, "/api/auto-update", `{"on":true}`); code != http.StatusConflict || answer["code"] != problem {
			t.Errorf("%s: on answers %d %v", problem, code, answer)
		}
		box.set(func() { box.problem = "" })
		box.switchOn(t)
	}
}

func TestAutoUpdateTakesNothingElse(t *testing.T) {
	box := newAutoUpdateBox(t)
	for _, body := range []string{``, `{}`, `null`, `{"on":null}`, `{"on":"true"}`, `{"on":true,"version":"1"}`, `{"on":true,"read":"2020-01-01T00:00:00Z"}`, `{"on":true}{}`,
		`{"told":"yes"}`, `{"told":true}`, `{"told":"shown","on":true}`} {
		if code, _ := callHub(t, box.mux, http.MethodPost, "/api/auto-update", body); code != http.StatusBadRequest {
			t.Errorf("%s: %d", body, code)
		}
	}
	if code, _ := callHub(t, box.mux, http.MethodPost, "/api/auto-update?on=1", `{"on":true}`); code != http.StatusBadRequest {
		t.Errorf("with a query: %d", code)
	}
	r := httptest.NewRequest(http.MethodPost, "/api/auto-update", strings.NewReader(`{"on":true}`))
	w := httptest.NewRecorder()
	if box.mux.ServeHTTP(w, r); w.Code == http.StatusOK {
		t.Error("without the token")
	}
	if file := box.autoUpdates.read(); file.On || file.ToldBy != "" {
		t.Errorf("%+v", file)
	}
}

func TestAHubSwitchesAutoUpdateButNeverSaysThatItWasRead(t *testing.T) {
	box := newAutoUpdateBox(t)
	send := func(body string) int {
		req := httptest.NewRequest(http.MethodPost, "/api/auto-update", strings.NewReader(body))
		req.Header.Set(machines.HubHeader, "1")
		rec := httptest.NewRecorder()
		box.handleChangeAutoUpdate(rec, req)
		return rec.Code
	}
	for body, want := range map[string]int{
		`{"told":"shown"}`: http.StatusForbidden, `{"told":"closed"}`: http.StatusForbidden,
		`{"read":"2027-01-02T03:04:05Z"}`: http.StatusForbidden, `{"on":false}`: http.StatusOK,
	} {
		if got := send(body); got != want {
			t.Errorf("%s: %d, want %d", body, got, want)
		}
	}
	if _, status := box.request(t, false, http.MethodGet, ""); status.On || status.ChangedBy != changedByHub {
		t.Errorf("%+v", status)
	}
}
