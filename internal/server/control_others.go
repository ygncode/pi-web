package server

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"pi-web/internal/control"
	"pi-web/internal/remote"
	"pi-web/internal/sessions"
)

// ── News for the computers that asked here ─────────────────────────────────

const (
	maxControlNews = 100
	// controlNewsMaxAge is how late a computer still hears of something that happened
	// while there was no line.
	controlNewsMaxAge = 10 * time.Minute
)

// controlNewsOut waits for the line. In memory: after a restart the one who asked looks
// by himself once his time is up.
type controlNewsOut struct {
	mu      sync.Mutex
	waiting []outgoingControlNews
	added   chan struct{} // closed by the next one
}

type outgoingControlNews struct {
	caller control.Caller
	news   remote.ControlNews
	at     time.Time
}

func (s *Server) tellController(job control.Job) {
	s.queueControlNews(job.Caller, remote.ControlNews{Number: job.Number, SessionID: job.SessionID, State: string(job.State)})
}

// tellControllerOfRun is for the end of each run of a session that another computer
// started, also one that the user began there.
func (s *Server) tellControllerOfRun(sessionID string) {
	if s.control == nil {
		return // a Server of a test, without a database
	}
	caller, err := s.control.Of(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	if caller.ID != "" {
		s.queueControlNews(caller, remote.ControlNews{SessionID: sessionID, State: "finished"})
	}
}

func (s *Server) queueControlNews(caller control.Caller, news remote.ControlNews) {
	out := &s.controlOut
	out.mu.Lock()
	defer out.mu.Unlock()
	out.waiting = append(out.waiting, outgoingControlNews{caller, news, s.now()})
	out.waiting = out.waiting[max(0, len(out.waiting)-maxControlNews):]
	close(out.added)
	out.added = make(chan struct{})
}

// FollowControlNews hands over what waits for computers of this connection.
func (s *Server) FollowControlNews(ctx context.Context, enrollment string, onNews func(remote.ControlNews)) {
	out := &s.controlOut
	for {
		out.mu.Lock()
		waiting, added := out.waiting, out.added
		out.waiting = nil
		out.mu.Unlock()
		for _, each := range waiting {
			id, ok := strings.CutPrefix(each.caller.ID, remote.ControlCaller{}.Scope(enrollment))
			if ok && s.now().Sub(each.at) <= controlNewsMaxAge {
				each.news.Computer = id
				onNews(each.news)
			}
		}
		select {
		case <-added:
		case <-ctx.Done():
			return
		}
	}
}

// ── News of what this computer asked elsewhere ─────────────────────────────

// controlNewsIn remembers the last news, so that one that came between a request and the
// wait for it is not missed.
type controlNewsIn struct {
	epoch string

	mu     sync.Mutex
	seq    int
	recent []numberedControlNews
	added  chan struct{}
}

type numberedControlNews struct {
	seq  int
	news *remote.ControlNews // nil: the line was away
}

func newControlNewsIn() *controlNewsIn {
	return &controlNewsIn{epoch: newSessionIndexEpoch(), added: make(chan struct{})}
}

func (in *controlNewsIn) position() string {
	in.mu.Lock()
	defer in.mu.Unlock()
	return in.epoch + "." + strconv.Itoa(in.seq)
}

func (s *Server) HearControlNews(news *remote.ControlNews) {
	in := s.controlIn
	in.mu.Lock()
	defer in.mu.Unlock()
	in.seq++
	in.recent = append(in.recent, numberedControlNews{in.seq, news})
	in.recent = in.recent[max(0, len(in.recent)-maxControlNews):]
	close(in.added)
	in.added = make(chan struct{})
}

type controlNewsView struct {
	After string `json:"after"`
	// State is that of the news, "" when nothing came in time, and "look" when something
	// can have been missed.
	State     string `json:"state,omitempty"`
	Number    string `json:"number,omitempty"`
	SessionID string `json:"sessionId,omitempty"`
}

// next returns the first news about the request or the session after a position.
func (in *controlNewsIn) next(after, computer, number, sessionID string) (view controlNewsView, added <-chan struct{}) {
	in.mu.Lock()
	defer in.mu.Unlock()
	position := func(seq int) string { return in.epoch + "." + strconv.Itoa(seq) }
	epoch, text, _ := strings.Cut(after, ".")
	seq, err := strconv.Atoi(text)
	isKnown := epoch == in.epoch && err == nil
	if !isKnown || len(in.recent) > 0 && in.recent[0].seq > seq+1 {
		return controlNewsView{After: position(in.seq), State: "look"}, nil
	}
	for _, each := range in.recent {
		if each.seq <= seq {
			continue
		}
		if each.news == nil {
			return controlNewsView{After: position(each.seq), State: "look"}, nil
		}
		isIts := number != "" && each.news.Number == number || sessionID != "" && each.news.SessionID == sessionID
		if isIts && strings.EqualFold(each.news.Computer, computer) {
			return controlNewsView{After: position(each.seq), State: each.news.State, Number: each.news.Number, SessionID: each.news.SessionID}, nil
		}
	}
	return controlNewsView{After: position(in.seq)}, in.added
}

// ── What pi-web-ctl asks ───────────────────────────────────────────────────

const maxControlWait = 5 * time.Minute

// fromAnotherComputer reports whether the session, or one above it, was started by
// another computer.
func (s *Server) fromAnotherComputer(sessionID string) (bool, error) {
	for range 10 {
		if sessionID == "" {
			return false, nil
		}
		caller, err := s.control.Of(sessionID)
		if err != nil || caller.ID != "" {
			return true, err
		}
		if sessionID, err = s.swarms.Parent(sessionID); err != nil {
			return true, err
		}
	}
	return true, nil
}

// handleControlOthers: GET lists the computers that this one may ask through the website,
// POST asks one of them. Only for pi-web-ctl here: a page, a hub or the website must not
// use this computer as a step to another one.
func (s *Server) handleControlOthers(w http.ResponseWriter, r *http.Request) {
	if !s.fromLocalCLI(r) {
		writeJSONError(w, http.StatusForbidden, "run pi-web-ctl as the user who runs pi-web on this computer")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	configPath := remote.ConfigPath(s.agentDir)
	if r.Method == http.MethodGet {
		computers, err := remote.ControlComputers(r.Context(), configPath)
		if err != nil {
			writeJSONError(w, http.StatusServiceUnavailable, err.Error())
			return
		}
		if computers == nil {
			computers = []string{}
		}
		writeJSON(w, 0, map[string]any{"computers": computers})
		return
	}
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var ask struct {
		Computer string         `json:"computer"`
		Method   string         `json:"method"`
		Path     string         `json:"path"`
		Body     map[string]any `json:"body"`
	}
	if !decodeJSONBody(w, r, &ask) {
		return
	}
	caller, err := s.callingSession(r)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, "nothing was asked: "+err.Error()+". Try again")
		return
	}
	if isForeign, err := s.fromAnotherComputer(caller); err != nil || isForeign {
		writeJSONError(w, http.StatusForbidden, "refused: this session was started by another computer, so it cannot use a third one. Say in your answer what is left to do")
		return
	}
	var body json.RawMessage
	if ask.Body != nil {
		delete(ask.Body, "session")
		if caller != "" {
			if resolved, err := s.resolveSummary(caller); err == nil {
				ask.Body["session"] = sessions.PlainLine(resolved.Session.Name, maxControlName)
			}
		}
		body, _ = json.Marshal(ask.Body)
	}
	after := s.controlIn.position() // before it is asked, so that no news is missed
	answer, err := remote.Control(r.Context(), configPath, ask.Computer, ask.Method, ask.Path, body)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"status": answer.Status, "answer": answer.Body, "after": after})
}

// handleWaitForControl answers when there is news of a request or session. It asks
// nobody: the other computer tells by itself.
func (s *Server) handleWaitForControl(w http.ResponseWriter, r *http.Request) {
	if !s.fromLocalCLI(r) || r.Method != http.MethodGet {
		writeJSONError(w, http.StatusForbidden, "run pi-web-ctl as the user who runs pi-web on this computer")
		return
	}
	query := r.URL.Query()
	seconds, _ := strconv.Atoi(query.Get("seconds"))
	timer := time.NewTimer(min(max(time.Duration(seconds)*time.Second, 0), maxControlWait))
	defer timer.Stop()
	for {
		view, added := s.controlIn.next(query.Get("after"), query.Get("computer"), query.Get("number"), query.Get("session"))
		if view.State != "" {
			writeJSON(w, 0, view)
			return
		}
		select {
		case <-added:
		case <-timer.C:
			writeJSON(w, 0, view)
			return
		case <-s.streamCtx.Done():
			writeJSONError(w, http.StatusServiceUnavailable, "pi-web is ending")
			return
		case <-r.Context().Done():
			return
		}
	}
}
