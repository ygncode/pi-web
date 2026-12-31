package workers

import "context"

// pi links each entry to the last one it knows, and goes on from the last line of the
// file when it loads a session. A line that pi-web writes while pi writes too can be
// linked past pi's newest entry, and pi then forgets that entry. So pi-web writes to a
// session file only while no pi of its own can.

type sessionNamer interface {
	SetSessionName(ctx context.Context, name string) error
}

type idleHolder interface {
	WhileIdle(write func() error) error
}

// NameSession lets the session's pi write the name. Without a pi it calls write, and none
// starts until that is over.
func (m *Manager) NameSession(ctx context.Context, sessionID, name string, write func() error) error {
	return m.withSessionFile(sessionID, write, func(worker ChatWorker) error {
		if namer, ok := worker.(sessionNamer); ok {
			return namer.SetSessionName(ctx, name)
		}
		return whileIdle(worker, write)
	})
}

// WriteToSession calls write while no pi can write to the session, or returns
// ErrWorkerBusy.
func (m *Manager) WriteToSession(sessionID string, write func() error) error {
	return m.withSessionFile(sessionID, write, func(worker ChatWorker) error { return whileIdle(worker, write) })
}

func whileIdle(worker ChatWorker, write func() error) error {
	if holder, ok := worker.(idleHolder); ok {
		return holder.WhileIdle(write)
	}
	return ErrWorkerBusy
}

func (m *Manager) withSessionFile(sessionID string, withoutPi func() error, withPi func(ChatWorker) error) error {
	for {
		m.mu.Lock()
		if call := m.creating[sessionID]; call != nil {
			m.mu.Unlock()
			<-call.done
			continue
		}
		if held := m.startsHeld; held != nil {
			m.mu.Unlock()
			<-held
			continue
		}
		if m.left[sessionID] {
			m.mu.Unlock()
			return errEnding // its pi still writes to the file
		}
		if worker := m.workers[sessionID]; worker != nil && worker.Status().State != WorkerStateError {
			m.mu.Unlock()
			return withPi(worker)
		}
		// workerFor waits for it, and then starts pi itself.
		hold := &createCall{done: make(chan struct{})}
		m.creating[sessionID] = hold
		m.mu.Unlock()
		defer func() {
			m.mu.Lock()
			delete(m.creating, sessionID)
			m.mu.Unlock()
			close(hold.done)
		}()
		return withoutPi()
	}
}
