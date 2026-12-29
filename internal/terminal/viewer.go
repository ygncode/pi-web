package terminal

import (
	"encoding/json"
	"time"
)

const (
	// Output is sent in pieces of this size, and no more than sendWindow is
	// under way: a page that cannot keep up skips output instead of falling
	// further behind, and Ctrl+C shows its effect at once.
	sendChunk  = 32 << 10
	sendWindow = 512 << 10
)

// viewer is one page that shows a terminal.
type viewer struct {
	terminal *Terminal
	// id names the page, so that a reconnect replaces its lost connection.
	id     string
	cancel func()
	woken  chan struct{}

	// Guarded by terminal.mu.
	cols, rows  int
	typed       time.Time
	position    int64 // the next byte of the history to send
	replaying   bool
	replayUntil int64
	sent, acked int64
	sizeChanged bool
}

// message is what the server tells a page besides output.
type message struct {
	Type   string `json:"type"`
	Cols   int    `json:"cols,omitempty"`
	Rows   int    `json:"rows,omitempty"`
	Active bool   `json:"active,omitempty"`
	Code   int    `json:"code,omitempty"`
	// Stopped and Early: see Terminal.stopped and earlyExit.
	Stopped bool `json:"stopped,omitempty"`
	Early   bool `json:"early,omitempty"`
}

// frame is one WebSocket message: output, or a message as JSON.
type frame struct {
	output []byte
	text   []byte
}

func textFrame(m message) frame {
	text, _ := json.Marshal(m)
	return frame{text: text}
}

func (v *viewer) wake() {
	select {
	case v.woken <- struct{}{}:
	default:
	}
}

func (t *Terminal) attach(id string, cols, rows int, cancel func()) *viewer {
	v := &viewer{terminal: t, id: id, cancel: cancel, woken: make(chan struct{}, 1), position: -1}
	v.cols, v.rows = clampSize(cols, rows)
	t.mu.Lock()
	defer t.mu.Unlock()
	for old := range t.viewers {
		if old.id != id {
			continue
		}
		v.typed = old.typed
		if t.active == old {
			t.active = nil
		}
		delete(t.viewers, old)
		old.cancel()
	}
	t.viewers[v] = true
	v.sizeChanged = true
	if t.active == nil {
		t.activate(v)
	}
	v.wake()
	return v
}

func (t *Terminal) detach(v *viewer) {
	t.mu.Lock()
	defer t.mu.Unlock()
	delete(t.viewers, v)
	if t.active != v {
		return
	}
	t.active = nil
	var next *viewer
	for other := range t.viewers {
		if next == nil || other.typed.After(next.typed) {
			next = other
		}
	}
	if next != nil {
		t.activate(next)
	}
}

// activate gives the terminal the size of v. Call it with the lock held.
func (t *Terminal) activate(v *viewer) {
	if t.active == v && t.cols == v.cols && t.rows == v.rows {
		return
	}
	t.active = v
	if t.cols != v.cols || t.rows != v.rows {
		t.cols, t.rows = v.cols, v.rows
		_ = t.shell.Resize(v.cols, v.rows)
	}
	for other := range t.viewers {
		other.sizeChanged = true
	}
	t.wakeAll()
}

func (v *viewer) resize(cols, rows int) {
	t := v.terminal
	t.mu.Lock()
	defer t.mu.Unlock()
	v.cols, v.rows = clampSize(cols, rows)
	if t.active == v {
		t.activate(v)
	}
}

// claim makes this the page whose size counts.
func (v *viewer) claim() {
	t := v.terminal
	t.mu.Lock()
	defer t.mu.Unlock()
	if !t.viewers[v] {
		return
	}
	v.typed = time.Now()
	t.activate(v)
}

func (v *viewer) write(data []byte) {
	v.claim()
	select {
	case v.terminal.input <- data:
	default: // The program has not read for long; a real terminal drops it too.
	}
}

func (v *viewer) ack(bytes int64) {
	t := v.terminal
	t.mu.Lock()
	defer t.mu.Unlock()
	if bytes > 0 {
		v.acked = min(v.acked+bytes, v.sent)
		v.wake()
	}
}

// next returns what to send now. Nothing means wait until woken. After last
// the shell has ended and the page has everything.
func (v *viewer) next() (frames []frame, last bool) {
	t := v.terminal
	t.mu.Lock()
	defer t.mu.Unlock()
	h := &t.history

	if v.sizeChanged {
		v.sizeChanged = false
		frames = append(frames, textFrame(message{Type: "size", Cols: t.cols, Rows: t.rows, Active: t.active == v}))
	}
	if v.position < h.start { // new, or too slow
		v.position, v.replaying, v.replayUntil = h.start, true, h.end()
		frames = append(frames, textFrame(message{Type: "replay"}))
		if prelude := h.prelude(); len(prelude) > 0 {
			frames = append(frames, v.output(prelude))
		}
	}
	if v.position < h.end() && v.sent-v.acked < sendWindow {
		from := v.position - h.start
		piece := h.data[from:min(from+sendChunk, int64(len(h.data)))]
		v.position += int64(len(piece))
		frames = append(frames, v.output(append([]byte(nil), piece...)))
	}
	if v.replaying && v.position >= v.replayUntil {
		v.replaying = false
		frames = append(frames, textFrame(message{Type: "live"}))
	}
	if t.exited && v.position == h.end() {
		frames = append(frames, textFrame(message{Type: "exit", Code: t.code, Stopped: t.stopped,
			Early: !t.stopped && t.code != 0 && t.ended.Sub(t.Started) < earlyExit}))
		return frames, true
	}
	return frames, false
}

func (v *viewer) output(data []byte) frame {
	v.sent += int64(len(data))
	return frame{output: data}
}
