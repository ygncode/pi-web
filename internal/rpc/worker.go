package rpc

import (
	"bufio"
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"regexp"
	"slices"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/ownerlock"
	"pi-web/internal/pikeeper"
	"pi-web/internal/workers"
)

type piRPCWorker struct {
	mu          sync.Mutex
	writeMu     sync.Mutex
	sessionPath string
	startedAt   time.Time
	cmd         *exec.Cmd
	kept        *keptPi // instead of cmd when a keeper holds pi
	stdin       io.WriteCloser
	status      workers.WorkerStatus
	runActive   bool // between agent_start and agent_settled
	// See StopWhenSafe.
	toolsRunning, pauseWanted, pauseAborted bool
	steering                                []string
	// steersSent are the messages sent during the current run that pi has not said it
	// queued, queued those it has. See asSentLocked.
	steersSent []chat.Request
	queued     []queuedSteer
	// unanswered and givenUp are messages pi has not answered, see sentPrompt.
	unanswered  []*sentPrompt
	givenUp     []*sentPrompt
	promptHolds int // see holdPrompts
	promptsFree chan struct{}
	stops       int
	isRebuilt   bool // see rebuild
	// shownUnsure are messages that the user has back already, with a warning, while pi
	// may still have them in its queue. See giveUp in rebuild.go.
	shownUnsure          []string
	settledRuns          int
	runSource            string // see RunSource
	runSince             time.Time
	runMessages          int     // given to pi in this run and not begun
	copies               []int64 // of messages pi was given, see reportCopies
	startedCopy          int64   // of the message that started the run, until pi writes it
	writtenCopies        []int64 // see noteUserMessage
	usedCopies           []int64 // by an extension, see noteHandledLocked
	copySink             func(workers.CopyOutcome, []int64)
	idPrefix             string // no other worker has it, also not after a restart of pi-web
	seq                  atomic.Uint64
	pending              map[string]chan response
	currentModel         string
	currentProvider      string
	currentThinkingLevel string
	stderrBuf            *stderrText
	exited               chan struct{} // closed when pi is gone and its error output is read
	exitErr              error         // of cmd.Wait, once exited is closed
	// wordsFollow: the status is already an error, and setError still adds why.
	wordsFollow    bool
	commands       []workers.SlashCommand
	commandsCached bool
	lastActive     atomic.Int64 // unix nanos, see touch
	streamSink     StreamEventSink
	streamPreview  *streamPreviewAccumulator
	runSink        RunEventSink
	// syncedFile is the session file's size+mtime as of the last time this
	// worker's in-memory tree matched it (spawn, or a settled run). A
	// different value before the next prompt means another process (a
	// terminal pi) appended entries, so the worker must reload first or its
	// next entry would branch away from them.
	syncedFile fileStamp
	// modelCheckNeeded is set by every switch_session: the reloaded session
	// may have come up without its model (see restoreModelIfLost).
	modelCheckNeeded bool
	// extensionStatuses mirrors ctx.ui.setStatus by key.
	extensionStatuses map[string]workers.ExtensionStatus
	// dismissedStatusText holds the text a browser cleared, by key. Extensions
	// republish the same line often (on every tool call or timer tick), so a
	// cleared line stays hidden until its text actually changes.
	dismissedStatusText map[string]string
	// backgroundJobs are the process IDs that an extension named, see jobs.go.
	backgroundJobs []int
	// jobsUnknown: the lines that name them were lost, see AdoptPi.
	jobsUnknown bool
	// compaction is the compaction in progress or how the last one ended.
	compaction *workers.Compaction
	// lastCompacted is the last compaction that succeeded (see WorkerStatus).
	lastCompacted *workers.Compaction
	// manualCompaction is non-nil while Compact is in flight and is closed
	// when it returns.
	manualCompaction chan struct{}
	// compactionCancelRequested records that the user stopped the manual
	// compaction, so its failure is reported as a cancellation.
	compactionCancelRequested bool
	compactionSink            CompactionSink
	// promptsStarting counts prompts between their compaction check and the
	// moment the worker reports running, so a compaction cannot slip in
	// between and have pi reject the prompt.
	promptsStarting int

	// treeMu orders what depends on the session tree pi has loaded: reloading a
	// changed file (switch_session) would stop a shell command that runs, and
	// must not follow a prompt already on its way.
	treeMu sync.Mutex
	// fileMu is held while pi or pi-web writes a line outside a response, see WhileIdle.
	// Taken after treeMu.
	fileMu sync.Mutex
	// bash are the user's shell commands that are not in the session file yet;
	// at most the last one is running (see bash.go).
	bash         []*bashRun
	bashSink     BashSink
	bashEmitMu   sync.Mutex // keeps bashSink calls in order
	bashLastEmit time.Time
	bashTimer    *time.Timer
}

// touch starts the time after which an idle worker is closed. Call it for what the user
// does, and at the end of a response, compaction or shell command: before the worker
// reports idle, or it could be closed in between.
func (w *piRPCWorker) touch() {
	w.lastActive.Store(time.Now().UnixNano())
}

func (w *piRPCWorker) IdleSince(now time.Time) time.Duration {
	last := w.lastActive.Load()
	if last == 0 {
		return 0
	}
	return now.Sub(time.Unix(0, last))
}

// PID returns the operating-system process ID of the underlying pi worker, or
// 0 if the process has not started or has already exited.
func (w *piRPCWorker) PID() int {
	if w.kept != nil {
		return w.kept.process.PID
	}
	if w.cmd == nil || w.cmd.Process == nil {
		return 0
	}
	return w.cmd.Process.Pid
}

// StartedAt reports when the worker process was spawned (for uptime).
func (w *piRPCWorker) StartedAt() time.Time {
	return w.startedAt
}

// workerDir is the cwd for `pi --mode rpc`. Extensions load at process start
// from cwd, so inheriting pi-web's own checkout would load this repo's
// .pi/extensions on top of the globally installed package and crash on a
// duplicate tool (pi_web_ask_user_question). Prefer the session's project
// directory; fall back to temp so the server cwd is never inherited.
func workerDir(sessionPath string) string {
	if cwd := sessionHeaderCWD(sessionPath); cwd != "" {
		if info, err := os.Stat(cwd); err == nil && info.IsDir() {
			return cwd
		}
	}
	return detachedPiDir()
}

// detachedPiDir is a cwd with no project .pi/extensions. The installed
// LaunchAgent uses /tmp for the same reason: pi loads project extensions from
// cwd, and this repo's tools collide with `pi install npm:@ygncode/pi-web`.
func detachedPiDir() string {
	return os.TempDir()
}

func sessionHeaderCWD(sessionPath string) string {
	f, err := os.Open(sessionPath)
	if err != nil {
		return ""
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	if !sc.Scan() {
		return ""
	}
	var hdr struct {
		Type string `json:"type"`
		CWD  string `json:"cwd"`
	}
	if json.Unmarshal(sc.Bytes(), &hdr) != nil || hdr.Type != "session" {
		return ""
	}
	return strings.TrimSpace(hdr.CWD)
}

// WorkerSinks receives live events from a worker. Either sink may be nil.
type WorkerSinks struct {
	SessionID  string
	Stream     StreamEventSink
	Run        RunEventSink
	Compaction CompactionSink
	Bash       BashSink
	// Copies calls settled when the outcome is saved. owner is of the pi if a keeper holds
	// it, else empty.
	Copies    func(owner string, outcome workers.CopyOutcome, ids []int64, settled func())
	OwnerFile *os.File // pi holds it open until it ends

	// Keeper starts pi, so that it survives a restart of pi-web. Without one pi is a child
	// of pi-web.
	Keeper *pikeeper.Client
	// GiveCopy makes a message's copy the one of owner, a pi that is about to get it.
	GiveCopy func(owner string, id int64) error
	// OwnerGone: that pi has ended, and all that it had is settled.
	OwnerGone func(owner string)
}

func NewPiWorkerWithStream(sessionPath string, sinks WorkerSinks) (workers.ChatWorker, error) {
	program, err := exec.LookPath("pi")
	if err != nil {
		return nil, fmt.Errorf("pi executable not found: %w", err)
	}
	worker := newWorker(sessionPath, sinks)
	if err := worker.start(program, sinks); err != nil {
		return nil, err
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := worker.switchSession(ctx); err != nil {
		_ = worker.Close()
		return nil, err
	}
	worker.markSynced()
	// Best-effort: refresh model/thinking-level from pi so a respawned worker
	// doesn't show stale defaults after the in-memory cache was lost on reap.
	stateCtx, stateCancel := context.WithTimeout(context.Background(), 5*time.Second)
	_, _ = worker.GetState(stateCtx)
	stateCancel()
	worker.touch()
	return worker, nil
}

func newWorker(sessionPath string, sinks WorkerSinks) *piRPCWorker {
	worker := &piRPCWorker{
		sessionPath:   sessionPath,
		idPrefix:      rand.Text() + "-",
		startedAt:     time.Now(),
		status:        workers.WorkerStatus{State: workers.WorkerStateIdle},
		pending:       make(map[string]chan response),
		stderrBuf:     &stderrText{},
		streamSink:    sinks.Stream,
		streamPreview: &streamPreviewAccumulator{},
		runSink:       sinks.Run,

		compactionSink: sinks.Compaction,
		bashSink:       sinks.Bash,
	}
	if sinks.Copies != nil {
		worker.copySink = func(outcome workers.CopyOutcome, ids []int64) {
			sinks.Copies("", outcome, ids, func() {})
		}
	}
	return worker
}

func (w *piRPCWorker) start(program string, sinks WorkerSinks) error {
	arguments, dir := []string{"--mode", "rpc"}, workerDir(w.sessionPath)
	if sinks.Keeper != nil {
		process, err := sinks.Keeper.Start(pikeeper.Start{
			SessionID: sinks.SessionID, SessionPath: w.sessionPath,
			Command: append([]string{program}, arguments...), Dir: dir, Env: os.Environ(),
		})
		if err == nil {
			w.keep(process, sinks)
			go w.consumeKept()
			return nil
		}
		if notStarted := new(pikeeper.NotStarted); !errors.As(err, &notStarted) {
			return err // it may hold a pi of this session, and two must not write to it
		}
		if !errors.Is(err, pikeeper.ErrNotWanted) {
			fmt.Fprintf(os.Stderr, "pi ends with this pi-web: %v\n", err)
		}
	}
	cmd := exec.Command(program, arguments...)
	cmd.Dir = dir
	stdin, err := cmd.StdinPipe()
	if err != nil {
		return err
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return err
	}
	cmd.Stderr = w.stderrBuf
	cmd.WaitDelay = stderrDelay
	if ownerlock.HeldByChildren && sinks.OwnerFile != nil {
		cmd.ExtraFiles = []*os.File{sinks.OwnerFile}
	}
	w.cmd, w.stdin, w.exited = cmd, stdin, make(chan struct{})
	if err := cmd.Start(); err != nil {
		return err
	}
	go w.consume(stdout)
	go w.wait()
	return nil
}

// ErrCompactAsPrompt refuses "/compact" as a prompt. pi's prompt path does
// not know the command, so the model would get it as text; callers compact
// through Compact instead. This is the last line: nothing gets past it.
var ErrCompactAsPrompt = errors.New("/compact is not a prompt; use the compact command")

func (w *piRPCWorker) Prompt(ctx context.Context, chat chat.Request) error {
	if isCompactCommand(chat.Message) {
		return ErrCompactAsPrompt
	}
	if err := w.waitForHeldPrompts(ctx); err != nil {
		return err
	}
	return w.prompt(ctx, chat, nil)
}

// prompt does not send it when isStopped, if any, says so at the last moment.
func (w *piRPCWorker) prompt(ctx context.Context, chat chat.Request, isStopped func() bool) error {
	w.touch()
	w.mu.Lock()
	if w.manualCompactionRunningLocked() {
		// pi rejects prompts during a manual compaction. Refusing here, before
		// anything is written, keeps the worker healthy and lets the caller
		// hold the message until the compaction is over.
		w.mu.Unlock()
		return workers.ErrCompacting
	}
	streaming := w.status.State == workers.WorkerStateRunning
	w.promptsStarting++
	w.mu.Unlock()
	w.treeMu.Lock()
	if !streaming {
		if err := w.syncUnlessBashRuns(ctx); err != nil {
			w.treeMu.Unlock()
			w.mu.Lock()
			w.promptsStarting--
			w.mu.Unlock()
			return err
		}
		// Only here, right before pi-web writes anyway: set_model appends a
		// model_change, which must not land while a terminal runs the session.
		if err := w.restoreModelIfLost(ctx); err != nil {
			shellCommandRuns := w.shellCommandRuns()
			w.treeMu.Unlock()
			w.mu.Lock()
			w.promptsStarting--
			if !shellCommandRuns {
				// The next message starts a new pi.
				w.status = workers.WorkerStatus{State: workers.WorkerStateError, Error: workers.ForBrowser(err)}
			}
			w.mu.Unlock()
			return err
		}
	}
	id := w.nextID()
	if chat.CopyID != 0 {
		id += fmt.Sprintf("-copy-%d", chat.CopyID)
	}
	sent := &sentPrompt{id: id, request: chat, answered: make(chan struct{}), givenUp: make(chan struct{})}
	err := workers.HandOver(ctx, func() error {
		w.mu.Lock()
		if isStopped != nil && isStopped() {
			w.mu.Unlock()
			return workers.ErrStartStopped
		}
		// Before pi has it, so that a Stop knows of it.
		w.noteSentLocked(sent, streaming)
		w.mu.Unlock()
		w.writeMu.Lock()
		defer w.writeMu.Unlock()
		err := w.giveCopy(chat.CopyID)
		if err == nil {
			err = WriteCommand(w.stdin, BuildPromptCommand(id, chat, streaming))
		}
		if err != nil {
			w.mu.Lock()
			defer w.mu.Unlock()
			if w.pending[id] != nil {
				delete(w.pending, id)
				sent.answer <- response{ID: id, Type: "response", failure: err}
			}
		}
		return nil
	})
	w.mu.Lock()
	w.promptsStarting--
	w.mu.Unlock()
	w.treeMu.Unlock()
	if errors.Is(err, workers.ErrStartStopped) {
		return err
	}
	return w.finishPrompt(ctx, sent, streaming)
}

func (w *piRPCWorker) noteSentLocked(sent *sentPrompt, streaming bool) {
	w.status = workers.WorkerStatus{State: workers.WorkerStateRunning}
	w.noteSourceLocked(sent.request.Source, !streaming)
	if streaming {
		w.steersSent = append(w.steersSent, sent.request)
	} else if len(w.givenUp) == 0 {
		w.steersSent = nil
	}
	sent.answer = make(chan response, 1)
	w.pending[sent.id] = sent.answer
	w.unanswered = append(w.unanswered, sent)
	if copyID := sent.request.CopyID; copyID != 0 && !slices.Contains(w.copies, copyID) {
		w.copies = append(w.copies, copyID)
	}
}

// finishPrompt waits for pi's answer to a message.
func (w *piRPCWorker) finishPrompt(ctx context.Context, sent *sentPrompt, streaming bool) error {
	chat := sent.request
	_, err, isMine := w.awaitPrompt(ctx, sent.id, sent)
	if !isMine {
		return nil
	}
	if err != nil {
		w.mu.Lock()
		w.status = workers.WorkerStatus{State: workers.WorkerStateError, Error: workers.ForBrowser(err)}
		w.mu.Unlock()
		if ctx.Err() == nil {
			w.reportCopy(workers.CopyLost, chat.CopyID)
		}
		return err
	}
	if sent.disposition == "handled" {
		w.reportCopy(workers.CopyUsed, chat.CopyID)
		// An extension consumed the prompt without starting a run for it, so
		// no agent_settled will follow to undo the optimistic running state.
		w.mu.Lock()
		if last := len(w.steersSent) - 1; streaming && last >= 0 && w.steersSent[last].Message == chat.Message {
			w.steersSent = w.steersSent[:last]
		}
		if !w.runActive {
			w.runSource = ""
		}
		if !w.runActive && w.status.State == workers.WorkerStateRunning {
			w.touch()
			w.status.State = workers.WorkerStateIdle
		}
		w.mu.Unlock()
		w.forgetSavedBash()
	}
	return nil
}

func (w *piRPCWorker) SetModel(ctx context.Context, provider, modelID string) error {
	w.touch()
	w.fileMu.Lock()
	defer w.fileMu.Unlock()
	return w.setModelHoldingFile(ctx, provider, modelID)
}

// setModelHoldingFile is called with fileMu held.
func (w *piRPCWorker) setModelHoldingFile(ctx context.Context, provider, modelID string) error {
	fileWasSynced := w.fileIsSynced()
	id := w.nextID()
	ch := make(chan response, 1)
	w.mu.Lock()
	w.pending[id] = ch
	w.mu.Unlock()

	cmd := map[string]any{
		"id":       id,
		"type":     "set_model",
		"provider": provider,
		"modelId":  modelID,
	}
	w.writeMu.Lock()
	err := WriteCommand(w.stdin, cmd)
	w.writeMu.Unlock()
	if err != nil {
		w.removePending(id)
		return err
	}

	select {
	case res := <-ch:
		if !res.Success {
			return res.refusal(fmt.Sprintf("the model %s/%s", provider, modelID))
		}
		var m model
		if err := json.Unmarshal(res.Data, &m); err != nil {
			// Some responses wrap the model in a "model" field
			var wrapper struct {
				Model model `json:"model"`
			}
			if err2 := json.Unmarshal(res.Data, &wrapper); err2 == nil && wrapper.Model.ID != "" {
				m = wrapper.Model
			}
		}
		if m.ID == "" {
			return fmt.Errorf("set_model returned empty model id")
		}
		if m.Provider != provider || m.ID != modelID {
			return fmt.Errorf("set_model returned unexpected model: %s/%s (wanted %s/%s)", m.Provider, m.ID, provider, modelID)
		}
		w.mu.Lock()
		w.currentModel = m.ID
		w.currentProvider = m.Provider
		w.status.Model = m.ID
		w.status.ModelName = m.Name
		w.status.ModelProvider = m.Provider
		w.mu.Unlock()
		if fileWasSynced {
			w.markSynced()
		}
		// The new model may clamp or carry its own thinking level. Read it
		// before returning so callers see it and no stray get_state trails
		// behind whatever they send next.
		stateCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		_, _ = w.GetState(stateCtx)
		cancel()
		return nil
	case <-ctx.Done():
		w.removePending(id)
		return ctx.Err()
	}
}

func (w *piRPCWorker) SetThinkingLevel(ctx context.Context, level string) error {
	w.touch()
	w.fileMu.Lock()
	defer w.fileMu.Unlock()
	fileWasSynced := w.fileIsSynced()
	_, err := w.sendAndAwait(ctx, BuildSetThinkingLevelCommand(w.nextID(), level))
	if err == nil && fileWasSynced {
		w.markSynced()
	}
	return err
}

func (w *piRPCWorker) Abort(ctx context.Context) error {
	w.touch()
	w.mu.Lock()
	compacting := w.manualCompaction != nil
	if compacting {
		w.compactionCancelRequested = true
	}
	w.mu.Unlock()
	if compacting {
		return w.abortCompaction(ctx)
	}
	_, err := w.sendAndAwait(ctx, BuildAbortCommand(w.nextID()))
	return err
}

func (w *piRPCWorker) GetState(ctx context.Context) (workers.WorkerStatus, error) {
	id := w.nextID()
	ch := make(chan response, 1)
	w.mu.Lock()
	w.pending[id] = ch
	w.mu.Unlock()

	w.writeMu.Lock()
	err := WriteCommand(w.stdin, BuildGetStateCommand(id))
	w.writeMu.Unlock()
	if err != nil {
		w.removePending(id)
		return workers.WorkerStatus{}, err
	}

	select {
	case res := <-ch:
		if !res.Success {
			return workers.WorkerStatus{}, res.refusal("get_state")
		}
		var state struct {
			ThinkingLevel string `json:"thinkingLevel"`
			Model         model  `json:"model"`
		}
		_ = json.Unmarshal(res.Data, &state)
		w.mu.Lock()
		w.currentThinkingLevel = state.ThinkingLevel
		if state.Model.ID != "" {
			w.currentModel = state.Model.ID
			w.currentProvider = state.Model.Provider
			w.status.Model = state.Model.ID
			w.status.ModelName = state.Model.Name
			w.status.ModelProvider = state.Model.Provider
		}
		s := w.status
		s.ThinkingLevel = state.ThinkingLevel
		w.mu.Unlock()
		return s, nil
	case <-ctx.Done():
		w.removePending(id)
		return workers.WorkerStatus{}, ctx.Err()
	}
}

// GetCommands returns the slash commands pi loaded for this session (skills,
// prompt templates, and extension commands). The set is fixed for a worker's
// lifetime, so the first successful result is cached and reused. It does not
// call touch(): querying commands is a passive UI affordance and should not
// keep an idle worker alive.
func (w *piRPCWorker) GetCommands(ctx context.Context) ([]workers.SlashCommand, error) {
	w.mu.Lock()
	if w.commandsCached {
		cmds := w.commands
		w.mu.Unlock()
		return cmds, nil
	}
	w.mu.Unlock()

	id := w.nextID()
	ch := make(chan response, 1)
	w.mu.Lock()
	w.pending[id] = ch
	w.mu.Unlock()

	w.writeMu.Lock()
	err := WriteCommand(w.stdin, BuildGetCommandsCommand(id))
	w.writeMu.Unlock()
	if err != nil {
		w.removePending(id)
		return nil, err
	}

	select {
	case res := <-ch:
		if !res.Success {
			return nil, res.refusal("get_commands")
		}
		var payload struct {
			Commands []workers.SlashCommand `json:"commands"`
		}
		if err := json.Unmarshal(res.Data, &payload); err != nil {
			return nil, err
		}
		w.mu.Lock()
		w.commands = payload.Commands
		w.commandsCached = true
		w.mu.Unlock()
		return payload.Commands, nil
	case <-ctx.Done():
		w.removePending(id)
		return nil, ctx.Err()
	}
}

func (w *piRPCWorker) Status() workers.WorkerStatus {
	w.mu.Lock()
	defer w.mu.Unlock()
	s := w.status
	s.Model = w.currentModel
	s.ModelProvider = w.currentProvider
	s.ThinkingLevel = w.currentThinkingLevel
	s.ExtensionStatuses = w.extensionStatusesLocked()
	// What a pi that died was holding is lost.
	if s.State != workers.WorkerStateError {
		s.Steering = w.steering
	}
	if w.compaction != nil {
		compaction := *w.compaction
		s.Compaction = &compaction
	}
	if w.lastCompacted != nil {
		lastCompacted := *w.lastCompacted
		s.LastCompacted = &lastCompacted
	}
	// A manual compaction has no agent_start/agent_settled of its own. While
	// one runs the session is busy all the same: not reapable, not open to
	// queued messages, and shown as running.
	if s.State == workers.WorkerStateIdle && w.compactionRunningLocked() {
		s.State = workers.WorkerStateRunning
	}
	s.Bash = w.bashLocked()
	// Nor has a shell command.
	if s.State == workers.WorkerStateIdle && w.bashRunningLocked() {
		s.State = workers.WorkerStateRunning
		s.BashOnly = true
	}
	return s
}

func (w *piRPCWorker) extensionStatusesLocked() []workers.ExtensionStatus {
	if len(w.extensionStatuses) == 0 {
		return nil
	}
	statuses := make([]workers.ExtensionStatus, 0, len(w.extensionStatuses))
	for _, status := range w.extensionStatuses {
		statuses = append(statuses, status)
	}
	sort.Slice(statuses, func(i, j int) bool { return statuses[i].Key < statuses[j].Key })
	return statuses
}

func (w *piRPCWorker) DismissExtensionStatus(key string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	for statusKey, status := range w.extensionStatuses {
		if key != "" && statusKey != key {
			continue
		}
		if w.dismissedStatusText == nil {
			w.dismissedStatusText = make(map[string]string)
		}
		w.dismissedStatusText[statusKey] = status.Text
		delete(w.extensionStatuses, statusKey)
	}
}

// terminalEscapePattern matches the CSI (colors, cursor) and OSC (hyperlinks,
// titles) sequences pi themes embed in status text.
var terminalEscapePattern = regexp.MustCompile(`\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)`)

func (w *piRPCWorker) setExtensionStatus(key string, text *string) {
	if key == "" {
		return
	}
	plain := ""
	if text != nil {
		plain = strings.TrimSpace(terminalEscapePattern.ReplaceAllString(*text, ""))
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	if plain == "" {
		delete(w.extensionStatuses, key)
		delete(w.dismissedStatusText, key)
		return
	}
	if dismissed, ok := w.dismissedStatusText[key]; ok {
		if dismissed == plain {
			return
		}
		delete(w.dismissedStatusText, key)
	}
	if w.extensionStatuses == nil {
		w.extensionStatuses = make(map[string]workers.ExtensionStatus)
	}
	w.extensionStatuses[key] = workers.ExtensionStatus{Key: key, Text: plain, UpdatedAt: time.Now().UnixMilli()}
}

func (w *piRPCWorker) Close() error {
	if w.kept != nil {
		return w.endKept()
	}
	if w.stdin != nil {
		_ = w.stdin.Close()
	}
	if w.cmd != nil && w.cmd.Process != nil {
		_ = w.cmd.Process.Kill()
	}
	return nil
}

func (w *piRPCWorker) nextID() string {
	return fmt.Sprintf("req-%s%d", w.idPrefix, w.seq.Add(1))
}

func (w *piRPCWorker) switchSession(ctx context.Context) error {
	if _, err := w.sendAndAwait(ctx, buildSwitchSessionCommand(w.nextID(), w.sessionPath)); err != nil {
		return err
	}
	w.mu.Lock()
	w.modelCheckNeeded = true
	w.mu.Unlock()
	return nil
}

func (w *piRPCWorker) sendAndAwait(ctx context.Context, cmd map[string]any) (response, error) {
	id, _ := cmd["id"].(string)
	if id == "" {
		return response{}, errors.New("rpc command missing id")
	}
	answer, err := w.begin(id, cmd)
	if err != nil {
		return response{}, err
	}
	return w.await(ctx, id, answer)
}

// begin sends the command; await gets its answer.
func (w *piRPCWorker) begin(id string, cmd map[string]any) (chan response, error) {
	ch := make(chan response, 1)
	w.mu.Lock()
	w.pending[id] = ch
	w.mu.Unlock()

	w.writeMu.Lock()
	err := WriteCommand(w.stdin, cmd)
	w.writeMu.Unlock()
	if err != nil {
		w.removePending(id)
		return nil, err
	}
	return ch, nil
}

func (w *piRPCWorker) await(ctx context.Context, id string, ch chan response) (response, error) {
	select {
	case res := <-ch:
		if !res.Success {
			return response{}, res.refusal(res.Command)
		}
		return res, nil
	case <-ctx.Done():
		w.removePending(id)
		return response{}, ctx.Err()
	}
}

func (w *piRPCWorker) removePending(id string) {
	w.mu.Lock()
	delete(w.pending, id)
	w.mu.Unlock()
}

func (w *piRPCWorker) consume(r io.Reader) {
	scanner := bufio.NewScanner(r)
	scanner.Buffer(make([]byte, 0, 64*1024), 10*1024*1024)
	for scanner.Scan() {
		line := strings.TrimSuffix(scanner.Text(), "\r")
		if strings.TrimSpace(line) == "" {
			continue
		}
		w.handleRPCLine(line)
	}
	// wait closes the pipe when pi exits, which can come before its end is read.
	if err := scanner.Err(); err != nil && !errors.Is(err, os.ErrClosed) {
		w.setError(err)
		w.reportAllCopies(workers.CopyLost)
		return
	}
	w.setError(w.awaitExit())
	w.reportAllCopies(workers.CopyLost)
}

// awaitExit returns why pi is gone, once all of its error output is there. The
// worker is broken from the start, so that nothing is sent to it meanwhile.
func (w *piRPCWorker) awaitExit() error {
	gone := errors.New("pi exited")
	if w.exited == nil {
		return gone
	}
	w.mu.Lock()
	if w.status.State != workers.WorkerStateError {
		w.status = workers.WorkerStatus{State: workers.WorkerStateError, Error: gone.Error()}
		w.wordsFollow = true
	}
	w.mu.Unlock()
	select {
	case <-w.exited:
	case <-time.After(exitLimit):
		_ = w.Close()
		<-w.exited
	}
	var exit *exec.ExitError
	if errors.As(w.exitErr, &exit) {
		return fmt.Errorf("pi exited: %w", exit)
	}
	return gone
}

func (w *piRPCWorker) handleRPCLine(line string) {
	var meta struct {
		Type       string  `json:"type"`
		Level      string  `json:"level"`
		Method     string  `json:"method"`
		StatusKey  string  `json:"statusKey"`
		StatusText *string `json:"statusText"`
		WidgetKey  string  `json:"widgetKey"`
	}
	if err := json.Unmarshal([]byte(line), &meta); err != nil {
		return
	}
	w.reportWrittenCopies()
	switch meta.Type {
	case "tool_execution_start", "turn_end", "agent_settled":
		w.noteStepForPause(meta.Type, line)
	}
	switch meta.Type {
	case "response":
		var res response
		if err := json.Unmarshal([]byte(line), &res); err != nil {
			return
		}
		w.mu.Lock()
		ch := w.pending[res.ID]
		delete(w.pending, res.ID)
		res.settledRuns = w.settledRuns
		switch dispositionOf(res) {
		case "queued":
			w.noteQueuedLocked(res.ID)
		case "started":
			w.noteStartedLocked(res.ID)
		case "handled":
			w.noteHandledLocked(res.ID)
		}
		w.mu.Unlock()
		if ch != nil {
			ch <- res
		}
	case "agent_start":
		w.mu.Lock()
		w.runActive = true
		if w.status.State != workers.WorkerStateError {
			w.status.State = workers.WorkerStateRunning
		}
		w.mu.Unlock()
		w.emitRun(RunEvent{State: RunStateRunning})
	case "tool_execution_start":
		var toolEvent struct {
			ToolName string `json:"toolName"`
		}
		_ = json.Unmarshal([]byte(line), &toolEvent)
		w.emitRun(RunEvent{State: RunStateRunning, Tool: toolEvent.ToolName})
	case "message_update":
		var msg struct {
			AssistantMessageEvent assistantMessageEvent `json:"assistantMessageEvent"`
		}
		if err := json.Unmarshal([]byte(line), &msg); err == nil {
			w.emitStreamPreview(msg.AssistantMessageEvent)
		}
	case "message_end", "turn_end", "agent_end":
		w.noteUserMessage(line)
		w.completeStreamPreview()
	case "agent_settled":
		w.touch()
		w.mu.Lock()
		w.settledRuns++
		w.runActive = false
		w.runSource = ""
		if w.status.State != workers.WorkerStateError {
			w.status.State = workers.WorkerStateIdle
		}
		w.mu.Unlock()
		// Everything on disk now came from this worker's own run, so the
		// in-memory tree matches the file. (A terminal is refused while a
		// pi-web run is active, so it cannot have written meanwhile.)
		w.markSynced()
		w.forgetUnfinishedCompaction()
		w.forgetSavedBash()
		w.settleCopies()
		w.emitRun(RunEvent{State: RunStateIdle})
	case "queue_update":
		// Always the complete list, so it replaces the last one.
		var queue struct {
			Steering []string `json:"steering"`
		}
		if err := json.Unmarshal([]byte(line), &queue); err != nil {
			return
		}
		w.mu.Lock()
		w.steering = queue.Steering
		w.mu.Unlock()
	case "compaction_start", "compaction_end":
		w.handleCompactionEvent(meta.Type, line)
	case "bash_execution_update":
		w.handleBashOutput(line)
	case "thinking_level_changed":
		if meta.Level != "" {
			w.mu.Lock()
			w.currentThinkingLevel = meta.Level
			w.mu.Unlock()
		}
	case "extension_ui_request":
		switch {
		case meta.Method == "setStatus":
			w.setExtensionStatus(meta.StatusKey, meta.StatusText)
		case meta.Method == "setWidget" && meta.WidgetKey == backgroundJobsKey:
			w.setBackgroundJobs(line)
		}
	}
}

func (w *piRPCWorker) emitStreamPreview(event assistantMessageEvent) {
	if w.streamSink == nil || w.streamPreview == nil {
		return
	}
	if preview, ok := w.streamPreview.handleAssistantEvent(event); ok {
		w.streamSink(preview)
	}
}

func (w *piRPCWorker) emitRun(event RunEvent) {
	if w.runSink != nil {
		w.runSink(event)
	}
}

func (w *piRPCWorker) completeStreamPreview() {
	if w.streamSink == nil || w.streamPreview == nil {
		return
	}
	if preview, ok := w.streamPreview.complete(); ok {
		w.streamSink(preview)
	}
}

func (w *piRPCWorker) wait() {
	// It also closes pi's output, which ends consume.
	w.exitErr = w.cmd.Wait()
	close(w.exited)
}

func (w *piRPCWorker) setError(err error) {
	if w.stderrBuf != nil {
		err = withStderr(err, w.stderrBuf.String())
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.status.State != workers.WorkerStateError || w.wordsFollow {
		w.status = workers.WorkerStatus{State: workers.WorkerStateError, Error: workers.ForBrowser(err)}
		w.wordsFollow = false
	}
	if w.manualCompaction == nil && w.compaction != nil && w.compaction.State == workers.CompactionRunning {
		failed := compactionFailure(workers.ForBrowser(err))
		failed.Reason, failed.StartedAt, failed.FinishedAt = w.compaction.Reason, w.compaction.StartedAt, unixMillis()
		w.compaction = &failed
	}
	for id, ch := range w.pending {
		delete(w.pending, id)
		ch <- response{ID: id, Type: "response", failure: err}
	}
}

// brokenLocked is the error of a worker that can no longer be used.
func (w *piRPCWorker) brokenLocked() error {
	return &workers.PiError{Problem: "pi has failed", Words: w.status.Error}
}

func withStderr(err error, stderr string) error {
	stderr = strings.TrimSpace(stderr)
	if stderr == "" {
		return fmt.Errorf("%w; start pi in a terminal in the same folder to see why", err)
	}
	const maxStderr = 4096
	if len(stderr) > maxStderr {
		stderr = "…" + stderr[len(stderr)-maxStderr:]
	}
	return &workers.PiError{Problem: err.Error(), Words: fmt.Sprintf("%v; stderr: %s", err, stderr)}
}
