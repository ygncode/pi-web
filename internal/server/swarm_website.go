package server

import (
	"bytes"
	"cmp"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"slices"
	"strings"
	"sync"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
)

// Sessions of a swarm on computers that are reached through the website. Every request to
// one costs the user's live time, so nothing here asks by a timer without an end: pi-web
// looks after news of that computer, when its own line is back, and when a page is opened.

const (
	// A computer refuses more than 8 requests of another one at once. The rest is for
	// pi-web-ctl.
	maxWebsiteAsks = 4
	// For this long a page gets what is known. News keep it right: of a run there only its
	// beginning is not told.
	websiteSeenAge = 30 * time.Minute
	// The same for a computer that did not answer.
	websiteOffAge = 30 * time.Second
	// A page with an order that is open causes a look this often at most. Each look makes
	// the pages read again, so without a limit that would go on for ever.
	websitePageAge = 5 * time.Minute
	// A look that failed is repeated this often, each time after twice the time.
	websiteRetries   = 3
	maxStrangers     = 1000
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
		key := s.websiteKey(news.Computer)
		if news.State == remote.ControlLook || news.SessionID == "" {
			s.lookAtMachine(key)
			return
		}
		s.websiteSeen.noteEnded(key, news.SessionID)
		s.signMachine(key)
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
		s.websiteSeen.wantAll(key)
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
		isAll, ended := s.websiteSeen.takeWanted(key)
		isAll = isAll || retry != nil // a look that failed
		retry = nil
		computer, _ := s.websiteRemote(key)
		err := errors.Join(s.settleStarts(ctx, computer), s.deliverOrders(ctx, computer))
		var problem remote.ControlProblem
		if !errors.Is(err, machines.ErrOffline) && !errors.As(err, &problem) { // else it answers nothing else either
			if isAll {
				err = errors.Join(err, s.lookThroughWebsite(ctx, computer, seen))
			} else if !s.knowsAll(key, ended) { // one that a session there has just started
				began := s.now()
				err = errors.Join(err, s.lookThroughWebsite(ctx, computer, seen))
				s.websiteSeen.noteStrangers(key, ended, began)
			} else {
				err = errors.Join(err, s.lookAtEnded(ctx, computer, ended))
			}
		} else {
			_ = s.seeThroughWebsite(ctx, computer, err) // what was seen before is not true any more
		}
		// Refused: it stays so until somebody changes something there.
		if err != nil && !errors.Is(err, machines.ErrUnauthorized) && failed < websiteRetries {
			retry = time.After(awayLookRetry << failed)
			failed++
		}
		s.tellPagesToLook(key)
	}
}

// lookThroughWebsite is lookAway, and keeps what it sees for the pages. Nothing is asked
// twice for that.
func (s *Server) lookThroughWebsite(ctx context.Context, computer machines.Remote, seen map[string]string) error {
	heard := &heardAnswers{send: computer.Send}
	computer.Send = heard.ask
	if err := s.seeThroughWebsite(ctx, computer, nil); err != nil {
		return err
	}
	computer.Send = heard.repeat
	return s.lookAway(ctx, computer, seen)
}

// lookAtEnded looks only at the sessions whose end was told.
func (s *Server) lookAtEnded(ctx context.Context, computer machines.Remote, ended map[string]bool) error {
	all, err := s.swarms.AllAway()
	if err != nil {
		return err
	}
	startedBy := map[string]string{}
	for _, away := range all {
		if away.Machine == computer.Machine.ID {
			startedBy[away.SessionID] = away.StartedBy
		}
	}
	for id := range ended {
		if startedBy[id] == "" {
			if below, ok := s.websiteSeen.below(computer.Machine.ID, id); ok {
				all = append(all, swarms.Away{Machine: computer.Machine.ID, SessionID: id, Name: below.Name, StartedBy: startedBy[below.top], Level: below.Level})
			}
		}
	}
	var failed error
	for _, away := range all {
		if away.Machine != computer.Machine.ID || !ended[away.SessionID] {
			continue
		}
		work, end, err := endAway(ctx, computer, away.SessionID)
		if err != nil {
			failed = err
			continue
		}
		s.websiteSeen.change(away.Machine, away.SessionID, false, func(session *swarmSession) {
			session.LastActivity = s.now().UTC().Format(time.RFC3339Nano)
			session.take(work, end)
		})
		if startedBy[away.SessionID] == "" && (work.IsResponding || end.Question == nil) {
			continue // it is reported there, see lookAway
		}
		if err := s.endedAway(ctx, computer, away, end, !work.IsResponding); err != nil {
			failed = err
		}
	}
	return failed
}

// knowsAll reports whether each of the sessions was started by this computer, or seen below
// one that was.
func (s *Server) knowsAll(key string, ended map[string]bool) bool {
	for id := range ended {
		starter, err := s.swarms.AwayStartedBy(key, id)
		if _, isBelow := s.websiteSeen.below(key, id); err != nil || starter == "" && !isBelow && !s.websiteSeen.isStranger(key, id) {
			return false
		}
	}
	return true
}

// heardAnswers keeps the answers to what was only read, to give them once more.
type heardAnswers struct {
	send machines.Sender
	mu   sync.Mutex
	last map[string][]byte
}

func (heard *heardAnswers) ask(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error) {
	res, err := heard.send(ctx, method, path, header, body)
	if err != nil || method != http.MethodGet || res.StatusCode != http.StatusOK {
		return res, err
	}
	defer res.Body.Close()
	content, err := io.ReadAll(res.Body)
	res.Body = io.NopCloser(bytes.NewReader(content))
	heard.mu.Lock()
	defer heard.mu.Unlock()
	if heard.last == nil {
		heard.last = map[string][]byte{}
	}
	heard.last[path] = content
	return res, err
}

func (heard *heardAnswers) repeat(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error) {
	heard.mu.Lock()
	content, ok := heard.last[path]
	heard.mu.Unlock()
	if !ok || method != http.MethodGet {
		return heard.send(ctx, method, path, header, body)
	}
	return &http.Response{StatusCode: http.StatusOK, Header: http.Header{}, Body: io.NopCloser(bytes.NewReader(content))}, nil
}

// ── What is known ──────────────────────────────────────────────────────────

// websiteSeen keeps how the sessions on each computer stand, by the key of the computer.
type websiteSeen struct {
	mu   sync.Mutex
	last map[string]websiteLook
	// changes makes a look not count that began before the last change.
	changes int
	forPage map[string]time.Time // when a page last caused a look
	// What the next look is about: all sessions, or those whose end was told.
	all   map[string]bool
	ended map[string]map[string]bool
	// strangers are sessions there that a look did not find in any swarm of this computer.
	// None of them can come into one later: who started a session does not change.
	strangers map[string]map[string]bool
	// asking is one look for pages at a time for each computer.
	asking sync.Map // key → *sync.Mutex
}

type websiteLook struct {
	at, until time.Time
	sessions  map[string]swarmSession
}

func (seen *websiteSeen) wantAll(key string) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	if seen.all == nil {
		seen.all = map[string]bool{}
	}
	seen.all[key] = true
}

func (seen *websiteSeen) noteEnded(key, sessionID string) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	if seen.ended == nil {
		seen.ended = map[string]map[string]bool{}
	}
	if seen.ended[key] == nil {
		seen.ended[key] = map[string]bool{}
	}
	seen.ended[key][sessionID] = true
}

// noteStrangers is called after a look at all sessions there that began at began.
func (seen *websiteSeen) noteStrangers(key string, ended map[string]bool, began time.Time) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	look, ok := seen.last[key]
	if !ok || look.at.Before(began) || look.until.Sub(look.at) <= websiteOffAge {
		return // it failed, or something has changed since
	}
	for id := range ended {
		if _, isKnown := look.sessions[id]; isKnown {
			continue
		}
		if seen.strangers == nil {
			seen.strangers = map[string]map[string]bool{}
		}
		if seen.strangers[key] == nil || len(seen.strangers[key]) >= maxStrangers {
			seen.strangers[key] = map[string]bool{}
		}
		seen.strangers[key][id] = true
	}
}

func (seen *websiteSeen) isStranger(key, sessionID string) bool {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	return seen.strangers[key][sessionID]
}

func (seen *websiteSeen) takeWanted(key string) (isAll bool, ended map[string]bool) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	isAll, ended = seen.all[key], seen.ended[key]
	delete(seen.all, key)
	delete(seen.ended, key)
	return isAll, ended
}

func (seen *websiteSeen) mayLookForPage(key string, now time.Time) bool {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	if last, ok := seen.forPage[key]; ok && now.Sub(last) < websitePageAge {
		return false
	}
	if seen.forPage == nil {
		seen.forPage = map[string]time.Time{}
	}
	seen.forPage[key] = now
	return true
}

func (seen *websiteSeen) drop(key string) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	delete(seen.last, key)
	seen.changes++
}

// change is for what this computer knows without asking. A new session is added.
func (seen *websiteSeen) change(key, sessionID string, isOnlyKnown bool, change func(*swarmSession)) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	seen.changes++
	look, ok := seen.last[key]
	if !ok {
		return
	}
	session, isKnown := look.sessions[sessionID]
	if !isKnown && isOnlyKnown {
		return
	}
	session.ID, session.Machine = sessionID, key
	change(&session)
	look.sessions[sessionID] = session
}

// fill puts what is known into places of answer. It reports whether all of it was. With
// anyAge only the age of a computer that did not answer counts.
func (seen *websiteSeen) fill(key string, now time.Time, anyAge bool, answer []swarmSession, places []int) (started []swarmSession, isKnown bool) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	look, ok := seen.last[key]
	isOff := look.until.Sub(look.at) <= websiteOffAge
	if !ok || now.After(look.until) && (isOff || !anyAge) {
		return nil, false
	}
	for _, i := range places {
		if _, ok := look.sessions[answer[i].ID]; !ok && answer[i].ID != "" {
			return nil, false // started since
		}
	}
	for _, i := range places {
		if known, ok := look.sessions[answer[i].ID]; ok {
			// Its place in the swarm and its orders are known here.
			known.StartedBy, known.Level, known.Pause, known.MachineName = answer[i].StartedBy, answer[i].Level, answer[i].Pause, answer[i].MachineName
			if known.Name == "" {
				known.Name = answer[i].Name
			}
			answer[i] = known
			for _, below := range look.sessions {
				if below.top == known.ID {
					below.MachineName, below.Pause = known.MachineName, known.Pause
					below.Level = known.Level + below.levelsBelow
					started = append(started, below)
				}
			}
		}
	}
	slices.SortFunc(started, func(a, b swarmSession) int { return cmp.Or(a.Level-b.Level, strings.Compare(a.ID, b.ID)) })
	return started, true
}

// below is a session that one there has started itself, as it was seen last.
func (seen *websiteSeen) below(key, sessionID string) (session swarmSession, ok bool) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	session = seen.last[key].sessions[sessionID]
	return session, session.top != ""
}

func (seen *websiteSeen) countChanges() int {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	return seen.changes
}

func (seen *websiteSeen) note(key string, now time.Time, isOff bool, all []swarmSession, changes int) {
	seen.mu.Lock()
	defer seen.mu.Unlock()
	if seen.changes != changes {
		return
	}
	look := websiteLook{now, now.Add(websiteSeenAge), map[string]swarmSession{}}
	if isOff {
		look.until = now.Add(websiteOffAge)
	}
	for _, session := range all {
		look.sessions[session.ID] = session
	}
	if seen.last == nil {
		seen.last = map[string]websiteLook{}
	}
	seen.last[key] = look
}

// whyOffline is a code for the page, "" when the computer just does not answer.
func whyOffline(err error) string {
	var problem remote.ControlProblem
	if errors.As(err, &problem) && (problem.Code == "control_off" || problem.Code == "control_too_old") {
		return problem.Code
	}
	return ""
}

// seeThroughWebsite asks how all sessions of swarms on a computer stand, and keeps it.
// failed: it did not answer just now, so it is not asked again.
func (s *Server) seeThroughWebsite(ctx context.Context, computer machines.Remote, failed error) error {
	key := computer.Machine.ID
	known, err := s.swarms.AllAway()
	if err != nil {
		return err
	}
	var all []swarmSession
	var places []int
	for _, away := range known {
		if away.Machine == key && away.SessionID != "" {
			places = append(places, len(all))
			all = append(all, swarmSession{ID: away.SessionID, Name: away.Name, Machine: key, State: "offline", Level: away.Level, below: away.Below})
		}
	}
	changes := s.websiteSeen.countChanges()
	if err = failed; err == nil {
		var started []swarmSession
		started, err = s.askMachine(ctx, computer, all, places, true)
		levels := map[string]int{}
		for _, top := range all {
			levels[top.ID] = top.Level
		}
		for _, below := range started {
			below.levelsBelow = below.Level - levels[below.top]
			all = append(all, below)
		}
	}
	if err != nil {
		for i := range all {
			all[i].Why = whyOffline(err)
		}
	}
	if ctx.Err() == nil {
		s.websiteSeen.note(key, s.now(), err != nil, all, changes)
	}
	return err
}

// askWebsiteComputer is askMachine, or what is known.
func (s *Server) askWebsiteComputer(ctx context.Context, computer machines.Remote, answer []swarmSession, places []int, anyAge bool) []swarmSession {
	key := computer.Machine.ID
	for _, i := range places {
		// It gets its orders, and is asked what became of a start.
		if answer[i].Pause == swarms.OrderOpen || answer[i].ID == "" {
			if s.websiteSeen.mayLookForPage(key, s.now()) {
				s.lookAtMachine(key)
			}
			break
		}
	}
	if started, ok := s.websiteSeen.fill(key, s.now(), anyAge, answer, places); ok {
		return started
	}
	lock, _ := s.websiteSeen.asking.LoadOrStore(key, new(sync.Mutex))
	lock.(*sync.Mutex).Lock()
	defer lock.(*sync.Mutex).Unlock()
	if started, ok := s.websiteSeen.fill(key, s.now(), anyAge, answer, places); ok {
		return started
	}
	_ = s.seeThroughWebsite(ctx, computer, nil)
	started, _ := s.websiteSeen.fill(key, s.now(), anyAge, answer, places)
	return started
}

// noteSentThroughWebsite is for a request of pi-web-ctl that the computer has answered.
func (s *Server) noteSentThroughWebsite(key, method, path string, answer []byte) {
	target, err := url.Parse(path)
	if err != nil || method == http.MethodGet || method == http.MethodHead {
		return
	}
	if target.Path != "/api/chat" && target.Path != "/api/chat/queue" {
		s.websiteSeen.drop(key) // it can have been archived
		return
	}
	var sent struct {
		Held string `json:"held"`
	}
	_ = json.Unmarshal(answer, &sent)
	id := target.Query().Get("id")
	all, err := s.swarms.AllAway()
	if err != nil {
		return
	}
	isOurs := slices.ContainsFunc(all, func(away swarms.Away) bool { return away.Machine == key && away.SessionID == id })
	s.websiteSeen.change(key, id, !isOurs, func(session *swarmSession) {
		session.take(machines.Work{IsRunning: true, IsResponding: true}, sessions.End{})
		if sent.Held != "" {
			session.State, session.isResponding = "held", false
		}
	})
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

// leadComputer is the computer of the website that leads the swarm of a session here, also
// of one that such a session has started. "" for none.
func (s *Server) leadComputer(sessionID string) string {
	for range swarms.MaxLevel + 1 {
		computer, err := s.swarms.GuestComputer(sessionID)
		if err != nil {
			fmt.Fprintf(os.Stderr, "computer of the swarm of %s: %v\n", sessionID, err)
			return ""
		}
		if _, _, ok := websiteComputer(computer); ok {
			return computer
		}
		if sessionID, err = s.swarms.Parent(sessionID); err != nil || sessionID == "" {
			return ""
		}
	}
	return ""
}
