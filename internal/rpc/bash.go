package rpc

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"
	"unicode/utf8"

	"pi-web/internal/workers"
)

// BashSink receives the shell commands that are not in the session file yet,
// on every change.
type BashSink func([]workers.BashCommand)

const (
	bashEmitInterval  = 200 * time.Millisecond
	bashAbortInterval = 250 * time.Millisecond
	bashTailBytes     = 4096
	bashTailLines     = 20
)

var errBashNotStopped = errors.New("pi did not confirm that the command stopped; it may still be running")

type bashRun struct {
	workers.BashCommand
	id string // of pi's bash command; empty until pi has it
}

// Bash runs a shell command through pi and blocks until it is over. Cancelling
// ctx stops it. pi writes the entry: at once, or after the response that is
// being written.
//
// pi emits no agent_start/agent_settled for it, so the worker reports running
// for the duration by itself. The end is for the caller to announce, once the
// session no longer reports running.
func (w *piRPCWorker) Bash(ctx context.Context, command workers.BashCommand) workers.BashCommand {
	w.touch()
	run := &bashRun{BashCommand: command}
	w.mu.Lock()
	var refused error
	switch {
	case w.manualCompactionRunningLocked():
		refused = workers.ErrCompacting
	case w.bashRunningLocked():
		refused = workers.ErrBashRunning
	case w.status.State == workers.WorkerStateError:
		refused = w.brokenLocked()
	}
	if refused != nil {
		w.mu.Unlock()
		command.State, command.Error, command.FinishedAt = workers.BashFailed, workers.ForBrowser(refused), unixMillis()
		return command
	}
	w.bash = append(w.bash, run)
	idle := !w.respondingLocked()
	w.mu.Unlock()
	w.emitBash()
	if idle {
		// Holds the input of a terminal pi on this session.
		w.emitRun(RunEvent{State: RunStateRunning, Tool: "bash"})
	}

	res, err := w.runBash(ctx, run)
	return w.finishBash(run, res, err)
}

func (w *piRPCWorker) finishBash(run *bashRun, res response, err error) workers.BashCommand {
	w.touch()
	w.mu.Lock()
	run.FinishedAt = unixMillis()
	switch {
	case errors.Is(err, context.Canceled):
		run.State = workers.BashNotStarted
		w.dropBashLocked(run)
	case err != nil:
		run.State, run.Error = workers.BashFailed, workers.ForBrowser(err)
		w.dropBashLocked(run)
	default:
		var result struct {
			Output    string `json:"output"`
			ExitCode  *int   `json:"exitCode"`
			Cancelled bool   `json:"cancelled"`
		}
		_ = json.Unmarshal(res.Data, &result)
		run.State, run.ExitCode = workers.BashDone, result.ExitCode
		if result.Cancelled {
			run.State = workers.BashCancelled
		}
		run.Output = bashTail(result.Output)
		if !w.respondingLocked() {
			w.dropBashLocked(run)
		}
	}
	outcome := run.BashCommand
	idle := !w.respondingLocked()
	w.mu.Unlock()
	if idle && err == nil {
		// The entry is this worker's own write.
		w.markSynced()
	}
	w.emitBash()
	return outcome
}

func (w *piRPCWorker) runBash(ctx context.Context, run *bashRun) (response, error) {
	id := w.nextID()
	ch := make(chan response, 1)
	if err := w.sendBash(ctx, run, id, ch); err != nil {
		w.removePending(id)
		return response{}, err
	}
	return w.awaitBash(ctx, id, ch)
}

func (w *piRPCWorker) awaitBash(ctx context.Context, id string, ch chan response) (response, error) {
	select {
	case res := <-ch:
		return bashResponse(res)
	case <-ctx.Done():
		return w.stopBash(id, ch)
	}
}

func (w *piRPCWorker) sendBash(ctx context.Context, run *bashRun, id string, ch chan response) error {
	w.treeMu.Lock()
	defer w.treeMu.Unlock()
	w.mu.Lock()
	responding := w.runActive || w.status.State == workers.WorkerStateRunning
	w.mu.Unlock()
	if !responding {
		// Like a prompt: an entry under a stale leaf would branch the session.
		if err := w.syncIfFileChanged(ctx); err != nil {
			return err
		}
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	err := workers.HandOver(ctx, func() error {
		w.mu.Lock()
		w.runSource = "" // the command is no part of the run, but pi starts it too
		run.id = id
		w.pending[id] = ch
		w.mu.Unlock()
		w.writeMu.Lock()
		defer w.writeMu.Unlock()
		return WriteCommand(w.stdin, BuildBashCommand(id, run.Command, run.ExcludeFromContext))
	})
	if errors.Is(err, workers.ErrStartStopped) {
		return context.Canceled
	}
	return err
}

func bashResponse(res response) (response, error) {
	if res.Success {
		return res, nil
	}
	return response{}, res.refusal("the command")
}

// stopBash asks pi to stop the command and waits for its result. It asks again
// until then: pi ignores an abort that comes before it has started the command.
func (w *piRPCWorker) stopBash(id string, ch chan response) (response, error) {
	ctx, cancel := context.WithTimeout(context.Background(), abortAckTimeout)
	defer cancel()
	for acknowledged := false; ; acknowledged = true {
		if _, err := w.sendAndAwait(ctx, BuildAbortBashCommand(w.nextID())); err != nil {
			select {
			case res := <-ch:
				return bashResponse(res)
			default:
			}
			w.removePending(id)
			if !acknowledged {
				// pi answers nothing at all. The session is only usable again
				// with another pi.
				w.stopProcess()
			}
			return response{}, errBashNotStopped
		}
		select {
		case res := <-ch:
			return bashResponse(res)
		case <-ctx.Done():
			w.removePending(id)
			return response{}, errBashNotStopped
		case <-time.After(bashAbortInterval):
		}
	}
}

// syncUnlessBashRuns is syncIfFileChanged for a prompt. switch_session would
// stop a shell command, and while one runs a terminal is refused, so the file
// can only have gained names and labels, which need no reload.
func (w *piRPCWorker) syncUnlessBashRuns(ctx context.Context) error {
	if w.shellCommandRuns() {
		return nil
	}
	return w.syncIfFileChanged(ctx)
}

// shellCommandRuns reports whether pi runs a command that a reload would stop.
func (w *piRPCWorker) shellCommandRuns() bool {
	w.mu.Lock()
	defer w.mu.Unlock()
	return w.bashRunningLocked() && w.bash[len(w.bash)-1].id != ""
}

func (w *piRPCWorker) respondingLocked() bool {
	return w.runActive || w.promptsStarting > 0 || w.status.State == workers.WorkerStateRunning
}

func (w *piRPCWorker) bashRunningLocked() bool {
	return len(w.bash) > 0 && w.bash[len(w.bash)-1].State == workers.BashRunning
}

func (w *piRPCWorker) bashLocked() []workers.BashCommand {
	if len(w.bash) == 0 {
		return nil
	}
	commands := make([]workers.BashCommand, len(w.bash))
	for i, run := range w.bash {
		commands[i] = run.BashCommand
	}
	return commands
}

func (w *piRPCWorker) dropBashLocked(run *bashRun) {
	for i, other := range w.bash {
		if other == run {
			w.bash = append(w.bash[:i:i], w.bash[i+1:]...)
			return
		}
	}
}

// forgetSavedBash is called when a response is over: pi has then written the
// entries of the commands that finished during it.
func (w *piRPCWorker) forgetSavedBash() {
	w.mu.Lock()
	before := len(w.bash)
	var running []*bashRun
	for _, run := range w.bash {
		if run.State == workers.BashRunning {
			running = append(running, run)
		}
	}
	w.bash = running
	w.mu.Unlock()
	if len(running) != before {
		w.emitBash()
	}
}

func (w *piRPCWorker) handleBashOutput(line string) {
	var event struct {
		ID    string `json:"id"`
		Delta string `json:"delta"`
	}
	if json.Unmarshal([]byte(line), &event) != nil || event.ID == "" {
		return
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	if !w.bashRunningLocked() || w.bash[len(w.bash)-1].id != event.ID {
		return
	}
	run := w.bash[len(w.bash)-1]
	run.Output = bashTail(run.Output + event.Delta)
	if w.bashTimer == nil {
		wait := max(0, bashEmitInterval-time.Since(w.bashLastEmit))
		w.bashTimer = time.AfterFunc(wait, w.emitBash)
	}
}

func (w *piRPCWorker) emitBash() {
	w.bashEmitMu.Lock()
	defer w.bashEmitMu.Unlock()
	w.mu.Lock()
	if w.bashTimer != nil {
		w.bashTimer.Stop()
		w.bashTimer = nil
	}
	w.bashLastEmit = time.Now()
	commands := w.bashLocked()
	w.mu.Unlock()
	if w.bashSink != nil {
		w.bashSink(commands)
	}
}

// bashTail keeps the end of the output, cut at a line where possible. The
// trailing newline does not count as a line.
func bashTail(output string) string {
	if len(output) > bashTailBytes {
		output = output[len(output)-bashTailBytes:]
		for len(output) > 0 && !utf8.RuneStart(output[0]) {
			output = output[1:]
		}
	}
	lines := strings.SplitAfter(output, "\n")
	if lines[len(lines)-1] == "" {
		lines = lines[:len(lines)-1]
	}
	return strings.Join(lines[max(0, len(lines)-bashTailLines):], "")
}
