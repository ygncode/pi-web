package remote

import (
	"context"
	"encoding/json"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"pi-web/internal/machines"
)

// topic passes on one /events stream while the website asks for it. Only a
// subscribed topic sends anything, and it stops by itself when no page confirms
// that it is still there.
type topic struct {
	name   string
	line   *line
	cancel context.CancelFunc

	mu           sync.Mutex
	text         textState
	lastAsk      time.Time
	asked        bool
	seenSince    bool
	stopped      bool // after stop nothing of this topic is sent
	sessionHello sessionHelloState

	// __all__ only: events held back and sent together, in order, at most
	// every allEventsInterval. While agents work, pi-web has one for every
	// session every second.
	held      []frame
	heldTimer *time.Timer
	lastSent  time.Time
}

// allEventsInterval is how long events of __all__ may wait to go out together.
var allEventsInterval = 5 * time.Second

// textState turns pi-web's chat-preview, which repeats the whole answer with
// every new word, into what is new since the last message.
type textState struct {
	sent    string // what the page has
	pending string // the newest content, not sent yet
	dirty   bool
	done    bool
	n       int
	started bool // a full was sent for the current answer
}

// sessionHelloState remembers the last session-index hello, which pi-web repeats
// every 25 s on a quiet __all__ stream. It must not reach the line unchanged.
type sessionHelloState struct {
	epoch string
	seq   uint64
	sent  bool
}

// subscribe starts a topic, or restarts it: every sub wants the full state
// again, for a page that has just opened.
func (l *line) subscribe(name string) {
	l.mu.Lock()
	old := l.topics[name]
	if old != nil {
		delete(l.topics, name)
		l.mu.Unlock()
		old.stop(true)
		l.mu.Lock()
	}
	if len(l.topics) >= maxTopics || l.closed {
		l.mu.Unlock()
		return
	}
	ctx, cancel := context.WithCancel(l.ctx)
	t := &topic{name: name, line: l, cancel: cancel, lastAsk: time.Now()}
	l.topics[name] = t
	// What the earlier subscription queued is this one's to send or to drop.
	for i := range l.outJSON {
		if old != nil && l.outJSON[i].topic == old {
			l.outJSON[i].topic = t
		}
	}
	l.mu.Unlock()

	l.workers.Go(func() { t.watch(ctx) })
	l.workers.Go(func() {
		if ctx.Err() == nil && l.enrolled() {
			l.machine.FollowEvents(ctx, name, t.onEvent)
		}
	})
}

// stop ends the topic. What is not sent yet is dropped, because nobody watches
// any more, unless a new subscription takes over from this one.
func (t *topic) stop(replaced bool) {
	t.cancel()
	t.mu.Lock()
	if replaced {
		t.flushTextLocked()
		t.flushHeldLocked()
	}
	if t.heldTimer != nil {
		t.heldTimer.Stop()
	}
	t.held = nil
	t.stopped = true
	t.text = textState{}
	t.mu.Unlock()
	t.line.textMu.Lock()
	delete(t.line.textDirty, t)
	t.line.textMu.Unlock()
	if !replaced {
		t.line.dropQueued(t)
	}
}

// sendLocked queues a frame of this topic. For __all__ it holds it back if
// something went out less than allEventsInterval ago; nothing is dropped and
// the order stays. The caller holds t.mu.
func (t *topic) sendLocked(f frame) {
	if t.name != "__all__" {
		t.line.queueFor(t, f)
		return
	}
	if len(t.held) == 0 && time.Since(t.lastSent) >= allEventsInterval {
		t.lastSent = time.Now()
		t.line.queueFor(t, f)
		return
	}
	t.held = append(t.held, f)
	if t.heldTimer == nil {
		wait := allEventsInterval - time.Since(t.lastSent)
		if wait < 0 {
			wait = 0
		}
		t.heldTimer = time.AfterFunc(wait, func() {
			t.mu.Lock()
			defer t.mu.Unlock()
			t.heldTimer = nil
			t.flushHeldLocked()
		})
	}
}

// flushHeldLocked queues every held frame at once: they leave in one message.
func (t *topic) flushHeldLocked() {
	if len(t.held) == 0 {
		return
	}
	held := t.held
	t.held = nil
	t.lastSent = time.Now()
	t.line.holdWrites()
	defer t.line.releaseWrites()
	for _, f := range held {
		t.line.queueFor(t, f)
	}
}

// watch asks the pages every askInterval whether they are still there, and
// stops the topic when none answered within seenTimeout.
func (t *topic) watch(ctx context.Context) {
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
		t.mu.Lock()
		now := time.Now()
		pause := t.asked && !t.seenSince && now.Sub(t.lastAsk) > seenTimeout
		t.mu.Unlock()
		if pause {
			t.pause()
			return
		}
	}
}

// askNow reports whether the next message of this topic should carry ask.
// The caller holds t.mu.
func (t *topic) askNow() bool {
	now := time.Now()
	if now.Sub(t.lastAsk) < askInterval {
		return false
	}
	if t.asked && !t.seenSince {
		// Still waiting for the answer to the last ask.
		return false
	}
	t.lastAsk, t.asked, t.seenSince = now, true, false
	return true
}

func (t *topic) seen() {
	t.mu.Lock()
	t.seenSince = true
	t.mu.Unlock()
}

func (t *topic) pause() {
	l := t.line
	l.mu.Lock()
	current := l.topics[t.name] == t
	if current {
		delete(l.topics, t.name)
	}
	l.mu.Unlock()
	t.stop(false)
	// Otherwise a page has just asked for this topic again.
	if current {
		l.queue(frame{T: "paused", Topic: t.name})
	}
}

type chatPreview struct {
	Content string `json:"content"`
	Done    bool   `json:"done"`
}

func (t *topic) onEvent(event machines.Event) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.stopped {
		return
	}
	if event.Name == "chat-preview" {
		var preview chatPreview
		if json.Unmarshal([]byte(event.Data), &preview) != nil {
			return
		}
		t.text.pending, t.text.dirty = preview.Content, true
		if preview.Done {
			t.text.done = true
			t.flushTextLocked()
			return
		}
		t.line.textPending(t)
		return
	}
	if event.Name == "session-index" && t.repeatedHelloLocked(event.Data) {
		return
	}
	// Other events must not overtake the text that came before them.
	t.flushTextLocked()
	t.sendLocked(frame{T: "ev", Topic: t.name, Name: event.Name, Data: strPtr(event.Data), Ask: t.askNow()})
}

// repeatedHelloLocked reports whether data is a session-index hello that says
// nothing new.
func (t *topic) repeatedHelloLocked(data string) bool {
	var hello struct {
		Type  string `json:"type"`
		Epoch string `json:"epoch"`
		Seq   uint64 `json:"seq"`
	}
	if json.Unmarshal([]byte(data), &hello) != nil || hello.Type != "hello" {
		if json.Unmarshal([]byte(data), &hello) == nil && hello.Epoch != "" {
			// Any other session-index event moves the position on.
			t.sessionHello = sessionHelloState{epoch: hello.Epoch, seq: hello.Seq, sent: true}
		}
		return false
	}
	h := &t.sessionHello
	if h.sent && h.epoch == hello.Epoch && h.seq == hello.Seq {
		return true
	}
	*h = sessionHelloState{epoch: hello.Epoch, seq: hello.Seq, sent: true}
	return false
}

// flushTextLocked sends the text that came in since the last message. The
// caller holds t.mu.
func (t *topic) flushTextLocked() {
	if t.stopped {
		return
	}
	s := &t.text
	if !s.dirty {
		return
	}
	s.dirty = false
	full := !s.started || !strings.HasPrefix(s.pending, s.sent)
	rest := s.pending
	if !full {
		rest = s.pending[len(s.sent):]
	}
	for first := true; first || rest != ""; first = false {
		piece := rest
		if len(piece) > maxTextPiece {
			end := maxTextPiece
			for !utf8.RuneStart(piece[end]) {
				end--
			}
			piece = piece[:end]
		}
		rest = rest[len(piece):]
		f := frame{T: "text", Topic: t.name, Done: s.done && rest == "", Ask: rest == "" && t.askNow()}
		if full && first {
			s.n = 0
			f.Full = strPtr(piece)
		} else {
			s.n++
			f.Add = strPtr(piece)
		}
		f.N = intPtr(s.n)
		t.line.queueFor(t, f)
	}
	s.started = true
	s.sent = s.pending
	if s.done {
		*s = textState{}
	}
}
