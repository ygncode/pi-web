package rpc

import (
	"encoding/json"
	"reflect"
	"slices"
	"strconv"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

type recordingKeeper struct {
	mu      sync.Mutex
	kept    []chat.Request
	unsure  []chat.Request
	settled []bool
}

func (k *recordingKeeper) Keep(requests []chat.Request) {
	k.mu.Lock()
	defer k.mu.Unlock()
	k.kept = append(k.kept, requests...)
}

func (k *recordingKeeper) KeepUnsure(request chat.Request) func(bool) {
	k.mu.Lock()
	defer k.mu.Unlock()
	k.unsure = append(k.unsure, request)
	return func(arrived bool) {
		k.mu.Lock()
		defer k.mu.Unlock()
		k.settled = append(k.settled, arrived)
	}
}

// slowPi prepares the message "late" until ready is closed, like an input hook.
type slowPi struct {
	mu    sync.Mutex
	given []string
	queue []string
	ready chan struct{}
	// disposition of "late"; all others are started, or queued during a run.
	disposition string
	running     bool
	// changed is what the hook makes of "late"; isUsed: pi uses it before it answers a clear.
	changed string
	isUsed  bool
}

func (p *slowPi) got() []string {
	p.mu.Lock()
	defer p.mu.Unlock()
	return slices.Clone(p.given)
}

func (p *slowPi) tellQueue(w *piRPCWorker) {
	list, _ := json.Marshal(append([]string{}, p.queue...))
	w.handleRPCLine(`{"type":"queue_update","steering":` + string(list) + `,"followUp":[]}`)
}

func (p *slowPi) worker() *piRPCWorker {
	w := &piRPCWorker{status: workers.WorkerStatus{State: workers.WorkerStateRunning}, pending: make(map[string]chan response)}
	w.stdin = nopWriteCloser{w: callbackWriter(func(line []byte) (int, error) {
		var request struct{ ID, Type, Message string }
		if err := json.Unmarshal(line, &request); err != nil {
			return 0, err
		}
		p.mu.Lock()
		p.given = append(p.given, request.Type+" "+request.Message)
		p.mu.Unlock()
		go func() {
			if request.Message == "late" {
				<-p.ready
			}
			p.mu.Lock()
			defer p.mu.Unlock()
			data := `{}`
			switch request.Type {
			case "prompt":
				disposition := "started"
				if request.Message == "late" {
					disposition = p.disposition
				} else if p.running {
					disposition = "queued"
				}
				if disposition == "queued" {
					text := request.Message
					if text == "late" && p.changed != "" {
						text = p.changed
					}
					p.queue = append(p.queue, text)
					p.tellQueue(w)
				} else {
					p.running = true
				}
				data = `{"disposition":"` + disposition + `"}`
			case "clear_queue":
				if p.isUsed {
					p.queue = slices.DeleteFunc(p.queue, func(text string) bool { return text == p.changed })
				}
				list, _ := json.Marshal(append([]string{}, p.queue...))
				p.queue = nil
				p.tellQueue(w)
				data = `{"steering":` + string(list) + `,"followUp":[]}`
			case "abort":
				p.running = false
			}
			w.handleRPCLine(`{"id":"` + request.ID + `","type":"response","command":"` + request.Type + `","success":true,"data":` + data + `}`)
		}()
		return len(line), nil
	})}
	return w
}

func TestStopFindsAMessagePiWasStillPreparing(t *testing.T) {
	late := chat.Request{Message: "late", Images: []chat.Image{{Type: "image", Data: "aW1n", MimeType: "image/png"}}}
	for _, tc := range []struct {
		name, disposition string
		isSlow            bool // slower than a Stop waits
		wantKept          []chat.Request
		wantSettled       []bool
		wantGiven         []string
	}{
		{"queued", "queued", false, []chat.Request{late}, nil,
			[]string{"prompt late", "clear_queue ", "clear_queue ", "prompt newer"}},
		{"started", "started", false, nil, nil,
			[]string{"prompt late", "clear_queue ", "abort ", "prompt newer"}},
		{"queued long after, newer response goes on", "queued", true, nil, []bool{false},
			[]string{"prompt late", "clear_queue ", "prompt newer", "clear_queue "}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			defer func(wait time.Duration) { lateSteersWait = wait }(lateSteersWait)
			lateSteersWait = 5 * time.Second
			if tc.isSlow {
				lateSteersWait = time.Millisecond
			}
			pi := &slowPi{ready: make(chan struct{}), disposition: tc.disposition}
			w := pi.worker()
			keeper := &recordingKeeper{}
			ended := make(chan error, 2)
			go func() { ended <- w.Prompt(t.Context(), late) }()
			waitUntil(t, func() bool { return len(pi.got()) == 1 })
			collect := w.TakeSteers()
			collected := make(chan struct{})
			go func() { collect(keeper); close(collected) }()
			go func() { ended <- w.Prompt(t.Context(), chat.Request{Message: "newer"}) }()
			if tc.isSlow {
				<-collected
				waitUntil(t, func() bool { return len(pi.got()) == 3 })
			}
			close(pi.ready)
			<-collected
			for range 2 {
				if err := <-ended; err != nil {
					t.Fatal(err)
				}
			}
			waitUntil(t, func() bool {
				keeper.mu.Lock()
				defer keeper.mu.Unlock()
				return len(keeper.settled) == len(tc.wantSettled) && len(pi.got()) == len(tc.wantGiven)
			})
			keeper.mu.Lock()
			defer keeper.mu.Unlock()
			if len(keeper.kept) != len(tc.wantKept) || len(keeper.kept) > 0 && !reflect.DeepEqual(keeper.kept, tc.wantKept) {
				t.Errorf("kept %#v, want %#v", keeper.kept, tc.wantKept)
			}
			if tc.isSlow && !reflect.DeepEqual(keeper.unsure, []chat.Request{late}) {
				t.Errorf("unsure %#v", keeper.unsure)
			}
			if !slices.Equal(keeper.settled, tc.wantSettled) {
				t.Errorf("settled %v, want %v", keeper.settled, tc.wantSettled)
			}
			if got := pi.got(); !slices.Equal(got, tc.wantGiven) {
				t.Errorf("pi was given %q, want %q", got, tc.wantGiven)
			}
		})
	}
}

// An input hook, a template or a skill makes another text of the message.
func TestAStoppedMessageWithAChangedTextIsNotSentAgain(t *testing.T) {
	defer func(wait time.Duration) { lateSteersWait = wait }(lateSteersWait)
	for _, tc := range []struct {
		name        string
		isUsed      bool
		foreign     string // in pi's queue, from an extension
		wantSettled []bool
		wantKept    []chat.Request
	}{
		{name: "still in the queue", wantSettled: []bool{false}},
		{name: "used before the queue was cleared", isUsed: true},
		{name: "beside one of an extension", foreign: "from an extension", wantSettled: []bool{false},
			wantKept: []chat.Request{{Message: "from an extension"}}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			lateSteersWait = time.Millisecond
			image := []chat.Image{{Type: "image", Data: "aW1n", MimeType: "image/png"}}
			pi := &slowPi{ready: make(chan struct{}), disposition: "queued", changed: "late (changed)", isUsed: tc.isUsed}
			w := pi.worker()
			keeper := &recordingKeeper{}
			ended := make(chan error, 3)
			go func() { ended <- w.Prompt(t.Context(), chat.Request{Message: "late"}) }()
			waitUntil(t, func() bool { return len(pi.got()) == 1 })
			w.TakeSteers()(keeper)
			for _, request := range []chat.Request{{Message: "newer"}, {Message: "steer", Images: image}} {
				if err := w.Prompt(t.Context(), request); err != nil {
					t.Fatal(err)
				}
			}
			if tc.foreign != "" {
				pi.mu.Lock()
				pi.queue = append(pi.queue, tc.foreign)
				pi.tellQueue(w)
				pi.mu.Unlock()
			}
			close(pi.ready)
			if err := <-ended; err != nil {
				t.Fatal(err)
			}
			want := []string{"prompt late", "clear_queue ", "prompt newer", "prompt steer", "clear_queue ", "prompt steer"}
			waitUntil(t, func() bool {
				w.mu.Lock()
				isDone := w.promptHolds == 0
				w.mu.Unlock()
				return isDone && len(pi.got()) >= len(want)
			})
			if got := pi.got(); !slices.Equal(got, want) {
				t.Errorf("pi was given %q, want %q", got, want)
			}
			keeper.mu.Lock()
			defer keeper.mu.Unlock()
			if !slices.Equal(keeper.settled, tc.wantSettled) {
				t.Errorf("settled %v, want %v", keeper.settled, tc.wantSettled)
			}
			if len(keeper.kept) != len(tc.wantKept) || len(keeper.kept) > 0 && !reflect.DeepEqual(keeper.kept, tc.wantKept) {
				t.Errorf("kept %#v, want %#v", keeper.kept, tc.wantKept)
			}
		})
	}
}

// pi can queue two messages before it answers the first, and the update can come late.
func TestStopGivesBackEachWaitingMessageOnce(t *testing.T) {
	const updateOne, updateBoth = `{"type":"queue_update","steering":["one"]}`, `{"type":"queue_update","steering":["one","two"]}`
	answer := func(id string) string {
		return `{"id":"` + id + `","type":"response","command":"prompt","success":true,"data":{"disposition":"queued"}}`
	}
	image := []chat.Image{{Type: "image", Data: "aW1n", MimeType: "image/png"}}
	want := []chat.Request{{Message: "one", Images: image}, {Message: "two"}}
	for name, lines := range map[string][]string{
		"update before each answer": {updateOne, answer("1"), updateBoth, answer("2")},
		"both updates first":        {updateOne, updateBoth, answer("1"), answer("2")},
		"updates after the answers": {answer("1"), updateOne, answer("2"), updateBoth},
		"no updates":                {answer("1"), answer("2")},
	} {
		t.Run(name, func(t *testing.T) {
			w := &piRPCWorker{pending: make(map[string]chan response), steersSent: slices.Clone(want)}
			for i, request := range want {
				w.unanswered = append(w.unanswered, &sentPrompt{id: strconv.Itoa(i + 1), request: request})
			}
			for _, line := range lines {
				w.handleRPCLine(line)
			}
			w.mu.Lock()
			defer w.mu.Unlock()
			if got := requestsOf(w.asSentLocked([]string{"one", "two"})); !reflect.DeepEqual(got, want) {
				t.Errorf("given back %#v, want %#v", got, want)
			}
		})
	}
}

func waitUntil(t *testing.T, done func() bool) {
	t.Helper()
	for end := time.Now().Add(5 * time.Second); !done(); time.Sleep(time.Millisecond) {
		if time.Now().After(end) {
			t.Fatal("timed out")
		}
	}
}
