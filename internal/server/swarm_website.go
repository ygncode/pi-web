package server

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/swarms"
)

// Sessions of a swarm on computers that are reached through the website. Every request to
// one costs the user's live time, so nothing here asks by a timer without an end: pi-web
// looks after news of that computer, when its own line is back, and when a page is opened.

const (
	// A computer refuses more than 8 requests of another one at once. The rest is for
	// pi-web-ctl.
	maxWebsiteAsks = 4
	// For this long a page gets what is known, unless there was news.
	websiteSeenAge = 5 * time.Minute
	// The same for a computer that did not answer.
	websiteOffAge = 30 * time.Second
	// A look that failed is repeated this often, each time after twice the time.
	websiteRetries   = 3
	maxWebsiteAnswer = 4 << 20
)

// websiteComputer splits the key of a computer that is reached through the website: the
// connection of this computer and the id there. No id of an added machine has a space.
func websiteComputer(key string) (enrollment, id string, ok bool) {
	return strings.Cut(key, " ")
}

// websiteKey is "" while this computer is not connected to the website.
func (s *Server) websiteKey(id string) string {
	config, err := remote.LoadConfig(remote.ConfigPath(s.agentDir))
	if err != nil || id == "" {
		return ""
	}
	return remote.ControlCaller{ID: id}.Scope(config.Enrollment())
}

// websiteRemote: ok is false when this computer was connected anew since. The others do
// not know it any more.
func (s *Server) websiteRemote(key string) (computer machines.Remote, ok bool) {
	_, id, _ := websiteComputer(key)
	name := id
	if known, ok := s.websiteNames.Load(id); ok {
		name = known.(string)
	}
	return machines.Remote{Machine: machines.Machine{ID: key, Name: name}, Send: s.askThroughWebsite(key, false)}, s.websiteKey(id) == key
}

// askThroughWebsite is sendToComputer for few requests at once. It reads the whole answer.
func (s *Server) askThroughWebsite(key string, byUser bool) machines.Sender {
	_, id, _ := websiteComputer(key)
	send := s.sendToComputer(id, byUser)
	return func(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error) {
		places, _ := s.websiteAsks.LoadOrStore(key, make(chan struct{}, maxWebsiteAsks))
		select {
		case places.(chan struct{}) <- struct{}{}:
			defer func() { <-places.(chan struct{}) }()
		case <-ctx.Done():
			return nil, ctx.Err()
		}
		res, err := send(ctx, method, path, header, body)
		if err != nil {
			return nil, err
		}
		defer res.Body.Close()
		content, err := io.ReadAll(io.LimitReader(res.Body, maxWebsiteAnswer))
		res.Body = io.NopCloser(bytes.NewReader(content))
		return res, err
	}
}

// noteWebsiteNames keeps how the computers are called.
func (s *Server) noteWebsiteNames(computers []remote.OtherComputer) {
	for _, computer := range computers {
		s.websiteNames.Store(computer.ID, computer.Name)
	}
}

// createThroughWebsite starts a session on another computer for pi-web-ctl.
func (s *Server) createThroughWebsite(w http.ResponseWriter, r *http.Request, ask remote.ControlRequest, body io.Reader) {
	target, err := url.Parse(ask.Path)
	if err != nil {
		writeJSONError(w, http.StatusBadRequest, "invalid path")
		return
	}
	key := s.websiteKey(ask.Computer)
	if key == "" { // it would be this computer
		writeJSONError(w, http.StatusServiceUnavailable, "this computer is not connected to the website")
		return
	}
	request := r.Clone(r.Context())
	request.URL, request.Body = target, io.NopCloser(body)
	s.createAway(w, request, awayTarget{key: key, send: func(w http.ResponseWriter, r *http.Request) {
		ask.Body = r.Body
		res, err := remote.Control(r.Context(), remote.ConfigPath(s.agentDir), ask)
		if err != nil {
			writeNotStarted(w, err)
			return
		}
		defer res.Body.Close()
		w.Header().Set("Content-Type", res.Header.Get("Content-Type"))
		w.WriteHeader(res.StatusCode)
		if _, err := io.Copy(w, res.Body); err != nil {
			panic(http.ErrAbortHandler)
		}
	}})
}

// writeNotStarted says in the words of isRefusal whether the session can have been created.
func writeNotStarted(w http.ResponseWriter, err error) {
	var problem remote.ControlProblem
	if !errors.As(err, &problem) { // nothing was sent
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	status := problem.Status
	if status >= http.StatusInternalServerError && !problem.IsUnknown() {
		status = http.StatusConflict // surely not created
	}
	writeJSON(w, status, map[string]string{"error": problem.Text, "code": problem.Code})
}

// ── When to look ───────────────────────────────────────────────────────────

// hearOfSwarms: news of a computer, or nil when the line of this one was away.
func (s *Server) hearOfSwarms(news *remote.ControlNews) {
	if news != nil {
		s.lookAtMachine(s.websiteKey(news.Computer))
		return
	}
	s.awaySigns.Range(func(key, _ any) bool {
		if _, _, ok := websiteComputer(key.(string)); ok {
			s.lookAtMachine(key.(string))
		}
		return true
	})
}

// followWebsite watches the computers of the website in wanted. following has those that
// it watches already.
func (s *Server) followWebsite(ctx context.Context, followers *sync.WaitGroup, following map[string]context.CancelFunc, wanted map[string]bool) {
	isWanted := func(key string) bool {
		_, _, ok := websiteComputer(key)
		return ok && wanted[key] && s.websiteKey(key[strings.Index(key, " ")+1:]) == key
	}
	for key, stop := range following {
		if !isWanted(key) {
			stop()
			delete(following, key)
			s.awaySigns.Delete(key)
		}
	}
	for key := range wanted {
		if following[key] != nil || !isWanted(key) {
			continue
		}
		watching, stop := context.WithCancel(ctx)
		following[key] = stop
		signs := make(chan struct{}, 1)
		signs <- struct{}{} // what happened while nobody watched
		s.awaySigns.Store(key, signs)
		followers.Go(func() { s.watchThroughWebsite(watching, key, signs) })
	}
}

// watchThroughWebsite is watchAway without a timer that goes on for ever.
func (s *Server) watchThroughWebsite(ctx context.Context, key string, signs <-chan struct{}) {
	_, id, _ := websiteComputer(key)
	if _, ok := s.websiteNames.Load(id); !ok {
		if computers, off, err := remote.ControlComputers(ctx, remote.ConfigPath(s.agentDir)); err == nil {
			s.noteWebsiteNames(append(computers, off...))
		}
	}
	seen := map[string]string{}
	failed := 0
	var retry <-chan time.Time
	for {
		select {
		case <-signs:
			failed = 0
		case <-retry:
		case <-ctx.Done():
			return
		}
		retry = nil
		computer, _ := s.websiteRemote(key)
		s.websiteSeen.drop(key)
		err := errors.Join(s.settleStarts(ctx, computer), s.deliverOrders(ctx, computer), s.lookAway(ctx, computer, seen))
		// Refused: it stays so until somebody changes something there.
		if err != nil && !errors.Is(err, machines.ErrUnauthorized) && failed < websiteRetries {
			retry = time.After(awayLookRetry << failed)
			failed++
		}
		s.websiteSeen.drop(key) // an order can have changed it since
		s.tellPagesToLook(key)
	}
}

// tellPagesToLook is for the pages of the sessions whose swarm has one on that computer.
func (s *Server) tellPagesToLook(key string) {
	all, err := s.swarms.AllAway()
	if err != nil {
		fmt.Fprintf(os.Stderr, "sessions on other machines: %v\n", err)
	}
	told := map[string]bool{}
	for _, away := range all {
		if away.Machine != key {
			continue
		}
		swarm, err := s.swarms.Of(away.StartedBy)
		if err != nil || swarm.ID == "" || told[swarm.ID] {
			continue
		}
		told[swarm.ID] = true
		for _, node := range swarm.Nodes {
			if node.SessionID != "" {
				s.broadcast(node.SessionID, "event: swarm-look\ndata: {}")
			}
		}
	}
}

// ── What is known ──────────────────────────────────────────────────────────

// websiteSeen keeps how the sessions on each computer stood at the last look.
type websiteSeen struct {
	mu   sync.Mutex
	last map[string]websiteLook
	// drops makes a look that began before the last news not count.
	drops int
	// forPage is when a page last caused a look. Each look makes the pages read again, so
	// without a limit that would go on for ever.
	forPage map[string]time.Time
}

func (seen *websiteSeen) mayLookForPage(key string, now time.Time) bool {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	if last, ok := seen.forPage[key]; ok && now.Sub(last) < websiteSeenAge {
		return false
	}
	if seen.forPage == nil {
		seen.forPage = map[string]time.Time{}
	}
	seen.forPage[key] = now
	return true
}

type websiteLook struct {
	age      time.Duration
	at       time.Time
	sessions map[string]swarmSession
}

func (seen *websiteSeen) drop(key string) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	delete(seen.last, key)
	seen.drops++
}

// fill puts what is known into places of answer. It reports whether all of it was.
func (seen *websiteSeen) fill(key string, now time.Time, answer []swarmSession, places []int) (isKnown bool, drops int) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	look, ok := seen.last[key]
	if !ok || now.Sub(look.at) > look.age {
		return false, seen.drops
	}
	for _, i := range places {
		if _, ok := look.sessions[answer[i].ID]; !ok && answer[i].ID != "" {
			return false, seen.drops // started since
		}
	}
	for _, i := range places {
		if known, ok := look.sessions[answer[i].ID]; ok {
			// Its place in the swarm and its orders are known here.
			known.StartedBy, known.Level, known.Pause, known.MachineName = answer[i].StartedBy, answer[i].Level, answer[i].Pause, answer[i].MachineName
			answer[i] = known
		}
	}
	return true, seen.drops
}

func (seen *websiteSeen) note(key string, now time.Time, answer []swarmSession, places []int, drops int) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	if seen.drops != drops {
		return
	}
	look := websiteLook{websiteSeenAge, now, map[string]swarmSession{}}
	for _, i := range places {
		if answer[i].State == "offline" {
			look.age = websiteOffAge
		}
		if answer[i].ID != "" {
			look.sessions[answer[i].ID] = answer[i]
		}
	}
	if seen.last == nil {
		seen.last = map[string]websiteLook{}
	}
	seen.last[key] = look
}

// askWebsiteComputer is askMachine, or what is known.
func (s *Server) askWebsiteComputer(ctx context.Context, computer machines.Remote, answer []swarmSession, places []int) {
	key := computer.Machine.ID
	isKnown, drops := s.websiteSeen.fill(key, s.now(), answer, places)
	if isKnown {
		return
	}
	for _, i := range places {
		// It gets its orders, and is asked what became of a start.
		if answer[i].Pause == swarms.OrderOpen || answer[i].ID == "" {
			if s.websiteSeen.mayLookForPage(key, s.now()) {
				s.lookAtMachine(key)
			}
			break
		}
	}
	s.askMachine(ctx, computer, answer, places, true)
	if ctx.Err() == nil {
		s.websiteSeen.note(key, s.now(), answer, places, drops)
	}
}

// refusedOrder is the state of an order after the machine's own no, when that stays a no.
func refusedOrder(err error) string {
	var refused machines.ForbiddenError
	errors.As(err, &refused)
	switch refused {
	case orderNotLedFromThere:
		return swarms.OrderRefused
	case orderNeedsUser:
		return swarms.OrderNeedsUser
	}
	return ""
}
