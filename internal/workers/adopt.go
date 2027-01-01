package workers

import (
	"context"
	"errors"
	"sync"
	"time"
)

// Adoption is the worker of a pi that an earlier pi-web has started.
type Adoption struct {
	Worker ChatWorker
	// Bash and Compaction wait for what still runs, nil without one. Cancelling ctx stops
	// it.
	Bash       func(ctx context.Context) BashCommand
	Compaction func(ctx context.Context) Compaction
	// IsIdle: nobody needs this pi any more.
	IsIdle bool
}

// leaver is a worker whose pi can go on without this pi-web.
type leaver interface {
	// Leave returns false when pi has nothing to do.
	Leave() bool
}

// ErrEnding refuses new work once Leave was called. pi has not got it.
var ErrEnding = errors.New("pi-web is restarting; send it again in a moment")

// Expect says that a pi of these sessions may still run and is about to be adopted. Until
// then they report running, and what is sent to them waits.
func (m *Manager) Expect(sessionIDs []string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	for _, id := range sessionIDs {
		if m.creating[id] == nil && m.workers[id] == nil {
			call := &createCall{done: make(chan struct{})}
			m.creating[id], m.expected[id] = call, call
		}
	}
}

// HoldStarts lets no new pi start until release is called: it is not known yet which
// sessions have one that still runs, or whether this version stays. Several can hold them.
func (m *Manager) HoldStarts() (release func()) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.holds == 0 {
		m.startsHeld = make(chan struct{})
	}
	m.holds++
	return sync.OnceFunc(func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		if m.holds--; m.holds == 0 {
			close(m.startsHeld)
			m.startsHeld = nil
		}
	})
}

// Adopt ends the wait of an expected session. Without a worker the next message starts one.
// The functions run what is still under way to its end, as those of StartBash and
// StartCompaction do; they are nil without one, and must be called exactly once.
func (m *Manager) Adopt(sessionID string, adopted Adoption) (runBash func(context.Context) BashCommand, runCompaction func(context.Context) Compaction) {
	m.mu.Lock()
	defer m.mu.Unlock()
	call := m.expected[sessionID]
	if call == nil {
		return nil, nil
	}
	defer close(call.done)
	delete(m.expected, sessionID)
	delete(m.creating, sessionID)
	if adopted.Worker == nil {
		return nil, nil
	}
	m.workers[sessionID] = adopted.Worker
	if adopted.Bash != nil {
		runBash = m.adoptBashLocked(sessionID, adopted)
	}
	if adopted.Compaction != nil {
		runCompaction = m.adoptCompactionLocked(sessionID, adopted)
	}
	return runBash, runCompaction
}

func (m *Manager) adoptBashLocked(sessionID string, adopted Adoption) func(context.Context) BashCommand {
	command := BashCommand{State: BashRunning, StartedAt: time.Now().UnixMilli()}
	for _, known := range adopted.Worker.Status().Bash {
		if known.State == BashRunning {
			command = known
		}
	}
	stopped, stop := context.WithCancel(context.Background())
	m.bash[sessionID] = bashReservation{command: command, stop: stop}
	return func(ctx context.Context) BashCommand {
		defer stop()
		defer context.AfterFunc(ctx, stop)()
		outcome := adopted.Bash(stopped)
		m.mu.Lock()
		defer m.mu.Unlock()
		delete(m.bash, sessionID)
		if m.left[sessionID] {
			return command
		}
		if outcome.State == BashFailed || outcome.State == BashNotStarted {
			m.failedBash[sessionID] = outcome
		}
		return outcome
	}
}

func (m *Manager) adoptCompactionLocked(sessionID string, adopted Adoption) func(context.Context) Compaction {
	running := Compaction{State: CompactionRunning, Reason: CompactionReasonManual, StartedAt: time.Now().UnixMilli()}
	if known := adopted.Worker.Status().Compaction; known != nil {
		running = *known
	}
	stopped, stop := context.WithCancel(context.Background())
	m.compacting[sessionID], m.cancelCompaction[sessionID] = running, stop
	return func(ctx context.Context) Compaction {
		defer stop()
		defer context.AfterFunc(ctx, stop)()
		outcome := adopted.Compaction(stopped)
		m.mu.Lock()
		defer m.mu.Unlock()
		delete(m.compacting, sessionID)
		delete(m.cancelCompaction, sessionID)
		if m.left[sessionID] {
			return running
		}
		m.lastCompaction[sessionID] = outcome
		if outcome.State == CompactionDone {
			m.lastCompacted[sessionID] = outcome
		}
		return outcome
	}
}

// Leave lets the pis go on that have something to do and can. Call it before anything else
// ends: what waits for a command or a compaction would stop it. Their sessions go on to
// report running, so that nobody is told that a response has ended.
func (m *Manager) Leave() {
	m.mu.Lock()
	m.isEnding = true
	candidates := make(map[string]leaver)
	for id, worker := range m.workers {
		if candidate, ok := worker.(leaver); ok {
			candidates[id] = candidate
		}
	}
	m.mu.Unlock()
	// All at once: each may take a moment.
	var leaving sync.WaitGroup
	for id, candidate := range candidates {
		leaving.Go(func() {
			m.mu.Lock()
			m.left[id] = true // before whoever waits for this pi is told
			m.mu.Unlock()
			hasLeft := candidate.Leave()
			m.mu.Lock()
			defer m.mu.Unlock()
			if hasLeft {
				delete(m.workers, id)
			} else {
				delete(m.left, id)
			}
		})
	}
	leaving.Wait()
}
