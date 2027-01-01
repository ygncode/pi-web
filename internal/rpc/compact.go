package rpc

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

// CompactionSink receives every change to a worker's compaction state.
type CompactionSink func(workers.Compaction)

// abortAckTimeout is how long pi may take to acknowledge an abort that stops
// a compaction before the worker process is stopped instead.
var abortAckTimeout = 5 * time.Second

// piCompactionFailures maps the wording of pi's compaction failures to
// outcomes pi-web can act on. pi reports them only as English text, so this
// table is the single place that depends on it; any other message is an
// ordinary failure shown as pi wrote it.
var piCompactionFailures = []struct {
	contains string
	state    workers.CompactionState
	kind     workers.CompactionKind
}{
	{"nothing to compact", workers.CompactionFailed, workers.CompactionNothingToCompact},
	{"already compacted", workers.CompactionFailed, workers.CompactionAlreadyCompacted},
	{"compaction cancelled", workers.CompactionCancelled, ""},
}

func classifyCompactionFailure(message string) (workers.CompactionState, workers.CompactionKind) {
	lower := strings.ToLower(message)
	for _, known := range piCompactionFailures {
		if strings.Contains(lower, known.contains) {
			return known.state, known.kind
		}
	}
	return workers.CompactionFailed, workers.CompactionError
}

// compactionFailure builds the outcome for a failure message. pi prefixes the
// message in its events but not in the command response. The two prefixes
// dropped here only repeat what pi-web's own text says; "Context overflow
// recovery failed:" stays, because it names the cause.
func compactionFailure(message string) workers.Compaction {
	message = strings.TrimSpace(message)
	message = strings.TrimPrefix(message, "Compaction failed:")
	message = strings.TrimPrefix(message, "Auto-compaction failed:")
	message = strings.TrimSpace(message)
	state, kind := classifyCompactionFailure(message)
	outcome := workers.Compaction{State: state, Kind: kind}
	if state == workers.CompactionFailed {
		outcome.Error = message
	}
	return outcome
}

type compactionResult struct {
	TokensBefore         int    `json:"tokensBefore"`
	EstimatedTokensAfter int    `json:"estimatedTokensAfter"`
	FirstKeptEntryID     string `json:"firstKeptEntryId"`
}

func (r compactionResult) outcome() workers.Compaction {
	return workers.Compaction{
		State:                workers.CompactionDone,
		TokensBefore:         r.TokensBefore,
		EstimatedTokensAfter: r.EstimatedTokensAfter,
		FirstKeptEntryID:     r.FirstKeptEntryID,
	}
}

func isCompactCommand(message string) bool {
	_, ok := chat.CompactCommand(message)
	return ok
}

func unixMillis() int64 { return time.Now().UnixMilli() }

// Compact runs pi's compact command and blocks until pi answers, ctx ends, or
// the process dies. The returned error is only for a compaction that never
// started (the session is running or already compacting); how a started one
// ended is in the returned Compaction.
//
// pi emits no agent_start/agent_settled around a manual compaction, so the
// worker reports running for the duration by itself and always returns to
// idle here, whatever pi does.
func (w *piRPCWorker) Compact(ctx context.Context, customInstructions string) (workers.Compaction, error) {
	w.touch()
	w.mu.Lock()
	switch {
	case w.manualCompactionRunningLocked():
		w.mu.Unlock()
		return workers.Compaction{}, workers.ErrCompacting
	case w.status.State == workers.WorkerStateError:
		err := w.brokenLocked()
		w.mu.Unlock()
		return workers.Compaction{}, err
	case w.status.State == workers.WorkerStateRunning || w.runActive || w.promptsStarting > 0 || w.compactionRunningLocked() || w.bashRunningLocked():
		w.mu.Unlock()
		return workers.Compaction{}, workers.ErrWorkerBusy
	}
	started := workers.Compaction{State: workers.CompactionRunning, Reason: workers.CompactionReasonManual, StartedAt: unixMillis()}
	w.manualCompaction = make(chan struct{})
	w.compactionCancelRequested = false
	w.compaction = &started
	w.mu.Unlock()
	w.emitCompaction(started)
	// A terminal pi on this session follows run events: it holds its input
	// while pi-web is busy and reloads the file once it is idle again.
	w.emitRun(RunEvent{State: RunStateRunning})

	return w.finishCompaction(started, w.runCompaction(ctx, customInstructions)), nil
}

func (w *piRPCWorker) finishCompaction(started, outcome workers.Compaction) workers.Compaction {
	outcome.Reason = workers.CompactionReasonManual
	outcome.StartedAt = started.StartedAt
	outcome.FinishedAt = unixMillis()

	w.mu.Lock()
	if w.compactionCancelRequested && outcome.State == workers.CompactionFailed {
		// The stop button ended it, by abort or by stopping the process.
		outcome = workers.Compaction{State: workers.CompactionCancelled, Reason: outcome.Reason, StartedAt: outcome.StartedAt, FinishedAt: outcome.FinishedAt}
	}
	w.touch()
	close(w.manualCompaction)
	w.manualCompaction = nil
	w.setCompactionLocked(outcome)
	w.mu.Unlock()
	w.emitCompaction(outcome)
	w.emitRun(RunEvent{State: RunStateIdle})
	return outcome
}

func (w *piRPCWorker) runCompaction(ctx context.Context, customInstructions string) workers.Compaction {
	// A write that began while pi was idle ends first. Later ones see the compaction.
	w.fileMu.Lock()
	w.fileMu.Unlock() //nolint:staticcheck // only waits
	// Like a prompt: compacting from a tree that misses entries another
	// process appended would branch the session at the compaction.
	if err := w.syncIfFileChanged(ctx); err != nil {
		return compactionFailure(workers.ForBrowser(err))
	}
	if err := w.restoreModelIfLost(ctx); err != nil {
		return compactionFailure(workers.ForBrowser(err))
	}
	// Reloading and restoring the model can take seconds, and a stop in that
	// time had nothing in pi to abort. The check and the write share the
	// lock Abort takes to record the stop, so a stop is either seen here or
	// its abort reaches pi after the compact command.
	res, err := w.sendCompactUnlessCancelled(ctx, customInstructions)
	return w.compactionOutcome(ctx, res, err)
}

func (w *piRPCWorker) compactionOutcome(ctx context.Context, res response, err error) workers.Compaction {
	switch {
	case errors.Is(err, errCompactionCancelledBeforeStart):
		return workers.Compaction{State: workers.CompactionCancelled}
	case err == nil:
		var result compactionResult
		_ = json.Unmarshal(res.Data, &result)
		// The compaction entry is this worker's own write.
		w.markSynced()
		return result.outcome()
	case ctx.Err() != nil:
		// pi has not answered. Stop the compaction so pi and pi-web agree
		// that the session is free again.
		w.stopUnansweredCompaction()
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			return workers.Compaction{State: workers.CompactionFailed, Kind: workers.CompactionTimedOut, Error: "pi did not finish compacting in time"}
		}
		return workers.Compaction{State: workers.CompactionCancelled}
	default:
		return compactionFailure(workers.ForBrowser(err))
	}
}

var errCompactionCancelledBeforeStart = errors.New("compaction cancelled before it started")

func (w *piRPCWorker) sendCompactUnlessCancelled(ctx context.Context, customInstructions string) (response, error) {
	id := w.nextID()
	ch := make(chan response, 1)
	w.mu.Lock()
	if w.compactionCancelRequested {
		w.mu.Unlock()
		return response{}, errCompactionCancelledBeforeStart
	}
	w.pending[id] = ch
	w.writeMu.Lock()
	err := WriteCommand(w.stdin, BuildCompactCommand(id, customInstructions))
	w.writeMu.Unlock()
	w.mu.Unlock()
	if err != nil {
		w.removePending(id)
		return response{}, err
	}
	return w.await(ctx, id, ch)
}

// errStoppedUnresponsivePi is the worker's error once it has killed a pi
// that stopped answering.
var errStoppedUnresponsivePi = errors.New("pi stopped answering and was stopped")

// stopProcess kills pi and marks the worker broken at once. The exit is
// noticed only when pi's output pipes close, and a child process pi left
// behind can hold them open long after pi is gone. Until then the worker
// would still report idle: the queue drainer would hand it the next message,
// which would be written to a closed pipe and lost.
func (w *piRPCWorker) stopProcess() {
	w.setError(errStoppedUnresponsivePi)
	_ = w.Close()
}

// stopUnansweredCompaction aborts a compaction whose command got no answer.
// A pi that does not confirm the abort, or that keeps compacting anyway, is
// stopped: the manager replaces the worker on the next use, so the session
// never stays blocked behind a compaction pi-web has given up on.
func (w *piRPCWorker) stopUnansweredCompaction() {
	ctx, cancel := context.WithTimeout(context.Background(), abortAckTimeout)
	defer cancel()
	if _, err := w.sendAndAwait(ctx, BuildAbortCommand(w.nextID())); err != nil || w.piStillCompacting(ctx) {
		w.stopProcess()
	}
}

// abortCompaction is Abort while a manual compaction is in flight.
func (w *piRPCWorker) abortCompaction(ctx context.Context) error {
	ackCtx, cancel := context.WithTimeout(ctx, abortAckTimeout)
	defer cancel()
	if _, err := w.sendAndAwait(ackCtx, BuildAbortCommand(w.nextID())); err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		// pi is not answering at all. Stopping the process is the only way
		// left to give the session back.
		w.stopProcess()
		return nil
	}
	if w.piStillCompacting(ackCtx) {
		w.mu.Lock()
		w.compactionCancelRequested = false
		w.mu.Unlock()
		return workers.ErrCompactionNotCancelled
	}
	return nil
}

// piStillCompacting asks pi itself. abort answers only once pi is idle, so
// after an acknowledged abort this is true only on a pi that cannot cancel
// compactions (before 0.85.0).
func (w *piRPCWorker) piStillCompacting(ctx context.Context) bool {
	res, err := w.sendAndAwait(ctx, BuildGetStateCommand(w.nextID()))
	if err != nil {
		return false
	}
	var state struct {
		IsCompacting bool `json:"isCompacting"`
	}
	_ = json.Unmarshal(res.Data, &state)
	return state.IsCompacting
}

func (w *piRPCWorker) setCompactionLocked(compaction workers.Compaction) {
	w.compaction = &compaction
	if compaction.State == workers.CompactionDone {
		w.lastCompacted = &compaction
	}
}

func (w *piRPCWorker) compactionRunningLocked() bool {
	return w.manualCompaction != nil || (w.compaction != nil && w.compaction.State == workers.CompactionRunning)
}

// manualCompactionRunningLocked is true while pi refuses prompts: during a
// compaction started through Compact, or one an extension asked pi for.
func (w *piRPCWorker) manualCompactionRunningLocked() bool {
	return w.manualCompaction != nil ||
		(w.compaction != nil && w.compaction.State == workers.CompactionRunning && w.compaction.Reason == workers.CompactionReasonManual)
}

func (w *piRPCWorker) emitCompaction(compaction workers.Compaction) {
	if w.compactionSink != nil {
		w.compactionSink(compaction)
	}
}

// handleCompactionEvent follows the compactions pi starts by itself:
// automatic ones inside a run, and manual ones an extension asked for. A
// compaction started through Compact is tracked by its command instead.
func (w *piRPCWorker) handleCompactionEvent(eventType, line string) {
	var event struct {
		Reason       string            `json:"reason"`
		Aborted      bool              `json:"aborted"`
		ErrorMessage string            `json:"errorMessage"`
		Result       *compactionResult `json:"result"`
	}
	_ = json.Unmarshal([]byte(line), &event)
	w.mu.Lock()
	if w.manualCompaction != nil {
		w.mu.Unlock()
		return
	}
	var next workers.Compaction
	if eventType == "compaction_start" {
		next = workers.Compaction{State: workers.CompactionRunning, StartedAt: unixMillis()}
	} else {
		switch {
		case event.Result != nil:
			next = event.Result.outcome()
		case event.Aborted:
			next = workers.Compaction{State: workers.CompactionCancelled}
		default:
			next = compactionFailure(event.ErrorMessage)
		}
		if w.compaction != nil && w.compaction.State == workers.CompactionRunning {
			next.StartedAt = w.compaction.StartedAt
		}
		next.FinishedAt = unixMillis()
	}
	next.Reason = event.Reason
	w.touch()
	w.setCompactionLocked(next)
	w.mu.Unlock()
	w.emitCompaction(next)
}

// forgetUnfinishedCompaction drops a compaction pi announced but never
// closed. A settled run has no compaction left in it, and a stale "running"
// would keep the session looking busy.
func (w *piRPCWorker) forgetUnfinishedCompaction() {
	w.mu.Lock()
	stale := w.manualCompaction == nil && w.compaction != nil && w.compaction.State == workers.CompactionRunning
	if stale {
		w.compaction = nil
	}
	w.mu.Unlock()
	if stale {
		w.emitCompaction(workers.Compaction{})
	}
}
