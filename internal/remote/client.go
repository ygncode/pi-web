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
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/machines"
	"pi-web/internal/terminal"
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
	// NoteControl writes to the log that another computer of the account sends r. False:
	// it could not be written, so r is not carried out. enrollment is that of the line.
	NoteControl(r *http.Request, enrollment string, caller ControlCaller) bool
	// NoteControlRefused writes to the log that a request of that computer was refused.
	NoteControlRefused(enrollment string, caller ControlCaller)
	// SetControlCallers gets the website's list of the computers that may use this one.
	SetControlCallers(enrollment string, ids []string)
	// FollowControlNews passes on what computers that asked here have to hear, until ctx
	// ends. Computer is the website's id of each.
	FollowControlNews(ctx context.Context, enrollment string, onNews func(ControlNews))
	// HearControlNews gets news of what this computer asked for elsewhere, and nil when
	// the line is up again: some can have been missed.
	HearControlNews(news *ControlNews)

	// TerminalsOn is the user's setting for the terminal on this computer.
	TerminalsOn() bool
	// AllowWebsiteTerminals lets the website use terminals, or ends those it has.
	AllowWebsiteTerminals(allowed bool)
	// EndWebsiteTerminals ends those of one browser. One that signed out can
	// start no more.
	EndWebsiteTerminals(owner string, signedOut bool)
	// EndWebsiteUpdateWait ends an update that waits until nothing runs.
	EndWebsiteUpdateWait()
	// WebsiteTerminalOwners lists the browsers that have terminals here.
	WebsiteTerminalOwners() []string
	// WebsiteConnects, ConfirmWebsite, WebsiteAnswered and NoteWebsiteSignIn are for the
	// website's terminals that survive a restart, see terminal/kept_website.go.
	WebsiteConnects(enrollment string)
	ConfirmWebsite(owners []string, hasAnswer bool)
	WebsiteAnswered()
	NoteWebsiteSignIn(owner string, until time.Time)
	// ServeWebsiteTerminal shows a terminal over conn until it or ctx ends.
	ServeWebsiteTerminal(ctx context.Context, owner string, query url.Values, conn terminal.Conn) error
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
	owners     *terminalOwners

	// Whether the line is up, for the shells that outlive it for a while.
	mu        sync.Mutex
	connected bool
}

// NewClient returns a client for the remote.json at configPath.
func NewClient(configPath string, machine Machine, version string) *Client {
	return &Client{
		configPath: configPath,
		machine:    machine,
		version:    version,
		owners: &terminalOwners{timers: map[string]*time.Timer{}, end: func(owner string) {
			machine.EndWebsiteTerminals(owner, false)
		}},
		logf: func(format string, args ...any) { fmt.Fprintf(os.Stderr, "remote: "+format+"\n", args...) },
	}
}

// Run keeps the line open until ctx ends. It reads remote.json again whenever
// the file changes, so `pi-web remote connect` and `disconnect` need no restart.
func (c *Client) Run(ctx context.Context) {
	retry := minRetry
	// Runs out when the line is down for terminalLineGrace.
	grace := time.AfterFunc(terminalLineGrace, func() {
		c.mu.Lock()
		defer c.mu.Unlock()
		if !c.connected {
			c.machine.AllowWebsiteTerminals(false)
		}
	})
	defer grace.Stop()
	last, isStart := "", true
	for ctx.Err() == nil {
		stamp, terminalAllowed, terminalRevision := readStamp(c.configPath)
		if stamp != last || isStart {
			// Turned off, disconnected, or another website or account, also while
			// there was no line: the shells of before must not go over to it. At the
			// start WebsiteConnects looks whose they are.
			if !isStart || !terminalAllowed {
				c.machine.AllowWebsiteTerminals(false)
			}
			isStart = false
			c.machine.EndWebsiteUpdateWait()
			last = stamp
		}
		config, err := LoadConfig(c.configPath)
		if err != nil {
			if !errors.Is(err, os.ErrNotExist) {
				c.logf("not connected: %v", err)
			}
			c.machine.AllowWebsiteTerminals(false)
			c.waitForConfig(ctx, stamp, 0)
			continue
		}
		shellEnrollment := config.Enrollment()
		if terminalRevision != "" {
			shellEnrollment += ":" + terminalRevision
		}
		c.machine.WebsiteConnects(shellEnrollment)
		started := time.Now()
		result := c.connectOnce(ctx, config, stamp, terminalAllowed)
		if ctx.Err() != nil {
			return
		}
		if c.lineEnded() {
			grace.Reset(terminalLineGrace)
		}
		switch result.code {
		case resultConfigChanged, closeDisconnected, closeBlocked, resultUnknownKey:
			// Turned off, disconnected here or there, or another website.
			c.machine.AllowWebsiteTerminals(false)
			c.machine.EndWebsiteUpdateWait()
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
			err := removeConfigIf(c.configPath, func() bool { return configStamp(c.configPath) == stamp })
			if errors.Is(err, errConfigChanged) {
				continue
			}
			c.logf("the owner disconnected this machine on the website; remote.json is removed")
			if err != nil {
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

// lineReady: ready has whose terminals may go on, of those that hello named.
func (c *Client) lineReady(ready frame, named []string, terminal bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.connected = true
	if terminal {
		signedIn := slices.DeleteFunc(slices.Clone(ready.Terminals), func(who string) bool { return !slices.Contains(named, who) })
		c.machine.ConfirmWebsite(signedIn, ready.Terminals != nil)
	}
	c.machine.AllowWebsiteTerminals(terminal)
}

// lineEnded reports whether there was a line.
func (c *Client) lineEnded() bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	was := c.connected
	c.connected = false
	return was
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

func (c *Client) connectOnce(ctx context.Context, config Config, stamp string, terminalAllowed bool) result {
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
		if res != nil && res.StatusCode == http.StatusUnauthorized && config.NextKey != "" {
			// The website took the new key, and its word for that got lost.
			config.FirstEnrollment = config.Enrollment()
			config.Key, config.NextKey = config.NextKey, ""
			return c.connectOnce(ctx, config, stamp, terminalAllowed)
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
	line.terminal, line.owners, line.enrollment = terminalAllowed, c.owners, config.Enrollment()
	line.configPath, line.machineID = c.configPath, config.MachineID
	if err := line.useKey(config.Key); err != nil {
		c.logf("saving the new key: %v", err)
	}
	line.controlAllowed = func() bool { return ControlAllowed(c.configPath) }
	defer line.close()

	info := c.machine.MachineInfo(ctx)
	hostname, _ := os.Hostname()
	if hostname == "" {
		hostname = info.Hostname
	}
	piReady := info.PiReady
	terminalOn := terminalAllowed && c.machine.TerminalsOn()
	named := c.machine.WebsiteTerminalOwners()
	controlOn := line.controlAllowed()
	line.queue(frame{
		T: "hello", V: ProtocolVersion, Version: c.version, Hostname: hostname, OS: runtime.GOOS,
		PiReady: boolPtr(piReady), APIVersion: info.APIVersion,
		Terminal: boolPtr(terminalOn), Terminals: named,
		Update: selfUpdateVersion, AutoUpdate: autoUpdateVersion,
		Control: controlVersion, ControlOn: boolPtr(controlOn),
	})
	go line.writeLoop()

	readyCtx, readyCancel := context.WithTimeout(ctx, readyTimeout)
	ready, err := line.readReady(readyCtx, func(ready frame) { c.lineReady(ready, named, terminalAllowed) })
	readyCancel()
	if err != nil {
		return line.result(err)
	}
	if terminalOn {
		c.logf("connected to %s, which can open a terminal here; to turn that off: %s",
			config.URL, ownCommand(filepath.Dir(filepath.Dir(c.configPath)), "terminal", "off"))
	} else {
		c.logf("connected to %s", config.URL)
	}

	go line.pingLoop()
	line.workers.Go(func() { line.followControl(controlOn) })
	c.machine.HearControlNews(nil)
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
				now, on := c.machine.MachineInfo(ctx).PiReady, terminalAllowed && c.machine.TerminalsOn()
				if now != piReady || on != terminalOn {
					piReady, terminalOn = now, on
					line.queueState(now, on, line.controlAllowed())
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
	passesFiles bool // of ready; set before the first request

	ctx      context.Context
	cancel   context.CancelCauseFunc
	conn     *websocket.Conn
	machine  Machine
	handler  http.Handler
	enrolled func() bool // whether remote.json is still the one of this line
	// enrollment is that of the key this line was opened with.
	enrollment string
	configPath string
	machineID  string
	nextKey    string // see key.go; only the reader uses it
	// callers is the website's list, nil before it came; only the reader uses it.
	callers        []string
	logf           func(string, ...any)
	controlAllowed func() bool // the switch here, see control.go

	mu       sync.Mutex
	wake     chan struct{}
	outJSON  []outgoing
	outBytes int
	holding  int // see holdWrites
	streams  map[uint32]*stream
	order    []uint32 // streams with body waiting, in turn
	topics   map[string]*topic
	closed   bool

	// Terminals, see terminal.go.
	terminal         bool // the user allows them, set before the line starts
	owners           *terminalOwners
	views            map[uint32]*terminalView
	outTerminal      []terminalMessage
	terminalTokens   float64
	terminalTokensAt time.Time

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
		views:   map[uint32]*terminalView{},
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
			message, binary, more, sent := l.nextMessage()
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
			if sent != nil {
				close(sent)
			}
			if !more {
				break
			}
		}
	}
}

// nextMessage takes JSON first, all of it in one message, then what terminals
// have, and otherwise one body frame of the next stream in turn that has credit.
// Terminals wait after each message, so they do not hold up the bodies. sent, if
// any, is to be closed once the message has left.
func (l *line) nextMessage() (message []byte, binary, more bool, sent chan struct{}) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.holding > 0 {
		return nil, false, false, nil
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
		return message, false, true, nil
	}
	if m, ok := l.nextTerminalMessageLocked(); ok {
		return m.data, m.binary, true, m.sent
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
			return bodyFrame(id, body), true, true, nil
		}
		delete(l.streams, id)
		return encodeFrame(frame{T: "end", ID: id}), false, true, nil
	}
	return nil, false, false, nil
}

// readReady calls onReady before it handles what came with ready.
func (l *line) readReady(ctx context.Context, onReady func(frame)) (frame, error) {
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
			l.passesFiles = f.Files
			onReady(f)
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
			if err := l.terminalInput(id, true, body); err != nil {
				return err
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
	if (f.T == "req" || f.T == "sub" || f.T == "open" || f.T == "control") && !l.enrolled() {
		return errConfigChanged
	}
	switch f.T {
	case "req":
		return l.startRequest(f)
	case "control":
		return l.startControl(f)
	case "control-callers":
		l.callers = append([]string{}, f.IDs...)
		l.machine.SetControlCallers(l.enrollment, l.callers)
	case "renew-key":
		l.renewKey(f.Due)
	case "key-renewed":
		l.keyRenewed(f.Hash)
	case "control-news":
		// It comes from another computer: too long is dropped, and no reason to close the line.
		if !machineIDPattern.MatchString(f.From) || len(f.Number) > maxOwner || len(f.Session) > 200 || len(f.State) > 20 {
			return nil
		}
		l.machine.HearControlNews(&ControlNews{Computer: f.From, Number: f.Number, SessionID: f.Session, State: f.State})
	case "open":
		return l.openTerminal(f)
	case "msg":
		return l.terminalInput(f.ID, false, []byte(f.Text))
	case "signed-out":
		if f.Who == "" || len(f.Who) > maxOwner {
			return l.protocolError("signed-out")
		}
		l.machine.EndWebsiteTerminals(f.Who, true)
	case "cancel":
		l.closeTerminal(f.ID)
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
		l.machine.WebsiteAnswered()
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

func (l *line) newStream(f frame) (*stream, error) {
	if f.ID == 0 {
		return nil, l.protocolError("stream id")
	}
	l.mu.Lock()
	if _, exists := l.streams[f.ID]; exists || l.views[f.ID] != nil || len(l.streams) >= maxStreams {
		l.mu.Unlock()
		return nil, l.protocolError("stream")
	}
	ctx, cancel := context.WithCancel(l.ctx)
	s := &stream{id: f.ID, line: l, ctx: ctx, cancel: cancel, credit: initialCredit, room: make(chan struct{}, 1)}
	s.body = newRequestBody(ctx, l, f.ID, f.Body)
	l.streams[f.ID] = s
	l.mu.Unlock()
	return s, nil
}

func (l *line) startRequest(f frame) error {
	s, err := l.newStream(f)
	if err != nil {
		return err
	}
	path, query, _ := strings.Cut(f.Path, "?")
	method := strings.ToUpper(f.Method)
	owner := ""
	if l.terminalRequest(f, path, method) {
		owner = f.Who
	} else if !isForWebsiteOnly(path, method) && (!strings.HasPrefix(path, "/") || path == "/events" || !machines.ForwardedPath(path, method)) {
		l.failStream(s, machines.CodePathForbidden)
		return nil
	}
	header := http.Header{}
	for name, value := range f.Headers {
		header.Set(name, value)
	}
	header = machines.PickRequestHeaders(path, method, header)

	go func() {
		defer s.cancel()
		s.serve(method, path, query, header, owner)
	}()
	return nil
}

// selfUpdateVersion is the form of /api/self-update. An old website must be able to
// update a new pi-web and the other way round, so a form never changes: something
// new gets the next number beside it.
const selfUpdateVersion = 1

// autoUpdateVersion is the form of /api/auto-update, the switch for updates that this
// pi-web makes by itself.
const autoUpdateVersion = 1

// isForWebsiteOnly: not one of machines.ForwardedPath, because a hub has its own way.
func isForWebsiteOnly(path, method string) bool {
	switch path {
	case "/api/auto-update":
		return method == http.MethodGet || method == http.MethodPost
	case "/api/control":
		return method == http.MethodGet
	}
	return path == "/api/self-update" && (method == http.MethodGet || method == http.MethodPost || method == http.MethodDelete)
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
