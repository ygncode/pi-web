package workers

import "time"

// RunSource is where the messages of a session's current run came from.
type RunSource struct {
	PID int // of pi
	// Source is chat.Request.Source of every message pi got in this run, "" when they
	// differ or it is not known.
	Source string
	Since  time.Time // when pi got the first one
}

// runSourcer is implemented by workers that know it. ok is false without a run.
type runSourcer interface {
	RunSource() (run RunSource, ok bool)
}

// RunSources returns the current runs of all sessions.
func (m *Manager) RunSources() []RunSource {
	m.mu.Lock()
	defer m.mu.Unlock()
	var runs []RunSource
	for _, worker := range m.workers {
		if sourcer, ok := worker.(runSourcer); ok {
			if run, ok := sourcer.RunSource(); ok {
				runs = append(runs, run)
			}
		}
	}
	return runs
}
