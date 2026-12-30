package server

import (
	"net/http"
	"sync"
	"time"
)

const (
	// Longer than a browser waits for the answer to a request.
	stoppedSendsKept = time.Hour
	maxSendIDLength  = 100
	maxStoppedSends  = 1000
)

// stoppedSends remembers messages that were still on their way when their Stop arrived.
// They are refused, and the browser puts them back into the box.
type stoppedSends struct {
	mu  sync.Mutex
	ids map[string]time.Time
}

func (s *stoppedSends) add(ids []string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.ids == nil {
		s.ids = map[string]time.Time{}
	}
	now := time.Now()
	for id, stoppedAt := range s.ids {
		if now.Sub(stoppedAt) > stoppedSendsKept {
			delete(s.ids, id)
		}
	}
	for _, id := range ids {
		if id != "" && len(id) <= maxSendIDLength && len(s.ids) < maxStoppedSends {
			s.ids[id] = now
		}
	}
}

func (s *stoppedSends) has(id string) bool {
	return s.unlessStopped(id, func() {})
}

// unlessStopped calls start, unless the message was stopped. A Stop comes either before
// start, or after it and then finds the message in line.
func (s *stoppedSends) unlessStopped(id string, start func()) (isStopped bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, isStopped := s.ids[id]; isStopped {
		return true
	}
	start()
	return false
}

func writeStoppedSend(w http.ResponseWriter) {
	writeJSON(w, http.StatusConflict, map[string]any{"error": "stopped before it arrived", "stopped": true})
}
