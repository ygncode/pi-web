package workers

import (
	"context"
	"errors"
	"slices"
	"sync"
	"time"

	"pi-web/internal/chat"
)

type State string

const (
	WorkerStateIdle    State = "idle"
	WorkerStateRunning State = "running"
	WorkerStateError   State = "error"
)

type WorkerStatus struct {
	State         State  `json:"state"`
	Error         string `json:"error,omitempty"`
	Model         string `json:"model,omitempty"`
	ModelName     string `json:"modelName,omitempty"`
	ModelProvider string `json:"modelProvider,omitempty"`
	ThinkingLevel string `json:"thinkingLevel,omitempty"`
	// ExtensionStatuses are the footer lines extensions publish with
	// ctx.ui.setStatus(key, text), sorted by key like pi's own footer.
	ExtensionStatuses []ExtensionStatus `json:"extensionStatuses,omitempty"`
	// Compaction is the compaction in progress or the outcome of the last one.
	Compaction *Compaction `json:"compaction,omitempty"`
	// LastCompacted is the last compaction that succeeded. It carries pi's
	// estimate of the context afterwards, which a later failed or cancelled
	// attempt must not erase.
	LastCompacted *Compaction `json:"lastCompacted,omitempty"`
	// Steering are the messages pi has accepted during a run and not written to
	// the session yet: it does that after the current tool call.
	Steering []string `json:"steering,omitempty"`
	// Bash lists the user's shell commands that are not in the session file
	// yet: running, or finished during a response that is still going on.
	Bash []BashCommand `json:"bash,omitempty"`
	// BashOnly: the session is running, but only a shell command. No response
	// is being written.
	BashOnly bool `json:"bashOnly,omitempty"`
	// LastBashID is the ID of the last command that was started, also after it
	// ended.
	LastBashID string `json:"lastBashId,omitempty"`
	// SendError is why pi did not take the last message, until the next one.
	SendError string `json:"sendError,omitempty"`
	// JobLeft: pi was closed while a background job of it still ran. Until the next
	// message, command or compaction.
	JobLeft bool `json:"jobLeft,omitempty"`
}

// ExtensionStatus is one ctx.ui.setStatus entry, with terminal escapes removed.
// UpdatedAt is unix milliseconds of the extension's latest update to the key.
type ExtensionStatus struct {
	Key       string `json:"key"`
	Text      string `json:"text"`
	UpdatedAt int64  `json:"updatedAt"`
}

// extensionStatusDismisser is implemented by workers that track extension
// statuses. An empty key dismisses every status.
type extensionStatusDismisser interface {
	DismissExtensionStatus(key string)
}

// SlashCommand is a slash-invokable command exposed by a pi worker via the
// get_commands RPC. Source is one of "extension", "prompt", or "skill".
type SlashCommand struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Source      string `json:"source"`
}

// WorkerSnapshot is a point-in-time view of a single live worker for the
// metrics dashboard. PID/UptimeS/IdleForS are only populated for workers that
// implement the optional inspector interface (real pi processes); test fakes
// that don't will report zero values for those fields.
type WorkerSnapshot struct {
	SessionID string  `json:"session_id"`
	PID       int     `json:"pid"`
	State     State   `json:"state"`
	Model     string  `json:"model,omitempty"`
	UptimeS   float64 `json:"uptime_s"`
	IdleForS  float64 `json:"idle_for_s"`
	// BackgroundJobs are those that are to wake pi. Without an extension that names them
	// it is 0.
	BackgroundJobs int `json:"background_jobs,omitempty"`
	// SurvivesRestart: what it does goes on while pi-web restarts.
	SurvivesRestart bool `json:"survives_restart,omitempty"`
}

// inspector is the optional interface a worker implements to expose
// process-level details for the metrics dashboard.
type inspector interface {
	PID() int
	StartedAt() time.Time
	IdleSince(now time.Time) time.Duration
}

type ChatWorker interface {
	Prompt(ctx context.Context, chat chat.Request) error
	SetModel(ctx context.Context, provider, modelID string) error
	SetThinkingLevel(ctx context.Context, level string) error
	Abort(ctx context.Context) error
	GetState(ctx context.Context) (WorkerStatus, error)
	GetCommands(ctx context.Context) ([]SlashCommand, error)
	Status() WorkerStatus
	Close() error
}

type Factory func(sessionID, sessionPath string) (ChatWorker, error)

type Manager struct {
	mu       sync.Mutex
	workers  map[string]ChatWorker
	creating map[string]*createCall
	factory  Factory

	// pendingSends counts Send calls that have been accepted but whose prompt
	// has not been acked yet. Spawning a worker (process start + switch_session
	// + get_state) can take seconds, and the worker only reports Running once
	// Prompt lands — without this, Status dips to idle mid-send, letting the
	// queue drainer dispatch queued items into a run that is still starting and
	// making status polls fire a spurious idle transition.
	pendingSends map[string]int

	// lastStartingSend is closed when the latest Send that arrived before the
	// session's worker was running finishes. Such sends wait for each other:
	// they would otherwise race through worker startup, letting a steer overtake
	// the message that starts the run. Sends into a running worker don't wait.
	lastStartingSend map[string]chan struct{}

	// line holds the messages and commands of each session that are not over yet, in
	// the order they arrived. Unlike lastStartingSend, which waits for pi's answer, it
	// only waits until pi has been given the one before.
	line map[string][]*turn

	// failedSend is why the last message of a session did not reach pi.
	failedSend map[string]string

	// leftJob holds the sessions whose pi was closed while a background job still ran.
	leftJob map[string]bool
	// hadJob are the workers with a background job when the reaper last looked.
	hadJob map[ChatWorker]bool

	// stopStart stops a StartRun whose prompt has not reached pi yet.
	stopStart map[string]context.CancelFunc

	// compacting holds the sessions with a manual compaction reserved or in
	// flight, from before their worker exists until the compaction returns.
	compacting map[string]Compaction
	// cancelCompaction stops a reserved compaction that has not reached pi.
	cancelCompaction map[string]context.CancelFunc
	// lastCompaction is how each session's last manual compaction ended, for
	// outcomes no worker remembers: the worker failed to start or was replaced.
	lastCompaction map[string]Compaction
	lastCompacted  map[string]Compaction

	// bash holds the sessions with a shell command, from before their worker
	// exists until the command is over. failedBash is the last one pi did not
	// run or finish, until the next command or message.
	bash       map[string]bashReservation
	failedBash map[string]BashCommand
	lastBashID map[string]string

	// expected are sessions whose pi is about to be adopted, left those whose pi goes on
	// without this pi-web. See adopt.go.
	expected map[string]*createCall
	left     map[string]bool
	isEnding bool
	// startsHeld is closed when new pis may start, nil when they may. See HoldStarts.
	startsHeld chan struct{}
	holds      int

	idleTTL    time.Duration
	reaperStop chan struct{}
	reaperDone chan struct{}
}

type createCall struct {
	done   chan struct{}
	worker ChatWorker
	err    error
}

// DefaultIdleTTL is how long a worker may sit idle before the reaper closes it.
// The metrics dashboard uses it as the threshold for flagging "zombie" workers.
const DefaultIdleTTL = 10 * time.Minute

// backgroundJobLimit is the same for a worker with a background job that is to wake pi
// when it ends. A pi takes some hundred megabytes, so a job that never ends must not
// hold it for days.
const backgroundJobLimit = 2 * time.Hour

func NewManager(factory Factory) *Manager {
	return NewManagerWithTTL(factory, DefaultIdleTTL)
}

// NewManagerWithTTL is the same as NewManager but lets callers override the
// idle TTL. A non-positive ttl disables reaping.
func NewManagerWithTTL(factory Factory, ttl time.Duration) *Manager {
	m := &Manager{
		workers:          make(map[string]ChatWorker),
		creating:         make(map[string]*createCall),
		factory:          factory,
		pendingSends:     make(map[string]int),
		lastStartingSend: make(map[string]chan struct{}),
		line:             make(map[string][]*turn),
		stopStart:        make(map[string]context.CancelFunc),
		compacting:       make(map[string]Compaction),
		cancelCompaction: make(map[string]context.CancelFunc),
		lastCompaction:   make(map[string]Compaction),
		lastCompacted:    make(map[string]Compaction),
		bash:             make(map[string]bashReservation),
		failedBash:       make(map[string]BashCommand),
		failedSend:       make(map[string]string),
		leftJob:          make(map[string]bool),
		lastBashID:       make(map[string]string),
		expected:         make(map[string]*createCall),
		left:             make(map[string]bool),
		idleTTL:          ttl,
		reaperStop:       make(chan struct{}),
		reaperDone:       make(chan struct{}),
	}
	if ttl > 0 {
		go m.reapLoop()
	} else {
		close(m.reaperDone)
	}
	return m
}

func (m *Manager) reapLoop() {
	defer close(m.reaperDone)
	interval := m.idleTTL / 5
	if interval < time.Second {
		interval = time.Second
	}
	t := time.NewTicker(interval)
	defer t.Stop()
	for {
		select {
		case <-m.reaperStop:
			return
		case now := <-t.C:
			m.reapOnce(now)
		}
	}
}

func (m *Manager) reapOnce(now time.Time) {
	m.mu.Lock()
	var dead []ChatWorker
	var leaving []jobRunner
	hadJob := m.hadJob
	m.hadJob = make(map[ChatWorker]bool)
	for id, w := range m.workers {
		reaper, ok := w.(idleReportable)
		if !ok {
			continue
		}
		if w.Status().State != WorkerStateIdle {
			continue
		}
		runner, hasJob := w.(jobRunner)
		hasJob = hasJob && runner.BackgroundJobs() > 0
		if hasJob {
			m.hadJob[w] = true
		}
		limit := m.idleTTL
		if hasJob || hadJob[w] { // one that just ended may be about to wake pi
			limit = max(limit, backgroundJobLimit)
		}
		if reaper.IdleSince(now) <= limit {
			continue
		}
		if hasJob {
			m.leftJob[id] = true
			leaving = append(leaving, runner)
		}
		dead = append(dead, w)
		delete(m.workers, id)
	}
	m.mu.Unlock()
	for _, w := range dead {
		_ = w.Close()
	}
	for _, runner := range leaving {
		runner.AnnounceIdle()
	}
}

// StartSend takes the message's place in line and returns the function that sends it.
// From here until send returns the session reports running.
//
// send must be called exactly once. It calls unsent, if any, when pi has not got the
// message and Stop has not given it back: in the order of the line, so that the caller can
// keep several messages in the order they were sent. The error is then a *NotHandedOver;
// it wraps ErrStartStopped after a Stop.
func (m *Manager) StartSend(sessionID, sessionPath string, message chat.Request) (send func(ctx context.Context, unsent func(error)) error, err error) {
	stopped, stop := context.WithCancel(context.Background())
	previous, t, release, err := m.reserveSend(sessionID, &message, stop)
	if err != nil {
		stop()
		return nil, err
	}
	return func(ctx context.Context, unsent func(error)) error {
		defer release()
		defer stop()
		err := m.send(ctx, stopped, previous, t, sessionID, sessionPath, message)
		if err == nil {
			return nil
		}
		t.mu.Lock()
		wasStopped, handedOver := t.stopped, t.handedOver
		t.unsent = !wasStopped && !handedOver
		t.mu.Unlock()
		if wasStopped {
			return &NotHandedOver{ErrStartStopped}
		}
		if !errors.Is(err, context.Canceled) && !errors.Is(err, ErrCompacting) {
			// Before release: whoever sees the session idle can see the reason.
			m.mu.Lock()
			m.failedSend[sessionID] = ForBrowser(err)
			m.mu.Unlock()
		}
		if !handedOver {
			if unsent != nil {
				if t.previous != nil {
					<-t.previous
				}
				unsent(err)
			}
			return &NotHandedOver{err}
		}
		return err
	}, nil
}

// Send is StartSend for a caller that waits.
func (m *Manager) Send(ctx context.Context, sessionID, sessionPath string, message chat.Request) error {
	send, err := m.StartSend(sessionID, sessionPath, message)
	if err != nil {
		return err
	}
	return send(ctx, nil)
}

func (m *Manager) send(ctx, stopped context.Context, previous <-chan struct{}, t *turn, sessionID, sessionPath string, message chat.Request) error {
	waiting, cancel := context.WithCancel(ctx)
	defer cancel()
	defer context.AfterFunc(stopped, cancel)()
	if err := waitForSend(waiting, previous); err != nil {
		return err
	}
	if err := waitForSend(waiting, t.previous); err != nil {
		return err
	}
	worker, err := m.startedWorker(waiting, sessionID, sessionPath)
	if err != nil {
		return err
	}
	return worker.Prompt(context.WithValue(ctx, turnKey{}, t), message)
}

// startedWorker is workerFor for a caller that can give up. pi then goes on starting
// and serves the next message.
func (m *Manager) startedWorker(ctx context.Context, sessionID, sessionPath string) (worker ChatWorker, err error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	ready := make(chan struct{})
	var started ChatWorker
	var failed error
	go func() {
		defer close(ready)
		started, failed = m.workerFor(sessionID, sessionPath)
	}()
	select {
	case <-ready:
		return started, failed
	case <-ctx.Done():
		return nil, ctx.Err()
	}
}

// reserveSend makes the session report running until release is called.
// previous is the send to wait for first, if any (see lastStartingSend).
func (m *Manager) reserveSend(sessionID string, message *chat.Request, stop context.CancelFunc) (previous <-chan struct{}, t *turn, release func(), err error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, compacting := m.compacting[sessionID]; compacting {
		return nil, nil, nil, ErrCompacting
	}
	t = m.takeTurnLocked(sessionID, message, stop)
	m.pendingSends[sessionID]++
	delete(m.failedBash, sessionID)
	delete(m.failedSend, sessionID)
	delete(m.leftJob, sessionID)
	var done chan struct{}
	responding := false
	if worker := m.workers[sessionID]; worker != nil {
		status := worker.Status()
		responding = status.State == WorkerStateRunning && !status.BashOnly
	}
	if !responding {
		previous = m.lastStartingSend[sessionID]
		done = make(chan struct{})
		m.lastStartingSend[sessionID] = done
	}
	return previous, t, func() {
		// By the time Prompt returns (acked), the worker itself reports
		// Running, so the pending mark and the worker status overlap and the
		// session never observably dips to idle mid-send.
		m.mu.Lock()
		defer m.mu.Unlock()
		m.leaveLineLocked(sessionID, t)
		if m.pendingSends[sessionID]--; m.pendingSends[sessionID] <= 0 {
			delete(m.pendingSends, sessionID)
		}
		if done != nil {
			close(done)
			if m.lastStartingSend[sessionID] == done {
				delete(m.lastStartingSend, sessionID)
			}
		}
	}, nil
}

func waitForSend(ctx context.Context, previous <-chan struct{}) error {
	if previous == nil {
		return nil
	}
	select {
	case <-previous:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

// ErrStartStopped is how a run ends that was aborted before pi got its prompt.
var ErrStartStopped = errors.New("it was stopped")

// settingsTimeout bounds setting the model and thinking level of a new run.
const settingsTimeout = 60 * time.Second

// NewRun is the first run of a new session. Empty settings keep pi's defaults.
type NewRun struct {
	ModelProvider string
	ModelID       string
	ThinkingLevel string
	Request       chat.Request
	// Failed is called with the error of a run that did not start, while the
	// session still reports running. Whoever sees it idle can see the reason.
	Failed func(error)
}

// StartRun reserves the session and returns the function that starts pi, puts
// the settings on it and sends the prompt. From here until start returns the
// session reports running, later Sends wait, and Abort stops the start.
//
// start must be called exactly once.
func (m *Manager) StartRun(sessionID, sessionPath string, run NewRun) (start func(context.Context) error, err error) {
	stopped, stop := context.WithCancel(context.Background())
	previous, t, release, err := m.reserveSend(sessionID, nil, stop)
	if err != nil {
		stop()
		return nil, err
	}
	m.mu.Lock()
	m.stopStart[sessionID] = stop
	m.mu.Unlock()
	return func(ctx context.Context) error {
		defer release()
		defer stop()
		err := m.startRun(ctx, stopped, previous, t, sessionID, sessionPath, run)
		if err != nil && run.Failed != nil {
			run.Failed(err)
		}
		return err
	}, nil
}

func (m *Manager) startRun(ctx, stopped context.Context, previous <-chan struct{}, t *turn, sessionID, sessionPath string, run NewRun) error {
	worker, err := m.workerWithSettings(ctx, stopped, previous, t, sessionID, sessionPath, run)
	// From here on Abort goes to pi, which gets the prompt now.
	m.mu.Lock()
	delete(m.stopStart, sessionID)
	m.mu.Unlock()
	if stopped.Err() != nil {
		return ErrStartStopped
	}
	if err != nil {
		return err
	}
	// The same worker, even if it died meanwhile: a new one would run the
	// prompt without the settings.
	return worker.Prompt(context.WithValue(ctx, turnKey{}, t), run.Request)
}

func (m *Manager) workerWithSettings(ctx, stopped context.Context, previous <-chan struct{}, t *turn, sessionID, sessionPath string, run NewRun) (ChatWorker, error) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	defer context.AfterFunc(stopped, cancel)()
	if err := waitForSend(ctx, previous); err != nil {
		return nil, err
	}
	if err := waitForSend(ctx, t.previous); err != nil {
		return nil, err
	}
	worker, err := m.startedWorker(ctx, sessionID, sessionPath)
	if err != nil {
		return nil, err
	}
	settingsCtx, cancelSettings := context.WithTimeout(ctx, settingsTimeout)
	defer cancelSettings()
	if run.ModelProvider != "" && run.ModelID != "" {
		if err := worker.SetModel(settingsCtx, run.ModelProvider, run.ModelID); err != nil {
			return nil, err
		}
	}
	if run.ThinkingLevel != "" {
		if err := worker.SetThinkingLevel(settingsCtx, run.ThinkingLevel); err != nil {
			return nil, err
		}
	}
	return worker, nil
}

// Snapshot returns a point-in-time view of every live worker, and of sessions
// whose worker is still starting, for the metrics dashboard and for updates. It does not spawn workers and never blocks on the workers
// themselves beyond reading their cached status.
func (m *Manager) Snapshot() []WorkerSnapshot {
	now := time.Now()
	m.mu.Lock()
	defer m.mu.Unlock()
	out := make([]WorkerSnapshot, 0, len(m.workers))
	for id, w := range m.workers {
		st := w.Status()
		if st.State == WorkerStateIdle && m.startingLocked(id) {
			st.State = WorkerStateRunning
		}
		snap := WorkerSnapshot{
			SessionID: id,
			State:     st.State,
			Model:     st.Model,
		}
		if ins, ok := w.(inspector); ok {
			snap.PID = ins.PID()
			if started := ins.StartedAt(); !started.IsZero() {
				snap.UptimeS = now.Sub(started).Seconds()
			}
			snap.IdleForS = ins.IdleSince(now).Seconds()
		}
		if runner, ok := w.(jobRunner); ok {
			snap.BackgroundJobs = runner.BackgroundJobs()
		}
		if survivor, ok := w.(interface{ SurvivesRestart() bool }); ok {
			// Not yet when pi has not got a message that was accepted.
			snap.SurvivesRestart = survivor.SurvivesRestart() && m.pendingSends[id] == 0
		}
		out = append(out, snap)
	}
	for id := range m.pendingSends {
		if m.workers[id] == nil {
			out = append(out, WorkerSnapshot{SessionID: id, State: WorkerStateRunning})
		}
	}
	for id := range m.compacting {
		if m.workers[id] == nil {
			out = append(out, WorkerSnapshot{SessionID: id, State: WorkerStateRunning})
		}
	}
	for id := range m.bash {
		if m.workers[id] == nil && m.pendingSends[id] == 0 {
			out = append(out, WorkerSnapshot{SessionID: id, State: WorkerStateRunning})
		}
	}
	return out
}

// startingLocked reports whether work was accepted for a session that its
// worker does not show yet.
func (m *Manager) startingLocked(sessionID string) bool {
	_, compacting := m.compacting[sessionID]
	_, bash := m.bash[sessionID]
	return compacting || bash || m.pendingSends[sessionID] > 0
}

func (m *Manager) workerStatus(sessionID string) WorkerStatus {
	m.mu.Lock()
	pending := m.pendingSends[sessionID] > 0 || m.left[sessionID] || m.expected[sessionID] != nil
	worker := m.workers[sessionID]
	m.mu.Unlock()
	if worker == nil {
		if pending {
			return WorkerStatus{State: WorkerStateRunning}
		}
		return WorkerStatus{State: WorkerStateIdle}
	}
	status := worker.Status()
	if pending && status.State != WorkerStateRunning {
		// An errored worker is replaced by the send that is waiting for it.
		status.State = WorkerStateRunning
		status.Error = ""
	}
	return status
}

// Status reports the worker's state. A reserved compaction counts as running
// from the moment it is accepted, before its worker exists.
func (m *Manager) Status(sessionID string) WorkerStatus {
	status := m.workerStatus(sessionID)
	m.mu.Lock()
	reserved, compacting := m.compacting[sessionID]
	last, remembered := m.lastCompaction[sessionID]
	lastCompacted, compactedBefore := m.lastCompacted[sessionID]
	status.SendError = m.failedSend[sessionID]
	status.JobLeft = m.leftJob[sessionID]
	m.mu.Unlock()
	if status.LastCompacted == nil && compactedBefore {
		status.LastCompacted = &lastCompacted
	}
	switch {
	case compacting:
		if status.State != WorkerStateError {
			status.State = WorkerStateRunning
		}
		if status.Compaction == nil || status.Compaction.State != CompactionRunning {
			status.Compaction = &reserved
		}
	case status.Compaction == nil && remembered:
		status.Compaction = &last
	}
	m.addBashStatus(sessionID, &status)
	return status
}

// DismissExtensionStatus hides an extension status line (all of them for an
// empty key) until the extension publishes different text for it. A session without a
// live worker has no statuses, so there is nothing to dismiss.
func (m *Manager) DismissExtensionStatus(sessionID, key string) WorkerStatus {
	m.mu.Lock()
	worker := m.workers[sessionID]
	m.mu.Unlock()
	if dismisser, ok := worker.(extensionStatusDismisser); ok {
		dismisser.DismissExtensionStatus(key)
	}
	return m.Status(sessionID)
}

func (m *Manager) SetModel(ctx context.Context, sessionID, sessionPath, provider, modelID string) error {
	worker, err := m.workerFor(sessionID, sessionPath)
	if err != nil {
		return err
	}
	return worker.SetModel(ctx, provider, modelID)
}

func (m *Manager) SetThinkingLevel(ctx context.Context, sessionID, sessionPath, level string) error {
	worker, err := m.workerFor(sessionID, sessionPath)
	if err != nil {
		return err
	}
	return worker.SetThinkingLevel(ctx, level)
}

func (m *Manager) GetState(ctx context.Context, sessionID string) (WorkerStatus, error) {
	m.mu.Lock()
	worker := m.workers[sessionID]
	m.mu.Unlock()
	if worker == nil {
		return WorkerStatus{State: WorkerStateIdle}, nil
	}
	return worker.GetState(ctx)
}

// GetCommands peeks at an existing worker for the session and returns its
// slash commands. It never spawns a worker: if none exists yet it returns
// ready=false so callers can decide whether to spawn (via EnsureWorker) before
// retrying.
func (m *Manager) GetCommands(ctx context.Context, sessionID string) (cmds []SlashCommand, ready bool, err error) {
	m.mu.Lock()
	worker := m.workers[sessionID]
	m.mu.Unlock()
	if worker == nil {
		return nil, false, nil
	}
	cmds, err = worker.GetCommands(ctx)
	return cmds, true, err
}

// Abort stops the response, or else the shell command, as Escape does in pi's
// terminal.
func (m *Manager) Abort(ctx context.Context, sessionID string) error {
	return m.abort(ctx, sessionID, m.Status(sessionID).BashOnly)
}

func (m *Manager) abort(ctx context.Context, sessionID string, bashOnly bool) error {
	if bashOnly {
		m.StopBash(sessionID, "")
		return nil
	}
	m.mu.Lock()
	if stop := m.stopStart[sessionID]; stop != nil {
		stop()
		m.mu.Unlock()
		return nil
	}
	worker := m.workers[sessionID]
	cancelCompaction := m.cancelCompaction[sessionID]
	m.mu.Unlock()
	if cancelCompaction != nil && !workerIsCompacting(worker) {
		// Reserved, but pi has not been asked yet (the worker is still
		// starting): there is nothing to abort in pi, so stop it here.
		cancelCompaction()
		return nil
	}
	if worker == nil {
		return nil
	}
	return worker.Abort(ctx)
}

// CopyOutcome is what became of messages with a copy on disk (chat.Request.CopyID).
type CopyOutcome int

const (
	CopyWritten CopyOutcome = iota // pi has written it to the session, perhaps with another text
	CopyUsed                       // an extension has used it, so it is in no session
	CopySettled                    // pi is idle and has nothing waiting
	CopyLost                       // pi has ended or refused it
	CopyUnsure                     // nobody knows whether pi has it, see rebuild in internal/rpc
)

// SteerKeeper keeps messages that a stop took back from pi. They are not in the session
// and pi has forgotten them, so it has the only copy.
type SteerKeeper interface {
	// Keep is called at least once, and may be called again much later.
	Keep([]chat.Request)
	// KeepUnsure keeps one that pi has not answered yet, so that it may still arrive.
	// settle is called when that is known: it is in the session, or pi has not got it.
	KeepUnsure(chat.Request) (settle func(arrived bool))
}

// steerTaker is implemented by workers whose pi can give back the messages it has
// not used yet. collect calls Keep before it returns.
type steerTaker interface {
	TakeSteers() (collect func(SteerKeeper))
}

type keeperWithHeldBack struct {
	SteerKeeper
	heldBack []chat.Request
}

func (k *keeperWithHeldBack) Keep(steers []chat.Request) {
	k.SteerKeeper.Keep(append(steers, k.heldBack...))
	k.heldBack = nil
}

// AbortTakingSteers is Abort, and holds back what pi has not been given yet. keeper gets
// the messages among it and those that were still waiting for the response. It does not
// wait for the abort, which can take long, and may be called after this has returned.
func (m *Manager) AbortTakingSteers(ctx context.Context, sessionID string, keeper SteerKeeper) error {
	bashOnly := m.Status(sessionID).BashOnly
	m.mu.Lock()
	line := slices.Clone(m.line[sessionID])
	m.mu.Unlock()
	var heldBack []chat.Request
	for _, t := range line {
		if t.holdBack() && t.message != nil {
			heldBack = append(heldBack, *t.message)
		}
	}
	m.mu.Lock()
	taker, ok := m.workers[sessionID].(steerTaker)
	m.mu.Unlock()
	if ok {
		// Before the abort, so that pi cannot use them in between.
		go taker.TakeSteers()(&keeperWithHeldBack{keeper, heldBack})
	} else {
		keeper.Keep(heldBack)
	}
	return m.abort(ctx, sessionID, bashOnly)
}

func workerIsCompacting(worker ChatWorker) bool {
	if worker == nil {
		return false
	}
	compaction := worker.Status().Compaction
	return compaction != nil && compaction.State == CompactionRunning
}

// compactor is implemented by workers that can run pi's compact command.
type compactor interface {
	Compact(ctx context.Context, customInstructions string) (Compaction, error)
}

// StartCompaction reserves the session for a manual compaction and returns
// the function that runs it. The reservation is what makes compaction
// single-flight: pi would cancel a running compaction to start a second one,
// and abort a run to compact. From here until run returns the session reports
// running and refuses Sends, so no message can reach pi mid-compaction.
//
// run must be called exactly once. It blocks until the compaction is over
// and reports how it ended; failing to start the worker is a failure too.
func (m *Manager) StartCompaction(sessionID, sessionPath, customInstructions string) (run func(context.Context) Compaction, err error) {
	m.mu.Lock()
	if _, compacting := m.compacting[sessionID]; compacting {
		m.mu.Unlock()
		return nil, ErrCompacting
	}
	if worker := m.workers[sessionID]; worker != nil {
		status := worker.Status()
		if status.Compaction != nil && status.Compaction.State == CompactionRunning && status.Compaction.Reason == CompactionReasonManual {
			m.mu.Unlock()
			return nil, ErrCompacting
		}
		if status.State == WorkerStateRunning {
			m.mu.Unlock()
			return nil, ErrWorkerBusy
		}
	}
	if m.startingLocked(sessionID) {
		m.mu.Unlock()
		return nil, ErrWorkerBusy
	}
	started := time.Now().UnixMilli()
	m.compacting[sessionID] = Compaction{State: CompactionRunning, Reason: CompactionReasonManual, StartedAt: started}
	stopped, stop := context.WithCancel(context.Background())
	m.cancelCompaction[sessionID] = stop
	delete(m.leftJob, sessionID)
	m.mu.Unlock()

	return func(ctx context.Context) Compaction {
		defer stop()
		ctx, cancel := context.WithCancel(ctx)
		defer cancel()
		if stopped.Err() != nil {
			cancel()
		}
		defer context.AfterFunc(stopped, cancel)()
		outcome := m.compact(ctx, sessionID, sessionPath, customInstructions)
		outcome.Reason = CompactionReasonManual
		if outcome.StartedAt == 0 {
			outcome.StartedAt = started
		}
		if outcome.FinishedAt == 0 {
			outcome.FinishedAt = time.Now().UnixMilli()
		}
		m.mu.Lock()
		delete(m.compacting, sessionID)
		delete(m.cancelCompaction, sessionID)
		if m.left[sessionID] {
			m.mu.Unlock()
			return Compaction{State: CompactionRunning, Reason: CompactionReasonManual, StartedAt: started}
		}
		m.lastCompaction[sessionID] = outcome
		if outcome.State == CompactionDone {
			m.lastCompacted[sessionID] = outcome
		}
		m.mu.Unlock()
		return outcome
	}, nil
}

func (m *Manager) compact(ctx context.Context, sessionID, sessionPath, customInstructions string) Compaction {
	failed := func(err error) Compaction {
		return Compaction{State: CompactionFailed, Kind: CompactionError, Error: ForBrowser(err)}
	}
	if err := ctx.Err(); err != nil {
		return Compaction{State: CompactionCancelled}
	}
	worker, err := m.workerFor(sessionID, sessionPath)
	if err != nil {
		return failed(err)
	}
	if ctx.Err() != nil {
		// Stopped while the worker was starting: pi is never asked.
		return Compaction{State: CompactionCancelled}
	}
	compactor, ok := worker.(compactor)
	if !ok {
		return failed(errors.New("this worker cannot compact"))
	}
	outcome, err := compactor.Compact(ctx, customInstructions)
	if err != nil {
		// The worker turned out to be busy with something pi started itself.
		return failed(err)
	}
	return outcome
}

func (m *Manager) EnsureWorker(ctx context.Context, sessionID, sessionPath string) error {
	_, err := m.workerFor(sessionID, sessionPath)
	return err
}

// CloseWorker stops and forgets the worker for one session, if any. Used
// before a session file is moved or deleted.
func (m *Manager) CloseWorker(sessionID string) error {
	m.mu.Lock()
	worker := m.workers[sessionID]
	delete(m.workers, sessionID)
	delete(m.lastCompaction, sessionID)
	delete(m.lastCompacted, sessionID)
	delete(m.failedBash, sessionID)
	delete(m.lastBashID, sessionID)
	delete(m.leftJob, sessionID)
	m.mu.Unlock()
	if worker == nil {
		return nil
	}
	return worker.Close()
}

// Reload replaces the session's worker, so that pi reads its settings, MCP
// servers, extensions and skills again. Without a worker there is nothing to
// do: the next one reads them anyway. Sends that arrive meanwhile wait.
func (m *Manager) Reload(ctx context.Context, sessionID, sessionPath string) error {
	m.mu.Lock()
	// A worker that is still starting may have read the old settings.
	for call := m.creating[sessionID]; call != nil; call = m.creating[sessionID] {
		m.mu.Unlock()
		select {
		case <-call.done:
		case <-ctx.Done():
			return ctx.Err()
		}
		m.mu.Lock()
	}
	worker := m.workers[sessionID]
	_, compacting := m.compacting[sessionID]
	switch {
	case compacting:
		m.mu.Unlock()
		return ErrCompacting
	case m.startingLocked(sessionID) || (worker != nil && worker.Status().State == WorkerStateRunning):
		m.mu.Unlock()
		return ErrWorkerBusy
	case worker == nil:
		m.mu.Unlock()
		return nil
	}
	delete(m.workers, sessionID)
	done := make(chan struct{})
	m.lastStartingSend[sessionID] = done
	m.mu.Unlock()
	defer func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		close(done)
		if m.lastStartingSend[sessionID] == done {
			delete(m.lastStartingSend, sessionID)
		}
	}()

	before := worker.Status()
	_ = worker.Close()
	fresh, err := m.workerFor(sessionID, sessionPath)
	if err != nil {
		return err
	}
	// pi starts a session without messages on the default model. An "unknown"
	// one is a provider that is not ready yet, which the next prompt waits for.
	after := fresh.Status()
	if before.Model == "" || before.ModelProvider == "unknown" || after.ModelProvider == "unknown" {
		return nil
	}
	ctx, cancel := context.WithTimeout(ctx, settingsTimeout)
	defer cancel()
	if after.Model != before.Model || after.ModelProvider != before.ModelProvider {
		if err := fresh.SetModel(ctx, before.ModelProvider, before.Model); err != nil {
			return err
		}
	}
	if before.ThinkingLevel != "" && fresh.Status().ThinkingLevel != before.ThinkingLevel {
		return fresh.SetThinkingLevel(ctx, before.ThinkingLevel)
	}
	return nil
}

func (m *Manager) Close() error {
	m.Leave() // those that got something to do meanwhile
	select {
	case <-m.reaperStop:
		// already closed
	default:
		close(m.reaperStop)
	}
	<-m.reaperDone

	m.mu.Lock()
	workers := make([]ChatWorker, 0, len(m.workers))
	for _, worker := range m.workers {
		workers = append(workers, worker)
	}
	m.workers = make(map[string]ChatWorker)
	m.mu.Unlock()
	var result error
	for _, worker := range workers {
		result = errors.Join(result, worker.Close())
	}
	return result
}

func (m *Manager) workerFor(sessionID, sessionPath string) (ChatWorker, error) {
	for {
		m.mu.Lock()
		if worker := m.workers[sessionID]; worker != nil {
			if worker.Status().State != WorkerStateError {
				m.mu.Unlock()
				return worker, nil
			}
			delete(m.workers, sessionID)
			m.mu.Unlock()
			_ = worker.Close()
			continue
		}
		if call := m.creating[sessionID]; call != nil {
			m.mu.Unlock()
			<-call.done
			if call.err != nil {
				return nil, call.err
			}
			if call.worker == nil {
				continue // only held, see withSessionFile
			}
			return call.worker, nil
		}
		if m.isEnding {
			m.mu.Unlock()
			return nil, ErrEnding
		}
		if held := m.startsHeld; held != nil {
			m.mu.Unlock()
			<-held
			continue
		}
		call := &createCall{done: make(chan struct{})}
		m.creating[sessionID] = call
		m.mu.Unlock()

		worker, err := m.factory(sessionID, sessionPath)

		m.mu.Lock()
		if err == nil {
			if existing := m.workers[sessionID]; existing != nil && existing.Status().State != WorkerStateError {
				_ = worker.Close()
				worker = existing
			} else {
				m.workers[sessionID] = worker
			}
		}
		delete(m.creating, sessionID)
		call.worker = worker
		call.err = err
		close(call.done)
		m.mu.Unlock()
		return worker, err
	}
}

// jobRunner is a worker that can tell how many background jobs run that are to wake pi.
type jobRunner interface {
	BackgroundJobs() int
	// AnnounceIdle makes open pages ask for the session's status again.
	AnnounceIdle()
}

type idleReportable interface {
	IdleSince(now time.Time) time.Duration
}
