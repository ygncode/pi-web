package workers

import (
	"context"
	"errors"
	"time"
)

// ErrBashRunning refuses a second shell command. pi's terminal also runs one
// at a time.
var ErrBashRunning = errors.New("a command is already running in this session; stop it first")

type BashState string

const (
	BashRunning   BashState = "running"
	BashDone      BashState = "done"
	BashCancelled BashState = "cancelled"
	// BashFailed is a command pi could not run or lost track of. pi wrote no
	// entry for it.
	BashFailed BashState = "failed"
	// BashNotStarted was stopped before pi had it: it never ran, and there is
	// no entry either.
	BashNotStarted BashState = "not_started"
)

// BashCommand is a shell command the user ran with "!" (or "!!", which keeps
// it out of the model's context), for as long as the session file has no entry
// for it. Times are unix milliseconds; StartedAt identifies the command.
type BashCommand struct {
	// ID is the browser's own, to recognise a command whose answer got lost.
	ID                 string    `json:"id,omitempty"`
	Command            string    `json:"command"`
	ExcludeFromContext bool      `json:"excludeFromContext,omitempty"`
	State              BashState `json:"state"`
	ExitCode           *int      `json:"exitCode,omitempty"`
	Error              string    `json:"error,omitempty"`
	// Output is only the end of the output; pi's entry has the rest.
	Output     string `json:"output,omitempty"`
	StartedAt  int64  `json:"startedAt"`
	FinishedAt int64  `json:"finishedAt,omitempty"`
}

// bashRunner is implemented by workers that can run pi's bash command.
type bashRunner interface {
	// Bash blocks until the command is over. Cancelling ctx stops it.
	Bash(ctx context.Context, command BashCommand) BashCommand
}

type bashReservation struct {
	command BashCommand
	stop    context.CancelFunc
}

// StartBash reserves the session for one shell command and returns the function
// that runs it to its end. Unlike a compaction it may run beside a response.
// From here until run returns the session reports running and StopBash stops
// the command, also while its worker is still starting.
//
// run must be called exactly once.
func (m *Manager) StartBash(sessionID, sessionPath string, request BashCommand) (started BashCommand, run func(context.Context) BashCommand, err error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, compacting := m.compacting[sessionID]; compacting {
		return BashCommand{}, nil, ErrCompacting
	}
	if _, reserved := m.bash[sessionID]; reserved {
		return BashCommand{}, nil, ErrBashRunning
	}
	started = BashCommand{
		ID:                 request.ID,
		Command:            request.Command,
		ExcludeFromContext: request.ExcludeFromContext,
		State:              BashRunning,
		StartedAt:          time.Now().UnixMilli(),
	}
	stopped, stop := context.WithCancel(context.Background())
	m.bash[sessionID] = bashReservation{command: started, stop: stop}
	t := m.takeTurnLocked(sessionID, nil, stop)
	m.lastBashID[sessionID] = request.ID
	delete(m.failedBash, sessionID)
	delete(m.leftJob, sessionID)

	return started, func(ctx context.Context) BashCommand {
		defer stop()
		defer context.AfterFunc(ctx, stop)()
		outcome := m.runBash(stopped, t, sessionID, sessionPath, started)
		m.mu.Lock()
		delete(m.bash, sessionID)
		m.leaveLineLocked(sessionID, t)
		if m.left[sessionID] {
			m.mu.Unlock()
			return started // it goes on without this pi-web
		}
		if outcome.State == BashFailed || outcome.State == BashNotStarted {
			m.failedBash[sessionID] = outcome
		}
		m.mu.Unlock()
		return outcome
	}, nil
}

func (m *Manager) runBash(ctx context.Context, t *turn, sessionID, sessionPath string, command BashCommand) BashCommand {
	ended := func(state BashState, err error) BashCommand {
		command.State = state
		command.FinishedAt = time.Now().UnixMilli()
		if err != nil {
			command.Error = ForBrowser(err)
		}
		return command
	}
	if waitForSend(ctx, t.previous) != nil {
		return ended(BashNotStarted, nil)
	}
	worker, err := m.startedWorker(ctx, sessionID, sessionPath)
	if ctx.Err() != nil {
		return ended(BashNotStarted, nil)
	}
	if err != nil {
		return ended(BashFailed, err)
	}
	runner, ok := worker.(bashRunner)
	if !ok {
		return ended(BashFailed, errors.New("this worker cannot run commands"))
	}
	return runner.Bash(context.WithValue(ctx, turnKey{}, t), command)
}

// StopBash stops the session's command, but with a commandID only that one. A response
// that runs beside it goes on.
func (m *Manager) StopBash(sessionID, commandID string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if reservation, ok := m.bash[sessionID]; ok && (commandID == "" || commandID == reservation.command.ID) {
		reservation.stop()
	}
}

// addBashStatus adds what the worker does not know: a command whose worker is
// still starting, and one that failed.
func (m *Manager) addBashStatus(sessionID string, status *WorkerStatus) {
	m.mu.Lock()
	reservation, reserved := m.bash[sessionID]
	failed, hasFailed := m.failedBash[sessionID]
	status.LastBashID = m.lastBashID[sessionID]
	pendingSend := m.pendingSends[sessionID] > 0
	m.mu.Unlock()
	if hasFailed {
		status.Bash = append(status.Bash, failed)
	}
	if reserved {
		known := false
		for _, command := range status.Bash {
			known = known || command.StartedAt == reservation.command.StartedAt
		}
		if !known {
			status.Bash = append(status.Bash, reservation.command)
		}
		// An errored worker is replaced before the command runs.
		if status.State != WorkerStateRunning {
			status.State = WorkerStateRunning
			status.Error = ""
			status.BashOnly = true
		}
	}
	if pendingSend {
		status.BashOnly = false
	}
}
