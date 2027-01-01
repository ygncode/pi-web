package workers

type safeStopper interface {
	StopWhenSafe(stop bool) (isStopping bool)
}

// StopWhenSafe ends the session's run at the end of its current step, see internal/rpc.
// With false it goes on. isStopping: it was being ended already.
func (m *Manager) StopWhenSafe(sessionID string, stop bool) (isStopping bool) {
	m.mu.Lock()
	worker, ok := m.workers[sessionID].(safeStopper)
	m.mu.Unlock()
	return ok && worker.StopWhenSafe(stop)
}
