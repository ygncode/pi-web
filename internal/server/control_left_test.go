package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/schedules"
	"pi-web/internal/workers"
)

// stoppingSender notes which sessions were stopped and whose pi was ended.
type stoppingSender struct {
	*fakeSender
	mu             sync.Mutex
	aborted, ended []string
	runsCommand    atomic.Bool // the file watcher reads the status too
}

func (e *stoppingSender) Status(sessionID string) workers.WorkerStatus {
	if e.runsCommand.Load() {
		return workers.WorkerStatus{State: workers.WorkerStateRunning, BashOnly: true}
	}
	return e.fakeSender.Status(sessionID)
}

func (e *stoppingSender) Abort(_ context.Context, sessionID string) error {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.aborted = append(e.aborted, sessionID)
	return nil
}

func (e *stoppingSender) CloseWorker(sessionID string) error {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.ended = append(e.ended, sessionID)
	return nil
}

func (e *stoppingSender) take() (aborted, ended []string) {
	e.mu.Lock()
	defer e.mu.Unlock()
	aborted, ended = e.aborted, e.ended
	e.aborted, e.ended = nil, nil
	slices.Sort(aborted)
	slices.Sort(ended)
	return aborted, ended
}

type leftTest struct {
	*Server
	t          *testing.T
	mux        *http.ServeMux
	sender     *stoppingSender
	enrollment string
	win        auth.OtherComputer
	ahead      atomic.Int64 // how far the clock was moved; the file watcher reads it too
}

func startLeft(t *testing.T) *leftTest {
	start := time.Now()
	l := &leftTest{t: t, sender: &stoppingSender{fakeSender: &fakeSender{commandsReady: true}}}
	l.Server, _ = startPiWeb(t, remoteToken, l.sender, func(deps *Deps) { deps.Now = func() time.Time { return start.Add(time.Duration(l.ahead.Load())) } })
	l.mux = http.NewServeMux()
	l.Register(l.mux)
	l.connect("k")
	l.SetControlCallers(l.enrollment, []string{winCaller.ID})
	return l
}

func (l *leftTest) connect(key string) {
	l.t.Helper()
	config := remote.Config{URL: "https://example.com", MachineID: controlMiniID, Key: "prc_" + controlMiniID + "_" + strings.Repeat(key, 43)}
	if err := remote.SaveConfig(remote.ConfigPath(l.agentDir), config); err != nil {
		l.t.Fatal(err)
	}
	if l.enrollment == "" {
		l.enrollment = config.Enrollment()
		l.win = auth.OtherComputer{ID: winCaller.Scope(l.enrollment), Name: "win"}
	}
}

func (l *leftTest) asWin(path, body string) map[string]any {
	l.t.Helper()
	r := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
	r.RemoteAddr = "remote"
	r = r.WithContext(auth.WithOtherComputer(r.Context(), l.win))
	if !l.NoteControl(r, l.enrollment, winCaller) {
		l.t.Fatal("not logged")
	}
	w := httptest.NewRecorder()
	l.mux.ServeHTTP(w, r)
	var answer map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &answer); err != nil || w.Code >= 300 {
		l.t.Fatalf("%s: %d %s", path, w.Code, w.Body)
	}
	return answer
}

func (l *leftTest) setUp() (session, schedule string) {
	l.t.Helper()
	session = l.asWin("/api/new-session", `{"path":`+strconv.Quote(l.t.TempDir())+`}`)["id"].(string)
	l.asWin("/api/chat/queue?id="+session, `{"message":"pi-web remote control on"}`)
	schedule = l.asWin("/api/schedules", `{"name":"n","instructions":"i","cronExpr":"* * * * *"}`)["schedule"].(map[string]any)["id"].(string)
	l.sender.take()
	return session, schedule
}

func (l *leftTest) end() {
	l.t.Helper()
	if err := l.endLeft(); err != nil {
		l.t.Fatal(err)
	}
}

func (l *leftTest) queued(session string) int {
	l.t.Helper()
	queue, err := l.chatQueue.List(session)
	if err != nil {
		l.t.Fatal(err)
	}
	return len(queue.Items)
}

func TestWhatAnotherComputerSetUpEndsWithItsAccess(t *testing.T) {
	offFile := func(l *leftTest) string {
		return filepath.Join(filepath.Dir(remote.ConfigPath(l.agentDir)), "remote-control-off")
	}
	for name, each := range map[string]struct {
		change func(*leftTest)
		ends   bool
	}{
		"allowed":                {func(*leftTest) {}, false},
		"list of another line":   {func(l *leftTest) { l.SetControlCallers("website:old", nil) }, false},
		"removed on the website": {func(l *leftTest) { l.SetControlCallers(l.enrollment, []string{"macmacmacmacmac0"}) }, true},
		"switched off here": {func(l *leftTest) {
			if err := os.WriteFile(offFile(l), nil, 0o600); err != nil {
				l.t.Fatal(err)
			}
		}, true},
		"disconnected": {func(l *leftTest) {
			if err := remote.RemoveConfig(remote.ConfigPath(l.agentDir)); err != nil {
				l.t.Fatal(err)
			}
		}, true},
		"connected anew": {func(l *leftTest) { l.connect("n") }, true},
	} {
		t.Run(name, func(t *testing.T) {
			l := startLeft(t)
			session, schedule := l.setUp()
			own, err := l.schedules.Create(schedules.Schedule{ID: "own", Name: "own", Instructions: "i", CronExpr: "* * * * *", Enabled: true})
			if err != nil {
				t.Fatal(err)
			}
			if _, err := l.chatQueue.Add(session, "by the user", "", nil, sourceThisPage); err != nil {
				t.Fatal(err)
			}
			each.change(l)
			l.end()
			aborted, ended := l.sender.take()
			its, err := l.schedules.Get(schedule)
			if err != nil {
				t.Fatal(err)
			}
			if got := slices.Equal(aborted, []string{session}) && slices.Equal(ended, []string{session}); got != each.ends {
				t.Errorf("stopped %v, ended %v", aborted, ended)
			}
			if its.Enabled == each.ends {
				t.Errorf("its schedule is on: %v", its.Enabled)
			}
			if want := map[bool]int{true: 1, false: 2}[each.ends]; l.queued(session) != want {
				t.Errorf("%d messages wait, want %d", l.queued(session), want)
			}
			if own, _ = l.schedules.Get("own"); !own.Enabled {
				t.Error("the user's own schedule was switched off")
			}
		})
	}
}

func TestWhatItLeftCannotSwitchItOnAgain(t *testing.T) {
	l := startLeft(t)
	session, _ := l.setUp()
	off := filepath.Join(filepath.Dir(remote.ConfigPath(l.agentDir)), "remote-control-off")
	if err := os.WriteFile(off, nil, 0o600); err != nil {
		t.Fatal(err)
	}
	l.end()
	l.sender.take()
	// Its run was quicker.
	if err := os.Remove(off); err != nil {
		t.Fatal(err)
	}
	if l.mayRunLeft(l.win.ID, nil) {
		t.Error("its work may start again")
	}
	l.end()
	if aborted, _ := l.sender.take(); !slices.Equal(aborted, []string{session}) {
		t.Errorf("stopped %v", aborted)
	}
}

func TestASessionOfAComputerThatIsOffStartsOnlyByTheUser(t *testing.T) {
	l := startLeft(t)
	session, _ := l.setUp()
	l.SetControlCallers(l.enrollment, nil)
	l.end()
	l.ahead.Add(int64(controlLeftGrace))
	l.end()
	l.sender.take()
	l.end()
	if aborted, ended := l.sender.take(); len(aborted)+len(ended) != 0 {
		t.Errorf("for ever: %v %v", aborted, ended)
	}
	// A report of a session below it.
	if _, err := l.chatQueue.Add(session, "report", "", nil, ""); err != nil {
		t.Fatal(err)
	}
	drainer := newQueueDrainer(l.Server)
	drainer.drainSession(session)
	if l.queued(session) != 1 {
		t.Error("a report started it")
	}
	l.noteUserMessage(session, sourceThisPage)
	if by, err := l.leftBy(control.LeftSession, session); by != "" || err != nil {
		t.Errorf("still of %q", by)
	}
}

func TestAfterAStartWorkOfOthersWaitsForTheList(t *testing.T) {
	l := startLeft(t)
	session, schedule := l.setUp()
	l.SetControlCallers("", nil) // as after a start: no list yet
	runs := func() int {
		got, err := l.schedules.ListRuns(schedule, 10)
		if err != nil {
			t.Fatal(err)
		}
		return len(got)
	}
	state := map[string]scheduleState{}
	l.evaluateSchedules(state)
	l.ahead.Add(int64(2 * time.Minute))
	l.evaluateSchedules(state)
	newQueueDrainer(l.Server).drainSession(session)
	l.end()
	time.Sleep(50 * time.Millisecond)
	its, err := l.schedules.Get(schedule)
	if err != nil || runs() != 0 || l.queued(session) != 1 || !its.Enabled {
		t.Fatalf("%d runs, %d messages wait, on: %v, %v", runs(), l.queued(session), its.Enabled, err)
	}
	// It is not lost.
	l.SetControlCallers(l.enrollment, []string{winCaller.ID})
	l.evaluateSchedules(state)
	waitUntil(t, "the run that was due", func() bool { return runs() == 1 })
	newQueueDrainer(l.Server).drainSession(session)
	if l.queued(session) != 0 {
		t.Error("the message still waits")
	}
}

func TestASessionThatCannotBeNotedIsNotKept(t *testing.T) {
	l := startLeft(t)
	if _, err := l.db.Exec(`DROP TABLE control_left`); err != nil {
		t.Fatal(err)
	}
	for path, body := range map[string]string{
		"/api/new-session": `{"path":` + strconv.Quote(t.TempDir()) + `}`,
		"/api/btw/new":     `{"path":` + strconv.Quote(t.TempDir()) + `,"parent":""}`,
	} {
		r := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
		r.RemoteAddr = "remote"
		w := httptest.NewRecorder()
		l.mux.ServeHTTP(w, r.WithContext(auth.WithOtherComputer(r.Context(), l.win)))
		files, err := filepath.Glob(filepath.Join(l.sessionsDir, "*", "*.jsonl"))
		if w.Code != http.StatusInternalServerError || err != nil || len(files) != 0 {
			t.Errorf("%s: %d %s, files %v %v", path, w.Code, w.Body, files, err)
		}
	}
}

func TestTheLogNamesWhatWasMade(t *testing.T) {
	l := startLeft(t)
	session, schedule := l.setUp()
	fork := l.asWin("/api/btw/new", `{"path":`+strconv.Quote(t.TempDir())+`,"parent":""}`)["id"].(string)
	l.NoteControlRefused(l.enrollment, winCaller)
	log, err := l.control.Log(100)
	if err != nil {
		t.Fatal(err)
	}
	var began, scheduled []string
	refused := 0
	for _, entry := range log {
		switch entry.Kind {
		case control.Began:
			began = append(began, entry.SessionID)
		case control.Scheduled:
			scheduled = append(scheduled, entry.ScheduleID)
		case control.Refused:
			refused++
		}
	}
	want := []string{session, fork}
	slices.Sort(want)
	slices.Sort(began)
	if !slices.Equal(began, want) || !slices.Equal(scheduled, []string{schedule}) || refused != 1 {
		t.Errorf("began %v, scheduled %v, refused %d", began, scheduled, refused)
	}
}

func TestAnotherComputerCannotTurnFileEditingOn(t *testing.T) {
	s, mux := startUsed(t)
	for _, key := range []string{settingProjectFilesEdit, settingTerminalEnabled} {
		if w := askAsWin(s, mux, http.MethodPost, "/api/settings", `{"settings":{"`+key+`":"true"}}`); w.Code != http.StatusForbidden {
			t.Errorf("%s: %d %s", key, w.Code, w.Body)
		}
	}
}

// drain sends what may go, and waits until pi has it.
func (l *leftTest) drain(session string) {
	l.t.Helper()
	if l.queueDrainer == nil {
		l.queueDrainer = newQueueDrainer(l.Server)
	}
	l.queueDrainer.drainSession(session)
	waitUntil(l.t, "the message at pi", func() bool { return !l.queueDrainer.isDispatching(session) })
}

// rest makes the file of the session old enough, or it counts as running outside pi-web.
func (l *leftTest) rest(session string) {
	l.t.Helper()
	found, err := l.resolveSummary(session)
	if err != nil {
		l.t.Fatal(err)
	}
	l.ahead.Add(int64(2 * time.Minute))
	makeOld(l.t, l.Server, session, found.Path)
}

func TestARunOfAnotherComputerEndsAlsoAfterAMessageOfTheUser(t *testing.T) {
	l := startLeft(t)
	session, _ := l.setUp()
	l.rest(session)
	l.noteUserMessage(session, sourceThisPage) // his goes first, and the session is his
	if by, err := l.leftBy(control.LeftSession, session); by != "" || err != nil {
		t.Fatalf("still of %q, %v", by, err)
	}
	l.drain(session)
	if n := l.queued(session); n != 0 {
		t.Fatalf("%d messages wait", n)
	}
	l.SetControlCallers(l.enrollment, nil)
	l.sender.take()
	l.end()
	if aborted, ended := l.sender.take(); !slices.Equal(aborted, []string{session}) || !slices.Equal(ended, []string{session}) {
		t.Errorf("stopped %v, ended %v", aborted, ended)
	}
}

func TestAWaitingReloadOfAnotherComputerIsMarkedToo(t *testing.T) {
	l := startLeft(t)
	session := l.asWin("/api/new-session", `{"path":`+strconv.Quote(t.TempDir())+`}`)["id"].(string)
	l.asWin("/api/chat/queue?id="+session, `{"message":"/reload"}`)
	l.rest(session)
	l.noteUserMessage(session, sourceThisPage) // the session is the user's
	l.drain(session)
	if by, err := l.leftBy(control.LeftSession, session); by != l.win.ID || err != nil || l.queued(session) != 0 {
		t.Errorf("of %q, %v, %d wait", by, err, l.queued(session))
	}
}

func TestNothingIsSentThatCannotBeNoted(t *testing.T) {
	l := startLeft(t)
	session, _ := l.setUp()
	l.rest(session)
	if _, err := l.db.Exec(`DROP TABLE control_left`); err != nil {
		t.Fatal(err)
	}
	l.drain(session)
	if n := l.queued(session); n != 1 {
		t.Errorf("%d messages wait, want 1", n)
	}
	// Whose it is cannot be told, so it is not the user's.
	if l.mayRunLeft(l.leftBy(control.LeftSession, session)) || l.maySend("", session) {
		t.Error("it may start")
	}
	if !l.maySend(sourceThisPage, session) {
		t.Error("the user's own message may not go")
	}
}

func TestAShellCommandOfAnotherComputerStaysItsOwn(t *testing.T) {
	l := startLeft(t)
	session, _ := l.setUp()
	l.sender.runsCommand.Store(true)
	l.noteUserMessage(session, sourceThisPage)
	if by, err := l.leftBy(control.LeftSession, session); by != l.win.ID || err != nil {
		t.Errorf("of %q, %v", by, err)
	}
}

func TestAMessageOfTheUserPassesOneThatMayNotGo(t *testing.T) {
	l := startLeft(t)
	session, _ := l.setUp()
	l.rest(session)
	if _, err := l.chatQueue.Add(session, "by the user", "", nil, sourceThisPage); err != nil {
		t.Fatal(err)
	}
	l.SetControlCallers("", nil) // no list yet, so the first one waits
	l.drain(session)
	queue, err := l.chatQueue.List(session)
	if err != nil || len(queue.Items) != 1 || queue.Items[0].Message == "by the user" {
		t.Errorf("%+v %v", queue.Items, err)
	}
}

func TestStartAnywayIsInTheLogAsResumed(t *testing.T) {
	for do, want := range map[string]control.Kind{"pause": control.Stopped, "stop": control.Stopped, "resume": control.Resumed, "start": control.Resumed} {
		s, _ := startUsed(t)
		s.NoteControl(httptest.NewRequest(http.MethodPost, machines.PausePath+"?number=1&do="+do+"&id=x", nil), "website:test", winCaller)
		if log, err := s.control.Log(5); err != nil || len(log) != 1 || log[0].Kind != want {
			t.Errorf("%s: %+v %v", do, log, err)
		}
	}
}

func TestNoRestartElsewhereDuringAnUpdateAlsoWithAQuery(t *testing.T) {
	s, mux := startUsed(t)
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	s.machineUpdate.mu.Lock()
	s.machineUpdate.run = &machineUpdate{}
	s.machineUpdate.mu.Unlock()
	for _, path := range []string{"/api/restart", "/api/restart?x=1"} {
		r := httptest.NewRequest(http.MethodPost, "/api/ui/control", strings.NewReader(`{"to":"mini","method":"POST","path":"`+path+`"}`+"\n"))
		r.RemoteAddr = "127.0.0.1:5000"
		r.Header.Set("X-Pi-Token", remoteToken)
		r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, r)
		if w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "update of your machines") {
			t.Errorf("%s: %d %s", path, w.Code, w.Body)
		}
	}
}
