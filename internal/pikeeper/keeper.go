//go:build !windows

package pikeeper

import (
	"bufio"
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"io"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"sync/atomic"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/boottime"
	"pi-web/internal/ownerlock"
)

// Keeper holds pis. Its methods are called for each connection.
type Keeper struct {
	webDir   string
	hasJobs  func() bool  // whether something else runs in the keeper's unit
	recorded atomic.Int64 // bytes of all records

	alone, empty time.Duration // for tests

	mu  sync.Mutex
	pis map[string]*heldPi
	// starting has the sessions for which a start is under way, closed when it is over.
	starting map[string]chan struct{}
	piWebs   int       // connections of a pi-web that is there
	users    int       // connections that take or have a pi, also one that has ended
	left     time.Time // when the last of them ended
	emptied  time.Time
	closed   bool
	running  sync.WaitGroup
}

type heldPi struct {
	Pi
	cmd   *exec.Cmd
	stdin io.WriteCloser
	lock  *ownerlock.Owner
	ended chan struct{} // closed when the process is gone and its lines are

	// taking is held while one pi-web takes the pi from another.
	taking sync.Mutex
	// sending is held from a line's place in the record until pi has it.
	sending sync.Mutex

	mu      sync.Mutex
	changed *sync.Cond
	record  record
	note    json.RawMessage
	noteAt  time.Duration
	// session is the file, held open: while it is, the system gives its number to no other.
	session *os.File
	conn    *connection // of the pi-web that has it
	unseen  time.Time   // since when there is none
	users   int         // connections that take or have the pi, see Keeper.use
	webDir  string
	signed  time.Time // when the sign was last written, zero without one
	exit    *Exit
	// isEnding: it was killed. Nobody waits for a pi-web any more.
	isEnding bool
	stderr   tail
}

// connection is of one pi-web. waiting is not sent yet.
type connection struct {
	net.Conn
	waiting [][]byte
	bytes   int
	over    chan struct{} // closed when all that it sent has been read
}

// NewKeeper needs to know whether something else runs in its unit, which ends with it.
func NewKeeper(agentDir string, hasJobs func() bool) *Keeper {
	clearSigns(agentdir.WebDir(agentDir))
	return &Keeper{webDir: agentdir.WebDir(agentDir), hasJobs: hasJobs, alone: alone, empty: empty,
		pis: map[string]*heldPi{}, starting: map[string]chan struct{}{}, left: time.Now(), emptied: time.Now()}
}

// Serve returns when ctx ends, or when nobody needs the keeper any more. All pis have ended
// then.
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
	ticker := time.NewTicker(min(k.empty, time.Second))
	defer ticker.Stop()
	for !k.isOver() {
		select {
		case <-ctx.Done():
		case <-ticker.C:
			continue
		}
		break
	}
	listener.Close()
	k.mu.Lock()
	k.closed = true
	for _, pi := range k.pis {
		pi.kill()
	}
	k.mu.Unlock()
	k.running.Wait()
}

// isOver also ends the pis that no pi-web has for too long.
func (k *Keeper) isOver() bool {
	k.mu.Lock()
	defer k.mu.Unlock()
	for _, pi := range k.pis {
		pi.mu.Lock()
		if pi.conn == nil && time.Since(pi.unseen) > k.alone {
			pi.killLocked()
		}
		pi.signLocked()
		pi.mu.Unlock()
	}
	if k.piWebs == 0 && time.Since(k.left) > k.alone {
		return true
	}
	return len(k.pis) == 0 && k.users == 0 && time.Since(k.emptied) > k.empty && !k.hasJobs()
}

func (k *Keeper) hasPiWeb() (gone func()) {
	k.mu.Lock()
	defer k.mu.Unlock()
	k.piWebs++
	return func() {
		k.mu.Lock()
		defer k.mu.Unlock()
		k.piWebs--
		k.left = time.Now()
	}
}

func (k *Keeper) serve(conn net.Conn) {
	_ = conn.SetDeadline(time.Now().Add(firstWord))
	decoder := json.NewDecoder(conn)
	var asked request
	if decoder.Decode(&asked) != nil {
		return
	}
	_ = conn.SetDeadline(time.Time{})
	refuse := func(err error) { _ = send(conn, answer{Error: err.Error()}) }
	switch asked.Op {
	case "list":
		_ = send(conn, answer{Pis: k.list()})
	case "stay":
		defer k.hasPiWeb()()
		if send(conn, answer{}) == nil {
			_, _ = io.Copy(io.Discard, conn) // until pi-web is gone
		}
	case "end":
		if err := k.end(k.held(asked.ID)); err != nil {
			refuse(err)
			return
		}
		_ = send(conn, answer{})
	case "start", "attach":
		defer k.hasPiWeb()()
		pi, err := k.use(asked.ID), ErrUnknown
		if asked.Op == "start" {
			pi, err = k.start(asked.Start)
		}
		if pi == nil {
			refuse(err)
			return
		}
		defer k.release(pi)
		k.show(pi, conn, decoder)
	default:
		refuse(errors.New("unknown request"))
	}
}

func (k *Keeper) list() []Pi {
	k.mu.Lock()
	defer k.mu.Unlock()
	var pis []Pi
	for _, pi := range k.pis {
		pis = append(pis, pi.Pi)
	}
	return pis
}

func (k *Keeper) held(id string) *heldPi {
	k.mu.Lock()
	defer k.mu.Unlock()
	return k.pis[id]
}

// use is held for a connection: until release the lines stay, also when pi ends meanwhile.
func (k *Keeper) use(id string) *heldPi {
	k.mu.Lock()
	defer k.mu.Unlock()
	pi := k.pis[id]
	if pi != nil {
		pi.mu.Lock()
		defer pi.mu.Unlock()
		pi.users++
		k.users++
	}
	return pi
}

func (k *Keeper) release(pi *heldPi) {
	k.mu.Lock()
	defer k.mu.Unlock()
	k.emptied = time.Now()
	pi.mu.Lock()
	defer pi.mu.Unlock()
	pi.users--
	k.users--
	pi.clearLocked()
}

// clearLocked deletes the lines of a pi that has ended, once nobody takes it any more. One
// that was ended on purpose loses them at once, because its session may be deleted now.
func (p *heldPi) clearLocked() {
	switch {
	case p.exit == nil:
	case p.users == 0:
		p.record.clear()
		if p.session != nil {
			p.session.Close()
		}
	case p.isEnding:
		p.record.lose()
	}
}

// end returns once the pi, and with it its lines, is gone.
func (k *Keeper) end(pi *heldPi) error {
	if pi == nil {
		return nil
	}
	pi.kill()
	select {
	case <-pi.ended:
		return nil
	case <-time.After(endLimit):
		return errors.New("pi does not end")
	}
}

func (p *heldPi) kill() {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.killLocked()
}

func (p *heldPi) killLocked() {
	p.isEnding = true
	p.changed.Broadcast()
	_ = p.cmd.Process.Kill()
}

func (k *Keeper) start(asked Start) (*heldPi, error) {
	if len(asked.Command) == 0 || asked.SessionPath == "" {
		return nil, errors.New("a pi needs a command and a session")
	}
	// Two pis must not write to one session, also when it is started twice at once.
	defer k.reserve(asked.SessionPath)()
	k.mu.Lock()
	var older []*heldPi
	for _, pi := range k.pis {
		if pi.SessionPath == asked.SessionPath {
			older = append(older, pi)
		}
	}
	k.mu.Unlock()
	for _, pi := range older {
		if err := k.end(pi); err != nil {
			return nil, err
		}
	}

	lock, err := ownerlock.New(filepath.Join(k.webDir, "owners"))
	if err != nil {
		return nil, err
	}
	pi := &heldPi{
		Pi:   Pi{ID: rand.Text(), SessionID: asked.SessionID, SessionPath: asked.SessionPath, Owner: lock.ID, StartedAt: time.Now()},
		cmd:  exec.Command(asked.Command[0], asked.Command[1:]...),
		lock: lock, ended: make(chan struct{}), unseen: time.Now(), webDir: k.webDir, record: record{dir: k.webDir, all: &k.recorded},
	}
	pi.changed = sync.NewCond(&pi.mu)
	pi.cmd.Dir, pi.cmd.Env, pi.cmd.Stderr = asked.Dir, asked.Env, &pi.stderr
	pi.cmd.ExtraFiles = []*os.File{lock.File()}
	pi.cmd.WaitDelay = lastWords
	// Not StdoutPipe: Wait would close it before the last lines are read.
	stdout, output, err := os.Pipe()
	if err != nil {
		lock.Close()
		return nil, err
	}
	defer output.Close() // pi has it by then
	pi.cmd.Stdout = output
	giveUp := func(err error) (*heldPi, error) {
		stdout.Close()
		lock.Close()
		return nil, err
	}
	if pi.stdin, err = pi.cmd.StdinPipe(); err != nil {
		return giveUp(err)
	}

	k.mu.Lock()
	defer k.mu.Unlock()
	if k.closed {
		return giveUp(errors.New("the keeper ends"))
	}
	if err := pi.cmd.Start(); err != nil {
		return giveUp(err)
	}
	pi.PID = pi.cmd.Process.Pid
	pi.users = 1 // whoever started it
	k.users++
	k.pis[pi.ID] = pi
	k.running.Go(func() { k.follow(pi, stdout) })
	return pi, nil
}

func (k *Keeper) reserve(session string) (release func()) {
	k.mu.Lock()
	defer k.mu.Unlock()
	for k.starting[session] != nil {
		other := k.starting[session]
		k.mu.Unlock()
		<-other
		k.mu.Lock()
	}
	over := make(chan struct{})
	k.starting[session] = over
	return func() {
		k.mu.Lock()
		defer k.mu.Unlock()
		delete(k.starting, session)
		close(over)
	}
}

// follow reads what pi writes until it is gone.
func (k *Keeper) follow(pi *heldPi, stdout *os.File) {
	defer stdout.Close()
	gone := make(chan error, 1)
	go func() {
		err := pi.cmd.Wait() // it also closes stdin
		if errors.Is(err, exec.ErrWaitDelay) {
			err = nil // that program, not pi
		}
		_ = stdout.SetReadDeadline(time.Now().Add(lastWords))
		gone <- err
	}()
	reader := bufio.NewReaderSize(stdout, 64<<10)
	for {
		text, err := reader.ReadBytes('\n')
		if len(text) > 0 && text[len(text)-1] == '\n' {
			pi.wrote(string(text[:len(text)-1]))
		}
		if err != nil {
			break
		}
	}
	k.ended(pi, <-gone)
	pi.lock.Close()
	close(pi.ended)
}

// ended is one step: whoever asks for this pi gets all of it, with its exit, or nothing.
func (k *Keeper) ended(pi *heldPi, err error) {
	k.mu.Lock()
	defer k.mu.Unlock()
	delete(k.pis, pi.ID)
	k.emptied = time.Now()
	pi.mu.Lock()
	defer pi.mu.Unlock()
	pi.exit = &Exit{Stderr: pi.stderr.String()}
	if err != nil {
		pi.exit.Error = err.Error()
	}
	pi.signLocked()
	pi.clearLocked()
	pi.changed.Broadcast()
}

// wrote takes a line from pi. A pi-web that reads slowly holds pi up, as a pipe would.
func (p *heldPi) wrote(text string) {
	p.mu.Lock()
	defer p.mu.Unlock()
	encoded := p.addLocked(Line{Text: text})
	p.signLocked()
	if p.conn == nil {
		return
	}
	p.conn.waiting = append(p.conn.waiting, encoded)
	p.conn.bytes += len(encoded)
	p.changed.Broadcast()
	for p.conn != nil && p.conn.bytes > maxWaiting && !p.isEnding {
		p.changed.Wait()
	}
}

func (p *heldPi) addLocked(line Line) []byte {
	p.checkSessionLocked()
	line.At = boottime.Now()
	return p.record.add(&line)
}

// signLocked keeps the sign true. pi is done when pi-web has dropped all lines, and only
// pi-web can tell.
func (p *heldPi) signLocked() {
	needsSign := p.conn == nil && p.exit == nil && p.record.last > p.record.dropped
	switch {
	case needsSign && time.Since(p.signed) >= signEvery:
		writeSign(p.webDir, p.SessionPath, p.PID)
		p.signed = time.Now()
	case !needsSign && !p.signed.IsZero():
		_ = os.Remove(signPath(p.webDir, p.SessionPath))
		p.signed = time.Time{}
	}
}

// checkSessionLocked deletes the lines and the note if the session was deleted, moved or written anew.
// They count messages from 1, and one that was put back under the same name begins there
// again.
func (p *heldPi) checkSessionLocked() {
	if p.session == nil {
		// pi writes it with its first entry.
		p.session, _ = os.Open(p.SessionPath)
	} else if !p.hasSameSessionLocked() && !p.record.isBroken {
		p.record.lose()
		p.note = nil
	}
}

func (p *heldPi) hasSameSessionLocked() bool {
	own, err := p.session.Stat()
	there, thereErr := os.Stat(p.SessionPath)
	return err == nil && thereErr == nil && os.SameFile(own, there)
}

// give passes a line on to pi. It is in the record before pi has it, so a line that pi may
// have is never missing. It returns false when another pi-web has the pi: that one got the
// lines without this one, so pi must not get it.
func (p *heldPi) give(from *connection, text string) bool {
	p.sending.Lock()
	defer p.sending.Unlock()
	p.mu.Lock()
	if p.conn != from {
		p.mu.Unlock()
		return false
	}
	p.addLocked(Line{ToPi: true, Text: text})
	p.mu.Unlock()
	_, _ = io.WriteString(p.stdin, text+"\n") // one that is gone says so by its exit
	return true
}

// session is the file that pi-web meant. If another one is there by now, what came before
// it is lost.
func (p *heldPi) drop(from *connection, number uint64, session string, note json.RawMessage) {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.conn != from {
		return
	}
	p.record.drop(number)
	p.note, p.noteAt = note, boottime.Now()
	if session != fileID(p.SessionPath) {
		p.record.lose()
		p.note = nil
	} else if !p.record.isBroken && p.session != nil && !p.hasSameSessionLocked() {
		// pi-web knows of it: from here on the file that is there now counts.
		p.session.Close()
		p.session, _ = os.Open(p.SessionPath)
	}
}

// show gives the pi to the pi-web of conn until the connection or the pi ends.
func (k *Keeper) show(p *heldPi, conn net.Conn, decoder *json.Decoder) {
	mine := &connection{Conn: conn, over: make(chan struct{})}
	handover, lines := p.take(mine)
	go func() {
		defer close(mine.over)
		p.receive(mine, decoder)
		p.mu.Lock()
		if p.conn == mine {
			p.conn, p.unseen = nil, time.Now()
			p.signLocked()
		}
		p.changed.Broadcast()
		p.mu.Unlock()
	}()
	// Whatever fails here, receive goes on: what this pi-web has sent must reach pi.
	err := send(conn, answer{Pi: p.Pi, Handover: handover})
	if err == nil && lines != nil {
		if _, copyErr := io.Copy(conn, lines); copyErr != nil {
			// The lines are gone, or pi-web is. It must not wait for the rest.
			p.mu.Lock()
			exit := p.exit
			p.mu.Unlock()
			if exit != nil {
				_ = send(conn, fromKeeper{Exit: exit})
			}
			return
		}
	}
	for err == nil {
		p.mu.Lock()
		for p.conn == mine && p.exit == nil && len(mine.waiting) == 0 {
			p.changed.Wait()
		}
		waiting, exit, isMine := mine.waiting, p.exit, p.conn == mine
		mine.waiting, mine.bytes = nil, 0
		p.changed.Broadcast()
		p.mu.Unlock()
		if !isMine {
			break
		}
		for _, encoded := range waiting {
			if _, err = conn.Write(encoded); err != nil {
				break
			}
		}
		if err == nil && len(waiting) == 0 && exit != nil {
			_ = send(conn, fromKeeper{Exit: exit})
			return
		}
	}
	<-mine.over
}

// take gives the pi to mine, with the lines so far. It waits a moment for what the pi-web
// before has sent and is still under way. After that nothing of it reaches pi, see give.
func (p *heldPi) take(mine *connection) (Handover, io.Reader) {
	p.taking.Lock()
	defer p.taking.Unlock()
	p.mu.Lock()
	before := p.conn
	p.mu.Unlock()
	if before != nil {
		select {
		case <-before.over:
		case <-time.After(time.Second):
			before.Close() // it hangs, or pi does not read
		}
	}
	// In one step: a line that pi writes now is either in the lines or comes after them.
	p.mu.Lock()
	defer p.mu.Unlock()
	p.conn = mine
	p.changed.Broadcast()
	p.signLocked()
	p.checkSessionLocked()
	handover := p.record.handover()
	handover.Note, handover.NoteAt, handover.Now = p.note, p.noteAt, boottime.Now()
	if p.record.file == nil {
		return handover, nil
	}
	return handover, io.NewSectionReader(p.record.file, 0, p.record.size)
}

func (p *heldPi) receive(from *connection, decoder *json.Decoder) {
	for {
		var message toKeeper
		if decoder.Decode(&message) != nil {
			return
		}
		if message.Text != nil && !p.give(from, *message.Text) {
			return
		}
		if message.Drop > 0 {
			p.drop(from, message.Drop, message.Session, message.Note)
		}
	}
}

// tail keeps the end of what is written to it.
type tail struct {
	mu   sync.Mutex
	text []byte
}

const maxStderr = 64 << 10

func (t *tail) Write(p []byte) (int, error) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.text = append(t.text, p...)
	if len(t.text) > 2*maxStderr {
		t.text = append([]byte(nil), t.text[len(t.text)-maxStderr:]...)
	}
	return len(p), nil
}

func (t *tail) String() string {
	t.mu.Lock()
	defer t.mu.Unlock()
	return string(t.text[max(0, len(t.text)-maxStderr):])
}
