package workers

import (
	"context"
	"slices"
	"sync"

	"pi-web/internal/chat"
)

// turn is the place of a message or command in the line of its session. It is taken
// when the request arrives, so that pi gets things in that order, also when it is
// still starting.
type turn struct {
	previous <-chan struct{} // over of the one before; nil without one
	over     chan struct{}   // closed when pi has it, or never will
	endOnce  sync.Once
	// message is nil for what Stop does not give back: a command, or the first
	// message of a StartRun, whose caller keeps it.
	message *chat.Request
	stop    context.CancelFunc

	mu         sync.Mutex // held while writing to pi, so that a Stop comes before or after
	stopped    bool
	handedOver bool
	unsent     bool // its caller keeps it, so Stop does not give it back too
}

// NotHandedOver is the error of a message that pi has not got: sending it again
// cannot make it arrive twice.
type NotHandedOver struct{ Err error }

func (e *NotHandedOver) Error() string { return e.Err.Error() }
func (e *NotHandedOver) Unwrap() error { return e.Err }

func (m *Manager) takeTurnLocked(sessionID string, message *chat.Request, stop context.CancelFunc) *turn {
	t := &turn{over: make(chan struct{}), message: message, stop: stop}
	if line := m.line[sessionID]; len(line) > 0 {
		t.previous = line[len(line)-1].over
	}
	m.line[sessionID] = append(m.line[sessionID], t)
	return t
}

func (m *Manager) leaveLineLocked(sessionID string, t *turn) {
	t.end()
	line := slices.DeleteFunc(m.line[sessionID], func(other *turn) bool { return other == t })
	if len(line) == 0 {
		delete(m.line, sessionID)
		return
	}
	m.line[sessionID] = line
}

// end lets the next one go. One that gave up early must not let it overtake those
// still in front.
func (t *turn) end() {
	t.endOnce.Do(func() {
		if t.previous == nil {
			close(t.over)
			return
		}
		select {
		case <-t.previous:
			close(t.over)
		default:
			go func() {
				<-t.previous
				close(t.over)
			}()
		}
	})
}

// holdBack stops it unless pi has it already.
func (t *turn) holdBack() bool {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.handedOver || t.stopped || t.unsent {
		return false
	}
	t.stopped = true
	t.stop()
	return true
}

// HoldBack stops the messages that isMeant and pi has not got, in every session: their
// send returns ErrStartStopped. When it returns, pi has each of the others.
func (m *Manager) HoldBack(isMeant func(chat.Request) bool) {
	m.mu.Lock()
	var meant []*turn
	for _, line := range m.line {
		for _, t := range line {
			if t.message != nil && isMeant(*t.message) {
				meant = append(meant, t)
			}
		}
	}
	m.mu.Unlock()
	for _, t := range meant {
		t.holdBack()
	}
}

type turnKey struct{}

// HandOver is how a worker writes a message or command to pi. It does not call write
// when Stop came first. The next in line goes on when write returns.
func HandOver(ctx context.Context, write func() error) error {
	t, ok := ctx.Value(turnKey{}).(*turn)
	if !ok {
		return write()
	}
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.stopped {
		return ErrStartStopped
	}
	if err := write(); err != nil {
		return err
	}
	t.handedOver = true
	t.end()
	return nil
}
