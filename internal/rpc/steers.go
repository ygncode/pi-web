package rpc

import (
	"context"
	"encoding/json"
	"reflect"
	"slices"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

// lateSteersWait is how long new messages wait after a Stop for pi's answers to the
// messages before it. Usually it is some ms.
var lateSteersWait = time.Second

// sentPrompt is a message pi has been given and not answered yet. pi first runs its
// input hooks, so until the answer the message is not in its queue, and a clear_queue
// can overtake it.
type sentPrompt struct {
	request     chat.Request
	answer      chan response
	answered    chan struct{} // closed once disposition is set
	disposition string        // empty when pi did not take it
	// givenUp is closed when a Stop no longer waits for the answer. From then on
	// stopWhenAnswered has it, not Prompt.
	givenUp chan struct{}
	taken   bool // by a Stop
}

// awaitPrompt returns false when a Stop has given up the message.
func (w *piRPCWorker) awaitPrompt(ctx context.Context, id string, sent *sentPrompt) (res response, err error, isMine bool) {
	select {
	case res = <-sent.answer:
	case <-sent.givenUp:
		return response{}, nil, false
	case <-ctx.Done():
		err = ctx.Err()
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	if !slices.Contains(w.unanswered, sent) {
		if err == nil {
			sent.answer <- res
		}
		return response{}, nil, false
	}
	w.unanswered = slices.DeleteFunc(w.unanswered, func(other *sentPrompt) bool { return other == sent })
	if err != nil {
		delete(w.pending, id)
	} else if !res.Success {
		err = res.refusal(res.Command)
	} else {
		sent.disposition = dispositionOf(res)
	}
	close(sent.answered)
	return res, err, true
}

func dispositionOf(res response) string {
	var accepted struct {
		Disposition string `json:"disposition"`
	}
	_ = json.Unmarshal(res.Data, &accepted)
	return accepted.Disposition
}

// holdPrompts keeps new messages from pi until release is called.
func (w *piRPCWorker) holdPrompts() (release func()) {
	w.mu.Lock()
	defer w.mu.Unlock()
	return w.holdPromptsLocked()
}

func (w *piRPCWorker) holdPromptsLocked() (release func()) {
	if w.promptHolds == 0 {
		w.promptsFree = make(chan struct{})
	}
	w.promptHolds++
	return func() {
		w.mu.Lock()
		defer w.mu.Unlock()
		if w.promptHolds--; w.promptHolds == 0 {
			close(w.promptsFree)
		}
	}
}

func (w *piRPCWorker) waitForHeldPrompts(ctx context.Context) error {
	for {
		w.mu.Lock()
		held, free := w.promptHolds > 0, w.promptsFree
		w.mu.Unlock()
		if !held {
			return nil
		}
		select {
		case <-free:
		case <-ctx.Done():
			return ctx.Err()
		}
	}
}

// TakeSteers asks pi at once for the messages it has not used yet; call collect for
// them. pi forgets them. Without this it would keep them after an abort and add them to
// the next message.
func (w *piRPCWorker) TakeSteers() (collect func(workers.SteerKeeper)) {
	w.mu.Lock()
	w.stops++
	// Not only when queue_update has named one: it may be on its way.
	isResponding := w.status.State == workers.WorkerStateRunning && w.manualCompaction == nil
	if !isResponding {
		w.mu.Unlock()
		return func(keeper workers.SteerKeeper) { keeper.Keep(nil) }
	}
	late := slices.Clone(w.unanswered)
	late = slices.DeleteFunc(late, func(sent *sentPrompt) bool { return sent.taken })
	for _, sent := range late {
		sent.taken = true
	}
	release := w.holdPromptsLocked()
	w.mu.Unlock()
	first := w.clearQueue()
	return func(keeper workers.SteerKeeper) {
		defer release()
		steers, _ := first()
		waitForAnswers(late)
		givenUp := w.giveUp(late)
		has := func(disposition string) bool {
			return slices.ContainsFunc(late, func(sent *sentPrompt) bool {
				return !slices.Contains(givenUp, sent) && sent.disposition == disposition
			})
		}
		if has("queued") {
			more, _ := w.clearQueue()()
			steers = append(steers, more...)
		}
		if has("started") {
			w.abortLate()
		}
		keeper.Keep(steers)
		for _, sent := range givenUp {
			go w.stopWhenAnswered(sent, keeper, keeper.KeepUnsure(sent.request))
		}
	}
}

// giveUp returns those of the messages that pi has not answered. Their Prompt returns,
// so that the session is idle again.
func (w *piRPCWorker) giveUp(late []*sentPrompt) (givenUp []*sentPrompt) {
	w.mu.Lock()
	defer w.mu.Unlock()
	for _, sent := range late {
		if !slices.Contains(w.unanswered, sent) {
			continue
		}
		w.unanswered = slices.DeleteFunc(w.unanswered, func(other *sentPrompt) bool { return other == sent })
		if !slices.ContainsFunc(w.steersSent, func(steer chat.Request) bool { return reflect.DeepEqual(steer, sent.request) }) {
			w.steersSent = append(w.steersSent, sent.request)
		}
		w.givenUp = append(w.givenUp, sent)
		close(sent.givenUp)
		givenUp = append(givenUp, sent)
	}
	if len(givenUp) > 0 && len(w.unanswered) == 0 && !w.runActive && w.status.State == workers.WorkerStateRunning {
		w.status.State = workers.WorkerStateIdle
	}
	return givenUp
}

// stopWhenAnswered stops a message that pi was still preparing long after the Stop. The
// user has the text back and may have sent something else since, which must go on.
func (w *piRPCWorker) stopWhenAnswered(sent *sentPrompt, keeper workers.SteerKeeper, settle func(arrived bool)) {
	res := <-sent.answer // also when pi dies
	disposition := dispositionOf(res)
	release := w.holdPrompts()
	defer release()
	forget := func() {
		w.mu.Lock()
		defer w.mu.Unlock()
		w.givenUp = slices.DeleteFunc(w.givenUp, func(other *sentPrompt) bool { return other == sent })
	}
	w.mu.Lock()
	stops := w.stops
	// Otherwise it is over, and the current run is another.
	isStillRunning := w.settledRuns == res.settledRuns
	newest := slices.Clone(w.unanswered)
	w.mu.Unlock()

	var newer []chat.Request
	switch {
	case res.Success && disposition == "queued":
		var isCleared bool
		newer, isCleared = w.clearQueue()()
		forget()
		if isCleared {
			settle(false)
		}
	case res.Success && disposition == "started":
		forget()
		if isStillRunning {
			newer, _ = w.clearQueue()()
			w.abortLate()
			// Those pi was preparing meanwhile may have come into that run.
			waitForAnswers(newest)
			more, _ := w.clearQueue()()
			newer = append(newer, more...)
		}
		settle(true)
	default:
		forget()
		if res.failure == nil && !res.Success {
			settle(false) // refused
		}
	}
	for i, request := range newer {
		if err := w.prompt(context.Background(), request, func() bool { return w.stops != stops }); err != nil {
			keeper.Keep(newer[i:])
			return
		}
	}
}

func waitForAnswers(prompts []*sentPrompt) {
	timeout := time.NewTimer(lateSteersWait)
	defer timeout.Stop()
	for _, sent := range prompts {
		select {
		case <-sent.answered:
		case <-timeout.C:
			return
		}
	}
}

func (w *piRPCWorker) abortLate() {
	ctx, cancel := context.WithTimeout(context.Background(), abortAckTimeout)
	defer cancel()
	_, _ = w.sendAndAwait(ctx, BuildAbortCommand(w.nextID()))
}

// clearQueue leaves out what the user has back already. isCleared is false for a pi
// before 0.84.4, which keeps its messages, and one that died.
func (w *piRPCWorker) clearQueue() (wait func() (requests []chat.Request, isCleared bool)) {
	id := w.nextID()
	answer, err := w.begin(id, BuildClearQueueCommand(id))
	if err != nil {
		return func() ([]chat.Request, bool) { return nil, false }
	}
	return func() ([]chat.Request, bool) {
		// Without a limit: an answer nobody waits for would be lost. A pi that dies
		// ends it.
		res, err := w.await(context.Background(), id, answer)
		if err != nil {
			return nil, false
		}
		var queue struct {
			Steering []string `json:"steering"`
			FollowUp []string `json:"followUp"`
		}
		_ = json.Unmarshal(res.Data, &queue)
		w.mu.Lock()
		defer w.mu.Unlock()
		requests := append(w.asSentLocked(queue.Steering), w.asSentLocked(queue.FollowUp)...)
		for _, sent := range w.givenUp {
			if i := slices.IndexFunc(requests, func(request chat.Request) bool { return reflect.DeepEqual(request, sent.request) }); i >= 0 {
				requests = slices.Delete(requests, i, i+1)
			}
		}
		return requests, true
	}
}

// asSentLocked finds what the user sent for the messages pi gives back: it has expanded
// templates and skills in them, and leaves the images out. The search starts at the
// newest, because pi has used up the front of its list.
func (w *piRPCWorker) asSentLocked(waiting []string) []chat.Request {
	requests := make([]chat.Request, len(waiting))
	for i := len(waiting) - 1; i >= 0; i-- {
		requests[i] = chat.Request{Message: waiting[i]}
		at := lastIndex(w.steersSent, func(message string) bool { return message == waiting[i] })
		if at < 0 {
			at = lastIndex(w.steersSent, func(message string) bool { return strings.HasPrefix(message, "/") })
		}
		// Anything else was put there by an extension.
		if at >= 0 {
			requests[i] = w.steersSent[at]
			w.steersSent = slices.Delete(slices.Clone(w.steersSent), at, at+1)
		}
	}
	return requests
}

func lastIndex(requests []chat.Request, matches func(message string) bool) int {
	for i := len(requests) - 1; i >= 0; i-- {
		if matches(requests[i].Message) {
			return i
		}
	}
	return -1
}
