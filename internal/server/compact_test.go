package server

import (
	"bytes"
	"context"
	"crypto/ecdh"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/chatqueue"
	"pi-web/internal/workers"
)

// stubPi is a session worker for tests of the whole server path: it records
// every prompt the model would see and compacts until told how it ended.
type stubPi struct {
	mu          sync.Mutex
	prompts     []string
	compactions []string
	compacting  bool
	running     bool
	abortErr    error
	aborts      int
	started     chan struct{}
	release     chan workers.Compaction
	// unresponsive makes Compact ignore release, like a pi that never answers.
	unresponsive bool
	// commands are the shell commands that ran; bashRunning is the current one.
	commands    []string
	bashRunning *workers.BashCommand
}

func newStubPi() *stubPi {
	return &stubPi{started: make(chan struct{}, 16), release: make(chan workers.Compaction, 16)}
}

func (p *stubPi) Prompt(ctx context.Context, req chat.Request) error {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.compacting {
		return workers.ErrCompacting
	}
	p.prompts = append(p.prompts, req.Message)
	return nil
}

func (p *stubPi) Compact(ctx context.Context, instructions string) (workers.Compaction, error) {
	p.mu.Lock()
	if p.compacting {
		p.mu.Unlock()
		return workers.Compaction{}, workers.ErrCompacting
	}
	p.compacting = true
	p.compactions = append(p.compactions, instructions)
	release := p.release
	if p.unresponsive {
		release = nil
	}
	p.mu.Unlock()
	p.started <- struct{}{}
	var outcome workers.Compaction
	select {
	case outcome = <-release:
	case <-ctx.Done():
		outcome = workers.Compaction{State: workers.CompactionCancelled}
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			outcome = workers.Compaction{State: workers.CompactionFailed, Kind: workers.CompactionTimedOut, Error: "pi did not finish compacting in time"}
		}
	}
	p.mu.Lock()
	p.compacting = false
	p.mu.Unlock()
	return outcome, nil
}

func (p *stubPi) Abort(context.Context) error {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.aborts++
	return p.abortErr
}

func (p *stubPi) Status() workers.WorkerStatus {
	p.mu.Lock()
	defer p.mu.Unlock()
	status := workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "m", ModelProvider: "p"}
	if p.running {
		status.State = workers.WorkerStateRunning
	}
	if p.bashRunning != nil {
		status.Bash = []workers.BashCommand{*p.bashRunning}
		status.BashOnly = !p.running
		status.State = workers.WorkerStateRunning
	}
	if p.compacting {
		status.State = workers.WorkerStateRunning
		status.Compaction = &workers.Compaction{State: workers.CompactionRunning, Reason: workers.CompactionReasonManual}
	}
	return status
}

func (p *stubPi) SetModel(context.Context, string, string) error              { return nil }
func (p *stubPi) SetThinkingLevel(context.Context, string) error              { return nil }
func (p *stubPi) GetState(context.Context) (workers.WorkerStatus, error)      { return p.Status(), nil }
func (p *stubPi) GetCommands(context.Context) ([]workers.SlashCommand, error) { return nil, nil }
func (p *stubPi) Close() error                                                { return nil }

func (p *stubPi) seenPrompts() []string {
	p.mu.Lock()
	defer p.mu.Unlock()
	return append([]string(nil), p.prompts...)
}

func (p *stubPi) seenCompactions() []string {
	p.mu.Lock()
	defer p.mu.Unlock()
	return append([]string(nil), p.compactions...)
}

func (p *stubPi) setRunning(running bool) {
	p.mu.Lock()
	p.running = running
	p.mu.Unlock()
}

// compactServer is a server with a real worker manager, chat queue and queue
// drainer around one stubPi session.
type compactServer struct {
	*Server
	pi       *stubPi
	id       string
	spawned  *atomic.Int32
	spawnErr *atomic.Value
}

// startTestDrainer also ends it: Shutdown stops only one that the server started itself.
// Call it after the clean-up with Shutdown, which closes the database, is registered.
func startTestDrainer(t *testing.T, s *Server, tickPeriod time.Duration) {
	t.Helper()
	d := newQueueDrainer(s)
	d.tickPeriod = tickPeriod
	d.start()
	s.queueDrainer = d
	t.Cleanup(func() {
		select {
		case <-d.stopCh: // the test stopped it
		default:
			d.stop()
		}
	})
}

func newCompactServer(t *testing.T) *compactServer {
	t.Helper()
	pi := newStubPi()
	spawned := &atomic.Int32{}
	spawnErr := &atomic.Value{}
	manager := workers.NewManagerWithTTL(func(string, string) (workers.ChatWorker, error) {
		if err, _ := spawnErr.Load().(error); err != nil {
			return nil, err
		}
		spawned.Add(1)
		return pi, nil
	}, 0)
	db := newQueueTestDB(t)
	root := t.TempDir()
	s := &Server{
		agentDir:    root,
		sessionsDir: root,
		db:          db,
		chatQueue:   chatqueue.NewStore(db),
		chatSender:  manager,
		lastKnown:   map[string]struct{}{},
		now:         time.Now,
	}
	t.Cleanup(s.Shutdown)
	startTestDrainer(t, s, 20*time.Millisecond)
	return &compactServer{Server: s, pi: pi, id: writeQueueTestSession(t, root), spawned: spawned, spawnErr: spawnErr}
}

func (c *compactServer) post(t *testing.T, path string, body string) (int, map[string]any) {
	t.Helper()
	path, query, _ := strings.Cut(path, "?")
	target := path + "?id=" + c.id + "&" + query
	var reader *strings.Reader
	req := httptest.NewRequest(http.MethodPost, target, nil)
	if body != "" {
		reader = strings.NewReader(body)
		req = httptest.NewRequest(http.MethodPost, target, reader)
		req.Header.Set("Content-Type", "application/json")
	}
	w := httptest.NewRecorder()
	switch path {
	case "/api/compact":
		c.handleCompact(w, req)
	case "/api/chat/cancel":
		c.handleCancelChat(w, req)
	case "/api/chat/queue":
		c.handleChatQueue(w, req)
	case "/api/bash":
		c.handleBash(w, req)
	case "/api/bash/stop":
		c.handleStopBash(w, req)
	default:
		t.Fatalf("no handler for %s", path)
	}
	var got map[string]any
	_ = json.Unmarshal(w.Body.Bytes(), &got)
	return w.Code, got
}

func (c *compactServer) chat(t *testing.T, message string) (int, map[string]any) {
	t.Helper()
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)
	_ = mw.WriteField("message", message)
	_ = mw.Close()
	req := httptest.NewRequest(http.MethodPost, "/api/chat?id="+c.id, &body)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	w := httptest.NewRecorder()
	c.handleChat(w, req)
	var got map[string]any
	_ = json.Unmarshal(w.Body.Bytes(), &got)
	return w.Code, got
}

func (c *compactServer) status(t *testing.T) workerStatusResponse {
	t.Helper()
	w := httptest.NewRecorder()
	c.handleWorkerStatus(w, httptest.NewRequest(http.MethodGet, "/api/worker-status?id="+c.id, nil))
	var got workerStatusResponse
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	return got
}

func (c *compactServer) waitCompacting(t *testing.T) {
	t.Helper()
	select {
	case <-c.pi.started:
	case <-time.After(3 * time.Second):
		t.Fatal("the compaction never reached pi")
	}
}

func eventually(t *testing.T, what string, ok func() bool) {
	t.Helper()
	deadline := time.Now().Add(3 * time.Second)
	for !ok() {
		if time.Now().After(deadline) {
			t.Fatalf("timed out waiting for %s", what)
		}
		time.Sleep(2 * time.Millisecond)
	}
}

func (c *compactServer) waitIdle(t *testing.T) workerStatusResponse {
	t.Helper()
	var got workerStatusResponse
	eventually(t, "the session to be idle", func() bool {
		got = c.status(t)
		return got.State == workers.WorkerStateIdle
	})
	return got
}

func TestHandleCompactAcceptsAndReportsOutcome(t *testing.T) {
	c := newCompactServer(t)
	client := c.addClient(c.id)
	code, body := c.post(t, "/api/compact", `{"customInstructions":"  keep the API decisions  "}`)
	if code != http.StatusAccepted || body["status"] != "compacting" {
		t.Fatalf("response = %d %v", code, body)
	}
	c.waitCompacting(t)
	during := c.status(t)
	if during.State != workers.WorkerStateRunning || during.Compaction == nil || during.Compaction.State != workers.CompactionRunning || during.External {
		t.Fatalf("status while compacting = %+v", during)
	}
	c.pi.release <- workers.Compaction{State: workers.CompactionDone, TokensBefore: 150000, EstimatedTokensAfter: 32000, FirstKeptEntryID: "k1"}
	after := c.waitIdle(t)
	if after.Compaction == nil || after.Compaction.State != workers.CompactionDone || after.Compaction.EstimatedTokensAfter != 32000 || after.Compaction.FirstKeptEntryID != "k1" {
		t.Fatalf("status afterwards = %+v", after.Compaction)
	}
	if got := c.pi.seenCompactions(); !reflect.DeepEqual(got, []string{"keep the API decisions"}) {
		t.Fatalf("instructions sent to pi = %q", got)
	}
	// Every open tab hears about the end and reloads the session.
	var sawCompaction, sawReload bool
	eventually(t, "the compaction and reload events", func() bool {
		select {
		case msg := <-client.ch:
			sawCompaction = sawCompaction || strings.HasPrefix(msg, "event: compaction\n") && strings.Contains(msg, `"state":"done"`)
			sawReload = sawReload || msg == "reload"
		default:
		}
		return sawCompaction && sawReload
	})
}

func TestHandleCompactWithoutBody(t *testing.T) {
	c := newCompactServer(t)
	if code, body := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("response = %d %v", code, body)
	}
	c.waitCompacting(t)
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
	c.waitIdle(t)
}

func TestHandleCompactRefusals(t *testing.T) {
	for _, tc := range []struct {
		name       string
		prepare    func(t *testing.T, c *compactServer)
		wantCode   int
		wantReason string
	}{
		{
			name: "a response is running",
			prepare: func(t *testing.T, c *compactServer) {
				_, _ = c.chat(t, "hello")
				eventually(t, "the prompt", func() bool { return len(c.pi.seenPrompts()) == 1 })
				c.pi.setRunning(true)
			},
			wantCode:   http.StatusConflict,
			wantReason: compactBlockedRunning,
		},
		{
			name: "already compacting (a second tab)",
			prepare: func(t *testing.T, c *compactServer) {
				if code, _ := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
					t.Fatalf("first compact = %d", code)
				}
				c.waitCompacting(t)
			},
			wantCode:   http.StatusConflict,
			wantReason: compactBlockedCompacting,
		},
		{
			name:       "running in a terminal pi",
			prepare:    func(t *testing.T, c *compactServer) { writeRunningStatusFile(t, c.agentDir, c.id) },
			wantCode:   http.StatusConflict,
			wantReason: compactBlockedExternal,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			c := newCompactServer(t)
			tc.prepare(t, c)
			before := len(c.pi.seenCompactions())
			code, body := c.post(t, "/api/compact", "")
			if code != tc.wantCode || body["reason"] != tc.wantReason || body["error"] == "" {
				t.Fatalf("response = %d %v, want %d reason %q", code, body, tc.wantCode, tc.wantReason)
			}
			if got := len(c.pi.seenCompactions()); got != before {
				t.Fatalf("pi was asked to compact %d more time(s)", got-before)
			}
			c.pi.release <- workers.Compaction{State: workers.CompactionDone}
		})
	}
}

func TestHandleCompactRejectsBadRequests(t *testing.T) {
	c := newCompactServer(t)
	for _, tc := range []struct {
		name     string
		req      *http.Request
		wantCode int
	}{
		{name: "GET", req: httptest.NewRequest(http.MethodGet, "/api/compact?id="+c.id, nil), wantCode: http.StatusMethodNotAllowed},
		{name: "unknown session", req: httptest.NewRequest(http.MethodPost, "/api/compact?id=2026-01-01T00-00-00.000Z_missing.jsonl", nil), wantCode: http.StatusNotFound},
		{name: "malformed body", req: httptest.NewRequest(http.MethodPost, "/api/compact?id="+c.id, strings.NewReader("{")), wantCode: http.StatusBadRequest},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			c.handleCompact(w, tc.req)
			if w.Code != tc.wantCode {
				t.Fatalf("status = %d body = %s, want %d", w.Code, w.Body.String(), tc.wantCode)
			}
			if len(c.pi.seenCompactions()) != 0 {
				t.Fatal("pi was asked to compact")
			}
		})
	}
}

// Each way a compaction can end leaves the session idle and open for the next
// message, with the outcome readable by every tab.
func TestCompactionOutcomesLeaveSessionUsable(t *testing.T) {
	for _, tc := range []struct {
		name    string
		outcome workers.Compaction
	}{
		{name: "nothing to compact", outcome: workers.Compaction{State: workers.CompactionFailed, Kind: workers.CompactionNothingToCompact, Error: "Nothing to compact (session too small)"}},
		{name: "already compacted", outcome: workers.Compaction{State: workers.CompactionFailed, Kind: workers.CompactionAlreadyCompacted, Error: "Already compacted"}},
		{name: "provider failure", outcome: workers.Compaction{State: workers.CompactionFailed, Kind: workers.CompactionError, Error: "529 overloaded"}},
		{name: "cancelled", outcome: workers.Compaction{State: workers.CompactionCancelled}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			c := newCompactServer(t)
			c.post(t, "/api/compact", "")
			c.waitCompacting(t)
			c.pi.release <- tc.outcome
			got := c.waitIdle(t).Compaction
			if got == nil || got.State != tc.outcome.State || got.Kind != tc.outcome.Kind || got.Error != tc.outcome.Error {
				t.Fatalf("reported outcome = %+v, want %+v", got, tc.outcome)
			}
			if code, _ := c.chat(t, "still usable"); code != http.StatusAccepted {
				t.Fatalf("chat afterwards = %d", code)
			}
			eventually(t, "the next message to reach pi", func() bool { return reflect.DeepEqual(c.pi.seenPrompts(), []string{"still usable"}) })
		})
	}
}

// "Must not hang": pi never answers the compact command.
func TestCompactionThatNeverAnswersTimesOut(t *testing.T) {
	c := newCompactServer(t)
	c.compactTimeout = 40 * time.Millisecond
	c.pi.unresponsive = true
	if code, _ := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("compact = %d", code)
	}
	c.waitCompacting(t)
	got := c.waitIdle(t).Compaction
	if got == nil || got.State != workers.CompactionFailed || got.Kind != workers.CompactionTimedOut {
		t.Fatalf("outcome = %+v, want timed out", got)
	}
	c.pi.unresponsive = false
	if code, _ := c.chat(t, "after the timeout"); code != http.StatusAccepted {
		t.Fatalf("chat afterwards = %d", code)
	}
	eventually(t, "the message to reach pi", func() bool { return len(c.pi.seenPrompts()) == 1 })
	if code, _ := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("a later compaction must be possible, got %d", code)
	}
	c.waitCompacting(t)
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
	c.waitIdle(t)
}

// "Must not hang": the worker cannot even be started.
func TestCompactionWhoseWorkerCannotStart(t *testing.T) {
	c := newCompactServer(t)
	c.spawnErr.Store(errors.New("pi executable not found"))
	if code, _ := c.post(t, "/api/compact", ""); code != http.StatusAccepted {
		t.Fatalf("compact = %d", code)
	}
	var got workerStatusResponse
	eventually(t, "the failure", func() bool {
		got = c.status(t)
		return got.Compaction != nil && got.Compaction.State == workers.CompactionFailed
	})
	if got.State != workers.WorkerStateIdle || got.Compaction.Error != "pi executable not found" || got.Compaction.Kind != workers.CompactionError {
		t.Fatalf("status = %+v / %+v", got.State, got.Compaction)
	}
}

// endingSender's compaction fails right after its status was read for the first time.
type endingSender struct {
	ChatSender
	reads int
}

func (e *endingSender) Status(string) workers.WorkerStatus {
	e.reads++
	if e.reads == 1 {
		return workers.WorkerStatus{State: workers.WorkerStateRunning, Compaction: &workers.Compaction{State: workers.CompactionRunning}}
	}
	return workers.WorkerStatus{State: workers.WorkerStateIdle, Compaction: &workers.Compaction{State: workers.CompactionFailed}}
}

func TestWorkerStatusIsOfOneMoment(t *testing.T) {
	c := newCompactServer(t)
	c.chatSender = &endingSender{ChatSender: c.chatSender}
	if got := c.status(t); got.State != workers.WorkerStateRunning || got.External || got.Compaction.State != workers.CompactionRunning {
		t.Fatalf("during the compaction: %q, external %v, %+v", got.State, got.External, got.Compaction)
	}
	if got := c.status(t); got.State != workers.WorkerStateIdle || got.Compaction.State != workers.CompactionFailed {
		t.Fatalf("after it: %q, %+v", got.State, got.Compaction)
	}
}

// "Must not hang": the browser tab that asked goes away mid-compaction. The
// compaction belongs to the server, not to the request.
func TestCompactionOutlivesTheRequestThatStartedIt(t *testing.T) {
	c := newCompactServer(t)
	ctx, closeTab := context.WithCancel(context.Background())
	req := httptest.NewRequest(http.MethodPost, "/api/compact?id="+c.id, nil).WithContext(ctx)
	w := httptest.NewRecorder()
	c.handleCompact(w, req)
	if w.Code != http.StatusAccepted {
		t.Fatalf("compact = %d", w.Code)
	}
	c.waitCompacting(t)
	closeTab()
	time.Sleep(20 * time.Millisecond)
	if got := c.status(t); got.Compaction == nil || got.Compaction.State != workers.CompactionRunning {
		t.Fatalf("compaction after the tab closed = %+v, want still running", got.Compaction)
	}
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
	if got := c.waitIdle(t).Compaction; got == nil || got.State != workers.CompactionDone {
		t.Fatalf("outcome = %+v, want done", got)
	}
}

func TestShutdownCancelsACompactionInFlight(t *testing.T) {
	c := newCompactServer(t)
	c.pi.unresponsive = true
	c.post(t, "/api/compact", "")
	c.waitCompacting(t)
	done := make(chan struct{})
	go func() { c.Shutdown(); close(done) }()
	select {
	case <-done:
	case <-time.After(3 * time.Second):
		t.Fatal("shutdown waited on a compaction that never answers")
	}
}

// A message sent or queued while the session compacts is delivered to pi
// exactly once, after the compaction, in the order it was sent.
func TestMessagesDuringCompactionAreDeliveredExactlyOnce(t *testing.T) {
	c := newCompactServer(t)
	c.post(t, "/api/compact", "")
	c.waitCompacting(t)

	code, body := c.chat(t, "sent mid-compaction")
	if code != http.StatusAccepted || body["status"] != "queued" || body["compacting"] != true {
		t.Fatalf("chat mid-compaction = %d %v", code, body)
	}
	if code, _ := c.post(t, "/api/chat/queue", `{"message":"queued mid-compaction"}`); code != http.StatusCreated {
		t.Fatalf("queue mid-compaction = %d", code)
	}
	// The drainer ticks every 20ms: several passes must leave both waiting.
	time.Sleep(100 * time.Millisecond)
	if got := c.pi.seenPrompts(); len(got) != 0 {
		t.Fatalf("pi received %q while compacting", got)
	}
	snap, _ := c.chatQueue.List(c.id)
	if len(snap.Items) != 2 {
		t.Fatalf("queue = %+v, want both messages waiting", snap.Items)
	}

	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
	eventually(t, "both messages", func() bool { return len(c.pi.seenPrompts()) >= 2 })
	time.Sleep(100 * time.Millisecond)
	if got, want := c.pi.seenPrompts(), []string{"sent mid-compaction", "queued mid-compaction"}; !reflect.DeepEqual(got, want) {
		t.Fatalf("pi received %q, want %q", got, want)
	}
	if snap, _ := c.chatQueue.List(c.id); len(snap.Items) != 0 {
		t.Fatalf("queue = %+v, want empty", snap.Items)
	}
}

// The end of a compaction must wake the drainer itself; the periodic tick is
// only a safety net and five seconds is a long time to look stuck.
func TestCompactionEndWakesTheQueueDrainer(t *testing.T) {
	c := newCompactServer(t)
	c.queueDrainer.stop()
	startTestDrainer(t, c.Server, time.Hour)
	c.post(t, "/api/compact", "")
	c.waitCompacting(t)
	c.chat(t, "sent mid-compaction")
	// Queueing the message wakes the drainer too. Let that wake-up find the
	// session still compacting, so only the end of the compaction is left.
	time.Sleep(100 * time.Millisecond)
	c.pi.release <- workers.Compaction{State: workers.CompactionDone}
	eventually(t, "the message", func() bool { return len(c.pi.seenPrompts()) == 1 })
}

// The drainer can pop an item in the instant a compaction is being reserved.
// pi never saw it, so it must go back to its place rather than be dropped.
func TestDrainerRestoresItemWhenCompactionWinsTheRace(t *testing.T) {
	c := newCompactServer(t)
	c.queueDrainer.stop()
	c.queueDrainer = nil
	if _, err := c.chatQueue.Add(c.id, "first", "first", []chat.Image{{Type: "image", MimeType: "image/png", Data: "aGk="}}, ""); err != nil {
		t.Fatal(err)
	}
	if _, err := c.chatQueue.Add(c.id, "second", "second", nil, ""); err != nil {
		t.Fatal(err)
	}
	sender := &racingSender{ChatSender: c.chatSender}
	c.chatSender = sender
	d := newQueueDrainer(c.Server)
	d.drainSession(c.id)
	eventually(t, "the item to be restored", func() bool {
		snap, _ := c.chatQueue.List(c.id)
		return len(snap.Items) == 2
	})
	snap, _ := c.chatQueue.List(c.id)
	if snap.Items[0].Message != "first" || snap.Items[0].ImageCount != 1 || snap.Items[1].Message != "second" {
		t.Fatalf("queue = %+v, want first (with its image) back ahead of second", snap.Items)
	}
	if got := c.pi.seenPrompts(); len(got) != 0 {
		t.Fatalf("pi received %q", got)
	}
}

// Wake-ups arrive in bursts (a compaction ending kicks the drainer and so
// does the status change it causes). Each must wait for the previous item to
// reach the worker, or two queued messages race and can swap places.
func TestDrainerSendsQueuedMessagesInOrder(t *testing.T) {
	c := newCompactServer(t)
	c.queueDrainer.stop()
	c.queueDrainer = nil
	gate := make(chan struct{})
	openGate := sync.OnceFunc(func() { close(gate) })
	t.Cleanup(openGate) // before Shutdown, which waits for the gated send
	sender := &gatedSender{ChatSender: c.chatSender, gate: gate}
	c.chatSender = sender
	for _, message := range []string{"one", "two", "three"} {
		if _, err := c.chatQueue.Add(c.id, message, message, nil, ""); err != nil {
			t.Fatal(err)
		}
	}
	d := newQueueDrainer(c.Server)
	d.drainSession(c.id)
	d.drainSession(c.id)
	d.drainSession(c.id)
	if snap, _ := c.chatQueue.List(c.id); len(snap.Items) != 2 {
		t.Fatalf("queue = %+v, want two items still waiting while the first is on its way", snap.Items)
	}
	openGate()
	for want := 1; want <= 3; want++ {
		eventually(t, "the next message", func() bool { return len(c.pi.seenPrompts()) == want && !d.isDispatching(c.id) })
		d.drainSession(c.id)
	}
	if got, want := c.pi.seenPrompts(), []string{"one", "two", "three"}; !reflect.DeepEqual(got, want) {
		t.Fatalf("pi received %q, want %q", got, want)
	}
}

type gatedSender struct {
	ChatSender
	gate chan struct{}
}

func (g *gatedSender) StartSend(sessionID, sessionPath string, req chat.Request) (func(context.Context, func(error)) error, error) {
	send, err := g.ChatSender.StartSend(sessionID, sessionPath, req)
	return func(ctx context.Context, unsent func(error)) error {
		<-g.gate
		return send(ctx, unsent)
	}, err
}

type racingSender struct{ ChatSender }

func (racingSender) StartSend(string, string, chat.Request) (func(context.Context, func(error)) error, error) {
	return nil, workers.ErrCompacting
}

// The literal text "/compact" must never reach the model, whichever way it
// comes in. It compacts instead.
func TestCompactCommandNeverReachesTheModel(t *testing.T) {
	for _, tc := range []struct {
		name             string
		send             func(t *testing.T, c *compactServer)
		wantInstructions string
	}{
		{
			name: "typed in the composer (POST /api/chat)",
			send: func(t *testing.T, c *compactServer) {
				code, body := c.chat(t, "/compact")
				if code != http.StatusAccepted || body["status"] != "compacting" {
					t.Fatalf("chat = %d %v", code, body)
				}
			},
		},
		{
			name: "with instructions",
			send: func(t *testing.T, c *compactServer) {
				c.chat(t, "/compact keep the migration plan")
			},
			wantInstructions: "keep the migration plan",
		},
		{
			name: "instructions on the next line",
			send: func(t *testing.T, c *compactServer) {
				c.chat(t, "/compact\nkeep the migration plan")
			},
			wantInstructions: "keep the migration plan",
		},
		{
			name: "queued (POST /api/chat/queue), dispatched by the drainer",
			send: func(t *testing.T, c *compactServer) {
				if code, _ := c.post(t, "/api/chat/queue", `{"message":"/compact focus on tests"}`); code != http.StatusCreated {
					t.Fatalf("queue = %d", code)
				}
			},
			wantInstructions: "focus on tests",
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			c := newCompactServer(t)
			tc.send(t, c)
			c.waitCompacting(t)
			if got := c.pi.seenCompactions(); !reflect.DeepEqual(got, []string{tc.wantInstructions}) {
				t.Fatalf("compactions = %q, want %q", got, tc.wantInstructions)
			}
			c.pi.release <- workers.Compaction{State: workers.CompactionDone}
			c.waitIdle(t)
			time.Sleep(60 * time.Millisecond)
			if got := c.pi.seenPrompts(); len(got) != 0 {
				t.Fatalf("the model received %q", got)
			}
			if snap, _ := c.chatQueue.List(c.id); len(snap.Items) != 0 {
				t.Fatalf("queue = %+v, want empty", snap.Items)
			}
		})
	}
}

func TestCompactCommandWhileBusy(t *testing.T) {
	t.Run("typed during a run: refused with the reason, nothing sent", func(t *testing.T) {
		c := newCompactServer(t)
		c.chat(t, "hello")
		eventually(t, "the prompt", func() bool { return len(c.pi.seenPrompts()) == 1 })
		c.pi.setRunning(true)
		code, body := c.chat(t, "/compact")
		if code != http.StatusConflict || body["reason"] != compactBlockedRunning {
			t.Fatalf("chat = %d %v", code, body)
		}
		if got := c.pi.seenPrompts(); !reflect.DeepEqual(got, []string{"hello"}) {
			t.Fatalf("the model received %q", got)
		}
	})
	t.Run("queued behind a run: stays queued, compacts when the run ends", func(t *testing.T) {
		c := newCompactServer(t)
		c.chat(t, "hello")
		eventually(t, "the prompt", func() bool { return len(c.pi.seenPrompts()) == 1 })
		c.pi.setRunning(true)
		c.post(t, "/api/chat/queue", `{"message":"/compact"}`)
		time.Sleep(80 * time.Millisecond)
		if len(c.pi.seenCompactions()) != 0 {
			t.Fatal("compacted during the run")
		}
		c.pi.setRunning(false)
		c.waitCompacting(t)
		c.pi.release <- workers.Compaction{State: workers.CompactionDone}
		c.waitIdle(t)
		if got := c.pi.seenPrompts(); !reflect.DeepEqual(got, []string{"hello"}) {
			t.Fatalf("the model received %q", got)
		}
	})
	t.Run("with images: refused", func(t *testing.T) {
		c := newCompactServer(t)
		w := httptest.NewRecorder()
		c.compactInsteadOfChat(w, c.id, "", chat.Request{Message: "/compact", Images: []chat.Image{{Type: "image"}}})
		if w.Code != http.StatusBadRequest {
			t.Fatalf("status = %d", w.Code)
		}
		if len(c.pi.seenCompactions())+len(c.pi.seenPrompts()) != 0 {
			t.Fatal("something reached pi")
		}
	})
}

func TestCancelDuringCompaction(t *testing.T) {
	t.Run("pi cancels it", func(t *testing.T) {
		c := newCompactServer(t)
		c.post(t, "/api/compact", "")
		c.waitCompacting(t)
		code, body := c.post(t, "/api/chat/cancel", "")
		if code != http.StatusOK || body["status"] != "cancelled" {
			t.Fatalf("cancel = %d %v", code, body)
		}
		c.pi.release <- workers.Compaction{State: workers.CompactionCancelled}
		if got := c.waitIdle(t).Compaction; got == nil || got.State != workers.CompactionCancelled {
			t.Fatalf("outcome = %+v", got)
		}
	})
	t.Run("pi before 0.85.0 cannot: the stop button says so", func(t *testing.T) {
		c := newCompactServer(t)
		c.pi.abortErr = workers.ErrCompactionNotCancelled
		c.post(t, "/api/compact", "")
		c.waitCompacting(t)
		code, body := c.post(t, "/api/chat/cancel", "")
		if code != http.StatusConflict || body["compacting"] != true || !strings.Contains(body["error"].(string), "0.85.0") {
			t.Fatalf("cancel = %d %v", code, body)
		}
		if got := c.status(t); got.State != workers.WorkerStateRunning {
			t.Fatalf("state = %q, want still running", got.State)
		}
		c.pi.release <- workers.Compaction{State: workers.CompactionDone}
		c.waitIdle(t)
	})
}

// pushRecorder is a push service that counts the notifications it is sent.
func pushRecorder(t *testing.T) (*PushManager, *atomic.Int32) {
	t.Helper()
	var received atomic.Int32
	service := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		received.Add(1)
		w.WriteHeader(http.StatusCreated)
	}))
	t.Cleanup(service.Close)
	push, err := NewPushManager(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	push.client = service.Client()
	key, err2 := ecdh.P256().GenerateKey(rand.Reader)
	if err2 != nil {
		t.Fatal(err2)
	}
	auth := make([]byte, 16)
	_, _ = rand.Read(auth)
	sub := pushSub{Endpoint: service.URL + "/push"}
	sub.Keys.P256dh = base64.RawURLEncoding.EncodeToString(key.PublicKey().Bytes())
	sub.Keys.Auth = base64.RawURLEncoding.EncodeToString(auth)
	push.subs[sub.Endpoint] = sub
	return push, &received
}

// "Response ready" is for responses. A session that was busy only because it
// compacted has none.
func TestNoResponseReadyPushForACompactionOnlyTransition(t *testing.T) {
	t.Run("a finished response notifies", func(t *testing.T) {
		c := newCompactServer(t)
		push, received := pushRecorder(t)
		c.push = push
		c.chat(t, "hello")
		eventually(t, "the prompt", func() bool { return len(c.pi.seenPrompts()) == 1 })
		c.pi.setRunning(true)
		c.recomputeAndBroadcastStatus(c.id)
		c.pi.setRunning(false)
		c.waitIdle(t) // the message counts as running until its sending has returned
		c.recomputeAndBroadcastStatus(c.id)
		eventually(t, "the push", func() bool { return received.Load() == 1 })
	})
	t.Run("a compaction does not", func(t *testing.T) {
		c := newCompactServer(t)
		push, received := pushRecorder(t)
		c.push = push
		c.post(t, "/api/compact", "")
		c.waitCompacting(t)
		c.pi.release <- workers.Compaction{State: workers.CompactionDone}
		c.waitIdle(t)
		eventually(t, "the idle transition", func() bool {
			c.lastKnownMu.Lock()
			defer c.lastKnownMu.Unlock()
			_, running := c.lastKnown[c.id]
			return !running
		})
		time.Sleep(150 * time.Millisecond)
		if n := received.Load(); n != 0 {
			t.Fatalf("pushes = %d, want none", n)
		}
	})
	t.Run("a message that ran right after the compaction does", func(t *testing.T) {
		c := newCompactServer(t)
		push, received := pushRecorder(t)
		c.push = push
		c.post(t, "/api/compact", "")
		c.waitCompacting(t)
		c.chat(t, "sent mid-compaction")
		c.pi.release <- workers.Compaction{State: workers.CompactionDone}
		eventually(t, "the queued message", func() bool { return len(c.pi.seenPrompts()) == 1 })
		c.pi.setRunning(true)
		c.recomputeAndBroadcastStatus(c.id)
		c.pi.setRunning(false)
		c.waitIdle(t) // the message counts as running until its sending has returned
		c.recomputeAndBroadcastStatus(c.id)
		eventually(t, "the push", func() bool { return received.Load() == 1 })
	})
}
