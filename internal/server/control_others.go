package server

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
)

// ── News for the computers that asked here ─────────────────────────────────

const (
	maxControlNews = 100
	// controlNewsMaxAge is how late a computer still hears of something that happened
	// while there was no line.
	controlNewsMaxAge = 10 * time.Minute
)

// The website passes on 60 news at once and then one a minute, and drops the rest without
// a word. So this computer sends fewer, and one ControlLook for what did not fit.
const (
	controlNewsAtOnce = 50
	controlNewsEvery  = time.Minute
	// controlUserAge is for how long a computer that wrote to a session here is told that
	// it may have missed something.
	controlUserAge = 30 * 24 * time.Hour
)

// controlNewsOut waits for the line. In memory: what a restart loses is covered by the
// ControlLook for each computer once there is a line again.
type controlNewsOut struct {
	mu      sync.Mutex
	waiting []outgoingControlNews
	added   chan struct{} // closed by the next one
	sent    float64       // of controlNewsAtOnce, less one with each controlNewsEvery
	sentAt  time.Time
}

// takePlace reports whether one more may be sent now.
func (out *controlNewsOut) takePlace(now time.Time) bool {
	out.mu.Lock()
	defer out.mu.Unlock()
	out.sent = max(0, out.sent-float64(now.Sub(out.sentAt))/float64(controlNewsEvery))
	out.sentAt = now
	if out.sent > controlNewsAtOnce-1 {
		return false
	}
	out.sent++
	return true
}

type outgoingControlNews struct {
	caller control.Caller
	news   remote.ControlNews
	at     time.Time
}

// tellControlUsers is for the end of each run of a session that other computers wrote to,
// also one that the user began.
func (s *Server) tellControlUsers(sessionID string) {
	if s.control == nil {
		return // a Server of a test, without a database
	}
	users, err := s.control.Users(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	// Nobody elsewhere wrote to what a session of another computer's swarm has started here.
	if lead := s.leadComputer(sessionID); lead != "" && !slices.Contains(users, lead) {
		users = append(users, lead)
	}
	for _, id := range users {
		s.queueControlNews(control.Caller{ID: id}, remote.ControlNews{SessionID: sessionID, State: "finished"})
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

// FollowControlNews hands over what waits for computers of this connection. It begins with
// a ControlLook for each that wrote to a session here or leads one: nobody knows what it has missed.
func (s *Server) FollowControlNews(ctx context.Context, enrollment string, onNews func(remote.ControlNews)) {
	if s.control == nil {
		return // a Server of a test, without a database
	}
	out := &s.controlOut
	scope := remote.ControlCaller{}.Scope(enrollment)
	owed := map[string]bool{} // computers that get a ControlLook
	users, err := s.control.RecentUsers(s.now().Add(-controlUserAge))
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	// Also one whose start got no answer, or whose order waits since long ago.
	leads, err := s.swarms.GuestComputers()
	if err != nil {
		fmt.Fprintf(os.Stderr, "swarms: %v\n", err)
	}
	for _, user := range slices.Concat(users, leads) {
		if id, ok := strings.CutPrefix(user, scope); ok {
			owed[id] = true
		}
	}
	for {
		out.mu.Lock()
		waiting, added := out.waiting, out.added
		out.waiting = nil
		out.mu.Unlock()
		for _, each := range waiting {
			id, ok := strings.CutPrefix(each.caller.ID, scope)
			if !ok || owed[id] {
				continue
			}
			if s.now().Sub(each.at) > controlNewsMaxAge || !out.takePlace(s.now()) {
				owed[id] = true
				continue
			}
			each.news.Computer = id
			onNews(each.news)
		}
		var later <-chan time.Time
		for id := range owed {
			if !out.takePlace(s.now()) {
				later = time.After(controlNewsEvery)
				break
			}
			delete(owed, id)
			onNews(remote.ControlNews{Computer: id, State: remote.ControlLook})
		}
		select {
		case <-added:
		case <-later:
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
	s.hearOfSwarms(news)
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
		if each.news.State == remote.ControlLook && each.news.Computer == computer {
			return controlNewsView{After: position(each.seq), State: remote.ControlLook}, nil
		}
		isIts := number != "" && each.news.Number == number || sessionID != "" && each.news.SessionID == sessionID
		if isIts && each.news.Computer == computer {
			return controlNewsView{After: position(each.seq), State: each.news.State, Number: each.news.Number, SessionID: each.news.SessionID}, nil
		}
	}
	return controlNewsView{After: position(in.seq)}, in.added
}

// ── What pi-web-ctl asks ───────────────────────────────────────────────────

const (
	maxControlWait = 5 * time.Minute
	maxControlHead = 16 << 10
)

// sendToComputer sends requests to another computer of the account, each once. A problem is
// a remote.ControlProblem. byUser: the user pressed it on a page here. By
// fromBrowser at that moment, never by isByUser: that is also true when nobody is found who asks.
func (s *Server) sendToComputer(id string, byUser bool) func(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error) {
	return func(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error) {
		ask := remote.ControlRequest{Computer: id, Method: method, Path: path, Body: body, ByUser: byUser, Headers: map[string]string{}}
		for name := range header {
			ask.Headers[name] = header.Get(name)
		}
		return remote.Control(ctx, remote.ConfigPath(s.agentDir), ask)
	}
}

// controlAfterHeader is where a wait for news of this request begins.
const controlAfterHeader = "X-Pi-Control-After"

// handleControlOthers: GET lists the computers that this one may use through the website,
// POST sends a request to one of them: a line of JSON, then the body as it is. Only for
// pi-web-ctl here: a page, a hub or the website must not use this computer as a step to
// another one.
func (s *Server) handleControlOthers(w http.ResponseWriter, r *http.Request) {
	if !s.fromLocalCLI(r) {
		writeJSONError(w, http.StatusForbidden, "run pi-web-ctl as the user who runs pi-web on this computer")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	configPath := remote.ConfigPath(s.agentDir)
	switch r.Method {
	case http.MethodGet:
		computers, off, err := remote.ControlComputers(r.Context(), configPath)
		if err != nil {
			writeJSONError(w, http.StatusServiceUnavailable, err.Error())
			return
		}
		s.noteWebsiteNames(append(computers, off...))
		writeJSON(w, 0, map[string]any{"computers": append([]remote.OtherComputer{}, computers...), "off": append([]remote.OtherComputer{}, off...)})
		return
	case http.MethodPost:
	default:
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	body := bufio.NewReaderSize(http.MaxBytesReader(w, r.Body, chat.DefaultMaxRequestBytes), maxControlHead)
	head, err := body.ReadSlice('\n')
	var ask remote.ControlRequest
	if err != nil || json.Unmarshal(head, &ask) != nil || ask.Computer == "" {
		writeJSONError(w, http.StatusBadRequest, "a line with to, method and path is required")
		return
	}
	ask.ByUser = false // only pi-web itself can say so
	path, _, _ := strings.Cut(ask.Path, "?")
	if machines.IsLeadOnly(path) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "only pi-web itself can send this", "code": machines.CodePathForbidden})
		return
	}
	// An update of the others that runs here would lose the computer.
	if (path == "/api/restart" || path == machines.SelfUpdatePath && ask.Method == http.MethodPost) && s.machineUpdate.active() {
		writeJSONError(w, http.StatusConflict, "an update of your machines is running")
		return
	}
	if ask.Method != http.MethodGet && ask.Method != http.MethodHead {
		ask.Body = body
	}
	w.Header().Set(controlAfterHeader, s.controlIn.position()) // before it is asked, so that no news is missed
	if ask.Method == http.MethodPost && createsSession[strings.TrimPrefix(path, "/")] {
		s.createThroughWebsite(w, r, ask, body)
		return
	}
	res, err := remote.Control(r.Context(), configPath, ask)
	var problem remote.ControlProblem
	if errors.As(err, &problem) {
		writeJSON(w, problem.Status, map[string]string{"error": problem.Text, "code": problem.Code})
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	defer res.Body.Close()
	w.Header().Set("Content-Type", res.Header.Get("Content-Type"))
	w.WriteHeader(res.StatusCode)
	var start bytes.Buffer // the answer to a message is short
	if _, err := io.Copy(w, io.TeeReader(res.Body, startOf{&start})); err != nil {
		panic(http.ErrAbortHandler) // or half an answer would look like a whole one
	}
	if res.StatusCode < http.StatusMultipleChoices {
		s.noteSentThroughWebsite(s.websiteKey(ask.Computer), ask.Method, ask.Path, start.Bytes())
	}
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

// startOf keeps the first part of what is written.
type startOf struct{ kept *bytes.Buffer }

func (s startOf) Write(part []byte) (int, error) {
	s.kept.Write(part[:min(len(part), max(0, maxControlHead-s.kept.Len()))])
	return len(part), nil
}
