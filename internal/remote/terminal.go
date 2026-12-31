package remote

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

// Terminals over the line. The shells belong to internal/terminal; a view is
// one page that shows one. Output travels only to a view, and a view ends when
// its page is gone or stops confirming what it got.

const (
	terminalsPath      = "/api/terminals"
	terminalSocketPath = "/api/terminals/socket"
	maxTerminalViews   = 8
	maxOwner           = 100
	// maxViewInput is how many messages of a page may wait. They are taken at
	// once, so more means that something is wrong.
	maxViewInput = 256
	// All views together send this many messages a second, with bursts. What a
	// shell writes meanwhile leaves in one message. The website allows 50 a
	// second for everything a machine sends.
	terminalMessageRate  = 20
	terminalMessageBurst = 40
)

var (
	// terminalAckTimeout: a page confirms output once it is on screen.
	terminalAckTimeout = 45 * time.Second
	// terminalLineGrace is how long shells of the website outlive the line. A
	// sign-out cannot reach this computer without it.
	terminalLineGrace = 10 * time.Minute
	// terminalExpiryGrace lets a page whose sign-in was renewed say so.
	terminalExpiryGrace = time.Minute
)

// terminalRequest reports whether the website may send method to the list of
// terminals. It is not one of machines.ForwardedPath: a hub may not.
func (l *line) terminalRequest(f frame, path, method string) bool {
	switch method {
	case http.MethodGet, http.MethodPost, http.MethodDelete:
		return path == terminalsPath && l.mayUseTerminal(f)
	}
	return false
}

// mayUseTerminal also notes when the sign-in of f.Who ends.
func (l *line) mayUseTerminal(f frame) bool {
	if !l.terminal || f.Who == "" || len(f.Who) > maxOwner {
		return false
	}
	until := time.UnixMilli(f.Until)
	if !until.After(time.Now()) {
		return false
	}
	l.owners.until(f.Who, until)
	l.machine.NoteWebsiteSignIn(f.Who, until)
	return true
}

// terminalOwners ends the shells of a browser whose sign-in ran out. It
// outlives a line, as the shells do.
type terminalOwners struct {
	mu     sync.Mutex
	timers map[string]*time.Timer
	end    func(owner string)
}

func (o *terminalOwners) until(owner string, end time.Time) {
	wait := time.Until(end) + terminalExpiryGrace
	o.mu.Lock()
	defer o.mu.Unlock()
	if timer := o.timers[owner]; timer != nil {
		timer.Stop()
	}
	var timer *time.Timer
	timer = time.AfterFunc(wait, func() {
		o.mu.Lock()
		current := o.timers[owner] == timer
		if current {
			delete(o.timers, owner)
		}
		o.mu.Unlock()
		if current {
			o.end(owner)
		}
	})
	o.timers[owner] = timer
}

// terminalView is a terminal.Conn over the line. line.mu guards the fields.
type terminalView struct {
	id     uint32
	line   *line
	ctx    context.Context
	cancel context.CancelFunc
	input  chan viewInput

	sent, acked int64
	// waitingSince is when the oldest unconfirmed wait began, zero without one.
	waitingSince time.Time
}

type viewInput struct {
	binary bool
	data   []byte
}

// terminalMessage waits for the writer. Unlike other frames these stay in the
// order of their view: "live" must not overtake the output before it.
type terminalMessage struct {
	view   *terminalView
	binary bool
	data   []byte
	sent   chan struct{}
}

func (l *line) openTerminal(f frame) error {
	path, query, _ := strings.Cut(f.Path, "?")
	values, err := url.ParseQuery(query)
	if f.ID == 0 || path != terminalSocketPath || err != nil {
		return l.protocolError("open")
	}
	allowed := l.mayUseTerminal(f)
	l.mu.Lock()
	if l.streams[f.ID] != nil || l.views[f.ID] != nil {
		l.mu.Unlock()
		return l.protocolError("stream")
	}
	if !allowed || len(l.views) >= maxTerminalViews {
		l.mu.Unlock()
		l.queue(frame{T: "fail", ID: f.ID, Code: "off"})
		return nil
	}
	ctx, cancel := context.WithCancel(l.ctx)
	v := &terminalView{id: f.ID, line: l, ctx: ctx, cancel: cancel, input: make(chan viewInput, maxViewInput)}
	l.views[f.ID] = v
	l.mu.Unlock()

	l.workers.Go(v.watchAcks)
	go func() {
		err := l.machine.ServeWebsiteTerminal(ctx, f.Who, values, v)
		l.mu.Lock()
		known := l.views[v.id] == v
		delete(l.views, v.id)
		l.mu.Unlock()
		cancel()
		switch {
		case !known: // The website ended it.
		case err != nil:
			l.queue(frame{T: "fail", ID: v.id, Code: "off"})
		default:
			l.queue(frame{T: "end", ID: v.id})
		}
	}()
	return nil
}

// closeTerminal is the website's cancel.
func (l *line) closeTerminal(id uint32) {
	l.mu.Lock()
	v := l.views[id]
	delete(l.views, id)
	l.mu.Unlock()
	if v != nil {
		v.cancel()
	}
}

func (l *line) terminalInput(id uint32, binary bool, data []byte) error {
	l.mu.Lock()
	v := l.views[id]
	l.mu.Unlock()
	if v == nil {
		return nil // just ended
	}
	if !l.enrolled() {
		return errConfigChanged
	}
	select {
	case v.input <- viewInput{binary, data}:
	default:
		v.cancel()
	}
	return nil
}

func (v *terminalView) Read(ctx context.Context) (bool, []byte, error) {
	select {
	case <-ctx.Done():
		return false, nil, ctx.Err()
	case in := <-v.input:
		if !in.binary {
			v.noteAck(in.data)
		}
		return in.binary, in.data, nil
	}
}

func (v *terminalView) noteAck(data []byte) {
	var message struct {
		Type  string `json:"type"`
		Bytes int64  `json:"bytes"`
	}
	if json.Unmarshal(data, &message) != nil || message.Type != "ack" || message.Bytes <= 0 {
		return
	}
	v.line.mu.Lock()
	defer v.line.mu.Unlock()
	v.acked = min(v.acked+message.Bytes, v.sent)
	v.waitingSince = time.Time{}
	if v.acked < v.sent {
		v.waitingSince = time.Now()
	}
}

func (v *terminalView) watchAcks() {
	ticker := time.NewTicker(terminalAckTimeout / 5)
	defer ticker.Stop()
	for {
		select {
		case <-v.ctx.Done():
			return
		case <-ticker.C:
		}
		v.line.mu.Lock()
		gone := !v.waitingSince.IsZero() && time.Since(v.waitingSince) > terminalAckTimeout
		v.line.mu.Unlock()
		if gone {
			v.cancel()
			return
		}
	}
}

// Write returns once the message has left and the next one may. The terminal
// collects its output meanwhile.
func (v *terminalView) Write(ctx context.Context, binary bool, data []byte) error {
	l := v.line
	m := terminalMessage{view: v, binary: binary, sent: make(chan struct{})}
	if binary {
		m.data = bodyFrame(v.id, data)
	} else {
		m.data = encodeFrame(frame{T: "msg", ID: v.id, Text: string(data)})
	}
	l.mu.Lock()
	if l.closed || l.views[v.id] != v {
		l.mu.Unlock()
		return errors.New("the page is gone")
	}
	if binary {
		v.sent += int64(len(data))
		if v.waitingSince.IsZero() {
			v.waitingSince = time.Now()
		}
	}
	l.outTerminal = append(l.outTerminal, m)
	l.mu.Unlock()
	l.notify()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-m.sent:
	}
	timer := time.NewTimer(l.terminalPause())
	defer timer.Stop()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-timer.C:
		return nil
	}
}

// terminalPause takes one message from the allowance of all views, and says how
// long to wait before the next one.
func (l *line) terminalPause() time.Duration {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := time.Now()
	if l.terminalTokensAt.IsZero() {
		l.terminalTokens = terminalMessageBurst
	} else {
		l.terminalTokens = min(terminalMessageBurst, l.terminalTokens+now.Sub(l.terminalTokensAt).Seconds()*terminalMessageRate)
	}
	l.terminalTokensAt = now
	l.terminalTokens--
	return time.Duration(max(0, -l.terminalTokens) / terminalMessageRate * float64(time.Second))
}

// nextTerminalMessageLocked skips what belongs to a view that ended.
func (l *line) nextTerminalMessageLocked() (terminalMessage, bool) {
	for len(l.outTerminal) > 0 {
		m := l.outTerminal[0]
		l.outTerminal = l.outTerminal[1:]
		if l.views[m.view.id] == m.view {
			return m, true
		}
	}
	return terminalMessage{}, false
}
