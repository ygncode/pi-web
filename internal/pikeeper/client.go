package pikeeper

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"path/filepath"
	"sync"
	"sync/atomic"
	"time"
)

// timeout is for a request, but not for start, which may have to end another pi first.
const timeout = 5 * time.Second

const leaveLimit = time.Second

// Client reaches the keeper from pi-web.
type Client struct {
	Socket string
	// FindSocket is asked instead where the path may not be known yet.
	FindSocket func() (string, error)
	// Launch starts a keeper and returns once it listens, or ErrNotWanted.
	Launch func() error
	// MayKeep is whether a pi that works in this folder can go on without pi-web. Nil: always.
	MayKeep func(dir string) bool
	// Stays tells the keeper that a pi-web is there, for as long as this one runs.
	Stays bool

	mu       sync.Mutex // for launching and staying
	isStayed bool
}

func (c *Client) dial(limit time.Duration) (net.Conn, error) {
	socket := c.Socket
	if c.FindSocket != nil {
		var err error
		if socket, err = c.FindSocket(); err != nil {
			return nil, err
		}
	}
	return net.DialTimeout("unix", socket, limit)
}

func (c *Client) ask(asked request, limit time.Duration) (net.Conn, *json.Decoder, answer, error) {
	var answered answer
	conn, err := c.dial(limit)
	if err != nil {
		return nil, nil, answered, err
	}
	_ = conn.SetDeadline(time.Now().Add(limit))
	decoder := json.NewDecoder(conn)
	if err = send(conn, asked); err == nil {
		err = decoder.Decode(&answered)
	}
	if err == nil && answered.Error == ErrUnknown.Error() {
		err = ErrUnknown
	} else if err == nil && answered.Error != "" {
		err = errors.New(answered.Error)
	}
	if err != nil {
		conn.Close()
		return nil, nil, answered, fmt.Errorf("the keeper of the running pis: %w", err)
	}
	_ = conn.SetDeadline(time.Time{})
	return conn, decoder, answered, nil
}

// IsNotThere: no keeper runs, so there is no pi either.
func IsNotThere(err error) bool {
	var unreachable *net.OpError
	return errors.As(err, &unreachable) && unreachable.Op == "dial" && !unreachable.Timeout()
}

// List returns the pis that the keeper holds, none when there is no keeper.
func (c *Client) List() ([]Pi, error) {
	conn, _, answered, err := c.ask(request{Op: "list"}, timeout)
	if IsNotThere(err) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	conn.Close()
	c.stay()
	return answered.Pis, nil
}

// End returns once the pi and its lines are gone.
func (c *Client) End(id string) error {
	conn, _, _, err := c.ask(request{Op: "end", ID: id}, endLimit+timeout)
	if IsNotThere(err) {
		return nil
	}
	if err == nil {
		conn.Close()
	}
	return err
}

// Stay tells the keeper that pi-web is there. gone is closed when the keeper is not.
func (c *Client) Stay() (gone <-chan struct{}, leave func(), err error) {
	conn, decoder, _, err := c.ask(request{Op: "stay"}, timeout)
	if err != nil {
		return nil, nil, err
	}
	ended := make(chan struct{})
	go func() {
		defer close(ended)
		_ = decoder.Decode(new(answer))
		conn.Close()
	}()
	return ended, func() { conn.Close() }, nil
}

func (c *Client) stay() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if !c.Stays || c.isStayed {
		return
	}
	gone, _, err := c.Stay()
	if err != nil {
		return // the next start tries again
	}
	c.isStayed = true
	go func() {
		<-gone
		c.mu.Lock()
		defer c.mu.Unlock()
		c.isStayed = false
	}()
}

// Start ends an older pi of the same session first.
func (c *Client) Start(what Start) (*Process, error) {
	if c.MayKeep != nil && (!c.MayKeep(what.Dir) || !c.MayKeep(filepath.Dir(what.SessionPath))) {
		if err := c.endSession(what.SessionID); err != nil {
			return nil, err
		}
		return nil, &NotStarted{ErrNotWanted}
	}
	asked := request{Op: "start", Start: what}
	conn, decoder, answered, err := c.ask(asked, 2*endLimit+timeout)
	if IsNotThere(err) {
		if err := c.launch(); err != nil {
			return nil, &NotStarted{err}
		}
		conn, decoder, answered, err = c.ask(asked, 2*endLimit+timeout)
	}
	if err != nil {
		return nil, err
	}
	c.stay()
	return &Process{Pi: answered.Pi, client: c, conn: conn, decoder: decoder}, nil
}

// endSession: two pis must not write to one session.
func (c *Client) endSession(sessionID string) error {
	held, err := c.List()
	for _, pi := range held {
		if err == nil && pi.SessionID == sessionID {
			err = c.End(pi.ID)
		}
	}
	return err
}

// ErrNotWanted: pis end with this pi-web, unless a keeper is there already.
var ErrNotWanted = errors.New("no service runs pi-web")

// ErrUnknown: that pi has ended.
var ErrUnknown = errors.New("the keeper has no such pi")

// NotStarted: there is no keeper, and none can be started. No pi of the session can run in
// one, so pi-web may start its own.
type NotStarted struct{ Err error }

func (e *NotStarted) Error() string { return fmt.Sprintf("no keeper for pi: %v", e.Err) }
func (e *NotStarted) Unwrap() error { return e.Err }

func (c *Client) launch() error {
	c.mu.Lock()
	defer c.mu.Unlock()
	if conn, err := c.dial(timeout); err == nil {
		conn.Close()
		return nil // another start was faster
	}
	return c.Launch()
}

// Attach takes over a pi that an earlier pi-web has started, with the lines since then.
func (c *Client) Attach(id string) (*Process, Handover, []Line, error) {
	conn, decoder, answered, err := c.ask(request{Op: "attach", ID: id}, timeout)
	if err != nil {
		return nil, Handover{}, nil, err
	}
	process := &Process{Pi: answered.Pi, client: c, conn: conn, decoder: decoder}
	lines := make([]Line, 0, answered.Lines)
	for range answered.Lines {
		_ = conn.SetReadDeadline(time.Now().Add(timeout))
		line, _, err := process.Next()
		if err != nil {
			conn.Close()
			return nil, Handover{}, nil, err
		}
		if line == nil {
			answered.AreLost = true // it was ended meanwhile; Next says so again
			break
		}
		lines = append(lines, *line)
	}
	_ = conn.SetReadDeadline(time.Time{})
	return process, answered.Handover, lines, nil
}

// Process is a pi in the keeper.
type Process struct {
	Pi
	client  *Client
	conn    net.Conn
	decoder *json.Decoder
	exit    *Exit
	mu      sync.Mutex // for writing
	hasLeft atomic.Bool
}

// Next returns the next line of pi, or how it ended.
func (p *Process) Next() (*Line, *Exit, error) {
	if p.exit != nil {
		return nil, p.exit, nil
	}
	var message fromKeeper
	if err := p.decoder.Decode(&message); err != nil {
		return nil, nil, fmt.Errorf("the keeper of this pi ended: %w", err)
	}
	p.exit = message.Exit
	return message.Line, message.Exit, nil
}

// ErrLeft is for what is sent after Leave.
var ErrLeft = errors.New("pi-web is ending")

func (p *Process) send(message toKeeper) error {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.hasLeft.Load() {
		return ErrLeft
	}
	err := send(p.conn, message)
	if err != nil && p.hasLeft.Load() {
		return ErrLeft
	}
	return err
}

// Write takes whole lines.
func (p *Process) Write(text []byte) (int, error) {
	for line := range bytes.Lines(text) {
		line := string(bytes.TrimSuffix(line, []byte("\n")))
		if err := p.send(toKeeper{Text: &line}); err != nil {
			return 0, err
		}
	}
	return len(text), nil
}

// Drop says that the lines up to number are needed no more, for the session file that is
// there now. note is for the next pi-web.
func (p *Process) Drop(number uint64, note json.RawMessage) {
	_ = p.send(toKeeper{Drop: number, Session: fileID(p.SessionPath), Note: note})
}

// Leave lets the pi go on without this pi-web. It waits only a moment for a line that is
// under way: a pi that does not read would hold up the end of pi-web. The keeper drops half
// a line, so pi never gets it, and the next pi-web sees that.
func (p *Process) Leave() {
	p.hasLeft.Store(true)
	for deadline := time.Now().Add(leaveLimit); !p.mu.TryLock(); time.Sleep(5 * time.Millisecond) {
		if time.Now().After(deadline) {
			p.conn.Close()
			return
		}
	}
	defer p.mu.Unlock()
	p.conn.Close()
}

// End returns once the pi and its lines are gone.
func (p *Process) End() error {
	err := p.client.End(p.ID)
	p.Leave()
	return err
}
