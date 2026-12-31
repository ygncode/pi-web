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

// stopSuffix marks the clear_queue of the user's Stop, for a rebuild from recorded lines.
const stopSuffix = "-stop"

// sentPrompt is a message pi has been given and not answered yet. pi first runs its
// input hooks, so until the answer the message is not in its queue, and a clear_queue
// can overtake it.
type sentPrompt struct {
	id          string
	request     chat.Request
	answer      chan response
	answered    chan struct{} // closed once disposition is set
	disposition string        // empty when pi did not take it
	// givenUp is closed when a Stop no longer waits for the answer. From then on
	// stopWhenAnswered has it, not Prompt.
	givenUp chan struct{}
	taken   bool // by a Stop
	// isBack: a clear_queue has taken it out of pi after it was given up.
	isBack bool
}

// queuedSteer is a message in pi's queue. Its text there can be another than the user's:
// input hooks change it, and pi expands templates and skills.
type queuedSteer struct {
	text string
	sent *sentPrompt
}

// noteQueuedLocked is called when pi answers that it has queued a message. Usually the
// queue_update with it came just before. When its text there is not certain, the message
// stays in steersSent: a wrong guess would swap it with another one.
func (w *piRPCWorker) noteQueuedLocked(id string) {
	isIt := func(sent *sentPrompt) bool { return sent.id == id }
	at := slices.IndexFunc(w.unanswered, isIt)
	prompts := w.unanswered
	if at < 0 {
		at, prompts = slices.IndexFunc(w.givenUp, isIt), w.givenUp
	}
	if at < 0 {
		return
	}
	sent := prompts[at]
	older, stillQueued := w.queued, []queuedSteer(nil)
	var unknown []string // newest first
	for _, entry := range slices.Backward(w.steering) {
		if i := lastIndex(older, func(steer queuedSteer) bool { return steer.text == entry }); i >= 0 {
			stillQueued = append(stillQueued, older[i])
			older = slices.Delete(slices.Clone(older), i, i+1)
		} else {
			unknown = append(unknown, entry)
		}
	}
	slices.Reverse(stillQueued)
	w.queued = stillQueued
	i := slices.Index(unknown, sent.request.Message)
	if i < 0 {
		i = slices.IndexFunc(unknown, func(entry string) bool {
			return !slices.ContainsFunc(w.steersSent, func(other chat.Request) bool { return other.Message == entry })
		})
	}
	if i < 0 {
		return
	}
	w.queued = append(w.queued, queuedSteer{unknown[i], sent})
	if at := slices.IndexFunc(w.steersSent, func(request chat.Request) bool { return reflect.DeepEqual(request, sent.request) }); at >= 0 {
		w.steersSent = slices.Delete(slices.Clone(w.steersSent), at, at+1)
	}
}

// takenSteer is a message that clear_queue gave back.
type takenSteer struct {
	request chat.Request
	isOurs  bool // known to be a message of the user, not of an extension
}

func requestsOf(steers []takenSteer) []chat.Request {
	requests := make([]chat.Request, len(steers))
	for i, steer := range steers {
		requests[i] = steer.request
	}
	return requests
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
		if w.promptHolds--; w.promptHolds == 0 {
			close(w.promptsFree)
		}
		w.mu.Unlock()
		w.settleCopies()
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
	first := w.clearQueue(stopSuffix)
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
			more, _ := w.clearQueue("")()
			steers = append(steers, more...)
		}
		if has("started") {
			w.abortLate()
		}
		keeper.Keep(requestsOf(steers))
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
		isQueued := slices.ContainsFunc(w.queued, func(steer queuedSteer) bool { return steer.sent == sent })
		if !isQueued && !slices.ContainsFunc(w.steersSent, func(steer chat.Request) bool { return reflect.DeepEqual(steer, sent.request) }) {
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

	var newer []takenSteer
	switch {
	case res.Success && disposition == "queued":
		newer, _ = w.clearQueue("")()
		forget()
		w.mu.Lock()
		isBack := sent.isBack
		w.mu.Unlock()
		// Otherwise pi may have used it already, so the warning stays.
		if isBack {
			settle(false)
		}
	case res.Success && disposition == "started":
		forget()
		if isStillRunning {
			newer, _ = w.clearQueue("")()
			w.abortLate()
			// Those pi was preparing meanwhile may have come into that run.
			waitForAnswers(newest)
			more, _ := w.clearQueue("")()
			newer = append(newer, more...)
		}
		settle(true)
	default:
		forget()
		if res.failure == nil && !res.Success {
			settle(false) // refused
		}
	}
	for i, steer := range newer {
		// Sending what nobody knows could run a stopped message after all.
		if !steer.isOurs || (w.isRebuilt && steer.request.CopyID == 0) {
			keeper.Keep([]chat.Request{steer.request})
			continue
		}
		if err := w.prompt(context.Background(), steer.request, func() bool { return w.stops != stops }); err != nil {
			keeper.Keep(requestsOf(newer[i:]))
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
func (w *piRPCWorker) clearQueue(idSuffix string) (wait func() (steers []takenSteer, isCleared bool)) {
	id := w.nextID() + idSuffix
	answer, err := w.begin(id, BuildClearQueueCommand(id))
	if err != nil {
		return func() ([]takenSteer, bool) { return nil, false }
	}
	return func() ([]takenSteer, bool) {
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
		return append(w.asSentLocked(queue.Steering), w.asSentLocked(queue.FollowUp)...), true
	}
}

// asSentLocked finds what the user sent for the messages pi gives back, with its images,
// and leaves out the given-up ones. The search starts at the newest, because pi has used
// up the front of its list.
func (w *piRPCWorker) asSentLocked(waiting []string) []takenSteer {
	var steers []takenSteer
	for _, text := range slices.Backward(waiting) {
		if at := lastIndex(w.queued, func(steer queuedSteer) bool { return steer.text == text }); at >= 0 {
			sent := w.queued[at].sent
			w.queued = slices.Delete(slices.Clone(w.queued), at, at+1)
			if slices.Contains(w.givenUp, sent) {
				sent.isBack = true
				continue
			}
			steers = append(steers, takenSteer{sent.request, true})
			continue
		}
		// A pi that does not say what it has queued.
		steer := takenSteer{request: chat.Request{Message: text}}
		at := lastIndex(w.steersSent, func(request chat.Request) bool { return request.Message == text })
		steer.isOurs = at >= 0
		if i := slices.Index(w.shownUnsure, text); at < 0 && i >= 0 {
			w.shownUnsure = slices.Delete(slices.Clone(w.shownUnsure), i, i+1)
			continue
		}
		if at < 0 {
			at = lastIndex(w.steersSent, func(request chat.Request) bool { return strings.HasPrefix(request.Message, "/") })
		}
		// Anything else was put there by an extension.
		if at >= 0 {
			steer.request = w.steersSent[at]
			w.steersSent = slices.Delete(slices.Clone(w.steersSent), at, at+1)
		}
		if i := slices.IndexFunc(w.givenUp, func(sent *sentPrompt) bool {
			return !sent.isBack && reflect.DeepEqual(steer.request, sent.request)
		}); at >= 0 && i >= 0 {
			w.givenUp[i].isBack = true
			continue
		}
		steers = append(steers, steer)
	}
	slices.Reverse(steers)
	return steers
}

func lastIndex[T any](list []T, matches func(T) bool) int {
	for i, item := range slices.Backward(list) {
		if matches(item) {
			return i
		}
	}
	return -1
}
