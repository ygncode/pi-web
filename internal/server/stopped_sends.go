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
// They are refused, and the browser puts them back into the box. It also remembers which
// messages have arrived, for a browser that never got the answer.
type stoppedSends struct {
	mu      sync.Mutex
	ids     map[string]time.Time
	arrived map[string]time.Time
}

func (s *stoppedSends) noteArrived(id string) {
	if id == "" || len(id) > maxSendIDLength {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.arrived == nil {
		s.arrived = map[string]time.Time{}
	}
	forgetOld(s.arrived)
	s.arrived[id] = time.Now()
}

func (s *stoppedSends) arrivedOf(ids []string) []string {
	s.mu.Lock()
	defer s.mu.Unlock()
	if len(ids) == 0 {
		return nil
	}
	arrived := []string{}
	for _, id := range ids {
		if _, ok := s.arrived[id]; ok {
			arrived = append(arrived, id)
		}
	}
	return arrived
}

func forgetOld(ids map[string]time.Time) {
	for id, at := range ids {
		if time.Since(at) > stoppedSendsKept {
			delete(ids, id)
		}
	}
}

func (s *stoppedSends) add(ids []string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.ids == nil {
		s.ids = map[string]time.Time{}
	}
	forgetOld(s.ids)
	for _, id := range ids {
		if id != "" && len(id) <= maxSendIDLength && len(s.ids) < maxStoppedSends {
			s.ids[id] = time.Now()
		}
	}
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
