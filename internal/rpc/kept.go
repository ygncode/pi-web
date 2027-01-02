package rpc

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"strings"
	"sync/atomic"
	"time"

	"pi-web/internal/pikeeper"
	"pi-web/internal/workers"
)

// keptPi is a pi that a keeper holds, so that it survives a restart of pi-web. The fields
// are guarded by piRPCWorker.mu.
type keptPi struct {
	process *pikeeper.Process
	sinks   WorkerSinks
	// handled is the number of the last line of pi that this worker knows all about.
	handled uint64
	dropped uint64
	// settling counts the reports of copies that are not saved yet.
	settling int
	isOver   bool
	// isLeft: the next pi-web has it. Nothing is reported any more.
	isLeft   atomic.Bool
	isClosed bool
}

// note is what a pi-web leaves for the next one when it needs the lines up to here no more:
// what they said and is still true.
type note struct {
	Jobs          []int                              `json:",omitempty"`
	JobsUnknown   bool                               `json:",omitempty"`
	Statuses      map[string]workers.ExtensionStatus `json:",omitempty"`
	Dismissed     map[string]string                  `json:",omitempty"`
	IdleFor       time.Duration                      `json:",omitempty"` // when it was written
	LastCompacted *workers.Compaction                `json:",omitempty"`
}

type keptStdin struct{ *pikeeper.Process }

func (keptStdin) Close() error { return nil } // see endKept

func (w *piRPCWorker) keep(process *pikeeper.Process, sinks WorkerSinks) {
	w.kept = &keptPi{process: process, sinks: sinks}
	w.stdin, w.startedAt = keptStdin{process}, process.StartedAt
	w.streamSink = unlessLeft(w.kept, w.streamSink)
	w.runSink = unlessLeft(w.kept, w.runSink)
	w.compactionSink = unlessLeft(w.kept, w.compactionSink)
	w.bashSink = unlessLeft(w.kept, w.bashSink)
	w.copySink = func(outcome workers.CopyOutcome, ids []int64) {
		w.mu.Lock()
		if w.kept.isLeft.Load() || sinks.Copies == nil {
			w.mu.Unlock()
			return
		}
		w.kept.settling++
		w.mu.Unlock()
		sinks.Copies(process.Owner, outcome, ids, func() {
			w.mu.Lock()
			w.kept.settling--
			w.mu.Unlock()
			w.dropLines()
			w.checkOwnerGone()
		})
	}
}

func unlessLeft[T any, F ~func(T)](kept *keptPi, sink F) F {
	if sink == nil {
		return nil
	}
	return func(value T) {
		if !kept.isLeft.Load() {
			sink(value)
		}
	}
}

// giveCopy is called right before pi gets the message: from then on nobody else may settle
// its copy while that pi lives.
func (w *piRPCWorker) giveCopy(id int64) error {
	if w.kept == nil || w.kept.sinks.GiveCopy == nil || id == 0 {
		return nil
	}
	return w.kept.sinks.GiveCopy(w.kept.process.Owner, id)
}

func (w *piRPCWorker) consumeKept() {
	outcome, failure := workers.CopyLost, errors.New("pi exited")
	for {
		line, exit, err := w.kept.process.Next()
		w.mu.Lock()
		isLeft, isClosed := w.kept.isLeft.Load(), w.kept.isClosed
		w.mu.Unlock()
		if isLeft {
			return
		}
		if line != nil {
			if text := strings.TrimSuffix(line.Text, "\r"); strings.TrimSpace(text) != "" {
				w.handleRPCLine(text)
			}
			w.mu.Lock()
			w.kept.handled = line.Number
			w.mu.Unlock()
			w.dropLines()
			continue
		}
		if exit != nil {
			_, _ = w.stderrBuf.Write([]byte(exit.Stderr))
			if exit.Error != "" {
				failure = fmt.Errorf("pi exited: %s", exit.Error)
			}
		} else if !isClosed {
			// Without the keeper nobody knows what pi has got.
			outcome, failure = workers.CopyUnsure, err
			_ = w.kept.process.End()
		}
		break
	}
	// Before the error: that ends Prompt, which would call its message lost.
	w.reportAllCopies(outcome)
	w.setError(failure)
	w.mu.Lock()
	w.kept.isOver = true
	w.mu.Unlock()
	w.checkOwnerGone()
}

func (w *piRPCWorker) checkOwnerGone() {
	w.mu.Lock()
	isGone := w.kept.isOver && w.kept.settling == 0
	w.mu.Unlock()
	if isGone && w.kept.sinks.OwnerGone != nil {
		w.kept.sinks.OwnerGone(w.kept.process.Owner)
	}
}

// isQuietLocked: pi has nothing to do, and nobody waits for it.
func (w *piRPCWorker) isQuietLocked() bool {
	return !w.respondingLocked() && w.status.State == workers.WorkerStateIdle &&
		!w.bashRunningLocked() && !w.compactionRunningLocked() &&
		len(w.pending) == 0 && len(w.unanswered) == 0 && len(w.givenUp) == 0 && len(w.steering) == 0 &&
		len(w.copies) == 0 && len(w.writtenCopies) == 0 && w.promptHolds == 0
}

// dropLines tells the keeper which lines the next pi-web will not need: all of them when pi
// is quiet and what they said about messages is saved.
func (w *piRPCWorker) dropLines() {
	w.mu.Lock()
	kept := w.kept
	if !w.isQuietLocked() || kept.settling > 0 || kept.isLeft.Load() || kept.handled <= kept.dropped {
		w.mu.Unlock()
		return
	}
	kept.dropped = kept.handled
	number := kept.handled
	left, err := json.Marshal(note{
		Jobs: w.backgroundJobs, JobsUnknown: w.jobsUnknown, Statuses: w.extensionStatuses,
		Dismissed: w.dismissedStatusText, IdleFor: max(0, w.IdleSince(time.Now())), LastCompacted: w.lastCompacted,
	})
	w.mu.Unlock()
	if err == nil {
		kept.process.Drop(number, left)
	}
}

func (w *piRPCWorker) endKept() error {
	w.mu.Lock()
	isLeft := w.kept.isLeft.Load()
	w.kept.isClosed = true
	w.mu.Unlock()
	if isLeft {
		return nil // whoever cannot reach it any more must not end it
	}
	return w.kept.process.End()
}

// SurvivesRestart: a keeper holds pi, so what it does goes on while pi-web restarts.
func (w *piRPCWorker) SurvivesRestart() bool { return w.kept != nil }

// Leave lets pi go on without this pi-web, if it has something to do. Without a keeper, or
// when pi is idle, it does nothing and returns false.
func (w *piRPCWorker) Leave() bool {
	if w.kept == nil {
		return false
	}
	hasJobs := w.BackgroundJobs() > 0
	w.mu.Lock()
	if w.status.State == workers.WorkerStateError || w.isQuietLocked() && !hasJobs {
		w.mu.Unlock()
		return false
	}
	w.kept.isLeft.Store(true)
	w.mu.Unlock()
	w.kept.process.Leave() // not under writeMu: whoever writes may hang

	// Nobody waits for an answer that comes to the next pi-web. Only a message must not
	// count as refused, because pi has it: whoever sent it stops waiting by itself.
	w.mu.Lock()
	defer w.mu.Unlock()
	for id, ch := range w.pending {
		if !slices.ContainsFunc(slices.Concat(w.unanswered, w.givenUp), func(sent *sentPrompt) bool { return sent.id == id }) {
			delete(w.pending, id)
			ch <- response{ID: id, Type: "response", failure: pikeeper.ErrLeft}
		}
	}
	return true
}

// AdoptPi makes a worker for a pi that an earlier pi-web has started. copies are the
// messages that this pi may have been given and that are not settled. Everything else is
// in the lines, or in the note when they are needed no more. Without them, or when they do
// not tell, nothing is guessed: see rebuildFrom.
func AdoptPi(pi pikeeper.Pi, sinks WorkerSinks, copies map[int64]string, keeper workers.SteerKeeper) (workers.Adoption, error) {
	process, handover, lines, err := sinks.Keeper.Attach(pi.ID)
	if err != nil {
		return workers.Adoption{}, err
	}
	w := newWorker(pi.SessionPath, sinks)
	w.keep(process, sinks)
	w.kept.handled, w.kept.dropped = handover.Last, handover.First-1
	var left note
	if json.Unmarshal(handover.Note, &left) == nil {
		w.backgroundJobs, w.jobsUnknown = left.Jobs, left.JobsUnknown
		w.extensionStatuses, w.dismissedStatusText = left.Statuses, left.Dismissed
		w.lastCompacted = left.LastCompacted
	}
	adopted := workers.Adoption{Worker: w}
	switch {
	case handover.AreLost || len(lines) > 0:
		recorded := make([]recordedLine, len(lines))
		for i, line := range lines {
			recorded[i] = recordedLine{Number: line.Number, ToPi: line.ToPi, Line: line.Text}
		}
		result := w.rebuildFrom(recorded, handover.First, handover.Last, copies, keeper)
		adopted.Bash, adopted.Compaction = result.bash, result.compaction
		if result.isDoubtful {
			w.findJobs(recorded, handover.AreLost)
		}
	default:
		// Nothing happened since pi was quiet, so it never had these.
		for id := range copies {
			w.copySink(workers.CopyLost, []int64{id})
		}
	}
	w.lastActive.Store(time.Now().Add(-idleFor(lines, handover, left)).UnixNano())
	w.mu.Lock()
	isQuiet := w.isQuietLocked()
	w.mu.Unlock()
	adopted.IsIdle = isQuiet && w.BackgroundJobs() == 0
	go w.consumeKept()
	go func() {
		// The model is not in the note, because pi knows it better.
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_, _ = w.GetState(ctx)
	}()
	return adopted, nil
}

// findJobs is for lines that rebuildFrom could not use: it may have stopped before the last
// one that names the background jobs.
func (w *piRPCWorker) findJobs(lines []recordedLine, areLost bool) {
	for _, line := range slices.Backward(lines) {
		var widget struct{ Type, Method, WidgetKey string }
		if !line.ToPi && strings.Contains(line.Line, backgroundJobsKey) && json.Unmarshal([]byte(line.Line), &widget) == nil &&
			widget.Type == "extension_ui_request" && widget.Method == "setWidget" && widget.WidgetKey == backgroundJobsKey {
			w.setBackgroundJobs(line.Line)
			return
		}
	}
	if areLost {
		w.mu.Lock()
		w.jobsUnknown = true
		w.mu.Unlock()
	}
}

// idleFor is how long pi has not been used, so that a restart does not begin the time anew
// after which an idle pi ends.
func idleFor(lines []pikeeper.Line, handover pikeeper.Handover, left note) time.Duration {
	if handover.AreLost {
		return 0 // nobody knows
	}
	for _, line := range slices.Backward(lines) {
		if !line.ToPi && strings.HasPrefix(line.Text, `{"type":"agent_settled"`) {
			return handover.Now - line.At
		}
	}
	if len(handover.Note) > 0 && string(handover.Note) != "null" {
		return handover.Now - handover.NoteAt + left.IdleFor
	}
	if len(lines) > 0 {
		return handover.Now - lines[len(lines)-1].At
	}
	return 0
}
