package server

import (
	"fmt"
	"net/http"
	"sync"
	"time"
)

const (
	// runEndMaxAge is how late a hub that was not connected still hears of a
	// finished run.
	runEndMaxAge = 5 * time.Minute
	maxRunEnds   = 100
	runEndEvent  = "run-end"
)

// runEndHeartbeat must stay well below the silence a hub takes for a dead
// connection.
var runEndHeartbeat = 25 * time.Second

// runEnd is one finished run, as told to a hub. Epoch and Seq identify it: the
// epoch changes with every start of the server.
type runEnd struct {
	Epoch        string `json:"epoch"`
	Seq          int64  `json:"seq"`
	SessionID    string `json:"sessionId"`
	Schedule     string `json:"schedule,omitempty"`
	NeverStarted bool   `json:"neverStarted,omitempty"`
	// Swarm is the kind of news about a swarm, whose lead SessionID is then.
	Swarm string `json:"swarm,omitempty"`
	// AgeMs instead of a time, because two machines' clocks can differ.
	AgeMs int64 `json:"ageMs"`

	at time.Time
}

// runEnds remembers this machine's last finished runs.
type runEnds struct {
	epoch string
	now   func() time.Time

	mu     sync.Mutex
	seq    int64
	recent []runEnd
	added  chan struct{} // closed by the next add
}

func newRunEnds(now func() time.Time) *runEnds {
	return &runEnds{epoch: newSessionIndexEpoch(), now: now, added: make(chan struct{})}
}

func (e *runEnds) add(end runEnd) {
	if e == nil {
		return
	}
	e.mu.Lock()
	defer e.mu.Unlock()
	e.seq++
	// Round drops the monotonic clock, which stands still while a laptop sleeps.
	end.Epoch, end.Seq, end.at = e.epoch, e.seq, e.now().Round(0)
	e.recent = append(e.recent, end)
	if len(e.recent) > maxRunEnds {
		e.recent = append([]runEnd(nil), e.recent[len(e.recent)-maxRunEnds:]...)
	}
	close(e.added)
	e.added = make(chan struct{})
}

// after returns the ends later than seq that are not too old, and a channel
// that is closed once there are more.
func (e *runEnds) after(seq int64) ([]runEnd, <-chan struct{}) {
	e.mu.Lock()
	defer e.mu.Unlock()
	var ends []runEnd
	for _, end := range e.recent {
		age := e.now().Round(0).Sub(end.at)
		if end.Seq > seq && age <= runEndMaxAge {
			end.AgeMs = max(0, age.Milliseconds())
			ends = append(ends, end)
		}
	}
	return ends, e.added
}

// handleRunEnds streams this machine's finished runs to a hub, which turns them
// into push notifications. It starts with the recent ones, so that a hub misses
// nothing during a short interruption; the hub knows which it has had.
func (s *Server) handleRunEnds(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	flusher, ok := w.(http.Flusher)
	if !ok {
		writeJSONError(w, http.StatusInternalServerError, "streaming not supported")
		return
	}
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	fmt.Fprint(w, ":ok\n\n")

	heartbeat := time.NewTicker(runEndHeartbeat)
	defer heartbeat.Stop()
	var seen int64
	for first := true; ; first = false {
		ends, added := s.runEnds.after(seen)
		if len(ends) > 0 {
			seen = ends[len(ends)-1].Seq
		}
		if first {
			ends = s.stillFinished(ends)
		}
		for _, end := range ends {
			if msg, err := formatSSEJSONEvent(runEndEvent, end); err == nil {
				fmt.Fprint(w, msg+"\n\n")
			}
		}
		flusher.Flush()
		select {
		case <-added:
		case <-heartbeat.C:
			fmt.Fprint(w, ":\n\n")
		case <-r.Context().Done():
			return
		}
	}
}

// stillFinished keeps each session's last end, and none of a session that works on
// a response again: "Response ready" would be wrong by now. A question is one of another
// session of the swarm, so neither says that it is answered. A shell command or a
// compaction does not take a response back.
func (s *Server) stillFinished(ends []runEnd) []runEnd {
	type news struct {
		sessionID  string
		isQuestion bool
	}
	of := func(end runEnd) news { return news{end.SessionID, end.Swarm == swarmNeedsYou} }
	last := map[news]int64{}
	for _, end := range ends {
		last[of(end)] = end.Seq
	}
	s.lastKnownMu.Lock()
	defer s.lastKnownMu.Unlock()
	var kept []runEnd
	for _, end := range ends {
		_, running := s.lastKnown[end.SessionID]
		responding := running && !s.withoutResponse[end.SessionID]
		if last[of(end)] == end.Seq && (!responding || end.Swarm == swarmNeedsYou) {
			kept = append(kept, end)
		}
	}
	return kept
}
