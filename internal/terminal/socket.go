package terminal

import (
	"bufio"
	"context"
	"encoding/json"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"time"

	"github.com/coder/websocket"
)

const (
	// maxInput is the largest message a page may send; it splits longer pastes.
	maxInput = 256 << 10
	// A page that does not answer a ping in time is gone.
	pingInterval = 20 * time.Second
	pingTimeout  = 10 * time.Second
	writeTimeout = 30 * time.Second
)

// request is what a page sends besides keystrokes.
type request struct {
	Type  string `json:"type"`
	Cols  int    `json:"cols"`
	Rows  int    `json:"rows"`
	Bytes int64  `json:"bytes"`
}

// Conn carries one page's view of a terminal. Output and keystrokes are binary
// messages, everything else is JSON. Its methods return an error once ctx ends.
type Conn interface {
	Read(ctx context.Context) (binary bool, data []byte, err error)
	Write(ctx context.Context, binary bool, data []byte) error
}

// ServeSocket connects one of this computer's own pages to the terminal named in
// the query. The caller has checked who is asking.
func (m *Manager) ServeSocket(w http.ResponseWriter, r *http.Request) error {
	query := r.URL.Query()
	t, err := m.get("", query.Get("id"))
	if err != nil {
		return err
	}
	taken := &takenConn{ResponseWriter: w}
	socket, err := websocket.Accept(taken, r, nil)
	if err != nil {
		return nil // Accept has answered.
	}
	defer socket.CloseNow()
	socket.SetReadLimit(maxInput)

	// Not r.Context(), which net/http no longer cancels for a taken-over connection.
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	go func() {
		defer cancel()
		for {
			select {
			case <-ctx.Done():
				return
			case <-time.After(pingInterval):
			}
			pingCtx, stop := context.WithTimeout(ctx, pingTimeout)
			err := socket.Ping(pingCtx)
			stop()
			if err != nil {
				return
			}
		}
	}()
	t.serve(ctx, query, socketConn{socket}, func() {
		_ = taken.conn.SetDeadline(time.Now().Add(closeLimit))
		_ = socket.Close(websocket.StatusNormalClosure, "")
	})
	return nil
}

// closeLimit is for a page that does not finish the close. The library has a limit too, but
// not for one that stops in the middle of a message. Tests shorten it.
var closeLimit = 5 * time.Second

// takenConn remembers the connection that the WebSocket library takes over.
type takenConn struct {
	http.ResponseWriter
	conn net.Conn
}

func (c *takenConn) Hijack() (net.Conn, *bufio.ReadWriter, error) {
	conn, buffered, err := http.NewResponseController(c.ResponseWriter).Hijack()
	c.conn = conn
	return conn, buffered, err
}

// Serve shows a terminal to owner over conn until the terminal or ctx ends. The
// caller has checked who is asking.
func (m *Manager) Serve(ctx context.Context, owner string, query url.Values, conn Conn) error {
	t, err := m.get(owner, query.Get("id"))
	if err != nil {
		return err
	}
	t.serve(ctx, query, conn, func() {})
	return nil
}

type socketConn struct{ socket *websocket.Conn }

func (c socketConn) Read(ctx context.Context) (bool, []byte, error) {
	kind, data, err := c.socket.Read(ctx)
	return kind == websocket.MessageBinary, data, err
}

func (c socketConn) Write(ctx context.Context, binary bool, data []byte) error {
	kind := websocket.MessageText
	if binary {
		kind = websocket.MessageBinary
	}
	return c.socket.Write(ctx, kind, data)
}

// serve calls finish when the terminal has ended and everything was sent. Until finish
// returns, the page is still read: ending a read cuts the connection, and what the page has
// not received yet, such as the message about the end, can be lost with it.
func (t *Terminal) serve(ctx context.Context, query url.Values, conn Conn, finish func()) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	cols, _ := strconv.Atoi(query.Get("cols"))
	rows, _ := strconv.Atoi(query.Get("rows"))
	v := t.attach(query.Get("viewer"), cols, rows, cancel)
	defer t.detach(v)

	pongs := make(chan struct{}, 1)
	go func() {
		defer cancel()
		v.receive(ctx, conn, pongs)
	}()
	if v.send(ctx, conn, pongs) {
		finish()
	}
}

func (v *viewer) receive(ctx context.Context, conn Conn, pongs chan<- struct{}) {
	for {
		binary, data, err := conn.Read(ctx)
		if err != nil {
			return
		}
		if binary {
			v.write(data)
			continue
		}
		var req request
		if json.Unmarshal(data, &req) != nil {
			return
		}
		switch req.Type {
		case "resize":
			v.resize(req.Cols, req.Rows)
		case "claim":
			v.resize(req.Cols, req.Rows)
			v.claim()
		case "ack":
			v.ack(req.Bytes)
		case "ping":
			select {
			case pongs <- struct{}{}:
			default:
			}
		}
	}
}

func (v *viewer) send(ctx context.Context, conn Conn, pongs <-chan struct{}) (complete bool) {
	write := func(f frame) bool {
		data := f.text
		if f.output != nil {
			data = f.output
		}
		writeCtx, stop := context.WithTimeout(ctx, writeTimeout)
		defer stop()
		return conn.Write(writeCtx, f.output != nil, data) == nil
	}
	for {
		frames, last := v.next()
		for _, f := range frames {
			if !write(f) {
				return false
			}
		}
		if last {
			return true
		}
		if len(frames) > 0 {
			continue
		}
		select {
		case <-ctx.Done():
			return false
		case <-pongs:
			if !write(textFrame(message{Type: "pong"})) {
				return false
			}
		case <-v.woken:
		}
	}
}
