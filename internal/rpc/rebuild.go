package rpc

import (
	"context"
	"encoding/json"
	"regexp"
	"slices"
	"strconv"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

// recordedLine is a line between pi-web and a pi. Number goes up by one with each line in
// either direction, so that a missing one is noticed.
type recordedLine struct {
	Number uint64
	ToPi   bool
	Line   string
}

// rebuilt is what the caller has to go on with.
type rebuilt struct {
	// isDoubtful: the lines do not tell what pi is doing. The session shows as running,
	// without text; the answer comes from the session file. bash is set all the same when
	// the lines show a command without an answer.
	isDoubtful bool
	// bash and compaction wait for what still runs, nil without one. Like Bash and
	// Compact they stop it when ctx ends.
	bash       func(ctx context.Context) workers.BashCommand
	compaction func(ctx context.Context) workers.Compaction
}

var copyIDPattern = regexp.MustCompile(`^req-[A-Z2-7]+-\d+-copy-(\d+)$`)

type rebuild struct {
	w      *piRPCWorker
	copies map[int64]string
	// finish has what waits for an answer, by request id.
	finish     map[string]func(context.Context)
	stopped    []*sentPrompt // by a Stop that came before pi's answer
	steers     []*sentPrompt // sent during a run
	bashID     string
	bash       func(context.Context) workers.BashCommand
	isBashOver bool // the user stopped it
	compactID  string
	compaction func(context.Context) workers.Compaction
	clearIDs   []string
	needsAbort bool
	needsClear bool
	outcomes   map[int64]workers.CopyOutcome
	given      map[int64]bool // to pi
	takenBack  []int64
}

// rebuildFrom gives a new worker the state of a pi that has been running under an earlier
// pi-web. lines are those of this pi and this session, and must be deleted with either:
// a deleted session's copies count from 1 again. The lines do not tell where a message
// came from, so the run has no RunSource. copies are the messages of the session
// that still have a copy on disk. Must be called before the worker reads from pi.
// first and last are the numbers the lines must begin and end with, from whoever recorded
// them: lines that are missing there leave no gap.
func (w *piRPCWorker) rebuildFrom(lines []recordedLine, first, last uint64, copies map[int64]string, keeper workers.SteerKeeper) rebuilt {
	streamSink, runSink, compactionSink, bashSink, copySink := w.streamSink, w.runSink, w.compactionSink, w.bashSink, w.copySink
	r := &rebuild{w: w, copies: copies, finish: map[string]func(context.Context){}, outcomes: map[int64]workers.CopyOutcome{}, given: map[int64]bool{}}
	// Nobody is told of the past.
	w.runSink, w.compactionSink, w.bashSink = nil, nil, nil
	w.streamSink = func(StreamPreview) {}
	w.copySink = func(outcome workers.CopyOutcome, ids []int64) {
		for _, id := range ids {
			r.outcomes[id] = outcome
		}
	}
	w.isRebuilt = true
	isCertain := len(lines) > 0 && lines[0].Number == first && lines[len(lines)-1].Number == last
	for i, line := range lines {
		if !isCertain {
			break
		}
		if (i > 0 && line.Number != lines[i-1].Number+1) || !r.step(line) {
			isCertain = false
			break
		}
	}
	w.bashEmitMu.Lock()
	w.streamSink, w.runSink, w.compactionSink, w.bashSink, w.copySink = streamSink, runSink, compactionSink, bashSink, copySink
	w.bashEmitMu.Unlock()
	w.mu.Lock()
	w.syncedFile = fileStamp{} // the file may have changed since
	w.mu.Unlock()
	w.touch()
	if !isCertain {
		return r.giveUp(lines)
	}
	for id, outcome := range r.outcomes {
		if copySink != nil && !slices.Contains(r.takenBack, id) {
			copySink(outcome, []int64{id})
		}
	}
	// A line is recorded before pi gets it, so pi never had these.
	for id := range copies {
		if !r.given[id] && copySink != nil {
			copySink(workers.CopyLost, []int64{id})
		}
	}
	// pi has forgotten them, and the earlier pi-web ended before it had kept them.
	for _, id := range r.takenBack {
		w.mu.Lock()
		w.copies = slices.DeleteFunc(w.copies, func(other int64) bool { return other == id })
		w.mu.Unlock()
		if copySink != nil {
			copySink(workers.CopyLost, []int64{id})
		}
	}
	return r.goOn(keeper)
}

// step returns false when it cannot know what the line means.
func (r *rebuild) step(recorded recordedLine) bool {
	var line struct {
		ID, Type, Message, Command, StreamingBehavior, SessionPath string
		Images                                                     []chat.Image
		ExcludeFromContext                                         bool
		Success                                                    bool
		Data                                                       struct{ Steering, FollowUp []string }
	}
	var envelope struct{ ID, Type string }
	if json.Unmarshal([]byte(recorded.Line), &envelope) != nil {
		return false
	}
	if !recorded.ToPi && !isKnownFromPi(recorded.Line) {
		return false
	}
	if recorded.ToPi && (envelope.ID == "" || r.finish[envelope.ID] != nil) {
		return false
	}
	// Other lines have fields of the same names and other types.
	if recorded.ToPi || slices.Contains(r.clearIDs, envelope.ID) {
		if json.Unmarshal([]byte(recorded.Line), &line) != nil {
			return false
		}
	}
	w := r.w
	if !recorded.ToPi {
		w.handleRPCLine(recorded.Line)
		if envelope.Type != "response" {
			return true
		}
		if finish := r.finish[envelope.ID]; finish != nil {
			delete(r.finish, envelope.ID)
			finish(context.Background())
		}
		if slices.Contains(r.clearIDs, envelope.ID) {
			w.mu.Lock()
			back := append(w.asSentLocked(line.Data.Steering), w.asSentLocked(line.Data.FollowUp)...)
			w.mu.Unlock()
			for _, steer := range back {
				if steer.request.CopyID != 0 {
					r.takenBack = append(r.takenBack, steer.request.CopyID)
				}
			}
		}
		return true
	}
	switch envelope.Type {
	case "prompt":
		return r.prompt(line.ID, chat.Request{Message: line.Message, Images: line.Images}, line.StreamingBehavior != "")
	case "bash":
		r.startBash(line.ID, line.Command, line.ExcludeFromContext)
	case "compact":
		if w.manualCompaction != nil {
			return false
		}
		started := workers.Compaction{State: workers.CompactionRunning, Reason: workers.CompactionReasonManual, StartedAt: unixMillis()}
		answer := make(chan response, 1)
		w.mu.Lock()
		w.manualCompaction, w.compactionCancelRequested, w.compaction = make(chan struct{}), false, &started
		w.pending[line.ID] = answer
		w.mu.Unlock()
		r.compactID = line.ID
		r.compaction = func(ctx context.Context) workers.Compaction {
			res, err := w.await(ctx, line.ID, answer)
			return w.finishCompaction(started, w.compactionOutcome(ctx, res, err))
		}
		r.finish[line.ID] = func(ctx context.Context) { r.compaction(ctx) }
	case "clear_queue":
		r.clearIDs = append(r.clearIDs, line.ID)
		r.needsClear = false
		if id := line.ID; len(id) > len(stopSuffix) && id[len(id)-len(stopSuffix):] == stopSuffix {
			r.needsAbort = true
			w.mu.Lock()
			r.stopped = slices.Clone(w.unanswered)
			w.mu.Unlock()
		}
	case "abort":
		r.needsAbort = false
		w.mu.Lock()
		w.compactionCancelRequested = w.manualCompaction != nil
		w.mu.Unlock()
	case "abort_bash":
		r.isBashOver = true
	case "switch_session":
		return line.SessionPath == w.sessionPath
	case "get_state", "set_model", "set_thinking_level", "get_commands", "set_session_name":
	default:
		return false
	}
	return true
}

func (r *rebuild) startBash(id, command string, excludeFromContext bool) {
	w := r.w
	run := &bashRun{id: id, BashCommand: workers.BashCommand{
		Command: command, ExcludeFromContext: excludeFromContext, State: workers.BashRunning, StartedAt: unixMillis(),
	}}
	answer := make(chan response, 1)
	w.mu.Lock()
	w.runSource = ""
	w.bash = append(w.bash, run)
	w.pending[id] = answer
	w.mu.Unlock()
	r.bashID, r.isBashOver = id, false
	r.bash = func(ctx context.Context) workers.BashCommand {
		res, err := w.awaitBash(ctx, id, answer)
		return w.finishBash(run, res, err)
	}
	r.finish[id] = func(ctx context.Context) { r.bash(ctx) }
}

// openBash is how the caller waits for a command that still runs, nil without one.
func (r *rebuild) openBash() func(context.Context) workers.BashCommand {
	if r.finish[r.bashID] == nil {
		return nil
	}
	if !r.isBashOver {
		return r.bash
	}
	// pi ignores a Stop that comes before the command has started.
	return func(context.Context) workers.BashCommand {
		stopped, stop := context.WithCancel(context.Background())
		stop()
		return r.bash(stopped)
	}
}

func (r *rebuild) prompt(id string, request chat.Request, streaming bool) bool {
	if match := copyIDPattern.FindStringSubmatch(id); match != nil {
		copyID, err := strconv.ParseInt(match[1], 10, 64)
		if err != nil {
			return false
		}
		// Without an open copy it is settled, or a Stop has given it back.
		if message, isOpen := r.copies[copyID]; isOpen {
			if message != request.Message {
				return false // the copy of another message
			}
			request.CopyID = copyID
			r.given[copyID] = true
			r.takenBack = slices.DeleteFunc(r.takenBack, func(other int64) bool { return other == copyID })
			delete(r.outcomes, copyID)
		}
	}
	w := r.w
	sent := &sentPrompt{id: id, request: request, answered: make(chan struct{}), givenUp: make(chan struct{})}
	w.mu.Lock()
	w.noteSentLocked(sent, streaming)
	w.mu.Unlock()
	if streaming {
		r.steers = append(r.steers, sent)
	}
	r.finish[id] = func(ctx context.Context) {
		_ = w.finishPrompt(ctx, sent, streaming)
		if slices.Contains(r.stopped, sent) {
			r.needsClear = r.needsClear || sent.disposition == "queued"
			r.needsAbort = r.needsAbort || sent.disposition == "started"
		}
	}
	return true
}

func (r *rebuild) goOn(keeper workers.SteerKeeper) rebuilt {
	w := r.w
	open := rebuilt{bash: r.openBash()}
	if r.finish[r.compactID] != nil {
		open.compaction = r.compaction
	}
	w.mu.Lock()
	unanswered := slices.Clone(w.unanswered)
	w.mu.Unlock()
	for _, sent := range w.giveUp(r.stopped) {
		settle := func(bool) {}
		if sent.request.CopyID != 0 {
			settle = keeper.KeepUnsure(sent.request)
		}
		go w.stopWhenAnswered(sent, keeper, settle)
	}
	for _, sent := range unanswered {
		if !slices.Contains(r.stopped, sent) {
			go func() { _ = w.finishPrompt(context.Background(), sent, slices.Contains(r.steers, sent)) }()
		}
	}
	if r.needsAbort || r.needsClear {
		// The earlier pi-web ended in the middle of a Stop.
		collect := w.TakeSteers()
		go func() {
			w.abortLate()
			collect(keeper)
		}()
	}
	return open
}

func (r *rebuild) giveUp(lines []recordedLine) rebuilt {
	w := r.w
	w.mu.Lock()
	w.status = workers.WorkerStatus{State: workers.WorkerStateRunning}
	w.runSource = ""
	w.runActive = false   // until pi says so, see idleUnlessResponding
	w.toolsRunning = true // nobody knows, so a pause waits for the end of a step
	w.steering, w.steersSent, w.queued, w.unanswered, w.givenUp = nil, nil, nil, nil, nil
	w.copies, w.writtenCopies, w.startedCopy = nil, nil, 0
	w.bash, w.compaction, w.manualCompaction = nil, nil, nil
	w.pending = make(map[string]chan response)
	w.streamPreview = &streamPreviewAccumulator{lacksStart: true}
	for _, message := range r.copies {
		w.shownUnsure = append(w.shownUnsure, message)
	}
	w.mu.Unlock()
	r.finish = map[string]func(context.Context){}
	r.findOpenBash(lines)
	if w.copySink != nil {
		for id := range r.copies {
			w.copySink(workers.CopyUnsure, []int64{id})
		}
	}
	go w.idleUnlessResponding()
	return rebuilt{isDoubtful: true, bash: r.openBash()}
}

// findOpenBash looks through all lines, because pi does not say that a command runs. When
// only the line with its answer is missing, the session stays busy until the user stops it.
func (r *rebuild) findOpenBash(lines []recordedLine) {
	var last struct {
		ID, Type, Command  string
		ExcludeFromContext bool
	}
	isStopped := false
	for _, recorded := range lines {
		line := last
		line.ID, line.Type, line.Command, line.ExcludeFromContext = "", "", "", false
		if !recorded.ToPi {
			var answer struct{ ID, Type string }
			if json.Unmarshal([]byte(recorded.Line), &answer) == nil && answer.Type == "response" && answer.ID == last.ID {
				last = line
			}
			continue
		}
		if json.Unmarshal([]byte(recorded.Line), &line) != nil {
			continue
		}
		switch line.Type {
		case "bash":
			last, isStopped = line, false
		case "abort_bash":
			isStopped = true
		}
	}
	if last.ID != "" {
		r.startBash(last.ID, last.Command, last.ExcludeFromContext)
		r.isBashOver = isStopped
	}
}

const compactingInterval = time.Second

// idleUnlessResponding asks pi, because the end of its run may be among the lines that
// are missing, and would never be announced again. The end of a compaction outside a run
// never is, so it asks until then.
func (w *piRPCWorker) idleUnlessResponding() {
	for {
		res, err := w.sendAndAwait(context.Background(), BuildGetStateCommand(w.nextID()))
		var state struct{ IsStreaming, IsCompacting *bool }
		if err != nil || json.Unmarshal(res.Data, &state) != nil || state.IsStreaming == nil || state.IsCompacting == nil {
			return
		}
		w.mu.Lock()
		if *state.IsStreaming || w.runActive || w.promptsStarting > 0 || len(w.unanswered) > 0 || w.status.State != workers.WorkerStateRunning {
			w.mu.Unlock()
			return // agent_settled ends it
		}
		if !*state.IsCompacting {
			w.touch()
			w.status.State = workers.WorkerStateIdle
			isIdle := !w.bashRunningLocked()
			w.mu.Unlock()
			if isIdle {
				w.emitRun(RunEvent{State: RunStateIdle})
			}
			return
		}
		w.mu.Unlock()
		time.Sleep(compactingInterval)
	}
}
