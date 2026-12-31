package server

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

type fakeSender struct {
	// Config fields below are set at construction (before the server starts any
	// goroutine) and only read afterwards, so they need no locking.
	state workers.WorkerStatus
	// stateBySession overrides state for the sessions it lists.
	stateBySession map[string]workers.WorkerStatus
	status         workers.WorkerStatus
	getStateErr    error
	ensureWorkerCh chan struct{}
	sendCh         chan struct{}
	commands       []workers.SlashCommand
	commandsReady  bool
	commandsErr    error
	compactErr     error
	compactOutcome workers.Compaction
	abortErr       error
	startRunErr    error
	// startRunGate holds a started run until it is closed.
	startRunGate chan struct{}

	// mu guards every field below it. handleNewSession (and friends) initialize
	// workers on a background goroutine, so the sender methods run concurrently
	// with test assertions that read these fields.
	mu                      sync.Mutex
	sessionID               string
	sessionPath             string
	chat                    chat.Request
	getStateCalls           int
	ensureWorkerCalled      bool
	ensureWorkerSessionID   string
	ensureWorkerSessionPath string
	setModelSessionID       string
	setModelProvider        string
	setModelID              string
	setThinkingSessionID    string
	setThinkingLevel        string
	getCommandsCalls        int
	abortCalls              int
	steers                  []chat.Request
	dismissedStatusKeys     []string
	compactions             []string
}

func (f *fakeSender) Send(ctx context.Context, sessionID, sessionPath string, chat chat.Request) error {
	f.mu.Lock()
	f.sessionID = sessionID
	f.sessionPath = sessionPath
	f.chat = chat
	f.mu.Unlock()
	if f.sendCh != nil {
		f.sendCh <- struct{}{}
	}
	return nil
}

func (f *fakeSender) StartSend(sessionID, sessionPath string, message chat.Request) (func(context.Context, func(error)) error, error) {
	return func(ctx context.Context, _ func(error)) error { return f.Send(ctx, sessionID, sessionPath, message) }, nil
}

func (f *fakeSender) StartRun(sessionID, sessionPath string, run workers.NewRun) (func(context.Context) error, error) {
	return func(ctx context.Context) error {
		if f.startRunGate != nil {
			<-f.startRunGate
		}
		if f.startRunErr != nil {
			run.Failed(f.startRunErr)
			return f.startRunErr
		}
		_ = f.EnsureWorker(ctx, sessionID, sessionPath)
		if run.ModelProvider != "" {
			_ = f.SetModel(ctx, sessionID, sessionPath, run.ModelProvider, run.ModelID)
		}
		if run.ThinkingLevel != "" {
			_ = f.SetThinkingLevel(ctx, sessionID, sessionPath, run.ThinkingLevel)
		}
		return f.Send(ctx, sessionID, sessionPath, run.Request)
	}, nil
}

func (f *fakeSender) SetModel(ctx context.Context, sessionID, sessionPath, provider, modelID string) error {
	f.mu.Lock()
	f.setModelSessionID = sessionID
	f.setModelProvider = provider
	f.setModelID = modelID
	f.mu.Unlock()
	return nil
}

func (f *fakeSender) SetThinkingLevel(ctx context.Context, sessionID, sessionPath, level string) error {
	f.mu.Lock()
	f.setThinkingSessionID = sessionID
	f.setThinkingLevel = level
	f.mu.Unlock()
	return nil
}

func (f *fakeSender) Abort(ctx context.Context, sessionID string) error {
	f.mu.Lock()
	f.abortCalls++
	f.mu.Unlock()
	return f.abortErr
}

func (f *fakeSender) AbortTakingSteers(ctx context.Context, sessionID string, keeper workers.SteerKeeper) error {
	keeper.Keep(f.steers)
	return f.Abort(ctx, sessionID)
}

// StartCompaction records the request; the returned run reports compactOutcome.
func (f *fakeSender) StartCompaction(sessionID, sessionPath, customInstructions string) (func(context.Context) workers.Compaction, error) {
	if f.compactErr != nil {
		return nil, f.compactErr
	}
	f.mu.Lock()
	f.compactions = append(f.compactions, customInstructions)
	f.mu.Unlock()
	return func(context.Context) workers.Compaction {
		if f.compactOutcome.State == "" {
			return workers.Compaction{State: workers.CompactionDone}
		}
		return f.compactOutcome
	}, nil
}

func (f *fakeSender) StartBash(string, string, workers.BashCommand) (workers.BashCommand, func(context.Context) workers.BashCommand, error) {
	return workers.BashCommand{}, nil, errors.New("not used")
}

func (f *fakeSender) StopBash(string, string) {}

func (f *fakeSender) NameSession(_ context.Context, _, _ string, write func() error) error {
	return write()
}

func (f *fakeSender) WriteToSession(_ string, write func() error) error { return write() }

func (f *fakeSender) Reload(context.Context, string, string) error { return nil }

func (f *fakeSender) compactionRequests() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]string(nil), f.compactions...)
}

func (f *fakeSender) aborts() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.abortCalls
}

func (f *fakeSender) GetState(ctx context.Context, sessionID string) (workers.WorkerStatus, error) {
	f.mu.Lock()
	f.getStateCalls++
	f.mu.Unlock()
	if f.getStateErr != nil {
		return workers.WorkerStatus{}, f.getStateErr
	}
	if state, ok := f.stateBySession[sessionID]; ok {
		return state, nil
	}
	if f.state.State != "" || f.state.ThinkingLevel != "" || f.state.Model != "" || f.state.ModelProvider != "" {
		return f.state, nil
	}
	return workers.WorkerStatus{State: workers.WorkerStateIdle}, nil
}

func (f *fakeSender) GetCommands(ctx context.Context, sessionID string) ([]workers.SlashCommand, bool, error) {
	f.mu.Lock()
	f.getCommandsCalls++
	f.mu.Unlock()
	return f.commands, f.commandsReady, f.commandsErr
}

func (f *fakeSender) Status(sessionID string) workers.WorkerStatus {
	if f.status.State != "" || f.status.ThinkingLevel != "" || f.status.Model != "" || f.status.ModelProvider != "" || len(f.status.ExtensionStatuses) > 0 || f.status.Compaction != nil {
		return f.status
	}
	return workers.WorkerStatus{State: workers.WorkerStateIdle}
}

func (f *fakeSender) DismissExtensionStatus(sessionID, key string) workers.WorkerStatus {
	f.mu.Lock()
	f.dismissedStatusKeys = append(f.dismissedStatusKeys, key)
	f.mu.Unlock()
	return workers.WorkerStatus{State: workers.WorkerStateIdle}
}

func (f *fakeSender) EnsureWorker(ctx context.Context, sessionID, sessionPath string) error {
	f.mu.Lock()
	f.ensureWorkerCalled = true
	f.ensureWorkerSessionID = sessionID
	f.ensureWorkerSessionPath = sessionPath
	f.mu.Unlock()
	if f.ensureWorkerCh != nil {
		f.ensureWorkerCh <- struct{}{}
	}
	return nil
}

// Accessors for the mutex-guarded fields, so tests read them safely from a
// goroutine other than the one the sender method ran on.

func (f *fakeSender) sentInfo() (sessionID, sessionPath string, req chat.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.sessionID, f.sessionPath, f.chat
}

func (f *fakeSender) stateCalls() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.getStateCalls
}

func (f *fakeSender) ensureWorkerInfo() (called bool, sessionID, sessionPath string) {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.ensureWorkerCalled, f.ensureWorkerSessionID, f.ensureWorkerSessionPath
}

func (f *fakeSender) modelSessionID() string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.setModelSessionID
}

func (f *fakeSender) thinkingSessionID() string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.setThinkingSessionID
}

func TestHandleChatQueuesResolvedSession(t *testing.T) {
	root := t.TempDir()
	wantPath := writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
	fake := &fakeSender{sendCh: make(chan struct{}, 1)}
	s := &Server{sessionsDir: root, chatSender: fake}
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)
	mw.WriteField("message", "hello")
	mw.Close()
	req := httptest.NewRequest(http.MethodPost, "/api/chat?id=session.jsonl", &body)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	w := httptest.NewRecorder()
	s.handleChat(w, req)
	if w.Code != http.StatusAccepted {
		t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
	}
	var got map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	if got["status"] != "queued" {
		t.Fatalf("status body = %#v, want queued", got)
	}
	select {
	case <-fake.sendCh:
	case <-time.After(time.Second):
		t.Fatal("Send was not called asynchronously")
	}
	sentID, sentPath, sentReq := fake.sentInfo()
	if sentID != "session.jsonl" || sentPath != wantPath || sentReq.Message != "hello" {
		t.Fatalf("sent id=%q path=%q msg=%q, want path %q", sentID, sentPath, sentReq.Message, wantPath)
	}
}

func TestHandleChatRejectsUnknownSession(t *testing.T) {
	s := &Server{sessionsDir: t.TempDir(), chatSender: &fakeSender{}}
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)
	mw.WriteField("message", "hello")
	mw.Close()
	req := httptest.NewRequest(http.MethodPost, "/api/chat?id=missing.jsonl", &body)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	w := httptest.NewRecorder()
	s.handleChat(w, req)
	if w.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want 404", w.Code)
	}
}

func TestHandleChatRejectsBrokenSession(t *testing.T) {
	root := t.TempDir()
	dir := root + "/--tmp-project--"
	if err := os.MkdirAll(dir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(dir+"/session.jsonl", []byte("{\"type\":\"session\",\"version\":3,\"id\":\"sid\",\"timestamp\":\"2026-05-06T00:00:00.000Z\",\"cwd\":\"/definitely/missing/path\"}\n"), 0644); err != nil {
		t.Fatal(err)
	}
	s := &Server{sessionsDir: root, chatSender: &fakeSender{}}
	var body bytes.Buffer
	mw := multipart.NewWriter(&body)
	mw.WriteField("message", "hello")
	mw.Close()
	req := httptest.NewRequest(http.MethodPost, "/api/chat?id=session.jsonl", &body)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	w := httptest.NewRecorder()
	s.handleChat(w, req)
	if w.Code != http.StatusConflict {
		t.Fatalf("status = %d, want 409; body=%s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Body.String(), "working directory no longer exists") {
		t.Fatalf("body = %q", w.Body.String())
	}
}

func TestHandleWorkerStatusDefaultsIdle(t *testing.T) {
	s := &Server{sessionsDir: t.TempDir(), chatSender: &fakeSender{}, now: time.Now}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "{\"state\":\"idle\"}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleWorkerStatusUsesRecentSessionFileActivity(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	now := time.Date(2026, 5, 7, 21, 0, 0, 0, time.UTC)
	s := &Server{
		sessionsDir: root,
		chatSender:  &fakeSender{},
		fileMod:     map[string]time.Time{"session.jsonl": now.Add(-400 * time.Millisecond)},
		now:         func() time.Time { return now },
	}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "{\"state\":\"running\",\"external\":true}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleWorkerStatusIgnoresStaleSessionFileActivity(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	now := time.Date(2026, 5, 7, 21, 0, 0, 0, time.UTC)
	s := &Server{
		sessionsDir: root,
		chatSender:  &fakeSender{},
		fileMod:     map[string]time.Time{"session.jsonl": now.Add(-10 * time.Second)},
		now:         func() time.Time { return now },
	}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "{\"state\":\"idle\"}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleWorkerStatusSkipsGetStateWhenLocalStatusRunning(t *testing.T) {
	sender := &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateRunning}}
	s := &Server{sessionsDir: t.TempDir(), chatSender: sender}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if calls := sender.stateCalls(); calls != 0 {
		t.Fatalf("GetState calls = %d, want 0", calls)
	}
	if got := w.Body.String(); got != "{\"state\":\"running\"}\n" {
		t.Fatalf("body = %q", got)
	}
}

// When an in-process chat worker has been resolved for the session
// (Model populated) and reports idle, the activity-window fallback must
// not override it — otherwise the Cancel button lingers after the
// assistant finishes because the JSONL write keeps the file mtime fresh.
func TestHandleWorkerStatusTrustsIdleWorkerOverRecentFileWrite(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	now := time.Date(2026, 5, 7, 21, 0, 0, 0, time.UTC)
	sender := &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateIdle, Model: "gpt-5.5"}}
	s := &Server{
		sessionsDir: root,
		chatSender:  sender,
		fileMod:     map[string]time.Time{"session.jsonl": now.Add(-100 * time.Millisecond)},
		now:         func() time.Time { return now },
	}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	body := w.Body.String()
	if !strings.Contains(body, `"state":"idle"`) {
		t.Fatalf("body = %q, want state=idle", body)
	}
}

func TestHandleCommandsRejectsNonGET(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	s := &Server{sessionsDir: root, chatSender: &fakeSender{}}
	req := httptest.NewRequest(http.MethodPost, "/api/commands?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleCommands(w, req)
	if w.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want 405", w.Code)
	}
}

func TestHandleCommandsReturnsWorkerCommands(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	sender := &fakeSender{
		commands:      []workers.SlashCommand{{Name: "skill:memory", Description: "mem", Source: "skill"}},
		commandsReady: true,
	}
	s := &Server{sessionsDir: root, chatSender: sender}
	req := httptest.NewRequest(http.MethodGet, "/api/commands?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleCommands(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	var body struct {
		Commands []workers.SlashCommand `json:"commands"`
		Ready    bool                   `json:"workerReady"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatalf("body decode: %v", err)
	}
	if !body.Ready {
		t.Fatalf("workerReady = false, want true")
	}
	if len(body.Commands) != 1 || body.Commands[0].Name != "skill:memory" {
		t.Fatalf("commands = %#v", body.Commands)
	}
	if called, _, _ := sender.ensureWorkerInfo(); called {
		t.Fatalf("EnsureWorker called without ?load=1")
	}
}

func TestHandleCommandsReportsNotReadyWithoutWorker(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	s := &Server{sessionsDir: root, chatSender: &fakeSender{commandsReady: false}}
	req := httptest.NewRequest(http.MethodGet, "/api/commands?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleCommands(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); !strings.Contains(got, `"commands":[]`) || !strings.Contains(got, `"workerReady":false`) {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleCommandsLoadEnsuresWorker(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	sender := &fakeSender{commandsReady: true}
	s := &Server{sessionsDir: root, chatSender: sender}
	req := httptest.NewRequest(http.MethodGet, "/api/commands?id=session.jsonl&load=1", nil)
	w := httptest.NewRecorder()
	s.handleCommands(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if called, _, _ := sender.ensureWorkerInfo(); !called {
		t.Fatalf("EnsureWorker not called for ?load=1")
	}
}

func TestHandleCommandsDegradesOnQueryError(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	sender := &fakeSender{commandsReady: true, commandsErr: context.DeadlineExceeded}
	s := &Server{sessionsDir: root, chatSender: sender}
	req := httptest.NewRequest(http.MethodGet, "/api/commands?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleCommands(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200 (degraded)", w.Code)
	}
	if got := w.Body.String(); !strings.Contains(got, `"commands":[]`) {
		t.Fatalf("body = %q, want empty commands on error", got)
	}
}

func TestHandleSetThinkingLevelRequiresLevel(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	s := &Server{sessionsDir: root, chatSender: &fakeSender{}}
	req := httptest.NewRequest(http.MethodPost, "/api/set-thinking-level?id=session.jsonl", strings.NewReader(`{}`))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleSetThinkingLevel(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", w.Code)
	}
	if !strings.Contains(w.Body.String(), "level required") {
		t.Fatalf("body = %q", w.Body.String())
	}
}

func TestHandleSetThinkingLevelRejectsMissingSession(t *testing.T) {
	s := &Server{sessionsDir: t.TempDir(), chatSender: &fakeSender{}}
	req := httptest.NewRequest(http.MethodPost, "/api/set-thinking-level?id=missing.jsonl", strings.NewReader(`{"level":"high"}`))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleSetThinkingLevel(w, req)
	if w.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want 404", w.Code)
	}
}

func TestHandleWorkerStatusUsesSessionStatusFile(t *testing.T) {
	root := t.TempDir()
	sessionsDir := filepath.Join(root, "sessions")
	statusDir := filepath.Join(root, "session-status")
	if err := os.MkdirAll(statusDir, 0755); err != nil {
		t.Fatal(err)
	}
	sessionID := "test-session.jsonl"
	status := map[string]any{
		"sessionId": sessionID,
		"state":     "running",
		"updatedAt": time.Now().UTC().Format(time.RFC3339),
	}
	data, _ := json.Marshal(status)
	if err := os.WriteFile(filepath.Join(statusDir, sessionID), data, 0644); err != nil {
		t.Fatal(err)
	}

	s := &Server{agentDir: root, sessionsDir: sessionsDir, chatSender: &fakeSender{}}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id="+sessionID, nil)
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "{\"state\":\"running\",\"external\":true}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleWorkerStatusIgnoresStaleSessionStatusFile(t *testing.T) {
	root := t.TempDir()
	sessionsDir := filepath.Join(root, "sessions")
	statusDir := filepath.Join(root, "session-status")
	if err := os.MkdirAll(statusDir, 0755); err != nil {
		t.Fatal(err)
	}
	sessionID := "test-session.jsonl"
	status := map[string]any{
		"sessionId": sessionID,
		"state":     "running",
		"updatedAt": time.Now().Add(-30 * time.Second).UTC().Format(time.RFC3339),
	}
	data, _ := json.Marshal(status)
	if err := os.WriteFile(filepath.Join(statusDir, sessionID), data, 0644); err != nil {
		t.Fatal(err)
	}

	s := &Server{sessionsDir: sessionsDir, chatSender: &fakeSender{}, now: time.Now}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id="+sessionID, nil)
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "{\"state\":\"idle\"}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleWorkerStatusFallsThroughForIdleStatusFile(t *testing.T) {
	root := t.TempDir()
	sessionsDir := filepath.Join(root, "sessions")
	statusDir := filepath.Join(root, "session-status")
	if err := os.MkdirAll(statusDir, 0755); err != nil {
		t.Fatal(err)
	}
	sessionID := "test-session.jsonl"
	status := map[string]any{
		"sessionId": sessionID,
		"state":     "idle",
		"updatedAt": time.Now().UTC().Format(time.RFC3339),
	}
	data, _ := json.Marshal(status)
	if err := os.WriteFile(filepath.Join(statusDir, sessionID), data, 0644); err != nil {
		t.Fatal(err)
	}

	s := &Server{agentDir: root, sessionsDir: sessionsDir, chatSender: &fakeSender{}, now: time.Now}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id="+sessionID, nil)
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if got := w.Body.String(); got != "{\"state\":\"idle\"}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleWorkerStatusReturnsModelAndThinkingLevel(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	sender := &fakeSender{
		state: workers.WorkerStatus{
			State:         workers.WorkerStateIdle,
			Model:         "kimi-k2.6",
			ModelName:     "Kimi K2.6",
			ModelProvider: "opengo-work",
			ThinkingLevel: "medium",
		},
	}
	s := &Server{sessionsDir: root, chatSender: sender, now: time.Now}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	var got map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	if got["model"] != "kimi-k2.6" {
		t.Fatalf("model = %q, want kimi-k2.6", got["model"])
	}
	if got["modelName"] != "Kimi K2.6" {
		t.Fatalf("modelName = %q, want Kimi K2.6", got["modelName"])
	}
	if got["modelProvider"] != "opengo-work" {
		t.Fatalf("modelProvider = %q, want opengo-work", got["modelProvider"])
	}
	if got["thinkingLevel"] != "medium" {
		t.Fatalf("thinkingLevel = %q, want medium", got["thinkingLevel"])
	}
}

func TestHandleWorkerStatusIncludesExtensionStatuses(t *testing.T) {
	statuses := []workers.ExtensionStatus{{Key: "bg-bash", Text: "bg 1 running", UpdatedAt: 1}}
	for _, tc := range []struct {
		name   string
		status workers.WorkerStatus
	}{
		{name: "idle worker", status: workers.WorkerStatus{State: workers.WorkerStateIdle, ExtensionStatuses: statuses}},
		{name: "running worker", status: workers.WorkerStatus{State: workers.WorkerStateRunning, ExtensionStatuses: statuses}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			root := t.TempDir()
			writeSessionFile(t, root, "test-project", "session.jsonl")
			s := &Server{sessionsDir: root, chatSender: &fakeSender{status: tc.status}, now: time.Now}
			w := httptest.NewRecorder()
			s.handleWorkerStatus(w, httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil))

			var got workerStatusResponse
			if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
				t.Fatal(err)
			}
			if len(got.ExtensionStatuses) != 1 || got.ExtensionStatuses[0] != statuses[0] {
				t.Fatalf("extensionStatuses = %#v, want %#v", got.ExtensionStatuses, statuses)
			}
		})
	}
}

func TestHandleDismissExtensionStatus(t *testing.T) {
	for _, tc := range []struct {
		name     string
		method   string
		body     string
		wantCode int
		wantKeys []string
	}{
		{name: "one key", method: http.MethodPost, body: `{"key":"bg-bash"}`, wantCode: http.StatusOK, wantKeys: []string{"bg-bash"}},
		{name: "all keys", method: http.MethodPost, body: `{}`, wantCode: http.StatusOK, wantKeys: []string{""}},
		{name: "GET rejected", method: http.MethodGet, wantCode: http.StatusMethodNotAllowed},
	} {
		t.Run(tc.name, func(t *testing.T) {
			root := t.TempDir()
			writeSessionFile(t, root, "test-project", "session.jsonl")
			sender := &fakeSender{}
			s := &Server{sessionsDir: root, chatSender: sender}
			req := httptest.NewRequest(tc.method, "/api/extension-status/dismiss?id=session.jsonl", strings.NewReader(tc.body))
			req.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			s.handleDismissExtensionStatus(w, req)

			if w.Code != tc.wantCode {
				t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
			}
			sender.mu.Lock()
			defer sender.mu.Unlock()
			if strings.Join(sender.dismissedStatusKeys, ",") != strings.Join(tc.wantKeys, ",") || len(sender.dismissedStatusKeys) != len(tc.wantKeys) {
				t.Fatalf("dismissed keys = %q, want %q", sender.dismissedStatusKeys, tc.wantKeys)
			}
		})
	}
}

func TestHandleWorkerStatusDoesNotSpawnWorkerWhenModelUnknown(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "test-project", "session.jsonl")
	sender := &fakeSender{
		ensureWorkerCh: make(chan struct{}, 1),
		state: workers.WorkerStatus{
			State:         workers.WorkerStateIdle,
			Model:         "kimi-k2.6",
			ModelProvider: "opengo-work",
			ThinkingLevel: "medium",
		},
	}
	s := &Server{sessionsDir: root, chatSender: sender, now: time.Now}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()
	s.handleWorkerStatus(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d", w.Code)
	}
	if called, _, _ := sender.ensureWorkerInfo(); called {
		t.Fatal("worker-status should not prewarm/create workers")
	}
}

func TestHandleNewSessionPreinitializesWorker(t *testing.T) {
	root := t.TempDir()
	fake := &fakeSender{ensureWorkerCh: make(chan struct{}, 1)}
	s := &Server{
		sessionsDir: root,
		chatSender:  fake,
	}
	// A real absolute path: "/tmp/..." is not absolute on Windows.
	projectPath := filepath.Join(root, "test-project")
	req := httptest.NewRequest(http.MethodPost, "/api/new-session", strings.NewReader(`{"path":`+jsonString(projectPath)+`}`))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleNewSession(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
	}
	var body map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body["ok"] != true {
		t.Fatalf("ok = %v, want true", body["ok"])
	}
	id, _ := body["id"].(string)
	if id == "" {
		t.Fatal("missing id in response")
	}

	// Verify EnsureWorker was called
	select {
	case <-fake.ensureWorkerCh:
		called, sessionID, _ := fake.ensureWorkerInfo()
		if !called {
			t.Fatal("EnsureWorker not marked as called")
		}
		if sessionID == "" {
			t.Fatal("EnsureWorker called with empty sessionID")
		}
	case <-time.After(time.Second):
		t.Fatal("EnsureWorker was not called within 1s")
	}

	// Verify file was created
	projectDir := filepath.Join(root, sessions.EncodeProjectName(projectPath))
	entries, err := os.ReadDir(projectDir)
	if err != nil {
		t.Fatalf("expected project dir to exist: %v", err)
	}
	if len(entries) == 0 {
		t.Fatal("expected session file to be created")
	}
}

func TestHandleNewSessionCopiesSourceModelAndThinking(t *testing.T) {
	root := t.TempDir()
	_ = writeSessionFile(t, root, "--tmp--source--", "source.jsonl")
	fake := &fakeSender{
		// What pi starts every empty session on.
		state: workers.WorkerStatus{State: workers.WorkerStateIdle, ModelProvider: "anthropic", Model: "opus", ThinkingLevel: "medium"},
		stateBySession: map[string]workers.WorkerStatus{
			"source.jsonl": {State: workers.WorkerStateIdle, ModelProvider: "openai", Model: "gpt-5", ThinkingLevel: "high"},
		},
	}
	s := &Server{sessionsDir: root, chatSender: fake}

	projectPath := filepath.Join(root, "test-project")
	req := httptest.NewRequest(http.MethodPost, "/api/new-session", strings.NewReader(`{"path":`+jsonString(projectPath)+`,"sourceSessionId":"source.jsonl"}`))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleNewSession(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
	}
	var body map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	id, _ := body["id"].(string)
	if id == "" {
		t.Fatal("missing id in response")
	}

	waitForCondition(t, time.Second, func() bool {
		return fake.modelSessionID() != "" && fake.thinkingSessionID() != ""
	})
	fake.mu.Lock()
	gotModel, gotThinking := fake.setModelProvider+"/"+fake.setModelID, fake.setThinkingLevel
	fake.mu.Unlock()
	if gotModel != "openai/gpt-5" || gotThinking != "high" {
		t.Fatalf("new session worker got model %q thinking %q, want openai/gpt-5 and high", gotModel, gotThinking)
	}
	projectDir := filepath.Join(root, sessions.EncodeProjectName(projectPath))
	data, err := os.ReadFile(filepath.Join(projectDir, id))
	if err != nil {
		t.Fatal(err)
	}
	if lines := strings.Count(string(data), "\n"); lines != 1 {
		t.Fatalf("new session file should hold only the header, the worker writes the settings: %s", data)
	}
}

func TestInitializeNewSessionWorkerSetsOnlyWhatDiffers(t *testing.T) {
	workerDefault := workers.WorkerStatus{State: workers.WorkerStateIdle, ModelProvider: "openai", Model: "gpt-5", ThinkingLevel: "medium"}
	for _, tc := range []struct {
		name         string
		settings     initialSettings
		wantModel    string
		wantThinking string
	}{
		{name: "nothing inherited"},
		{name: "same as the worker's defaults", settings: initialSettings{ModelProvider: "openai", ModelID: "gpt-5", ThinkingLevel: "medium"}},
		{name: "other model", settings: initialSettings{ModelProvider: "anthropic", ModelID: "opus", ThinkingLevel: "medium"}, wantModel: "anthropic/opus"},
		{name: "same model id from another provider", settings: initialSettings{ModelProvider: "proxy", ModelID: "gpt-5"}, wantModel: "proxy/gpt-5"},
		{name: "other thinking level", settings: initialSettings{ModelProvider: "openai", ModelID: "gpt-5", ThinkingLevel: "high"}, wantThinking: "high"},
		{name: "both", settings: initialSettings{ModelProvider: "anthropic", ModelID: "opus", ThinkingLevel: "high"}, wantModel: "anthropic/opus", wantThinking: "high"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			fake := &fakeSender{state: workerDefault}
			s := &Server{chatSender: fake}
			s.initializeNewSessionWorker(context.Background(), "new", "/tmp/new.jsonl", tc.settings)
			if called, sessionID, _ := fake.ensureWorkerInfo(); !called || sessionID != "new" {
				t.Fatalf("worker not started for the new session")
			}
			gotModel := ""
			if fake.setModelSessionID != "" {
				gotModel = fake.setModelProvider + "/" + fake.setModelID
			}
			if gotModel != tc.wantModel || fake.setThinkingLevel != tc.wantThinking {
				t.Fatalf("set model %q thinking %q, want %q and %q", gotModel, fake.setThinkingLevel, tc.wantModel, tc.wantThinking)
			}
		})
	}
}

func TestHandleNewSessionWithoutChatSender(t *testing.T) {
	root := t.TempDir()
	s := &Server{sessionsDir: root}
	req := httptest.NewRequest(http.MethodPost, "/api/new-session", strings.NewReader(`{"path":`+jsonString(filepath.Join(root, "no-sender"))+`}`))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleNewSession(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
	}
	var body map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body["ok"] != true {
		t.Fatalf("ok = %v, want true", body["ok"])
	}
	id, _ := body["id"].(string)
	if id == "" {
		t.Fatal("missing id in response")
	}
}

func TestHandleNewSessionRejectsMissingPath(t *testing.T) {
	root := t.TempDir()
	s := &Server{sessionsDir: root}
	req := httptest.NewRequest(http.MethodPost, "/api/new-session", strings.NewReader(`{"path":""}`))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	s.handleNewSession(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", w.Code, http.StatusBadRequest)
	}
}

func TestHandleNewSessionRejectsGetMethod(t *testing.T) {
	root := t.TempDir()
	s := &Server{sessionsDir: root}
	req := httptest.NewRequest(http.MethodGet, "/api/new-session", nil)
	w := httptest.NewRecorder()
	s.handleNewSession(w, req)

	if w.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want %d", w.Code, http.StatusMethodNotAllowed)
	}
}

func waitForCondition(t *testing.T, timeout time.Duration, fn func() bool) {
	t.Helper()
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		if fn() {
			return
		}
		time.Sleep(10 * time.Millisecond)
	}
	if !fn() {
		t.Fatal("condition not met before timeout")
	}
}

func writeRunningStatusFile(t *testing.T, root, sessionID string) string {
	t.Helper()
	statusDir := filepath.Join(root, "session-status")
	if err := os.MkdirAll(statusDir, 0755); err != nil {
		t.Fatal(err)
	}
	data, _ := json.Marshal(map[string]any{
		"sessionId": sessionID,
		"state":     "running",
		"updatedAt": time.Now().UTC().Format(time.RFC3339),
	})
	path := filepath.Join(statusDir, sessionID)
	if err := os.WriteFile(path, data, 0644); err != nil {
		t.Fatal(err)
	}
	return path
}

func TestHandleWorkerStatusDoesNotFlagPiWebRunsExternal(t *testing.T) {
	root := t.TempDir()
	writeRunningStatusFile(t, root, "session.jsonl")
	sender := &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateRunning}}
	s := &Server{agentDir: root, sessionsDir: filepath.Join(root, "sessions"), chatSender: sender}
	req := httptest.NewRequest(http.MethodGet, "/api/worker-status?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleWorkerStatus(w, req)

	if got := w.Body.String(); got != "{\"state\":\"running\"}\n" {
		t.Fatalf("body = %q", got)
	}
}

func TestHandleCancelChatRejectsRunOutsidePiWeb(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
	statusFile := writeRunningStatusFile(t, root, "session.jsonl")
	sender := &fakeSender{}
	s := &Server{agentDir: root, sessionsDir: root, chatSender: sender}
	req := httptest.NewRequest(http.MethodPost, "/api/chat/cancel?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleCancelChat(w, req)

	if w.Code != http.StatusConflict {
		t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
	}
	var got map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	if got["external"] != true || got["error"] == "" {
		t.Fatalf("body = %#v, want external error", got)
	}
	if n := sender.aborts(); n != 0 {
		t.Fatalf("Abort calls = %d, want 0", n)
	}
	if _, err := os.Stat(statusFile); err != nil {
		t.Fatalf("status file of the other process was removed: %v", err)
	}
}

func TestHandleCancelChatGivesWaitingMessagesBack(t *testing.T) {
	image := chat.Image{Type: "image", Data: "aW1n", MimeType: "image/png"}
	for _, tc := range []struct {
		name        string
		query       string
		browserLeft bool
		abortErr    error
		want        int
	}{
		{name: "to a caller that asks", query: "&takeSteers=1", want: 1},
		{name: "not to one that does not", query: ""},
		{name: "also when the browser has left", query: "&takeSteers=1", browserLeft: true, want: 1},
		{name: "also when the abort fails", query: "&takeSteers=1", abortErr: errors.New("boom"), want: 1},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s, id := newQueueServer(t)
			s.agentDir = s.sessionsDir
			s.lastKnown = map[string]struct{}{}
			s.chatSender = &fakeSender{
				status:   workers.WorkerStatus{State: workers.WorkerStateRunning},
				steers:   []chat.Request{{Message: "still waiting", Images: []chat.Image{image}}},
				abortErr: tc.abortErr,
			}
			ctx, cancel := context.WithCancel(context.Background())
			defer cancel()
			if tc.browserLeft {
				cancel()
			}
			req := httptest.NewRequest(http.MethodPost, "/api/chat/cancel?id="+id+tc.query, nil).WithContext(ctx)
			w := httptest.NewRecorder()
			s.handleCancelChat(w, req)
			if tc.want == 0 {
				return
			}

			var answer struct{ Steers []stoppedSteer }
			if err := json.Unmarshal(w.Body.Bytes(), &answer); err != nil {
				t.Fatal(err)
			}
			if len(answer.Steers) != 1 || answer.Steers[0].Message != "still waiting" || len(answer.Steers[0].Images) != 1 {
				t.Fatalf("steers = %+v", answer.Steers)
			}
			// Until the browser says that it has it.
			queue, err := s.chatQueue.List(id)
			if err != nil {
				t.Fatal(err)
			}
			if len(queue.Items) != 1 || !queue.Items[0].Stopped || queue.Items[0].Position != answer.Steers[0].Position || queue.Paused {
				t.Fatalf("queue = %+v", queue)
			}
			if _, found, err := s.chatQueue.PopHead(id); found || err != nil {
				t.Fatalf("PopHead found = %v, err = %v: it would be sent by itself", found, err)
			}
			taken, found, err := s.chatQueue.Take(id, queue.Items[0].Position)
			if err != nil || !found || len(taken.Images) != 1 {
				t.Fatalf("Take = %+v, %v, %v", taken, found, err)
			}
		})
	}
}

func TestHandleCancelChatAbortsPiWebRun(t *testing.T) {
	root := t.TempDir()
	writeSessionFile(t, root, "--tmp--project--", "session.jsonl")
	sender := &fakeSender{status: workers.WorkerStatus{State: workers.WorkerStateRunning}}
	s := &Server{
		agentDir:    root,
		sessionsDir: root,
		chatSender:  sender,
		lastKnown:   map[string]struct{}{},
	}
	req := httptest.NewRequest(http.MethodPost, "/api/chat/cancel?id=session.jsonl", nil)
	w := httptest.NewRecorder()

	s.handleCancelChat(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d body = %s", w.Code, w.Body.String())
	}
	if n := sender.aborts(); n != 1 {
		t.Fatalf("Abort calls = %d, want 1", n)
	}
}
