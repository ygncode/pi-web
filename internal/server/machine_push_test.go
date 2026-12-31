package server

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/ecdh"
	"crypto/hkdf"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"maps"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/schedules"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

// readablePushes is a push service with one subscribed browser, whose
// notifications arrive decrypted.
func readablePushes(t *testing.T) (*PushManager, <-chan map[string]string) {
	t.Helper()
	key, err := ecdh.P256().GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	secret := make([]byte, 16)
	received := make(chan map[string]string, 1000)
	service := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		payload, err := decryptPush(key, secret, body)
		if err != nil {
			t.Errorf("push: %v", err)
		}
		if got := r.Header.Get("TTL"); got != "14400" {
			t.Errorf("TTL = %q, want 4 hours", got)
		}
		if _, err := strconv.ParseInt(payload["endedAt"], 10, 64); err != nil {
			t.Errorf("endedAt: %v", err)
		}
		w.WriteHeader(http.StatusCreated)
		received <- payload
	}))
	t.Cleanup(service.Close)
	push, err := NewPushManager(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	push.client = service.Client()
	sub := pushSub{Endpoint: service.URL + "/push"}
	sub.Keys.P256dh = base64.RawURLEncoding.EncodeToString(key.PublicKey().Bytes())
	sub.Keys.Auth = base64.RawURLEncoding.EncodeToString(secret)
	push.subs[sub.Endpoint] = sub
	return push, received
}

// decryptPush does what a browser does with a push message (RFC 8291).
func decryptPush(key *ecdh.PrivateKey, secret, body []byte) (map[string]string, error) {
	salt, sender, sealed := body[:16], body[21:21+65], body[21+65:]
	peer, err := ecdh.P256().NewPublicKey(sender)
	if err != nil {
		return nil, err
	}
	shared, err := key.ECDH(peer)
	if err != nil {
		return nil, err
	}
	info := "WebPush: info\x00" + string(key.PublicKey().Bytes()) + string(sender)
	input, _ := hkdf.Key(sha256.New, shared, secret, info, 32)
	contentKey, _ := hkdf.Key(sha256.New, input, salt, "Content-Encoding: aes128gcm\x00", 16)
	nonce, _ := hkdf.Key(sha256.New, input, salt, "Content-Encoding: nonce\x00", 12)
	block, err := aes.NewCipher(contentKey)
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	plain, err := gcm.Open(nil, nonce, sealed, nil)
	if err != nil {
		return nil, err
	}
	var payload map[string]string
	return payload, json.Unmarshal([]byte(strings.TrimRight(string(plain), "\x00\x02")), &payload)
}

func expectPush(t *testing.T, pushes <-chan map[string]string, want map[string]string) {
	t.Helper()
	select {
	case got := <-pushes:
		delete(got, "endedAt")
		if !maps.Equal(got, want) {
			t.Fatalf("push = %v, want %v", got, want)
		}
	case <-time.After(10 * time.Second):
		t.Fatalf("no push, want %v", want)
	}
}

func TestAPushSaysWhenTheRunEnded(t *testing.T) {
	push, pushes := readablePushes(t)
	push.NotifyDone("a.jsonl")
	push.NotifyMachineDone(machines.Machine{ID: "pirc"}, runEnd{SessionID: "b.jsonl", AgeMs: 180_000})
	for _, want := range []time.Duration{0, 3 * time.Minute} {
		endedAt, _ := strconv.ParseInt((<-pushes)["endedAt"], 10, 64)
		if age := time.Since(time.UnixMilli(endedAt)); age < want || age > want+10*time.Second {
			t.Errorf("ended %v ago, want %v", age, want)
		}
	}
}

func readyOn(id, name, sessionID string) map[string]string {
	return map[string]string{
		"type": "session-done", "machine": id, "machineName": name, "title": "pi session",
		"body": "Response ready on " + name, "url": "/m/" + id + "/session?id=" + sessionID,
	}
}

// followRuns starts what New starts for a server with background jobs.
func followRuns(hub *Server, push *PushManager) {
	hub.push = push
	push.onChange = hub.machinePushesChanged
	hub.startTask(hub.followMachineRuns)
}

// countingRunEnds serves remote and counts the open /api/run-ends streams.
func countingRunEnds(t *testing.T, remote *Server) (srv *httptest.Server, open func() int) {
	t.Helper()
	streams := make(chan int, 1)
	streams <- 0
	add := func(n int) { streams <- <-streams + n }
	mux := http.NewServeMux()
	remote.Register(mux)
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == runEndsPath {
			add(1)
			defer add(-1)
		}
		mux.ServeHTTP(w, r)
	}))
	t.Cleanup(srv.Close)
	return srv, func() int { n := <-streams; streams <- n; return n }
}

func TestRunsOfAMachineArePushedByTheHub(t *testing.T) {
	remote, _ := startPiWeb(t, remoteToken, nil)
	srv, open := countingRunEnds(t, remote)
	hub, _ := startHub(t, srv.URL)
	push, pushes := readablePushes(t)
	remote.runEnds.now = func() time.Time { return time.Now().Add(-10 * time.Second) }
	remote.runEnds.add(runEnd{SessionID: "before.jsonl"})
	remote.runEnds.now = time.Now
	followRuns(hub, push)
	eventually(t, "the hub to connect", func() bool { return open() == 1 })

	remote.runEnds.add(runEnd{SessionID: "a.jsonl"})
	expectPush(t, pushes, readyOn("pirc", "pirc", "a.jsonl"))

	if _, err := hub.machines.Save(machines.Machine{ID: "pirc", Name: "Büro PC"}); err != nil {
		t.Fatal(err)
	}
	remote.runEnds.add(runEnd{SessionID: "b.jsonl", Schedule: "Nightly"})
	expectPush(t, pushes, map[string]string{
		"type": "schedule-done", "machine": "pirc", "machineName": "Büro PC", "title": "Nightly",
		"body": "Scheduled run finished on Büro PC", "url": "/m/pirc/session?id=b.jsonl",
	})
	remote.runEnds.add(runEnd{SessionID: "c.jsonl", Schedule: "Nightly", NeverStarted: true})
	expectPush(t, pushes, map[string]string{
		"type": "schedule-done", "machine": "pirc", "machineName": "Büro PC", "title": "Nightly",
		"body": "Scheduled run did not start on Büro PC", "url": "/m/pirc/session?id=c.jsonl",
	})
}

func TestAnInterruptionLosesAndRepeatsNothing(t *testing.T) {
	remote, _ := startPiWeb(t, remoteToken, nil)
	srv, open := countingRunEnds(t, remote)
	hub, _ := startHub(t, srv.URL)
	push, pushes := readablePushes(t)
	followRuns(hub, push)
	eventually(t, "the hub to connect", func() bool { return open() == 1 })
	remote.runEnds.add(runEnd{SessionID: "a.jsonl"})
	expectPush(t, pushes, readyOn("pirc", "pirc", "a.jsonl"))

	for _, id := range []string{"b.jsonl", "c.jsonl"} {
		srv.CloseClientConnections()
		remote.runEnds.add(runEnd{SessionID: id})
		expectPush(t, pushes, readyOn("pirc", "pirc", id))
	}
	if len(pushes) != 0 {
		t.Fatalf("also got %v", <-pushes)
	}
}

func TestTheHubConnectsOnlyForSubscribedBrowsers(t *testing.T) {
	remote, _ := startPiWeb(t, remoteToken, nil)
	srv, open := countingRunEnds(t, remote)
	hub, _ := startHub(t, srv.URL)
	push, _ := readablePushes(t)
	var endpoint string
	var sub pushSub
	for endpoint, sub = range push.subs {
	}
	push.subs = map[string]pushSub{}
	followRuns(hub, push)

	post := func(handler http.HandlerFunc, body any) {
		t.Helper()
		data, _ := json.Marshal(body)
		w := httptest.NewRecorder()
		handler(w, httptest.NewRequest(http.MethodPost, "/", strings.NewReader(string(data))))
		if w.Code != http.StatusOK {
			t.Fatalf("status = %d %s", w.Code, w.Body)
		}
	}
	time.Sleep(100 * time.Millisecond)
	if open() != 0 {
		t.Fatal("connected although nobody is subscribed")
	}
	post(push.handleSubscribe, sub)
	eventually(t, "a connection for the subscribed browser", func() bool { return open() == 1 })
	post(push.handleUnsubscribe, map[string]string{"endpoint": endpoint})
	eventually(t, "the connection to end", func() bool { return open() == 0 })
	post(push.handleSubscribe, sub)
	eventually(t, "a new connection", func() bool { return open() == 1 })

	w := httptest.NewRecorder()
	hub.handleMachines(w, httptest.NewRequest(http.MethodDelete, "/api/machines?id=pirc", nil))
	eventually(t, "the connection to the removed machine to end", func() bool { return open() == 0 })
}

func TestAHubWithoutATokenDoesNotFollowMachines(t *testing.T) {
	remote, _ := startPiWeb(t, remoteToken, nil)
	srv, open := countingRunEnds(t, remote)
	hub, _ := startHub(t, srv.URL)
	hub.auth = auth.New("")
	push, _ := readablePushes(t)
	followRuns(hub, push)
	time.Sleep(100 * time.Millisecond)
	if open() != 0 {
		t.Fatal("the stored token was used")
	}
}

func TestWhatAMachineCanCause(t *testing.T) {
	start := time.Date(2026, 12, 29, 12, 0, 0, 0, time.UTC)
	event := func(end runEnd) machines.Event {
		data, _ := json.Marshal(end)
		return machines.Event{Name: runEndEvent, Data: string(data)}
	}
	setup := func(t *testing.T) (*Server, func(machines.Event), <-chan map[string]string, *time.Time) {
		hub, _ := startHub(t, "http://127.0.0.1:1")
		push, pushes := readablePushes(t)
		now := start
		hub.push, hub.now = push, func() time.Time { return now }
		return hub, hub.machineRunNotifier(t.Context(), "pirc"), pushes, &now
	}
	// Pushes are sent side by side, so one that should not exist can arrive last.
	expectNone := func(t *testing.T, hub *Server, pushes <-chan map[string]string) {
		t.Helper()
		hub.Shutdown() // waits until all are sent
		if len(pushes) != 0 {
			t.Fatalf("unexpected push %v", <-pushes)
		}
	}
	expectOnly := func(t *testing.T, hub *Server, pushes <-chan map[string]string, notify func(machines.Event)) {
		t.Helper()
		notify(event(runEnd{Epoch: "last", Seq: 1, SessionID: "last.jsonl"}))
		expectPush(t, pushes, readyOn("pirc", "pirc", "last.jsonl"))
		expectNone(t, hub, pushes)
	}

	hour := time.Hour.Milliseconds()
	for name, end := range map[string]runEnd{
		"a path":               {SessionID: "../../settings.jsonl"},
		"an address":           {SessionID: "https://evil.example/x.jsonl"},
		"not a session":        {SessionID: "x"},
		"a line break":         {SessionID: "a\nb.jsonl"},
		"a long id":            {SessionID: strings.Repeat("x", 300) + ".jsonl"},
		"an old run":           {SessionID: "a.jsonl", AgeMs: hour},
		"a run of the future":  {SessionID: "a.jsonl", AgeMs: -hour},
		"before it was linked": {SessionID: "a.jsonl", AgeMs: 1000},
	} {
		t.Run(name, func(t *testing.T) {
			hub, notify, pushes, _ := setup(t)
			end.Epoch, end.Seq = "e", 1
			notify(event(end))
			expectOnly(t, hub, pushes, notify)
		})
	}
	t.Run("another event or broken data", func(t *testing.T) {
		hub, notify, pushes, _ := setup(t)
		notify(machines.Event{Name: "status-delta", Data: `{"sessionId":"a.jsonl"}`})
		notify(machines.Event{Name: runEndEvent, Data: `{`})
		expectOnly(t, hub, pushes, notify)
	})
	t.Run("a run of the hub itself", func(t *testing.T) {
		hub, notify, pushes, _ := setup(t)
		notify(event(runEnd{Epoch: hub.runEnds.epoch, Seq: 1, SessionID: "a.jsonl"}))
		expectOnly(t, hub, pushes, notify)
	})
	t.Run("a removed machine", func(t *testing.T) {
		hub, notify, pushes, _ := setup(t)
		if err := hub.machines.Remove("pirc"); err != nil {
			t.Fatal(err)
		}
		notify(event(runEnd{Epoch: "e", Seq: 1, SessionID: "a.jsonl"}))
		hub.push.NotifyDone("own.jsonl")
		expectPush(t, pushes, map[string]string{"type": "session-done", "sessionId": "own.jsonl", "title": "pi session", "body": "Response ready"})
		expectNone(t, hub, pushes)
	})
	t.Run("nothing but its name in a schedule", func(t *testing.T) {
		_, notify, pushes, _ := setup(t)
		notify(event(runEnd{Epoch: "e", Seq: 1, SessionID: "a&url=x.jsonl", Schedule: "Bad\nname " + strings.Repeat("x", 500)}))
		expectPush(t, pushes, map[string]string{
			"type": "schedule-done", "machine": "pirc", "machineName": "pirc", "title": "Badname " + strings.Repeat("x", 91) + "…",
			"body": "Scheduled run finished on pirc", "url": "/m/pirc/session?id=a%26url%3Dx.jsonl",
		})
	})
	t.Run("a limited number of notifications", func(t *testing.T) {
		hub, notify, pushes, now := setup(t)
		flood := func(epoch string) int {
			t.Helper()
			for seq := range int64(200) {
				notify(event(runEnd{Epoch: epoch, Seq: seq + 1, SessionID: fmt.Sprintf("%d.jsonl", seq)}))
			}
			// Everything sent before this one has arrived with it.
			hub.Shutdown()
			return len(pushes)
		}
		for range maxMachinePushes {
			notify(event(runEnd{Epoch: "a", Seq: 1, SessionID: "a.jsonl"}))
			notify(event(runEnd{Epoch: "b", Seq: 1, SessionID: "a.jsonl"}))
		}
		*now = now.Add(3 * machinePushInterval)
		if got, want := flood("c"), maxMachinePushes+3; got != want {
			t.Fatalf("pushes = %d, want %d", got, want)
		}
	})
}

func TestRunEndsForAHubThatWasAway(t *testing.T) {
	now := time.Date(2026, 12, 29, 12, 0, 0, 0, time.UTC)
	remote, _ := startPiWeb(t, remoteToken, nil)
	remote.runEnds.now = func() time.Time { return now }
	remote.runEnds.add(runEnd{SessionID: "old.jsonl"})
	now = now.Add(runEndMaxAge)
	remote.runEnds.add(runEnd{SessionID: "twice.jsonl"})
	remote.runEnds.add(runEnd{SessionID: "again.jsonl"})
	remote.runEnds.add(runEnd{SessionID: "command.jsonl"})
	remote.runEnds.add(runEnd{SessionID: "twice.jsonl"})
	remote.lastKnownMu.Lock()
	remote.lastKnown["again.jsonl"] = struct{}{}
	remote.lastKnown["command.jsonl"] = struct{}{}
	remote.withoutResponse = map[string]bool{"command.jsonl": true}
	remote.lastKnownMu.Unlock()
	now = now.Add(2 * time.Second)

	ctx, cancel := context.WithCancel(t.Context())
	cancel() // so that the stream ends after what it starts with
	w := httptest.NewRecorder()
	remote.handleRunEnds(w, httptest.NewRequest(http.MethodGet, runEndsPath, nil).WithContext(ctx))
	want := fmt.Sprintf(`:ok

event: run-end
data: {"epoch":%[1]q,"seq":4,"sessionId":"command.jsonl","ageMs":2000}

event: run-end
data: {"epoch":%[1]q,"seq":5,"sessionId":"twice.jsonl","ageMs":2000}

`, remote.runEnds.epoch)
	if w.Body.String() != want {
		t.Fatalf("stream = %q, want one end each of command.jsonl and twice.jsonl: %q", w.Body, want)
	}

	for range 3 * maxRunEnds {
		remote.runEnds.add(runEnd{SessionID: "x.jsonl"})
	}
	if n := len(remote.runEnds.recent); n != maxRunEnds {
		t.Fatalf("remembered %d runs", n)
	}
}

func TestRunEndsStream(t *testing.T) {
	defer func(d time.Duration) { runEndHeartbeat = d }(runEndHeartbeat)
	runEndHeartbeat = 10 * time.Millisecond
	_, srv := startPiWeb(t, remoteToken, nil)

	res, err := http.Get(srv.URL + runEndsPath)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusUnauthorized {
		t.Fatalf("without a token = %d, want 401", res.StatusCode)
	}

	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, http.MethodGet, srv.URL+runEndsPath, nil)
	req.Header.Set("Authorization", "Bearer "+remoteToken)
	res, err = http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	quiet := make([]byte, len(":ok\n\n:\n\n:\n\n"))
	if _, err := io.ReadFull(res.Body, quiet); err != nil || string(quiet) != ":ok\n\n:\n\n:\n\n" {
		t.Fatalf("an idle stream = %q %v, want heartbeats", quiet, err)
	}
}

func TestTheProxyRefusesRunEnds(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)
	res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, hubSrv.URL+"/m/pirc"+runEndsPath, nil))
	if res.StatusCode != http.StatusForbidden {
		t.Fatalf("= %d %s, want 403", res.StatusCode, body)
	}
}

// What a machine tells its hub follows the rules of its own notifications, also
// when it has none, as a headless one.
func TestWhatCountsAsARunEnd(t *testing.T) {
	run := func(t *testing.T, c *compactServer) {
		c.chat(t, "hello")
		eventually(t, "the prompt", func() bool { return len(c.pi.seenPrompts()) == 1 })
		c.pi.setRunning(true)
		c.recomputeAndBroadcastStatus(c.id)
		c.pi.setRunning(false)
		c.waitIdle(t) // the message counts as running until its sending has returned
		c.recomputeAndBroadcastStatus(c.id)
	}
	ends := func(c *compactServer) []runEnd {
		ends, _ := c.runEnds.after(0)
		return ends
	}
	t.Run("a response", func(t *testing.T) {
		c := newCompactServer(t)
		c.runEnds = newRunEnds(time.Now)
		run(t, c)
		eventually(t, "the run's end", func() bool { return len(ends(c)) == 1 })
		if end := ends(c)[0]; end.SessionID != c.id || end.Schedule != "" {
			t.Fatalf("end = %+v", end)
		}
	})
	t.Run("a scheduled run", func(t *testing.T) {
		c := newCompactServer(t)
		c.runEnds = newRunEnds(time.Now)
		for _, ddl := range []string{schedules.SchedulesTableDDL, schedules.RunsTableDDL} {
			if _, err := c.db.Exec(ddl); err != nil {
				t.Fatal(err)
			}
		}
		c.schedules = schedules.NewStore(c.db)
		if _, err := c.db.Exec(`INSERT INTO schedules (id, name, instructions, created_at, updated_at) VALUES ('s', 'Nightly', 'x', '', '')`); err != nil {
			t.Fatal(err)
		}
		if _, err := c.db.Exec(`INSERT INTO schedule_runs (schedule_id, session_id, fired_at, status) VALUES ('s', ?, '', 'running')`, c.id); err != nil {
			t.Fatal(err)
		}
		run(t, c)
		eventually(t, "the run's end", func() bool { return len(ends(c)) == 1 })
		if end := ends(c)[0]; end.Schedule != "Nightly" {
			t.Fatalf("end = %+v", end)
		}
	})
	t.Run("not a compaction", func(t *testing.T) {
		c := newCompactServer(t)
		c.runEnds = newRunEnds(time.Now)
		c.post(t, "/api/compact", "")
		c.waitCompacting(t)
		c.pi.release <- workers.Compaction{State: workers.CompactionDone}
		c.waitIdle(t)
		run(t, c) // a response after it, so that there is something to wait for
		eventually(t, "the response's end", func() bool { return len(ends(c)) > 0 })
		c.Shutdown()
		if got := ends(c); len(got) != 1 {
			t.Fatalf("ends = %+v, want only the response", got)
		}
	})
	t.Run("a shell command only for the response beside it", func(t *testing.T) {
		c := newCompactServer(t)
		c.runEnds = newRunEnds(time.Now)
		command := func(during func()) {
			before := len(c.pi.seenCommands())
			c.post(t, "/api/bash", `{"command":"npm run dev"}`)
			eventually(t, "the command runs", func() bool { return len(c.pi.seenCommands()) > before })
			c.recomputeAndBroadcastStatus(c.id)
			during()
			c.post(t, "/api/bash/stop", "")
			c.wg.Wait() // its last status update must not fall into the next command
		}
		command(func() {})
		command(func() {
			c.pi.setRunning(true)
			c.recomputeAndBroadcastStatus(c.id)
			c.pi.setRunning(false)
			c.recomputeAndBroadcastStatus(c.id)
			eventually(t, "the response's end while the command runs", func() bool { return len(ends(c)) > 0 })
		})
		c.Shutdown()
		if got := ends(c); len(got) != 1 {
			t.Fatalf("ends = %+v, want only the response", got)
		}
	})
}

// A title is often written right after the first answer.
func TestATitleRightAfterAnAnswerDoesNotHideItsEnd(t *testing.T) {
	for name, hasTitleBefore := range map[string]bool{"first title": false, "a later title": true} {
		t.Run(name, func(t *testing.T) {
			// The clock stands still, so that a slow computer does not pass
			// recentSessionActivityWindow.
			started := time.Now()
			s, _ := startPiWeb(t, "", nil, func(d *Deps) { d.Now = func() time.Time { return started } })
			s.disableBackgroundJobs = false
			// Not in the folder of the sessions: the watcher there would look at the file
			// too, and on a slow computer between the steps below.
			path := writeSessionFile(t, t.TempDir(), "test-project", "session.jsonl")
			title := func(name string) os.FileInfo {
				t.Helper()
				if err := sessions.AutoTitleSession(path, name, time.Now); err != nil {
					t.Fatal(err)
				}
				s.noteOwnWrite("session.jsonl", path)
				info, err := os.Stat(path)
				if err != nil {
					t.Fatal(err)
				}
				return info
			}
			if hasTitleBefore {
				title("Before")
			}
			// A pi that pi-web did not start: only its file tells that it answers.
			f, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
			if err != nil {
				t.Fatal(err)
			}
			_, _ = f.WriteString(`{"type":"message","id":"answer01","parentId":"aaaaaaaa","message":{"role":"assistant","content":"done"}}` + "\n")
			_ = f.Close()
			answer, err := os.Stat(path)
			if err != nil {
				t.Fatal(err)
			}
			// The watcher has recorded the answer, and the title comes before its look
			// at the status.
			s.fileModMu.Lock()
			s.fileMod["session.jsonl"], s.fileSize = answer.ModTime(), map[string]int64{"session.jsonl": answer.Size()}
			s.fileModMu.Unlock()
			titled := title("After")
			s.recomputeAndBroadcastStatus("session.jsonl")
			s.recordModTime("session.jsonl", titled.ModTime(), titled.Size())
			s.recomputeAndBroadcastStatus("session.jsonl")
			// The status sweeper can be the one that sees the end, and would tell it too late
			// for a server that stops.
			eventually(t, "the end", func() bool { ends, _ := s.runEnds.after(0); return len(ends) > 0 })
			s.Shutdown()
			if ends, _ := s.runEnds.after(0); len(ends) != 1 {
				t.Fatalf("ends = %+v, want one", ends)
			}
		})
	}
}

// Writing the file of a session counts as running for a moment, but no response
// is ready after it.
func TestCreatingASessionIsNotARunEnd(t *testing.T) {
	for _, tt := range []struct {
		name, path, body string
		handler          func(*Server) http.HandlerFunc
	}{
		{"new", "/api/new-session", `{"path":%q}`, func(s *Server) http.HandlerFunc { return s.handleNewSession }},
		{"btw", "/api/btw/new", `{"path":%q}`, func(s *Server) http.HandlerFunc { return s.handleNewBtw }},
		{"fork", "/api/fork-session?id=source.jsonl", `{"entryId":"c3d4e5f6"}`, func(s *Server) http.HandlerFunc { return s.handleApiForkSession }},
		{"clone", "/api/clone-session?id=source.jsonl", `{"leafId":"d4e5f6g7"}`, func(s *Server) http.HandlerFunc { return s.handleApiCloneSession }},
	} {
		t.Run(tt.name, func(t *testing.T) {
			s, _ := startPiWeb(t, "", nil, func(deps *Deps) { deps.DisableBackgroundJobs = false })
			writeTreeSessionFile(t, s.sessionsDir, "test-project", "source.jsonl")
			ends := func() []runEnd {
				ends, _ := s.runEnds.after(0)
				return ends
			}
			// Written by someone else, so that it is seen as a run and its end.
			eventually(t, "the end of the source's run", func() bool { return len(ends()) == 1 })

			body := tt.body
			if strings.Contains(body, "%q") {
				body = fmt.Sprintf(body, t.TempDir())
			}
			req := httptest.NewRequest(http.MethodPost, tt.path, strings.NewReader(body))
			req.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			tt.handler(s)(w, req)
			var created struct{ ID string }
			if err := json.Unmarshal(w.Body.Bytes(), &created); err != nil || created.ID == "" {
				t.Fatalf("%d %s", w.Code, w.Body)
			}
			eventually(t, "the watcher to see the file", func() bool {
				s.fileModMu.RLock()
				defer s.fileModMu.RUnlock()
				return !s.fileMod[created.ID].IsZero()
			})
			time.Sleep(recentSessionActivityWindow)
			eventually(t, "the session to be idle", func() bool {
				s.lastKnownMu.Lock()
				defer s.lastKnownMu.Unlock()
				_, running := s.lastKnown[created.ID]
				return !running
			})
			s.Shutdown()
			if got := ends(); len(got) != 1 {
				t.Fatalf("ends = %+v, want only the source's", got)
			}
		})
	}
}
