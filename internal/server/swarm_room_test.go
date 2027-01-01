package server

import (
	"bytes"
	"fmt"
	"maps"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

// roomSender has sessions that run, each with a pi.
type roomSender struct {
	statusSender
	pid int // of the pi of lead.jsonl
}

func (s *roomSender) Snapshot() []workers.WorkerSnapshot {
	s.statusMu.Lock()
	defer s.statusMu.Unlock()
	all := []workers.WorkerSnapshot{{SessionID: "lead.jsonl", PID: s.pid}}
	for id := range s.busy {
		if id != "lead.jsonl" {
			all = append(all, workers.WorkerSnapshot{SessionID: id})
		}
	}
	return all
}

var responding = workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m"}

func startRoomServer(t *testing.T) (*Server, string, *roomSender) {
	t.Helper()
	sender := &roomSender{pid: os.Getpid()}
	// With a queue drainer, whose loop does not run: the tests look.
	s, srv := startPiWeb(t, "", sender, func(deps *Deps) { deps.DisableBackgroundJobs = false })
	writeSessionFile(t, s.sessionsDir, "p", "lead.jsonl")
	return s, srv.URL, sender
}

func newBelowLead(t *testing.T, url string) string {
	t.Helper()
	status, answer := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "")
	if status != http.StatusOK {
		t.Fatalf("%d %v", status, answer)
	}
	return answer["id"].(string)
}

func setRoom(s *Server, memoryGB, diskGB, load float64) {
	s.room.mu.Lock()
	defer s.room.mu.Unlock()
	s.room.read = func() roomReading { return roomReading{&memoryGB, &diskGB, &load} }
}

func TestWhyThereIsNoRoom(t *testing.T) {
	s, url, sender := startRoomServer(t)
	look := func() string {
		s.room.mu.Lock()
		defer s.room.mu.Unlock()
		if why := s.lookForRoomLocked(t.Context()); why != nil {
			return why.Reason
		}
		return ""
	}
	for want, room := range map[string][3]float64{"": {2, 5, 0.9}, "memory": {1.9, 50, 0}, "disk": {20, 4.9, 0}, "load": {20, 50, 1}} {
		if setRoom(s, room[0], room[1], room[2]); look() != want {
			t.Errorf("%v: %q, want %q", room, look(), want)
		}
	}
	setRoom(s, 20, 50, 0)
	busy := map[string]workers.WorkerStatus{"lead.jsonl": responding}
	for range originalSwarmLimits.Running {
		if look() != "" {
			t.Fatalf("full with %d", len(busy)-1)
		}
		busy[newBelowLead(t, url)] = responding
		sender.set(busy)
	}
	if look() != "running" {
		t.Fatal("not full")
	}
	// A shell command of the user is no run.
	for id := range busy {
		if id != "lead.jsonl" {
			busy[id] = workers.WorkerStatus{State: workers.WorkerStateRunning, Model: "m", BashOnly: true}
			break
		}
	}
	if sender.set(busy); look() != "" {
		t.Fatal("a shell command counts")
	}
	if err := s.saveSwarmLimits(swarmLimits{}); err != nil {
		t.Fatal(err)
	}
	if setRoom(s, 0, 0, 99); look() != "" {
		t.Fatal("0 does not turn a check off")
	}
}

func TestTheFirstMessageWaitsForRoom(t *testing.T) {
	s, url, _ := startRoomServer(t)
	child := newBelowLead(t, url)
	setRoom(s, 1, 50, 0)
	// Its file was just written, as always when the message follows at once.
	s.fileModMu.Lock()
	s.fileMod[child] = time.Now().Add(time.Hour)
	s.fileModMu.Unlock()
	if !s.computeRunningStatus(child) {
		t.Fatal("it does not count as running")
	}
	queued := func() int {
		list, err := s.chatQueue.List(child)
		if err != nil {
			t.Fatal(err)
		}
		return len(list.Items)
	}
	status, answer := askFromProgram(t, url+"/api/chat/queue?id="+child, `{"message":"Build it"}`, "")
	if status != http.StatusCreated || answer["held"] != "1.00 GB of memory are free on this computer, and 2 are needed; it starts by itself when there is room" {
		t.Fatalf("%d %v", status, answer)
	}
	var swarm struct {
		Sessions []swarmSession
		NoRoom   *noRoom
	}
	getSwarmJSON(t, url+"/api/swarm?id=lead.jsonl", &swarm)
	if swarm.Sessions[1].State != "held" || swarm.NoRoom == nil || swarm.NoRoom.Reason != "memory" {
		t.Fatalf("%+v", swarm)
	}
	if row, err := s.readSessionIndexRow(child); err != nil || !row.Held {
		t.Fatalf("%+v %v", row, err)
	}
	s.startWaiting(t.Context())
	s.queueDrainer.drainSession(child)
	if queued() != 1 {
		t.Fatal("it started without room")
	}
	// A session cannot start it.
	if status, _ := askFromProgram(t, url+"/api/swarm?id="+child, `{"startAnyway":true}`, ""); status != http.StatusForbidden {
		t.Fatalf("a session starts it anyway: %d", status)
	}
	setRoom(s, 10, 50, 0)
	s.fileModMu.Lock()
	delete(s.fileMod, child)
	s.fileModMu.Unlock()
	s.startWaiting(t.Context())
	if waits, err := s.swarms.IsWaiting(child); waits || err != nil {
		t.Fatal("it still waits", err)
	}
	s.queueDrainer.drainSession(child)
	eventually(t, "the message to go out", func() bool { return queued() == 0 })
}

func TestTheUserNeedNotWait(t *testing.T) {
	for name, start := range map[string]func(url, child string){
		"the button": func(url, child string) { askFromProgram(t, url+"/api/swarm?id="+child, `{"startAnyway":true}`, url) },
		"a message": func(url, child string) {
			askFromProgram(t, url+"/api/chat/queue?id="+child, `{"message":"Start"}`, url)
		},
	} {
		t.Run(name, func(t *testing.T) {
			s, url, _ := startRoomServer(t)
			child := newBelowLead(t, url)
			setRoom(s, 1, 50, 0)
			askFromProgram(t, url+"/api/chat/queue?id="+child, `{"message":"Build it"}`, "")
			if waits, _ := s.swarms.IsWaiting(child); !waits {
				t.Fatal("it does not wait")
			}
			start(url, child)
			if waits, _ := s.swarms.IsWaiting(child); waits {
				t.Fatal("it still waits")
			}
		})
	}
}

// Two fields changed one after the other, before the page has the first answer.
func TestOneLimitChangesNoOther(t *testing.T) {
	_, srv := startPiWeb(t, "", nil)
	postSwarm(t, srv.URL+"/api/swarm-rules", `{"limits":{"running":6}}`)
	answer := postSwarm(t, srv.URL+"/api/swarm-rules", `{"limits":{"memoryGB":1.2}}`)
	want := map[string]any{"running": 6.0, "memoryGB": 1.2, "diskGB": 5.0, "load": 1.0}
	if !maps.Equal(answer["limits"].(map[string]any), want) {
		t.Fatalf("%v", answer["limits"])
	}
	for _, bad := range []string{`{"running":-1}`, `{"running":"many"}`, `7`} {
		if answer := postSwarm(t, srv.URL+"/api/swarm-rules", `{"limits":`+bad+`}`); answer["status"] != http.StatusBadRequest {
			t.Errorf("%s: %v", bad, answer["status"])
		}
	}
}

// Two that ask at once must not both take the last place.
func TestALetInSessionCountsBeforeItRuns(t *testing.T) {
	s, url, _ := startRoomServer(t)
	if err := s.saveSwarmLimits(swarmLimits{Running: 1}); err != nil {
		t.Fatal(err)
	}
	first, second := newBelowLead(t, url), newBelowLead(t, url)
	ask := func(id string) bool {
		_, isWaiting, _ := s.waitForRoom(requestOf(t, s), id)
		return isWaiting
	}
	if ask(first) || !ask(second) {
		t.Fatal("not one of two")
	}
	if ask(first) {
		t.Fatal("its next message waits")
	}
	s.room.mu.Lock()
	s.room.starting[first] = s.now().Add(-2 * startTime) // its pi never came
	s.room.mu.Unlock()
	s.startWaiting(t.Context())
	if waits, _ := s.swarms.IsWaiting(second); waits {
		t.Fatal("a place is lost for ever")
	}
}

// requestOf is a request of the program below the pi of lead.jsonl, seen in a handler.
func requestOf(t *testing.T, s *Server) *http.Request {
	t.Helper()
	requests := make(chan *http.Request, 1)
	release := make(chan struct{})
	srv := httptest.NewServer(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		requests <- r
		<-release
	}))
	t.Cleanup(srv.Close)
	t.Cleanup(func() { close(release) })
	go func() { _, _ = http.Post(srv.URL, "application/json", strings.NewReader("{}")) }()
	r := <-requests
	if s.isByUser(r) {
		t.Fatal("it counts as the user")
	}
	return r
}

func TestHeIsToldOnceOfALongWait(t *testing.T) {
	s, url, _ := startRoomServer(t)
	push, pushes := readablePushes(t)
	s.push = push
	setRoom(s, 1, 50, 0)
	for range 2 {
		if err := s.swarms.Wait(newBelowLead(t, url)); err != nil {
			t.Fatal(err)
		}
	}
	s.startWaiting(t.Context())
	if _, err := s.db.Exec(`UPDATE swarm_waiting SET since = since - ?`, longWait.Milliseconds()); err != nil {
		t.Fatal(err)
	}
	s.startWaiting(t.Context())
	s.startWaiting(t.Context())
	if got := <-pushes; got["body"] != "hello needs you" {
		t.Fatalf("%v", got)
	}
	select {
	case again := <-pushes:
		t.Fatalf("told twice: %v", again)
	case <-time.After(200 * time.Millisecond):
	}
}

// waitingChild is a session whose first message waits.
func waitingChild(t *testing.T) (s *Server, url, child string) {
	t.Helper()
	s, url, _ = startRoomServer(t)
	child = newBelowLead(t, url)
	setRoom(s, 1, 50, 0)
	if _, answer := askFromProgram(t, url+"/api/chat/queue?id="+child, `{"message":"Build it"}`, ""); answer["held"] == nil {
		t.Fatalf("%v", answer)
	}
	return s, url, child
}

func postChat(t *testing.T, url, id string, fields map[string]string) int {
	t.Helper()
	var form bytes.Buffer
	writer := multipart.NewWriter(&form)
	for name, value := range fields {
		_ = writer.WriteField(name, value)
	}
	writer.Close()
	req, _ := http.NewRequest(http.MethodPost, url+"/api/chat?id="+id, &form)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	req.Header.Set("Origin", url)
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	return res.StatusCode
}

func TestAStoppedSendDoesNotGoToOneThatWaits(t *testing.T) {
	s, url, child := waitingChild(t)
	s.stoppedSends.add([]string{"x"})
	postChat(t, url, child, map[string]string{"message": "He has it back", "sendId": "x"})
	list, err := s.chatQueue.List(child)
	if err != nil || len(list.Items) != 1 {
		t.Fatalf("%+v %v", list.Items, err)
	}
	if waits, _ := s.swarms.IsWaiting(child); !waits {
		t.Fatal("it waits no more")
	}
}

func TestWithoutAMessageASessionWaitsForNothing(t *testing.T) {
	for _, how := range []string{http.MethodDelete, http.MethodPost} {
		s, url, child := waitingChild(t)
		path := "/api/chat/queue?id=" + child + "&position=1"
		if how == http.MethodPost {
			path = "/api/chat/queue/take?id=" + child + "&position=1"
		}
		req, _ := http.NewRequest(how, url+path, nil)
		res, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
		if waits, _ := s.swarms.IsWaiting(child); waits || res.StatusCode != http.StatusOK {
			t.Fatalf("%s: %d, waits %v", how, res.StatusCode, waits)
		}
		s.room.mu.Lock()
		if len(s.room.starting) != 0 {
			t.Errorf("%s: it takes a place", how)
		}
		s.room.mu.Unlock()
		// The next one is checked again.
		if _, answer := askFromProgram(t, url+"/api/chat/queue?id="+child, `{"message":"again"}`, ""); answer["held"] == nil {
			t.Fatalf("%s: %v", how, answer)
		}
	}
}

// Who asks can take seconds to find out. Nobody else may wait for that.
func TestTheLockOfTheRoomIsNotHeldWhileLookingForTheCaller(t *testing.T) {
	s, _, _ := startRoomServer(t)
	s.room.mu.Lock()
	defer s.room.mu.Unlock()
	done := make(chan struct{})
	go func() {
		s.waitForRoom(httptest.NewRequest(http.MethodPost, "/", nil), "lead.jsonl") // an ordinary message
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(10 * time.Second):
		t.Fatal("an ordinary message waits for the lock")
	}
}

func TestWhatHeWritesToOneThatWaitsStartsTheReportRunsAgain(t *testing.T) {
	s, url, child := waitingChild(t)
	swarm, err := s.swarms.Of(child)
	if err != nil {
		t.Fatal(err)
	}
	if ok, err := s.swarms.TakeReportRun(swarm.ID); !ok || err != nil {
		t.Fatal(err)
	}
	if status := postChat(t, url, child, map[string]string{"message": "Start"}); status != http.StatusAccepted {
		t.Fatal(status)
	}
	if runs, err := s.swarms.ReportRuns(swarm.ID); runs != 0 || err != nil {
		t.Fatal(runs, err)
	}
}

// Every Stop and every message takes the lock of the stopped sends.
func TestLookingForRoomHoldsUpNoStop(t *testing.T) {
	s, url, _ := startRoomServer(t)
	child := newBelowLead(t, url)
	s.room.mu.Lock()
	sent := make(chan struct{})
	go func() {
		defer close(sent)
		postChat(t, url, child, map[string]string{"message": "Build it", "sendId": "a"})
	}()
	time.Sleep(time.Second) // it waits for the room now
	stopped := make(chan struct{})
	go func() {
		s.stoppedSends.add([]string{"a"})
		close(stopped)
	}()
	select {
	case <-stopped:
	case <-time.After(5 * time.Second):
		t.Error("a Stop waits for the room")
	}
	s.room.mu.Unlock()
	<-sent
	<-stopped
	if list, err := s.chatQueue.List(child); err != nil || len(list.Items) != 0 {
		t.Fatalf("stopped while it looked for room, and sent all the same: %+v %v", list.Items, err)
	}
	if waits, _ := s.swarms.IsWaiting(child); waits {
		t.Fatal("it waits for nothing")
	}
}

// He takes his message back while pi-web looks for room: the session goes on waiting.
func TestAMessageThatIsStoppedOpensNothing(t *testing.T) {
	s, url, child := waitingChild(t)
	byUser := httptest.NewRequest(http.MethodPost, url+"/api/chat?id="+child, nil)
	byUser.RemoteAddr = "192.0.2.1:1" // no program of this computer
	_, isHeld, opens := s.waitForRoom(byUser, child)
	if !isHeld || !opens {
		t.Fatal(isHeld, opens)
	}
	s.stoppedSends.add([]string{"x"})
	s.queueUntilRoom(httptest.NewRecorder(), byUser, child, "x", chat.Request{Message: "Start"}, "", opens)
	if waits, _ := s.swarms.IsWaiting(child); !waits {
		t.Fatal("the message before it goes out")
	}
	s.queueUntilRoom(httptest.NewRecorder(), byUser, child, "y", chat.Request{Message: "Start"}, "", opens)
	if waits, _ := s.swarms.IsWaiting(child); waits {
		t.Fatal("what he wrote did not open it")
	}
}
