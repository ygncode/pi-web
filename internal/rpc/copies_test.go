package rpc

import (
	"maps"
	"reflect"
	"slices"
	"testing"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

func TestCopiesAreReportedOnceTheirMessageIsWritten(t *testing.T) {
	type report struct {
		outcome workers.CopyOutcome
		ids     []int64
	}
	var got []report
	w := &piRPCWorker{pending: make(map[string]chan response), copies: []int64{1, 2, 3}}
	w.copySink = func(outcome workers.CopyOutcome, ids []int64) { got = append(got, report{outcome, ids}) }
	for i, id := range []string{"a", "b", "c"} {
		w.unanswered = append(w.unanswered, &sentPrompt{id: id, request: chat.Request{Message: "/tidy", CopyID: int64(i + 1)}})
	}
	userMessage := func(text string) string {
		return `{"type":"message_end","message":{"role":"user","content":[{"type":"text","text":"` + text + `"}]}}`
	}
	answer := func(id, disposition string) string {
		return `{"id":"` + id + `","type":"response","command":"prompt","success":true,"data":{"disposition":"` + disposition + `"}}`
	}
	for _, step := range []struct {
		line string
		want []report
	}{
		{answer("a", "started"), nil},
		{userMessage("Expanded."), nil}, // pi can still die before it writes it
		{`{"type":"turn_start"}`, []report{{workers.CopyWritten, []int64{1}}}},
		{`{"type":"queue_update","steering":["Expanded again."]}`, nil},
		{answer("b", "queued"), nil},
		{userMessage("from an extension"), nil},
		{userMessage("Expanded again."), nil},
		{`{"type":"turn_start"}`, []report{{workers.CopyWritten, []int64{2}}}},
	} {
		got = nil
		w.handleRPCLine(step.line)
		if !reflect.DeepEqual(got, step.want) {
			t.Fatalf("after %s: %v, want %v", step.line, got, step.want)
		}
	}
	got = nil
	w.reportAllCopies(workers.CopyLost)
	if want := []report{{workers.CopyLost, []int64{3}}}; !reflect.DeepEqual(got, want) {
		t.Fatalf("when pi ends: %v, want %v", got, want)
	}
}

// The end of pi can be read before Prompt has looked at the answer.
func TestAMessageAnExtensionUsedIsNotLostWhenPiEndsRightAfter(t *testing.T) {
	outcomes := map[int64][]workers.CopyOutcome{}
	w := newRebuildWorker(outcomes)
	for id, copyID := range map[string]int64{"used": 1, "open": 2} {
		sent := &sentPrompt{id: id, request: chat.Request{Message: id, CopyID: copyID}, answered: make(chan struct{}), givenUp: make(chan struct{})}
		w.mu.Lock()
		w.noteSentLocked(sent, false)
		w.mu.Unlock()
	}
	w.handleRPCLine(`{"id":"used","type":"response","command":"prompt","success":true,"data":{"disposition":"handled"}}`)
	w.reportAllCopies(workers.CopyLost)
	want := map[int64][]workers.CopyOutcome{1: {workers.CopyUsed}, 2: {workers.CopyLost}}
	if !maps.EqualFunc(outcomes, want, slices.Equal) {
		t.Fatalf("outcomes %v, want %v", outcomes, want)
	}
}
