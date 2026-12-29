package terminal

import (
	"context"
	"encoding/json"
	"net/http"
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

// ServeSocket connects a page to the terminal named in the query. The caller has
// checked who is asking. Output and keystrokes are binary messages, everything
// else is JSON.
func (m *Manager) ServeSocket(w http.ResponseWriter, r *http.Request) error {
	query := r.URL.Query()
	t, err := m.get(query.Get("id"))
	if err != nil {
		return err
	}
	conn, err := websocket.Accept(w, r, nil)
	if err != nil {
		return nil // Accept has answered.
	}
	defer conn.CloseNow()
	conn.SetReadLimit(maxInput)

	// Not r.Context(), which net/http no longer cancels for a taken-over connection.
	ctx, cancel := context.WithCancel(context.Background())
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
	go func() {
		defer cancel()
		for {
			select {
			case <-ctx.Done():
				return
			case <-time.After(pingInterval):
			}
			pingCtx, stop := context.WithTimeout(ctx, pingTimeout)
			err := conn.Ping(pingCtx)
			stop()
			if err != nil {
				return
			}
		}
	}()
	v.send(ctx, conn, pongs)
	return nil
}

func (v *viewer) receive(ctx context.Context, conn *websocket.Conn, pongs chan<- struct{}) {
	for {
		kind, data, err := conn.Read(ctx)
		if err != nil {
			return
		}
		if kind == websocket.MessageBinary {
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

func (v *viewer) send(ctx context.Context, conn *websocket.Conn, pongs <-chan struct{}) {
	write := func(f frame) bool {
		kind, data := websocket.MessageText, f.text
		if f.output != nil {
			kind, data = websocket.MessageBinary, f.output
		}
		writeCtx, stop := context.WithTimeout(ctx, writeTimeout)
		defer stop()
		return conn.Write(writeCtx, kind, data) == nil
	}
	for {
		frames, last := v.next()
		for _, f := range frames {
			if !write(f) {
				return
			}
		}
		if last {
			_ = conn.Close(websocket.StatusNormalClosure, "")
			return
		}
		if len(frames) > 0 {
			continue
		}
		select {
		case <-ctx.Done():
			return
		case <-pongs:
			if !write(textFrame(message{Type: "pong"})) {
				return
			}
		case <-v.woken:
		}
	}
}
