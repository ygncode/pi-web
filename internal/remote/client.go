// Package remote connects a running pi-web to the piremotecontrol website. The
// machine opens one outgoing WebSocket, "the line", and answers the website's
// requests from its own handlers. Nothing here runs unless remote.json exists.
//
// The machine keeps the line quiet: live text only for sessions a page has open,
// and no messages of its own except WebSocket protocol pings.
// See docs/architecture/remote-control.md.
package remote

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math/rand/v2"
	"net/http"
	"os"
	"runtime"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/machines"
)

// Machine is what the line needs from the running pi-web.
type Machine interface {
	// Handler answers requests as the HTTP server does.
	Handler() http.Handler
	// FollowEvents passes on /events?id=<topic> until ctx ends.
	FollowEvents(ctx context.Context, topic string, onEvent func(machines.Event))
	// FollowRunEnds passes on finished runs until ctx ends.
	FollowRunEnds(ctx context.Context, onEnd func(data string))
	MachineInfo(ctx context.Context) machines.Info
}

// Timing of the line. Variables so that tests can shorten them.
var (
	pingInterval     = 30 * time.Second
	pingTimeout      = 10 * time.Second
	readyTimeout     = 10 * time.Second
	gotAfter         = 2 * time.Second
	textInterval     = 150 * time.Millisecond
	askInterval      = 15 * time.Second
	seenTimeout      = 30 * time.Second
	configCheck      = 2 * time.Second
	piReadyCheck     = time.Minute
	minRetry         = time.Second
	maxRetry         = time.Minute
	replacedWait     = time.Minute
	protocolWait     = 5 * time.Minute
	unknownKeyWait   = 10 * time.Minute
	versionWait      = 10 * time.Minute
	maxRequestBody   = int64(32 << 20)
	maxStreams       = 64
	maxTopics        = 64
	maxQueuedOutJSON = 4 << 20
)

// Client keeps the line to the website open while remote.json says so.
type Client struct {
	configPath string
	machine    Machine
	version    string
	logf       func(format string, args ...any)
}

// NewClient returns a client for the remote.json at configPath.
func NewClient(configPath string, machine Machine, version string) *Client {
	return &Client{
		configPath: configPath,
		machine:    machine,
		version:    version,
		logf:       func(format string, args ...any) { fmt.Fprintf(os.Stderr, "remote: "+format+"\n", args...) },
	}
}

// Run keeps the line open until ctx ends. It reads remote.json again whenever
// the file changes, so `pi-web remote connect` and `disconnect` need no restart.
func (c *Client) Run(ctx context.Context) {
	retry := minRetry
	for ctx.Err() == nil {
		stamp := configStamp(c.configPath)
		config, err := LoadConfig(c.configPath)
		if err != nil {
			if !errors.Is(err, os.ErrNotExist) {
				c.logf("not connected: %v", err)
			}
			c.waitForConfig(ctx, stamp, 0)
			continue
		}
		started := time.Now()
		result := c.connectOnce(ctx, config, stamp)
		if ctx.Err() != nil {
			return
		}
		if time.Since(started) > maxRetry {
			retry = minRetry
		}
		var wait time.Duration
		switch result.code {
		case resultConfigChanged:
			retry = minRetry
			continue
		case closeReplaced:
			c.logf("another computer connected with this machine's key; is remote.json copied to a second computer?")
			wait = replacedWait
		case closeBlocked:
			// The key stays: a block can be undone without adding the machine again.
			c.logf("the account of this machine is blocked on the website")
			wait = versionWait
		case closeDisconnected:
			// Only the key that opened this line: a newer one may be there by now.
			if configStamp(c.configPath) != stamp {
				continue
			}
			c.logf("the owner disconnected this machine on the website; remote.json is removed")
			if err := RemoveConfig(c.configPath); err != nil {
				c.logf("removing remote.json: %v", err)
				wait = unknownKeyWait
			}
		case closeProtocol:
			wait = protocolWait
		case closeVersion:
			c.logf("the website no longer supports this pi-web; please update it")
			wait = versionWait
		case resultUnknownKey:
			// A fault on the website must not delete a good key.
			c.logf("the website does not know this machine's key")
			wait = unknownKeyWait
		default:
			wait = jitter(retry)
			retry = min(retry*2, maxRetry)
		}
		c.waitForConfig(ctx, stamp, wait)
	}
}

// waitForConfig returns after wait, or earlier when remote.json changes. A zero
// wait waits only for the change.
func (c *Client) waitForConfig(ctx context.Context, stamp string, wait time.Duration) {
	var deadline <-chan time.Time
	if wait > 0 {
		timer := time.NewTimer(wait)
		defer timer.Stop()
		deadline = timer.C
	}
	check := time.NewTicker(configCheck)
	defer check.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-deadline:
			return
		case <-check.C:
			if configStamp(c.configPath) != stamp {
				return
			}
		}
	}
}

func jitter(d time.Duration) time.Duration {
	return time.Duration(float64(d) * (0.5 + rand.Float64()))
}

const (
	resultLost = iota
	resultConfigChanged
	resultUnknownKey
)

type result struct{ code int }

func (c *Client) connectOnce(ctx context.Context, config Config, stamp string) result {
	ctx, cancel := context.WithCancelCause(ctx)
	defer cancel(nil)
	// From here on, so that a disconnect also ends a handshake.
	enrolled := func() bool { return configStamp(c.configPath) == stamp }
	configTicker := time.NewTicker(configCheck)
	go func() {
		defer configTicker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-configTicker.C:
				if !enrolled() {
					cancel(errConfigChanged)
					return
				}
			}
		}
	}()

	dialCtx, dialCancel := context.WithTimeout(ctx, 15*time.Second)
	conn, res, err := websocket.Dial(dialCtx, config.lineURL(), &websocket.DialOptions{
		HTTPHeader: http.Header{"Authorization": {"Bearer " + config.Key}},
		HTTPClient: &http.Client{
			// A redirect could send the key elsewhere.
			CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
		},
	})
	dialCancel()
	if res != nil && res.Body != nil {
		res.Body.Close()
	}
	if err != nil {
		if errors.Is(context.Cause(ctx), errConfigChanged) {
			return result{code: resultConfigChanged}
		}
		if res != nil && res.StatusCode == http.StatusUnauthorized {
			return result{code: resultUnknownKey}
		}
		if res != nil && res.StatusCode == http.StatusGone {
			return result{code: closeDisconnected}
		}
		if res != nil && res.StatusCode == http.StatusForbidden {
			// The account is blocked: keep the key, a block can be undone.
			return result{code: closeBlocked}
		}
		return result{code: resultLost}
	}
	conn.SetReadLimit(maxIncoming + 4)
	line := newLine(ctx, cancel, conn, c.machine, enrolled, c.logf)
	defer line.close()

	info := c.machine.MachineInfo(ctx)
	hostname, _ := os.Hostname()
	if hostname == "" {
		hostname = info.Hostname
	}
	piReady := info.PiReady
	line.queue(frame{
		T: "hello", V: ProtocolVersion, Version: c.version, Hostname: hostname, OS: runtime.GOOS,
		PiReady: boolPtr(piReady), APIVersion: info.APIVersion,
	})
	go line.writeLoop()

	readyCtx, readyCancel := context.WithTimeout(ctx, readyTimeout)
	ready, err := line.readReady(readyCtx)
	readyCancel()
	if err != nil {
		return line.result(err)
	}
	c.logf("connected to %s", config.URL)

	go line.pingLoop()
	if ready.Push {
		line.workers.Go(line.followRunEnds)
	}
	go func() {
		ticker := time.NewTicker(piReadyCheck)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				if now := c.machine.MachineInfo(ctx).PiReady; now != piReady {
					piReady = now
					line.queue(frame{T: "state", PiReady: boolPtr(now)})
				}
			}
		}
	}()
	err = line.readLoop()
	return line.result(err)
}

var errConfigChanged = errors.New("remote.json changed")

// line is one connection. Everything it sends goes through writeLoop, which
// puts the JSON that is waiting into one message and takes body frames from
// the open requests in turn.
//
// Locks: a topic's lock may be held while taking mu or textMu, never the other
// way round, and nothing waits or calls out while it holds mu.
type line struct {
	ctx      context.Context
	cancel   context.CancelCauseFunc
	conn     *websocket.Conn
	machine  Machine
	handler  http.Handler
	enrolled func() bool // whether remote.json is still the one of this line
	logf     func(string, ...any)

	mu       sync.Mutex
	wake     chan struct{}
	outJSON  []outgoing
	outBytes int
	holding  int // see holdWrites
	streams  map[uint32]*stream
	order    []uint32 // streams with body waiting, in turn
	topics   map[string]*topic
	closed   bool

	// One timer for the live text of every topic, so that text of several
	// watched sessions leaves in one message per textInterval. It runs only
	// while some topic has text waiting.
	textMu    sync.Mutex
	textDirty map[*topic]bool
	textTimer *time.Timer

	// What follows this pi-web's events. Not the request handlers: one that
	// ignores its context must not hold up a disconnect.
	workers sync.WaitGroup
}

// outgoing is JSON that waits to be sent, and the topic it is about, if any.
type outgoing struct {
	encoded []byte
	topic   *topic
}

// textPending registers t for the next shared text tick.
func (l *line) textPending(t *topic) {
	l.textMu.Lock()
	defer l.textMu.Unlock()
	if l.textDirty == nil {
		l.textDirty = map[*topic]bool{}
	}
	l.textDirty[t] = true
	if l.textTimer == nil {
		l.textTimer = time.AfterFunc(textInterval, l.textTick)
	}
}

func (l *line) textTick() {
	l.textMu.Lock()
	dirty := l.textDirty
	l.textDirty, l.textTimer = nil, nil
	l.textMu.Unlock()
	l.holdWrites()
	defer l.releaseWrites()
	for t := range dirty {
		t.mu.Lock()
		t.flushTextLocked()
		t.mu.Unlock()
	}
}

// holdWrites keeps the writer from sending while frames that belong together
// are queued, so that they leave in one message.
func (l *line) holdWrites() {
	l.mu.Lock()
	l.holding++
	l.mu.Unlock()
}

func (l *line) releaseWrites() {
	l.mu.Lock()
	l.holding--
	l.mu.Unlock()
	l.notify()
}

func newLine(ctx context.Context, cancel context.CancelCauseFunc, conn *websocket.Conn, machine Machine, enrolled func() bool, logf func(string, ...any)) *line {
	return &line{
		ctx: ctx, cancel: cancel, conn: conn, machine: machine, handler: machine.Handler(), enrolled: enrolled, logf: logf,
		wake:    make(chan struct{}, 1),
		streams: map[uint32]*stream{},
		topics:  map[string]*topic{},
	}
}

func (l *line) close() {
	l.cancel(nil) // ends every request and topic
	l.mu.Lock()
	l.closed = true
	topics := l.topics
	l.topics = map[string]*topic{}
	l.mu.Unlock()
	for _, t := range topics {
		t.stop(false)
	}
	_ = l.conn.CloseNow()
	l.workers.Wait()
}

func (l *line) result(err error) result {
	if errors.Is(err, errConfigChanged) || errors.Is(context.Cause(l.ctx), errConfigChanged) {
		return result{code: resultConfigChanged}
	}
	switch code := websocket.CloseStatus(err); code {
	case closeReplaced, closeDisconnected, closeBlocked, closeProtocol, closeVersion:
		return result{code: int(code)}
	}
	return result{code: resultLost}
}

func (l *line) notify() {
	select {
	case l.wake <- struct{}{}:
	default:
	}
}

// queue adds JSON to send. A queue that grows without bound means the website
// stopped reading: the line is given up.
func (l *line) queue(f frame) { l.queueFor(nil, f) }

// queueFor is queue for a frame that is dropped if t stops before it is sent.
func (l *line) queueFor(t *topic, f frame) {
	encoded := encodeFrame(f)
	if len(encoded) > maxOutgoingJSON && f.T == "ev" {
		// Too large for the line: the page loads it by itself.
		f.Name, f.Data = "reload-topic", strPtr("")
		encoded = encodeFrame(f)
	}
	l.mu.Lock()
	if l.closed {
		l.mu.Unlock()
		return
	}
	l.outJSON = append(l.outJSON, outgoing{encoded, t})
	l.outBytes += len(encoded)
	over := l.outBytes > maxQueuedOutJSON
	l.mu.Unlock()
	if over {
		l.cancel(errors.New("the website does not read"))
		return
	}
	l.notify()
}

// dropQueued removes what waits to be sent about t.
func (l *line) dropQueued(t *topic) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.outJSON = slices.DeleteFunc(l.outJSON, func(waiting outgoing) bool {
		if waiting.topic != t {
			return false
		}
		l.outBytes -= len(waiting.encoded)
		return true
	})
}

func (l *line) writeLoop() {
	for {
		select {
		case <-l.ctx.Done():
			return
		case <-l.wake:
		}
		for {
			message, binary, more := l.nextMessage()
			if message == nil {
				break
			}
			typ := websocket.MessageText
			if binary {
				typ = websocket.MessageBinary
			}
			writeCtx, cancel := context.WithTimeout(l.ctx, 30*time.Second)
			err := l.conn.Write(writeCtx, typ, message)
			cancel()
			if err != nil {
				l.cancel(err)
				return
			}
			if !more {
				break
			}
		}
	}
}

// nextMessage takes JSON first, all of it in one message, and otherwise one
// body frame of the next stream in turn that has credit.
func (l *line) nextMessage() (message []byte, binary, more bool) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.holding > 0 {
		return nil, false, false
	}
	if len(l.outJSON) > 0 {
		var batch [][]byte
		size := 1
		for _, waiting := range l.outJSON {
			if len(batch) > 0 && size+len(waiting.encoded)+1 > maxOutgoingJSON {
				break
			}
			batch = append(batch, waiting.encoded)
			size += len(waiting.encoded) + 1
			l.outBytes -= len(waiting.encoded)
		}
		l.outJSON = l.outJSON[len(batch):]
		message = batch[0]
		if len(batch) > 1 {
			message = slices.Concat([]byte("["), bytes.Join(batch, []byte(",")), []byte("]"))
		}
		return message, false, true
	}
	for range len(l.order) {
		id := l.order[0]
		l.order = l.order[1:]
		s, ok := l.streams[id]
		if !ok {
			continue
		}
		body, done := s.takeBody()
		if len(body) == 0 && !done {
			continue
		}
		if len(body) > 0 {
			if done {
				// The end goes out after this body frame.
				end := encodeFrame(frame{T: "end", ID: id})
				l.outJSON = append(l.outJSON, outgoing{encoded: end})
				l.outBytes += len(end)
				delete(l.streams, id)
			} else {
				s.enqueue()
			}
			return bodyFrame(id, body), true, true
		}
		delete(l.streams, id)
		return encodeFrame(frame{T: "end", ID: id}), false, true
	}
	return nil, false, false
}

func (l *line) readReady(ctx context.Context) (frame, error) {
	for {
		typ, message, err := l.conn.Read(ctx)
		if err != nil {
			return frame{}, err
		}
		if typ != websocket.MessageText {
			return frame{}, l.protocolError("binary before ready")
		}
		frames, err := parseFrames(message)
		if err != nil {
			return frame{}, l.protocolError("bad frame")
		}
		for i, f := range frames {
			if f.T != "ready" {
				continue
			}
			if f.V != ProtocolVersion {
				return frame{}, l.protocolError("version")
			}
			for _, rest := range frames[i+1:] {
				if err := l.handle(rest); err != nil {
					return frame{}, err
				}
			}
			return f, nil
		}
	}
}

func (l *line) protocolError(what string) error {
	l.logf("the website broke the protocol: %s", what)
	_ = l.conn.Close(closeProtocol, what)
	return fmt.Errorf("protocol: %s", what)
}

func (l *line) readLoop() error {
	for {
		typ, message, err := l.conn.Read(l.ctx)
		if err != nil {
			return err
		}
		if typ == websocket.MessageBinary {
			id, body, err := parseBodyFrame(message)
			if err != nil {
				return l.protocolError("bad body frame")
			}
			if err := l.requestBody(id, body); err != nil {
				return err
			}
			continue
		}
		if len(message) > maxIncoming {
			return l.protocolError("message too large")
		}
		frames, err := parseFrames(message)
		if err != nil {
			return l.protocolError("bad frame")
		}
		for _, f := range frames {
			if err := l.handle(f); err != nil {
				return err
			}
		}
	}
}

func (l *line) handle(f frame) error {
	// The website may do nothing here once this computer is disconnected, also
	// in the moment before the file is looked at again.
	if (f.T == "req" || f.T == "sub") && !l.enrolled() {
		return errConfigChanged
	}
	switch f.T {
	case "req":
		return l.startRequest(f)
	case "cancel":
		l.mu.Lock()
		s := l.streams[f.ID]
		delete(l.streams, f.ID)
		l.mu.Unlock()
		if s != nil {
			s.cancel()
		}
	case "end":
		l.mu.Lock()
		s := l.streams[f.ID]
		l.mu.Unlock()
		if s != nil {
			s.body.finish()
		}
	case "credit":
		if f.Bytes <= 0 {
			return l.protocolError("credit")
		}
		l.mu.Lock()
		s := l.streams[f.ID]
		if s != nil {
			s.addCredit(f.Bytes)
		}
		l.mu.Unlock()
		l.notify()
	case "sub":
		if !validTopic(f.Topic) {
			// A topic comes from a page, so a link can choose it: answer
			// paused, never close the line for it.
			l.queue(frame{T: "paused", Topic: f.Topic})
			return nil
		}
		l.subscribe(f.Topic)
	case "unsub":
		l.mu.Lock()
		t := l.topics[f.Topic]
		delete(l.topics, f.Topic)
		l.mu.Unlock()
		if t != nil {
			t.stop(false)
		}
	case "seen":
		l.mu.Lock()
		t := l.topics[f.Topic]
		l.mu.Unlock()
		if t != nil {
			t.seen()
		}
	case "ready":
		return l.protocolError("second ready")
	}
	return nil
}

func validTopic(topic string) bool {
	if topic == "" || len(topic) > 200 {
		return false
	}
	for _, r := range topic {
		if r < 0x20 || r == 0x7f {
			return false
		}
	}
	return true
}

// pingLoop sends WebSocket protocol pings, which the website answers without
// waking up. A missing pong, or a gap in the wall clock that shows that this
// computer slept, ends the line.
func (l *line) pingLoop() {
	ticker := time.NewTicker(pingInterval)
	defer ticker.Stop()
	last := time.Now().Round(0)
	for {
		select {
		case <-l.ctx.Done():
			return
		case <-ticker.C:
		}
		wall := time.Now().Round(0)
		if wall.Sub(last) > 2*pingInterval {
			l.cancel(errors.New("this computer slept"))
			return
		}
		last = wall
		ctx, cancel := context.WithTimeout(l.ctx, pingTimeout)
		err := l.conn.Ping(ctx)
		cancel()
		if err != nil {
			l.cancel(err)
			return
		}
	}
}

func (l *line) followRunEnds() {
	l.machine.FollowRunEnds(l.ctx, func(data string) {
		if json.Valid([]byte(data)) {
			l.queue(frame{T: "run-end", End: json.RawMessage(data)})
		}
	})
}

// ── Requests ────────────────────────────────────────────────────────────────

func (l *line) startRequest(f frame) error {
	if f.ID == 0 {
		return l.protocolError("stream id")
	}
	l.mu.Lock()
	if _, exists := l.streams[f.ID]; exists || len(l.streams) >= maxStreams {
		l.mu.Unlock()
		return l.protocolError("stream")
	}
	ctx, cancel := context.WithCancel(l.ctx)
	s := &stream{id: f.ID, line: l, ctx: ctx, cancel: cancel, credit: initialCredit, room: make(chan struct{}, 1)}
	s.body = newRequestBody(ctx, l, f.ID, f.Body)
	l.streams[f.ID] = s
	l.mu.Unlock()

	path, query, _ := strings.Cut(f.Path, "?")
	method := strings.ToUpper(f.Method)
	if !strings.HasPrefix(path, "/") || path == "/events" || !machines.ForwardedPath(path, method) {
		l.failStream(s, machines.CodePathForbidden)
		return nil
	}
	header := http.Header{}
	for name, value := range f.Headers {
		header.Set(name, value)
	}
	header = machines.PickRequestHeaders(header)

	go func() {
		defer cancel()
		s.serve(method, path, query, header)
	}()
	return nil
}

func (l *line) failStream(s *stream, code string) {
	l.mu.Lock()
	delete(l.streams, s.id)
	l.mu.Unlock()
	s.cancel()
	l.queue(frame{T: "fail", ID: s.id, Code: code})
}

func (l *line) requestBody(id uint32, body []byte) error {
	l.mu.Lock()
	s := l.streams[id]
	l.mu.Unlock()
	if s == nil {
		return nil // just cancelled
	}
	if err := s.body.add(body); err != nil {
		return l.protocolError(err.Error())
	}
	return nil
}
