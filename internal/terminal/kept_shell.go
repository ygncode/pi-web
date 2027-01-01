package terminal

import (
	"cmp"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"sync"
	"time"
)

// keeperTimeout is for a request. A keeper that does not answer must not hold up pi-web.
const keeperTimeout = 5 * time.Second

// KeeperClient reaches the keeper from pi-web.
type KeeperClient struct {
	Socket string
	// FindSocket is asked instead where the path may not be known yet.
	FindSocket func() (string, error)
	// Launch starts a keeper and returns once it listens.
	Launch func() error
	// MayKeep is whether a shell in this folder can go on without pi-web. Nil: always.
	MayKeep func(dir string) bool
	// timeout is for tests, keeperTimeout without one.
	timeout time.Duration
}

func (c *KeeperClient) dial(limit time.Duration) (net.Conn, error) {
	socket := c.Socket
	if c.FindSocket != nil {
		var err error
		if socket, err = c.FindSocket(); err != nil {
			return nil, err
		}
	}
	return net.DialTimeout("unix", socket, limit)
}

func (c *KeeperClient) ask(request keeperRequest) (net.Conn, keeperAnswer, error) {
	var answer keeperAnswer
	timeout := cmp.Or(c.timeout, keeperTimeout)
	conn, err := c.dial(timeout)
	if err != nil {
		return nil, answer, err
	}
	_ = conn.SetDeadline(time.Now().Add(timeout))
	err = writeJSONFrame(conn, frameRequest, request)
	var kind byte
	var payload []byte
	if err == nil {
		kind, payload, err = readFrame(conn, maxRequest)
	}
	if err == nil && kind != frameAnswer {
		err = errors.New("the keeper gave no answer")
	}
	if err == nil {
		err = json.Unmarshal(payload, &answer)
	}
	if err == nil && answer.Error != "" {
		err = errors.New(answer.Error)
	}
	if err != nil {
		conn.Close()
		return nil, answer, err
	}
	return conn, answer, nil
}

// isNotThere: no keeper runs.
func isNotThere(err error) bool {
	var unreachable *net.OpError
	return errors.As(err, &unreachable) && unreachable.Op == "dial"
}

func (c *KeeperClient) list() ([]Kept, error) {
	conn, answer, err := c.ask(keeperRequest{Op: "list"})
	if err != nil {
		return nil, err
	}
	conn.Close()
	return answer.Kept, nil
}

// end ends shells without showing them.
func (c *KeeperClient) end(ids ...string) error {
	conn, _, err := c.ask(keeperRequest{Op: "end", IDs: ids})
	if err == nil {
		conn.Close()
	}
	return err
}

// stay tells the keeper that pi-web is there. gone is closed when the connection ends.
func (c *KeeperClient) stay() (gone <-chan struct{}, leave func(), err error) {
	conn, _, err := c.ask(keeperRequest{Op: "stay"})
	if err != nil {
		return nil, nil, err
	}
	_ = conn.SetDeadline(time.Time{})
	ended := make(chan struct{})
	go func() {
		defer close(ended)
		_, _, _ = readFrame(conn, 0)
		conn.Close()
	}()
	return ended, func() { conn.Close() }, nil
}

// startSupported checks that an older keeper can honor this shell's metadata.
func (c *KeeperClient) startSupported(kept Kept, env []string) (*keptShell, error) {
	if kept.Kind == keptOwn && kept.LocalOffRevision == 0 {
		return c.start(kept, env)
	}
	ask := func() (keeperAnswer, error) {
		conn, answer, err := c.ask(keeperRequest{Op: "list"})
		if err == nil {
			conn.Close()
		}
		return answer, err
	}
	answer, err := ask()
	if isNotThere(err) {
		if err := c.Launch(); err != nil {
			return nil, fmt.Errorf("the keeper did not start: %w", err)
		}
		answer, err = ask()
	}
	if err != nil {
		return nil, err
	}
	if kept.Kind == keptWebsite && !answer.Website {
		return nil, errors.New("the keeper that runs is from before terminals of the website")
	}
	if kept.Kind == keptOwn && !answer.LocalOffRevision {
		return nil, errors.New("the keeper that runs does not know the local terminal revision")
	}
	return c.start(kept, env)
}

func (c *KeeperClient) start(kept Kept, env []string) (*keptShell, error) {
	request := keeperRequest{Op: "start", Kept: kept, Env: env}
	conn, _, err := c.ask(request)
	if isNotThere(err) {
		if err := c.Launch(); err != nil {
			return nil, fmt.Errorf("the keeper did not start: %w", err)
		}
		conn, _, err = c.ask(request)
	}
	if err != nil {
		return nil, err
	}
	if err := writeFrame(conn, frameKnown, nil); err != nil {
		conn.Close()
		return nil, err
	}
	return newKeptShell(c, kept.ID, conn), nil
}

// attach returns a shell that went on without pi-web, and what it wrote.
func (c *KeeperClient) attach(id string) (sh *keptShell, backlog []byte, err error) {
	conn, answer, err := c.ask(keeperRequest{Op: "attach", Kept: Kept{Info: Info{ID: id}}})
	if err != nil {
		return nil, nil, err
	}
	for len(backlog) < answer.Backlog {
		kind, output, err := readFrame(conn, maxFrame)
		if err == nil && kind != frameOutput {
			err = errors.New("the keeper did not give what the terminal wrote")
		}
		if err != nil {
			conn.Close()
			return nil, nil, err
		}
		backlog = append(backlog, output...)
	}
	return newKeptShell(c, id, conn), backlog, nil
}

// keptShell is a shell that a keeper holds. It ends for pi-web when the connection does.
type keptShell struct {
	client  *KeeperClient
	id      string
	conn    net.Conn
	writeMu sync.Mutex
	rest    []byte
	exited  chan struct{}
	once    sync.Once
	code    int
}

func newKeptShell(client *KeeperClient, id string, conn net.Conn) *keptShell {
	_ = conn.SetDeadline(time.Time{})
	return &keptShell{client: client, id: id, conn: conn, exited: make(chan struct{}), code: -1}
}

func (s *keptShell) end() { s.once.Do(func() { close(s.exited) }) }

func (s *keptShell) Read(p []byte) (int, error) {
	for len(s.rest) == 0 {
		kind, payload, err := readFrame(s.conn, maxFrame)
		if err != nil {
			s.end()
			return 0, err
		}
		switch {
		case kind == frameOutput:
			s.rest = payload
		case kind == frameExit && len(payload) == 4:
			s.code = int(int32(binary.BigEndian.Uint32(payload)))
			s.end()
			return 0, io.EOF
		}
	}
	n := copy(p, s.rest)
	s.rest = s.rest[n:]
	return n, nil
}

func (s *keptShell) send(kind byte, payload []byte) error {
	s.writeMu.Lock()
	defer s.writeMu.Unlock()
	return writeFrame(s.conn, kind, payload)
}

func (s *keptShell) Write(p []byte) (int, error) {
	for rest := p; len(rest) > 0; {
		piece := rest[:min(len(rest), sendChunk)]
		if err := s.send(frameInput, piece); err != nil {
			return len(p) - len(rest), err
		}
		rest = rest[len(piece):]
	}
	return len(p), nil
}

// extend tells how long a shell of the website may still run.
func (s *keptShell) extend(left KeptLeft) error {
	payload, err := json.Marshal(left)
	if err != nil {
		return err
	}
	return s.send(frameLeft, payload)
}

func (s *keptShell) Resize(cols, rows int) error {
	payload, err := json.Marshal(keeperSize{cols, rows})
	if err != nil {
		return err
	}
	return s.send(frameResize, payload)
}

// End leaves the grace to the keeper, which kills what is left. If it cannot be asked,
// Manager.follow does it later.
func (s *keptShell) End(grace time.Duration, ended <-chan struct{}) {
	_ = s.client.end(s.id)
	select {
	case <-ended:
	case <-time.After(2 * grace):
		_ = s.Close()
	}
}

func (s *keptShell) Wait() int {
	<-s.exited
	return s.code
}

func (s *keptShell) Close() error { return s.conn.Close() }
