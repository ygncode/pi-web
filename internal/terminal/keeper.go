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
	// keeperAlone is how long a shell goes on that no pi-web shows, and the whole keeper
	// without any pi-web.
	keeperAlone = 10 * time.Minute
	// keeperEmpty is how long a keeper without shells waits. The next one is then of the
	// version that is installed by that time.
	keeperEmpty = 10 * time.Second
	// keeperFirstWord is how long a connection may say nothing.
	keeperFirstWord = 5 * time.Second
	// maxRequest is for the environment of a shell, maxFrame for everything after it.
	maxRequest = 8 << 20
	maxFrame   = 64 << 10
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
	// frameKnown: pi-web knows of the shell that it asked for. One that it does not know
	// of would run on without anybody seeing it.
	frameKnown = 'k'
	// frameLeft has a KeptLeft, for a shell of the website.
	frameLeft = 'l'
)

type keeperRequest struct {
	// Op is "list", "start", "attach", "end", or "stay", which says that pi-web is there
	// until the connection ends.
	Op   string
	Kept          // for start, of attach only the ID
	Env  []string // for start
	IDs  []string // for end
}

// The kinds of a kept shell: of this computer's own pages, or started through the
// piremotecontrol website. A pi-web that does not know the kind of a shell ends it: it
// could be somebody else's.
const (
	keptOwn     = "own"
	keptWebsite = "website"
)

// Kept is a shell and what pi-web needs to show it again.
type Kept struct {
	Info
	Kind       string
	Cols, Rows int
	Website    *KeptWebsite `json:",omitempty"`
	// LocalOffRevision is for shells of this computer's own pages.
	LocalOffRevision int64 `json:",omitempty"`
}

func (k Kept) offRevision() int64 {
	if k.Website != nil {
		return k.Website.OffRevision
	}
	return k.LocalOffRevision
}

// KeptWebsite says for whom a shell of the website is. Info.Owner does not travel.
type KeptWebsite struct {
	// Enrollment names the connection of this computer, see remote.Config.Enrollment. It
	// has no key in it.
	Enrollment  string
	Owner       string
	OffRevision int64 // The terminal must not have been turned off since this shell started.
	KeptLeft
}

// KeptLeft is how long the shell may still run, never a time of day: from now without
// another word of the website, and until the sign-in of its browser ends. 0 leaves it as
// it is.
type KeptLeft struct{ LineLeft, SignInLeft time.Duration }

type keeperAnswer struct {
	Error string
	Kept  []Kept // for list
	// Website: this keeper ends the shells of the website in time. One from before that
	// does not know the word.
	Website bool
	// LocalOffRevision: this keeper preserves the revision of shells opened locally.
	LocalOffRevision bool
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

func readFrame(r io.Reader, limit uint32) (kind byte, payload []byte, err error) {
	var head [5]byte
	if _, err := io.ReadFull(r, head[:]); err != nil {
		return 0, nil, err
	}
	size := binary.BigEndian.Uint32(head[1:])
	if size > limit {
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
	// piWebs are the connections that show a shell, or stay.
	piWebs int
	// alone and empty are since when there is no pi-web, and no shell.
	alone, empty time.Time
	closed       bool
	running      sync.WaitGroup
	// hasJobs is whether something runs that a shell left behind, such as with nohup.
	hasJobs func() bool

	aloneLimit, emptyLimit, firstWord time.Duration
	clock                             keeperClock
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
	conn    net.Conn
	unseen  time.Time // since when there is none
	isKnown bool      // see frameKnown
	ending  bool
	// line and signIn are for a shell of the website. isPast stays once one has passed.
	line, signIn deadline
	isPast       bool
}

// isPastLocked: an end that has come is final, whatever the clocks say later.
func (h *heldShell) isPastLocked(clock keeperClock) bool {
	h.isPast = h.isPast || h.Website != nil && clock.hasPassed(h.line, h.signIn)
	return h.isPast
}

// extendLocked looks at the clock last: the computer can sleep between any two lines here,
// and must not get a shell back that has ended meanwhile.
func (h *heldShell) extendLocked(clock keeperClock, left KeptLeft) {
	line, signIn := h.line, h.signIn
	if left.LineLeft > 0 {
		line = clock.in(min(left.LineLeft, keeperAlone))
	}
	if left.SignInLeft > 0 {
		signIn = clock.in(left.SignInLeft)
	}
	if !h.isPastLocked(clock) {
		h.line, h.signIn = line, signIn
	}
}

// NewKeeper needs to know whether something else runs in its unit, which ends with it.
func NewKeeper(hasJobs func() bool) *Keeper {
	return &Keeper{shells: map[string]*heldShell{}, alone: time.Now(), empty: time.Now(), hasJobs: hasJobs,
		aloneLimit: keeperAlone, emptyLimit: keeperEmpty, firstWord: keeperFirstWord, clock: realClock}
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
			go func() {
				defer conn.Close()
				k.serve(conn)
			}()
		}
	}()
	ticker := time.NewTicker(min(k.emptyLimit, time.Second))
	defer ticker.Stop()
	for !k.isOver() {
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
		k.endLocked(held)
	}
	k.mu.Unlock()
	k.running.Wait()
}

// isOver also ends the shells that no pi-web shows for too long.
func (k *Keeper) isOver() bool {
	k.mu.Lock()
	defer k.mu.Unlock()
	for _, held := range k.shells {
		held.mu.Lock()
		isLeft := held.conn == nil && time.Since(held.unseen) > k.aloneLimit || held.isPastLocked(k.clock)
		held.mu.Unlock()
		if isLeft {
			k.endLocked(held)
		}
	}
	if k.piWebs == 0 && time.Since(k.alone) > k.aloneLimit {
		return true
	}
	return len(k.shells) == 0 && time.Since(k.empty) > k.emptyLimit && !k.hasJobs()
}

func (k *Keeper) endLocked(held *heldShell) {
	held.mu.Lock()
	defer held.mu.Unlock()
	if !held.ending {
		held.ending = true
		k.running.Go(func() { held.shell.End(hangupGrace, held.done) })
	}
}

// hasPiWeb counts a connection until the returned function runs.
func (k *Keeper) hasPiWeb() (gone func()) {
	k.mu.Lock()
	defer k.mu.Unlock()
	k.piWebs++
	return func() {
		k.mu.Lock()
		defer k.mu.Unlock()
		k.piWebs--
		k.alone = time.Now()
	}
}

func (k *Keeper) serve(conn net.Conn) {
	_ = conn.SetDeadline(time.Now().Add(k.firstWord))
	kind, payload, err := readFrame(conn, maxRequest)
	var request keeperRequest
	if err != nil || kind != frameRequest || json.Unmarshal(payload, &request) != nil {
		return
	}
	_ = conn.SetDeadline(time.Time{})
	answer := func(answer keeperAnswer, err error) error {
		if err != nil {
			answer.Error = err.Error()
		}
		return writeJSONFrame(conn, frameAnswer, answer)
	}
	switch request.Op {
	case "list":
		_ = answer(keeperAnswer{Kept: k.list(), Website: true, LocalOffRevision: true}, nil)
	case "stay":
		defer k.hasPiWeb()()
		if answer(keeperAnswer{}, nil) == nil {
			_, _, _ = readFrame(conn, 0) // until pi-web is gone
		}
	case "end":
		k.mu.Lock()
		for _, id := range request.IDs {
			if held := k.shells[id]; held != nil {
				k.endLocked(held)
			}
		}
		k.mu.Unlock()
		_ = answer(keeperAnswer{}, nil)
	case "start", "attach":
		defer k.hasPiWeb()()
		held, err := k.held(request)
		if err != nil {
			_ = answer(keeperAnswer{}, err)
			return
		}
		k.show(held, conn, request.Op == "attach")
	default:
		_ = answer(keeperAnswer{}, errors.New("unknown request"))
	}
}

func (k *Keeper) list() []Kept {
	k.mu.Lock()
	defer k.mu.Unlock()
	kept := []Kept{}
	for _, held := range k.shells {
		held.mu.Lock()
		if !held.isPastLocked(k.clock) {
			kept = append(kept, held.Kept)
		}
		held.mu.Unlock()
	}
	return kept
}

func (k *Keeper) held(request keeperRequest) (*heldShell, error) {
	k.mu.Lock()
	defer k.mu.Unlock()
	known := k.shells[request.ID]
	switch {
	case request.Op == "attach" && known == nil:
		return nil, ErrUnknown
	case request.Op == "attach":
		known.mu.Lock()
		defer known.mu.Unlock()
		if known.isPastLocked(k.clock) {
			return nil, ErrUnknown
		}
		return known, nil
	case k.closed:
		return nil, errors.New("the keeper ends")
	case known != nil || request.ID == "" || request.Kind == "":
		return nil, errors.New("the terminal needs a new id and a kind")
	case (request.Kind == keptWebsite) != (request.Website != nil) ||
		request.Website != nil && (request.Website.Enrollment == "" || request.Website.Owner == "" ||
			request.Website.LineLeft <= 0 || request.Website.SignInLeft <= 0):
		return nil, errors.New("a terminal of the website needs to say for whom and how long")
	case len(k.shells) >= Limit:
		return nil, ErrLimit
	}
	sh, err := startShell(request.Dir, request.Env, request.Cols, request.Rows)
	if err != nil {
		return nil, err
	}
	held := &heldShell{Kept: request.Kept, shell: sh, input: make(chan []byte, inputQueue), done: make(chan struct{}), unseen: time.Now()}
	held.changed = sync.NewCond(&held.mu)
	if held.Website != nil {
		held.line = k.clock.in(min(held.Website.LineLeft, keeperAlone))
		held.signIn = k.clock.in(held.Website.SignInLeft)
	}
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
		k.empty = time.Now()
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
func (k *Keeper) show(held *heldShell, conn net.Conn, isAttached bool) {
	held.mu.Lock()
	if held.conn != nil {
		held.conn.Close()
	}
	held.conn = conn
	if isAttached {
		// Whoever takes it knows it. The word of the pi-web before may never be read.
		held.isKnown = true
	}
	backlog := append(held.history.prelude(), held.history.data...)
	position := held.history.end()
	held.mu.Unlock()

	received := make(chan struct{})
	go func() {
		defer close(received)
		held.receive(conn, k.clock)
		conn.Close()
		held.mu.Lock()
		if held.conn == conn {
			held.conn, held.unseen = nil, time.Now()
		}
		isOver := held.conn == nil && held.exited
		isLost := !held.isKnown
		held.changed.Broadcast()
		held.mu.Unlock()
		if isOver {
			k.forget(held)
		} else if isLost {
			// pi-web gave up before it got the answer, and has another one by now.
			k.mu.Lock()
			k.endLocked(held)
			k.mu.Unlock()
		}
	}()
	if writeJSONFrame(conn, frameAnswer, keeperAnswer{Backlog: len(backlog)}) != nil || writeOutput(conn, backlog) != nil {
		<-received // pi-web is gone, but what it said last can still wait here
		return
	}
	for {
		held.mu.Lock()
		for held.conn == conn && !held.exited && position == held.history.end() {
			held.changed.Wait()
		}
		if held.conn != conn || held.isPastLocked(k.clock) && !held.exited {
			// After sleep it can be past before anybody noticed. isOver ends it then.
			held.mu.Unlock()
			conn.Close()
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
			<-received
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

func (h *heldShell) receive(conn net.Conn, clock keeperClock) {
	for {
		kind, payload, err := readFrame(conn, maxFrame)
		if err != nil {
			return
		}
		h.mu.Lock()
		isPast := h.isPastLocked(clock)
		h.mu.Unlock()
		if isPast {
			return
		}
		switch kind {
		case frameLeft:
			var left KeptLeft
			if json.Unmarshal(payload, &left) != nil {
				return
			}
			h.mu.Lock()
			h.extendLocked(clock, left)
			h.mu.Unlock()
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
		case frameKnown:
			h.mu.Lock()
			h.isKnown = true
			h.mu.Unlock()
		}
	}
}
