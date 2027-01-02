package rpc

import (
	"encoding/json"
	"slices"

	"pi-web/internal/workers"
)

func (w *piRPCWorker) reportCopy(outcome workers.CopyOutcome, id int64) {
	w.mu.Lock()
	at := slices.Index(w.copies, id)
	if at >= 0 {
		w.copies = slices.Delete(slices.Clone(w.copies), at, at+1)
		w.usedCopies = slices.DeleteFunc(w.usedCopies, func(used int64) bool { return used == id })
	}
	w.mu.Unlock()
	if at >= 0 && w.copySink != nil {
		w.copySink(outcome, []int64{id})
	}
}

func (w *piRPCWorker) reportAllCopies(outcome workers.CopyOutcome) {
	w.mu.Lock()
	var used, others []int64
	for _, id := range w.copies {
		if slices.Contains(w.usedCopies, id) {
			used = append(used, id)
		} else {
			others = append(others, id)
		}
	}
	w.copies, w.usedCopies = nil, nil
	w.mu.Unlock()
	if w.copySink == nil {
		return
	}
	if len(used) > 0 {
		w.copySink(workers.CopyUsed, used)
	}
	if len(others) > 0 {
		w.copySink(outcome, others)
	}
}

// noteHandledLocked is for a pi that ends right after its answer: its end can be read before
// finishPrompt reports the copy, which must not count as lost then.
func (w *piRPCWorker) noteHandledLocked(id string) {
	for _, sent := range w.unanswered {
		if sent.id == id && sent.request.CopyID != 0 {
			w.usedCopies = append(w.usedCopies, sent.request.CopyID)
		}
	}
}

func (w *piRPCWorker) noteStartedLocked(id string) {
	for _, sent := range slices.Concat(w.unanswered, w.givenUp) {
		if sent.id == id {
			w.startedCopy = sent.request.CopyID
		}
	}
}

// noteUserMessage finds the copy of a message that pi is about to write to the session.
// It does that right after the message_end, so the next line from pi proves it.
func (w *piRPCWorker) noteUserMessage(line string) {
	var event struct {
		Message struct {
			Role    string          `json:"role"`
			Content json.RawMessage `json:"content"`
		} `json:"message"`
	}
	if json.Unmarshal([]byte(line), &event) != nil || event.Message.Role != "user" {
		return
	}
	text := workers.ContentText(event.Message.Content)
	w.mu.Lock()
	defer w.mu.Unlock()
	w.noteUserMessageSourceLocked()
	id := w.startedCopy
	w.startedCopy = 0
	if id == 0 {
		at := slices.IndexFunc(w.queued, func(steer queuedSteer) bool {
			copyID := steer.sent.request.CopyID
			return steer.text == text && slices.Contains(w.copies, copyID) && !slices.Contains(w.writtenCopies, copyID)
		})
		if at < 0 {
			return // settleCopies compares it with the session
		}
		id = w.queued[at].sent.request.CopyID
	}
	w.writtenCopies = append(w.writtenCopies, id)
}

func (w *piRPCWorker) reportWrittenCopies() {
	w.mu.Lock()
	ids := w.writtenCopies
	w.writtenCopies = nil
	w.mu.Unlock()
	for _, id := range ids {
		w.reportCopy(workers.CopyWritten, id)
	}
}

// settleCopies is called whenever pi may have become idle. Not while a Stop collects
// messages: they have left pi's queue, and nobody has kept them yet.
func (w *piRPCWorker) settleCopies() {
	w.mu.Lock()
	isSettled := !w.runActive && w.status.State == workers.WorkerStateIdle && len(w.steering) == 0 &&
		len(w.unanswered) == 0 && len(w.givenUp) == 0 && w.promptHolds == 0
	w.mu.Unlock()
	if isSettled {
		w.reportAllCopies(workers.CopySettled)
	}
}
