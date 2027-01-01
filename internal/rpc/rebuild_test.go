package rpc

import (
	"context"
	"encoding/json"
	"io"
	"maps"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"slices"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"testing/synctest"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

const rebuildSession = "/sessions/made-up.jsonl"

type keptMessages struct {
	mu           sync.Mutex
	kept, unsure []string
}

func (k *keptMessages) Keep(requests []chat.Request) {
	k.mu.Lock()
	defer k.mu.Unlock()
	for _, request := range requests {
		k.kept = append(k.kept, request.Message)
	}
}

func (k *keptMessages) KeepUnsure(request chat.Request) func(bool) {
	k.mu.Lock()
	defer k.mu.Unlock()
	k.unsure = append(k.unsure, request.Message)
	return func(bool) {}
}

// lines numbers what pi-web ("> ") and pi ("< ") wrote.
func lines(texts ...string) []recordedLine {
	recorded := make([]recordedLine, len(texts))
	for i, text := range texts {
		recorded[i] = recordedLine{Number: uint64(i + 7), ToPi: text[0] == '>', Line: text[2:]}
	}
	return recorded
}

// rebuildAll is for lines of which none is missing at either end.
func rebuildAll(w *piRPCWorker, recorded []recordedLine, copies map[int64]string, keeper workers.SteerKeeper) rebuilt {
	return w.rebuildFrom(recorded, recorded[0].Number, recorded[len(recorded)-1].Number, copies, keeper)
}

func newRebuildWorker(outcomes map[int64][]workers.CopyOutcome) *piRPCWorker {
	return &piRPCWorker{
		sessionPath:   rebuildSession,
		stdin:         fakePiStdin{Writer: io.Discard},
		status:        workers.WorkerStatus{State: workers.WorkerStateIdle},
		pending:       make(map[string]chan response),
		streamPreview: &streamPreviewAccumulator{},
		streamSink:    func(StreamPreview) {},
		copySink: func(outcome workers.CopyOutcome, ids []int64) {
			for _, id := range ids {
				outcomes[id] = append(outcomes[id], outcome)
			}
		},
	}
}

const (
	sentFirst  = `> {"id":"req-AAAA-3-copy-1","type":"prompt","message":"first"}`
	started    = `< {"type":"response","id":"req-AAAA-3-copy-1","command":"prompt","success":true,"data":{"disposition":"started"}}`
	runBegins  = `< {"type":"agent_start"}`
	someText   = `< {"type":"message_update","assistantMessageEvent":{"type":"text_delta","delta":"so far"}}`
	firstDone  = `< {"type":"message_end","message":{"role":"user","content":[{"type":"text","text":"first"}]}}`
	sentSecond = `> {"id":"req-AAAA-4-copy-2","type":"prompt","message":"second","streamingBehavior":"steer"}`
)

func TestRebuildGoesOnWhereTheLinesEnd(t *testing.T) {
	outcomes := map[int64][]workers.CopyOutcome{}
	w := newRebuildWorker(outcomes)
	got := rebuildAll(w, lines(sentFirst, started, runBegins, firstDone, someText, sentSecond), map[int64]string{1: "first", 2: "second"}, &keptMessages{})
	if got.isDoubtful || w.Status().State != workers.WorkerStateRunning || w.streamPreview.content != "so far" {
		t.Fatalf("doubtful %v, status %+v, text %q", got.isDoubtful, w.Status(), w.streamPreview.content)
	}
	if len(w.unanswered) != 1 || w.unanswered[0].request.CopyID != 2 {
		t.Fatalf("unanswered = %+v", w.unanswered)
	}
	if want := map[int64][]workers.CopyOutcome{1: {workers.CopyWritten}}; !reflect.DeepEqual(outcomes, want) {
		t.Fatalf("copies = %v, want %v", outcomes, want)
	}
}

func TestRebuildGuessesNothing(t *testing.T) {
	gap := lines(sentFirst, started, runBegins, someText)
	gap[3].Number++
	for _, tc := range []struct {
		name   string
		lines  []recordedLine
		copies map[int64]string
	}{
		{"a line is missing", gap, map[int64]string{1: "first"}},
		{"a command it does not know", lines(sentFirst, `> {"id":"req-AAAA-9","type":"dance"}`), map[int64]string{1: "first"}},
		{"a broken line", lines(sentFirst, `< {"type":`), map[int64]string{1: "first"}},
		{"lines of another session", lines(`> {"id":"req-AAAA-1","type":"switch_session","sessionPath":"/other.jsonl"}`), map[int64]string{1: "first"}},
		// The session was deleted and one of the same name counts from 1 again.
		{"the number now belongs to another message", lines(sentFirst, started, runBegins, someText), map[int64]string{1: "of the new session"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			outcomes := map[int64][]workers.CopyOutcome{}
			w := newRebuildWorker(outcomes)
			got := rebuildAll(w, tc.lines, tc.copies, &keptMessages{})
			if !got.isDoubtful || w.Status().State != workers.WorkerStateRunning || w.streamPreview.content != "" || len(w.unanswered) != 0 {
				t.Fatalf("doubtful %v, status %+v, text %q, unanswered %v", got.isDoubtful, w.Status(), w.streamPreview.content, w.unanswered)
			}
			if want := map[int64][]workers.CopyOutcome{1: {workers.CopyUnsure}}; !reflect.DeepEqual(outcomes, want) {
				t.Fatalf("copies = %v, want %v", outcomes, want)
			}
		})
	}
}

func TestRebuildTakesOnlyIDsOfThisPi(t *testing.T) {
	outcomes := map[int64][]workers.CopyOutcome{}
	w := newRebuildWorker(outcomes)
	// The same number, sent to another pi.
	foreign := `< {"type":"response","id":"req-BBBB-3-copy-1","command":"prompt","success":true,"data":{"disposition":"handled"}}`
	rebuildAll(w, lines(sentFirst, foreign), map[int64]string{1: "first"}, &keptMessages{})
	if len(w.unanswered) != 1 || len(outcomes) != 0 {
		t.Fatalf("unanswered = %v, copies = %v", w.unanswered, outcomes)
	}
}

func TestAMessageWithoutACopyIsNotSentAgain(t *testing.T) {
	w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
	var mu sync.Mutex
	var sentAgain []string
	w.stdin = fakePiStdin{Writer: callbackWriter(func(b []byte) (int, error) {
		var cmd struct{ ID, Type, Message string }
		_ = json.Unmarshal(b, &cmd)
		data := `null`
		if cmd.Type == "clear_queue" {
			data = `{"steering":["no number"]}`
		}
		if cmd.Type == "prompt" {
			mu.Lock()
			sentAgain = append(sentAgain, cmd.Message)
			mu.Unlock()
		}
		go w.handleRPCLine(`{"type":"response","id":"` + cmd.ID + `","command":"` + cmd.Type + `","success":true,"data":` + data + `}`)
		return len(b), nil
	})}
	keeper := &keptMessages{}
	rebuildAll(w, lines(
		sentFirst, started, runBegins, sentSecond,
		`> {"id":"req-AAAA-5-stop","type":"clear_queue"}`,
		`> {"id":"req-AAAA-6","type":"abort"}`,
		`> {"id":"req-AAAA-7","type":"prompt","message":"no number","streamingBehavior":"steer"}`,
	), map[int64]string{2: "second"}, keeper)
	// The stopped one has been queued after all, so it is taken out with the newer one.
	w.handleRPCLine(`{"type":"response","id":"req-AAAA-4-copy-2","command":"prompt","success":true,"data":{"disposition":"queued"}}`)
	eventually(t, func() bool {
		keeper.mu.Lock()
		defer keeper.mu.Unlock()
		return reflect.DeepEqual(keeper.kept, []string{"no number"}) && reflect.DeepEqual(keeper.unsure, []string{"second"})
	})
	mu.Lock()
	defer mu.Unlock()
	if len(sentAgain) != 0 {
		t.Fatalf("sent again: %v", sentAgain)
	}
}

// endOfStop is told by a Stop what it has taken back, after everything else.
type endOfStop struct {
	keptMessages
	reached chan struct{}
}

func (k *endOfStop) Keep(requests []chat.Request) {
	k.keptMessages.Keep(requests)
	close(k.reached)
}

func TestAStopCutInTheMiddleLosesNoMessage(t *testing.T) {
	queued := `< {"type":"response","id":"req-AAAA-4-copy-2","command":"prompt","success":true,"data":{"disposition":"queued"}}`
	stop := []string{
		sentFirst, started, runBegins, firstDone, someText, sentSecond,
		`< {"type":"queue_update","steering":["second"]}`, queued,
		`> {"id":"req-AAAA-5-stop","type":"clear_queue"}`,
		`< {"type":"queue_update","steering":[]}`,
		`< {"type":"response","id":"req-AAAA-5-stop","command":"clear_queue","success":true,"data":{"steering":["second"],"followUp":[]}}`,
		`> {"id":"req-AAAA-6","type":"abort"}`,
		`< {"type":"agent_settled"}`,
	}
	for cut := 11; cut <= len(stop); cut++ {
		// The bubble ends only when all goroutines have.
		synctest.Test(t, func(t *testing.T) {
			outcomes := map[int64][]workers.CopyOutcome{}
			w := newRebuildWorker(outcomes)
			w.stdin = fakePiStdin{Writer: callbackWriter(func(b []byte) (int, error) {
				var cmd struct{ ID, Type string }
				_ = json.Unmarshal(b, &cmd)
				go w.handleRPCLine(`{"type":"response","id":"` + cmd.ID + `","command":"` + cmd.Type + `","success":true}`)
				return len(b), nil
			})}
			keeper := &endOfStop{reached: make(chan struct{})}
			rebuildAll(w, lines(stop[:cut]...), map[int64]string{2: "second"}, keeper)
			if !strings.Contains(strings.Join(stop[:cut], ""), `"type":"abort"`) {
				<-keeper.reached // it goes on with the abort that is missing
			}
			if want := map[int64][]workers.CopyOutcome{2: {workers.CopyLost}}; !maps.EqualFunc(outcomes, want, func(a, b []workers.CopyOutcome) bool { return reflect.DeepEqual(a, b) }) {
				t.Fatalf("cut after %d lines: copies = %v, want %v", cut, outcomes, want)
			}
		})
	}
}

func eventually(t *testing.T, isTrue func() bool) {
	t.Helper()
	for range 1000 {
		if isTrue() {
			return
		}
		time.Sleep(5 * time.Millisecond)
	}
	t.Fatal("timed out")
}

func TestAMessageThatWasJustBeingWrittenComesBackOnce(t *testing.T) {
	outcomes := map[int64][]workers.CopyOutcome{}
	w := newRebuildWorker(outcomes)
	rebuildAll(w, lines(sentFirst, started, runBegins, firstDone, someText), map[int64]string{1: "first", 2: "second"}, &keptMessages{})
	if want := map[int64][]workers.CopyOutcome{1: {workers.CopyWritten}, 2: {workers.CopyLost}}; !reflect.DeepEqual(outcomes, want) {
		t.Fatalf("copies = %v, want %v", outcomes, want)
	}
	if len(w.unanswered) != 0 {
		t.Fatalf("shown as sent too: %+v", w.unanswered[0].request)
	}
}

// The recordings are of made-up sessions with pi 1.11.
func TestRebuildAtEveryLineOfARecording(t *testing.T) {
	withAbortAckTimeout(t, 50*time.Millisecond)
	files, err := filepath.Glob("testdata/rebuild/*.txt")
	if err != nil || len(files) == 0 {
		t.Fatalf("no recordings: %v", err)
	}
	for _, name := range files {
		t.Run(strings.TrimSuffix(filepath.Base(name), ".txt"), func(t *testing.T) {
			content, err := os.ReadFile(name)
			if err != nil {
				t.Fatal(err)
			}
			recorded := lines(strings.Split(strings.TrimSpace(string(content)), "\n")...)
			for cut := 1; cut <= len(recorded); cut++ {
				checkCut(t, recorded, cut)
			}
		})
	}
}

// checkCut rebuilds after `cut` lines and lets pi go on with the rest.
func checkCut(t *testing.T, recorded []recordedLine, cut int) {
	t.Helper()
	copies := map[int64]string{}
	for _, line := range recorded[:min(cut+1, len(recorded))] {
		var cmd struct{ ID, Message string }
		_ = json.Unmarshal([]byte(line.Line), &cmd)
		if match := copyIDPattern.FindStringSubmatch(cmd.ID); line.ToPi && match != nil {
			id, _ := strconv.ParseInt(match[1], 10, 64)
			copies[id] = cmd.Message
		}
	}
	var mu sync.Mutex
	outcomes := map[int64][]workers.CopyOutcome{}
	w := newRebuildWorker(nil)
	w.copySink = func(outcome workers.CopyOutcome, ids []int64) {
		mu.Lock()
		defer mu.Unlock()
		for _, id := range ids {
			outcomes[id] = append(outcomes[id], outcome)
		}
	}
	w.stdin = fakePiStdin{Writer: callbackWriter(func(b []byte) (int, error) {
		var cmd struct{ ID, Type string }
		_ = json.Unmarshal(b, &cmd)
		if cmd.Type == "prompt" {
			t.Errorf("cut %d: sent again: %s", cut, b)
		}
		go w.handleRPCLine(`{"type":"response","id":"` + cmd.ID + `","command":"` + cmd.Type + `","success":true}`)
		return len(b), nil
	})}
	keeper := &keptMessages{}
	open := rebuildAll(w, recorded[:cut], copies, keeper)
	if open.isDoubtful {
		t.Fatalf("cut %d: doubtful", cut)
	}
	if open.bash != nil {
		go open.bash(context.Background())
	}
	if open.compaction != nil {
		go open.compaction(context.Background())
	}
	for _, line := range recorded[cut:] {
		if !line.ToPi {
			w.handleRPCLine(line.Line)
		}
	}
	isSettled := func() bool {
		keeper.mu.Lock()
		defer keeper.mu.Unlock()
		mu.Lock()
		defer mu.Unlock()
		// An abort alone leaves what is queued in pi, for the next message.
		waiting := w.Status().Steering
		for id, message := range copies {
			if len(outcomes[id]) == 0 && !slices.Contains(waiting, message) && !slices.Contains(keeper.kept, message) && !slices.Contains(keeper.unsure, message) {
				return false
			}
		}
		return w.Status().State == workers.WorkerStateIdle && len(w.Status().Bash) == 0
	}
	for range 1000 {
		if isSettled() {
			break
		}
		time.Sleep(2 * time.Millisecond)
	}
	if !isSettled() {
		t.Fatalf("cut %d: status %+v, copies %v, outcomes %v, kept %v, unsure %v", cut, w.Status(), copies, outcomes, keeper.kept, keeper.unsure)
	}
	mu.Lock()
	defer mu.Unlock()
	for id, got := range outcomes {
		if slices.Contains(got, workers.CopyLost) && (len(got) > 1 || slices.Contains(keeper.kept, copies[id])) {
			t.Fatalf("cut %d: message %q comes back and is settled too: %v", cut, copies[id], got)
		}
	}
}

func TestADoubtfulRebuildAsksPiWhetherItIsBusy(t *testing.T) {
	for _, tc := range []struct {
		name, state string
		want        workers.State
	}{
		{"it has finished", `{"isStreaming":false,"isCompacting":false}`, workers.WorkerStateIdle},
		{"it responds", `{"isStreaming":true,"isCompacting":false}`, workers.WorkerStateRunning},
		{"it does not say", `{}`, workers.WorkerStateRunning},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
			answered := make(chan struct{})
			w.stdin = fakePiStdin{Writer: callbackWriter(func(b []byte) (int, error) {
				var cmd struct{ ID string }
				_ = json.Unmarshal(b, &cmd)
				go func() {
					w.lastActive.Store(0) // the answer took long
					w.handleRPCLine(`{"type":"response","id":"` + cmd.ID + `","command":"get_state","success":true,"data":` + tc.state + `}`)
					close(answered)
				}()
				return len(b), nil
			})}
			rebuildAll(w, lines(`> {"id":"req-AAAA-9","type":"dance"}`), nil, &keptMessages{})
			<-answered
			if tc.want == workers.WorkerStateRunning {
				time.Sleep(50 * time.Millisecond)
			}
			eventually(t, func() bool { return w.Status().State == tc.want })
			if tc.want == workers.WorkerStateIdle && w.lastActive.Load() == 0 {
				t.Fatal("idle, but the time until it is closed has not started again")
			}
			w.handleRPCLine(`{"type":"agent_settled"}`)
			eventually(t, func() bool { return w.Status().State == workers.WorkerStateIdle })
		})
	}
}

func TestARebuiltRunHasNoSource(t *testing.T) {
	w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
	w.cmd = &exec.Cmd{Process: &os.Process{Pid: 7}}
	rebuildAll(w, lines(sentFirst, started, runBegins, firstDone), map[int64]string{1: "first"}, &keptMessages{})
	w.mu.Lock()
	w.noteSourceLocked("website:x", false)
	w.mu.Unlock()
	if run, ok := w.RunSource(); ok {
		t.Fatalf("source = %+v", run)
	}
}

func TestRebuildNoticesLinesMissingAtEitherEnd(t *testing.T) {
	all := lines(sentFirst, started, runBegins, sentSecond)
	first, last := all[0].Number, all[len(all)-1].Number
	for name, left := range map[string][]recordedLine{"front": all[1:], "end": all[:3], "all": nil} {
		t.Run(name, func(t *testing.T) {
			outcomes := map[int64][]workers.CopyOutcome{}
			w := newRebuildWorker(outcomes)
			got := w.rebuildFrom(left, first, last, map[int64]string{1: "first", 2: "second"}, &keptMessages{})
			want := map[int64][]workers.CopyOutcome{1: {workers.CopyUnsure}, 2: {workers.CopyUnsure}}
			if !got.isDoubtful || !reflect.DeepEqual(outcomes, want) {
				t.Fatalf("doubtful %v, copies = %v, want %v", got.isDoubtful, outcomes, want)
			}
		})
	}
}

// answerAs lets pi answer each command with the data for its type.
func answerAs(w *piRPCWorker, data func(command string) string) {
	w.stdin = fakePiStdin{Writer: callbackWriter(func(b []byte) (int, error) {
		var cmd struct{ ID, Type string }
		_ = json.Unmarshal(b, &cmd)
		go w.handleRPCLine(`{"type":"response","id":"` + cmd.ID + `","command":"` + cmd.Type + `","success":true,"data":` + data(cmd.Type) + `}`)
		return len(b), nil
	})}
}

func TestRebuildNoticesUnknownLinesFromPi(t *testing.T) {
	for name, line := range map[string]string{
		"an error of another shape":      `{"type":"response","id":"req-AAAA-4-copy-2","command":"prompt","success":false,"error":{"message":"x"}}`,
		"a success of another shape":     `{"type":"response","id":"req-AAAA-4-copy-2","command":"prompt","success":"yes"}`,
		"an answer without success":      `{"type":"response","id":"req-AAAA-4-copy-2","command":"prompt"}`,
		"an unknown disposition":         `{"type":"response","id":"req-AAAA-4-copy-2","command":"prompt","success":true,"data":{"disposition":"later"}}`,
		"an answer to nobody knows what": `{"type":"response","command":"parse","success":false,"error":"x"}`,
		"a new type":                     `{"type":"something_new"}`,
		"null":                           `null`,
		"a text event of another shape":  `{"type":"message_update","assistantMessageEvent":"x"}`,
		"a new text event":               `{"type":"message_update","assistantMessageEvent":{"type":"text_patch"}}`,
		"text without its text":          `{"type":"message_update","assistantMessageEvent":{"type":"text_delta"}}`,
		"a queue of another shape":       `{"type":"queue_update","steering":[{"text":"a"}]}`,
		"a queue without its list":       `{"type":"queue_update"}`,
		"a new request of an extension":  `{"type":"extension_ui_request","method":"dance"}`,
	} {
		t.Run(name, func(t *testing.T) {
			outcomes := map[int64][]workers.CopyOutcome{}
			w := newRebuildWorker(outcomes)
			done := make(chan rebuilt, 1)
			go func() {
				done <- rebuildAll(w, lines(sentFirst, started, runBegins, sentSecond, "< "+line), map[int64]string{1: "first", 2: "second"}, &keptMessages{})
			}()
			select {
			case got := <-done:
				want := map[int64][]workers.CopyOutcome{1: {workers.CopyUnsure}, 2: {workers.CopyUnsure}}
				if !got.isDoubtful || !reflect.DeepEqual(outcomes, want) {
					t.Fatalf("doubtful %v, copies = %v, want %v", got.isDoubtful, outcomes, want)
				}
			case <-time.After(5 * time.Second):
				t.Fatal("it hangs")
			}
		})
	}
}

func TestADoubtfulRebuildShowsNoTextWithoutItsBeginning(t *testing.T) {
	const delta = `{"type":"message_update","assistantMessageEvent":{"type":"text_delta","delta":" and the rest"}}`
	for _, tc := range []struct{ name, next, want string }{
		{"the next text", `{"type":"message_update","assistantMessageEvent":{"type":"text_start"}}`, " and the rest"},
		{"the next message", `{"type":"message_end","message":{"role":"assistant"}}`, " and the rest"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
			var shown []StreamPreview
			w.streamSink = func(preview StreamPreview) { shown = append(shown, preview) }
			rebuildAll(w, lines(sentFirst, started, runBegins, someText, `> {"id":"req-AAAA-9","type":"dance"}`), map[int64]string{1: "first"}, &keptMessages{})
			w.handleRPCLine(delta)
			if len(shown) != 0 {
				t.Fatalf("shown = %+v", shown)
			}
			w.handleRPCLine(tc.next)
			w.handleRPCLine(delta)
			if len(shown) != 1 || shown[0].Content != tc.want {
				t.Fatalf("shown = %+v, want %q", shown, tc.want)
			}
		})
	}
	w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
	var shown []StreamPreview
	w.streamSink = func(preview StreamPreview) { shown = append(shown, preview) }
	rebuildAll(w, lines(sentFirst, `> {"id":"req-AAAA-9","type":"dance"}`), map[int64]string{1: "first"}, &keptMessages{})
	w.handleRPCLine(`{"type":"message_update","assistantMessageEvent":{"type":"text_end","content":"all of it"}}`)
	if want := []StreamPreview{{Content: "all of it", Done: true}}; !reflect.DeepEqual(shown, want) {
		t.Fatalf("at its end: %+v, want %+v", shown, want)
	}
}

func TestStopAfterADoubtfulRebuildShowsNoMessageTwice(t *testing.T) {
	w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
	answerAs(w, func(command string) string {
		switch command {
		case "get_state":
			return `{"isStreaming":true,"isCompacting":false}`
		case "clear_queue":
			return `{"steering":["second","second","from an extension"],"followUp":[]}`
		}
		return "null"
	})
	keeper := &keptMessages{}
	rebuildAll(w, lines(sentFirst, started, runBegins, sentSecond, `> {"id":"req-AAAA-9","type":"dance"}`), map[int64]string{1: "first", 2: "second"}, keeper)
	// The same text again, sent by this pi-web.
	w.mu.Lock()
	w.steersSent = append(w.steersSent, chat.Request{Message: "second", CopyID: 3})
	w.mu.Unlock()
	w.TakeSteers()(keeper)
	if want := []string{"second", "from an extension"}; !reflect.DeepEqual(keeper.kept, want) {
		t.Fatalf("kept = %q, want %q", keeper.kept, want)
	}
}

func TestADoubtfulRebuildWaitsForAShellCommand(t *testing.T) {
	const (
		command = `> {"id":"req-AAAA-5","type":"bash","command":"sleep 9999"}`
		unknown = `> {"id":"req-AAAA-6","type":"dance"}`
		over    = `< {"type":"response","id":"req-AAAA-5","command":"bash","success":true,"data":{"output":"","exitCode":0}}`
	)
	for _, tc := range []struct {
		name  string
		lines []recordedLine
		runs  bool
	}{
		{"it runs", lines(command, unknown), true},
		{"it began after the unknown line", lines(unknown, command), true},
		{"its answer came after the unknown line", lines(command, unknown, over), false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
			answerAs(w, func(string) string { return `{"isStreaming":false,"isCompacting":false}` })
			got := rebuildAll(w, tc.lines, nil, &keptMessages{})
			isAsked := func() bool {
				w.mu.Lock()
				defer w.mu.Unlock()
				return w.status.State == workers.WorkerStateIdle
			}
			eventually(t, isAsked)
			if !got.isDoubtful || (got.bash != nil) != tc.runs || w.Status().BashOnly != tc.runs {
				t.Fatalf("doubtful %v, waits %v, status %+v", got.isDoubtful, got.bash != nil, w.Status())
			}
			if !tc.runs {
				return
			}
			done := make(chan workers.BashCommand, 1)
			go func() { done <- got.bash(context.Background()) }()
			w.handleRPCLine(over[2:])
			if outcome := <-done; outcome.State != workers.BashDone || outcome.Command != "sleep 9999" {
				t.Fatalf("outcome = %+v", outcome)
			}
			if state := w.Status().State; state != workers.WorkerStateIdle {
				t.Fatalf("state afterwards = %s", state)
			}
		})
	}
}

func TestADoubtfulRebuildWaitsForACompaction(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		w := newRebuildWorker(map[int64][]workers.CopyOutcome{})
		var asked atomic.Int32
		answerAs(w, func(string) string {
			isCompacting := strconv.FormatBool(asked.Add(1) < 3)
			return `{"isStreaming":false,"isCompacting":` + isCompacting + `}`
		})
		rebuildAll(w, lines(`> {"id":"req-AAAA-9","type":"dance"}`), nil, &keptMessages{})
		time.Sleep(compactingInterval / 2)
		if state := w.Status().State; state != workers.WorkerStateRunning {
			t.Fatalf("while it compacts: %s", state)
		}
		time.Sleep(3 * compactingInterval)
		if state := w.Status().State; state != workers.WorkerStateIdle {
			t.Fatalf("afterwards: %s", state)
		}
	})
}

func TestAStopWithoutItsListLeavesNoMessageWithoutAnOutcome(t *testing.T) {
	for _, data := range []string{``, `,"data":{"followUp":[]}`} {
		outcomes := map[int64][]workers.CopyOutcome{}
		w := newRebuildWorker(outcomes)
		got := rebuildAll(w, lines(
			sentFirst, started, runBegins, firstDone, sentSecond,
			`< {"type":"queue_update","steering":["second"]}`,
			`< {"type":"response","id":"req-AAAA-4-copy-2","command":"prompt","success":true,"data":{"disposition":"queued"}}`,
			`> {"id":"req-AAAA-5-stop","type":"clear_queue"}`,
			`< {"type":"response","id":"req-AAAA-5-stop","command":"clear_queue","success":true`+data+`}`,
		), map[int64]string{2: "second"}, &keptMessages{})
		if want := map[int64][]workers.CopyOutcome{2: {workers.CopyUnsure}}; !got.isDoubtful || !reflect.DeepEqual(outcomes, want) {
			t.Errorf("answer with %q: doubtful %v, copies = %v, want %v", data, got.isDoubtful, outcomes, want)
		}
	}
}
