package terminal

import (
	"context"
	"encoding/binary"
	"encoding/json"
	"errors"
	"io"
	"net"
	"sync"
	"time"
)

// A keeper is a small process of its own that holds shells, so that they go on while
// pi-web restarts. It passes bytes on and understands nothing of them. pi-web decides who
// may use a terminal. See docs/architecture/terminal.md, "The keeper".
//
// Whatever changes here must go on working with the keeper of the version before, which
// runs until its last shell has ended. What cannot needs a new KeeperProtocol.

// KeeperProtocol is in the name of the socket, so another one is another keeper.
const KeeperProtocol = 1

const (
	// keeperAlone is how long shells go on without any pi-web.
	keeperAlone = 10 * time.Minute
	// keeperEmpty is how long a keeper without shells waits. The next one is then of the
	// version that is installed by that time.
	keeperEmpty = 10 * time.Second
	maxFrame    = 8 << 20
)

// The kinds of a frame. A connection begins with a request and its answer, and then
// belongs to one shell.
const (
	frameRequest = 'q'
	frameAnswer  = 'a'
	frameOutput  = 'o'
	frameExit    = 'x' // 4 bytes; everything the shell wrote came before
	frameInput   = 'i'
	frameResize  = 'r'
	frameEnd     = 'e'
)

type keeperRequest struct {
	Op   string // "list", "start" or "attach"
	Kept        // for start, of attach only the ID
	Env  []string
}

// Kept is a shell and what pi-web needs to show it again.
type Kept struct {
	Info
	Cols, Rows int
}

type keeperAnswer struct {
	Error string
	Kept  []Kept // for list
	// Backlog is how many bytes of output come first that are not new.
	Backlog int
}

type keeperSize struct{ Cols, Rows int }

func writeFrame(w io.Writer, kind byte, payload []byte) error {
	head := make([]byte, 5, 5+len(payload))
	head[0] = kind
	binary.BigEndian.PutUint32(head[1:], uint32(len(payload)))
	_, err := w.Write(append(head, payload...))
	return err
}

func writeJSONFrame(w io.Writer, kind byte, value any) error {
	payload, err := json.Marshal(value)
	if err != nil {
		return err
	}
	return writeFrame(w, kind, payload)
}

func readFrame(r io.Reader) (kind byte, payload []byte, err error) {
	var head [5]byte
	if _, err := io.ReadFull(r, head[:]); err != nil {
		return 0, nil, err
	}
	size := binary.BigEndian.Uint32(head[1:])
	if size > maxFrame {
		return 0, nil, errors.New("a frame of the keeper is too large")
	}
	payload = make([]byte, size)
	_, err = io.ReadFull(r, payload)
	return head[0], payload, err
}

// Keeper is the side that holds the shells.
type Keeper struct {
	mu     sync.Mutex
	shells map[string]*heldShell
	conns  int
	// quiet is when the last connection or shell went away.
	quiet        time.Time
	closed       bool
	alone, empty time.Duration
	running      sync.WaitGroup
}

type heldShell struct {
	Kept
	shell shell
	input chan []byte
	done  chan struct{} // closed once the shell has ended

	mu      sync.Mutex
	changed *sync.Cond
	history history
	exited  bool // and everything it wrote is in history
	code    int
	// conn is the pi-web that shows it. A new one replaces it.
	conn net.Conn
}

func NewKeeper() *Keeper {
	return &Keeper{shells: map[string]*heldShell{}, quiet: time.Now(), alone: keeperAlone, empty: keeperEmpty}
}

// Serve returns when ctx ends, or when nobody needs the keeper any more. All shells have
// ended then.
func (k *Keeper) Serve(ctx context.Context, listener net.Listener) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	go func() {
		defer cancel()
		for {
			conn, err := listener.Accept()
			if err != nil {
				return
			}
			k.mu.Lock()
			k.conns++
			k.mu.Unlock()
			go func() {
				defer func() {
					conn.Close()
					k.mu.Lock()
					k.conns--
					k.quiet = time.Now()
					k.mu.Unlock()
				}()
				k.serve(conn)
			}()
		}
	}()
	ticker := time.NewTicker(min(k.empty, time.Second))
	defer ticker.Stop()
	for !k.isIdle() {
		select {
		case <-ctx.Done():
		case <-ticker.C:
			continue
		}
		break
	}
	// Nobody connects any more, and what comes too late starts nothing.
	listener.Close()
	k.mu.Lock()
	k.closed = true
	for _, held := range k.shells {
		k.running.Go(func() { held.shell.End(hangupGrace, held.done) })
	}
	k.mu.Unlock()
	k.running.Wait()
}

func (k *Keeper) isIdle() bool {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.conns > 0 {
		return false
	}
	limit := k.alone
	if len(k.shells) == 0 {
		limit = k.empty
	}
	return time.Since(k.quiet) > limit
}

func (k *Keeper) serve(conn net.Conn) {
	kind, payload, err := readFrame(conn)
	var request keeperRequest
	if err != nil || kind != frameRequest || json.Unmarshal(payload, &request) != nil {
		return
	}
	refuse := func(err error) { _ = writeJSONFrame(conn, frameAnswer, keeperAnswer{Error: err.Error()}) }
	switch request.Op {
	case "list":
		_ = writeJSONFrame(conn, frameAnswer, keeperAnswer{Kept: k.list()})
	case "start":
		held, err := k.start(request)
		if err != nil {
			refuse(err)
			return
		}
		k.show(held, conn)
	case "attach":
		k.mu.Lock()
		held := k.shells[request.ID]
		k.mu.Unlock()
		if held == nil {
			refuse(ErrUnknown)
			return
		}
		k.show(held, conn)
	default:
		refuse(errors.New("unknown request"))
	}
}

func (k *Keeper) list() []Kept {
	k.mu.Lock()
	defer k.mu.Unlock()
	kept := []Kept{}
	for _, held := range k.shells {
		held.mu.Lock()
		kept = append(kept, held.Kept)
		held.mu.Unlock()
	}
	return kept
}

func (k *Keeper) start(request keeperRequest) (*heldShell, error) {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.closed {
		return nil, errors.New("the keeper ends")
	}
	if k.shells[request.ID] != nil || request.ID == "" {
		return nil, errors.New("the terminal needs a new id")
	}
	sh, err := startShell(request.Dir, request.Env, request.Cols, request.Rows)
	if err != nil {
		return nil, err
	}
	held := &heldShell{Kept: request.Kept, shell: sh, input: make(chan []byte, inputQueue), done: make(chan struct{})}
	held.changed = sync.NewCond(&held.mu)
	k.shells[request.ID] = held
	k.running.Go(func() {
		held.run()
		held.mu.Lock()
		isShown := held.conn != nil
		held.mu.Unlock()
		if !isShown {
			k.forget(held)
		}
	})
	return held, nil
}

func (k *Keeper) forget(held *heldShell) {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.shells[held.ID] == held {
		delete(k.shells, held.ID)
		k.quiet = time.Now()
	}
}

func (h *heldShell) run() {
	code := runShell(h.shell, h.input, h.done, func(output []byte) {
		h.mu.Lock()
		h.history.write(output)
		h.changed.Broadcast()
		h.mu.Unlock()
	})
	h.mu.Lock()
	h.exited, h.code = true, code
	h.changed.Broadcast()
	h.mu.Unlock()
}

// show passes on what the shell writes until the shell or the connection ends.
func (k *Keeper) show(held *heldShell, conn net.Conn) {
	held.mu.Lock()
	if held.conn != nil {
		held.conn.Close()
	}
	held.conn = conn
	backlog := append(held.history.prelude(), held.history.data...)
	position := held.history.end()
	held.mu.Unlock()

	go func() {
		held.receive(conn)
		conn.Close()
		held.mu.Lock()
		if held.conn == conn {
			held.conn = nil
		}
		isOver := held.conn == nil && held.exited
		held.changed.Broadcast()
		held.mu.Unlock()
		if isOver {
			k.forget(held)
		}
	}()
	if writeJSONFrame(conn, frameAnswer, keeperAnswer{Backlog: len(backlog)}) != nil || writeOutput(conn, backlog) != nil {
		conn.Close()
		return
	}
	for {
		held.mu.Lock()
		for held.conn == conn && !held.exited && position == held.history.end() {
			held.changed.Wait()
		}
		if held.conn != conn {
			held.mu.Unlock()
			return
		}
		var output []byte
		if position < held.history.start {
			// pi-web did not read for long. Begin anew, with a clear screen.
			output = append([]byte("\x1bc"), held.history.prelude()...)
			position = held.history.start
		}
		output = append(output, held.history.data[position-held.history.start:]...)
		position = held.history.end()
		isLast, code := held.exited, held.code
		held.mu.Unlock()
		if writeOutput(conn, output) != nil {
			conn.Close()
			return
		}
		if isLast {
			k.forget(held)
			_ = writeFrame(conn, frameExit, binary.BigEndian.AppendUint32(nil, uint32(int32(code))))
			return
		}
	}
}

func writeOutput(conn net.Conn, output []byte) error {
	for len(output) > 0 {
		piece := output[:min(len(output), sendChunk)]
		if err := writeFrame(conn, frameOutput, piece); err != nil {
			return err
		}
		output = output[len(piece):]
	}
	return nil
}

func (h *heldShell) receive(conn net.Conn) {
	for {
		kind, payload, err := readFrame(conn)
		if err != nil {
			return
		}
		switch kind {
		case frameInput:
			select {
			case h.input <- payload:
			default: // As in viewer.write.
			}
		case frameResize:
			var size keeperSize
			if json.Unmarshal(payload, &size) != nil {
				return
			}
			h.mu.Lock()
			h.Cols, h.Rows = clampSize(size.Cols, size.Rows)
			_ = h.shell.Resize(h.Cols, h.Rows)
			h.mu.Unlock()
		case frameEnd:
			go h.shell.End(hangupGrace, h.done)
		}
	}
}
