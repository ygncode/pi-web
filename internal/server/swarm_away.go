package server

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"maps"
	"net/http"
	"net/http/httptrace"
	"os"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

const (
	maxAwayBody    = 1 << 20
	awayNewTimeout = time.Minute
	awayAskTimeout = 15 * time.Second
	// A machine that did not answer is not asked again for this long: each look would
	// wait for it.
	awayOffTime = 15 * time.Second
)

// createsSession are the requests that a hub passes on and that make a new session.
var createsSession = map[string]bool{
	"api/new-session":   true,
	"api/fork-session":  true,
	"api/clone-session": true,
}

// guest is what a new session on another machine gets from the computer of its swarm.
type guest struct {
	Rules string `json:"rules"`
	// Number is that of the start, see swarm_starts.go.
	Number string `json:"number,omitempty"`
	// Levels is how many may be below it. An older pi-web does not say.
	Levels *int `json:"levels,omitempty"`
	// Places is how many sessions its swarm has left.
	Places int `json:"places,omitempty"`
}

// welcomeGuest is the other side: the session waits for room and gets the rules like one
// of a swarm here. Only a hub can say so, not a program of a session of this computer that
// claims to be one. As with the limits, this is no lock.
func (s *Server) welcomeGuest(r *http.Request, sessionID string, from *guest) {
	if from == nil {
		return
	}
	computer := s.guestComputer(r)
	if computer == "" {
		return
	}
	if from.Number != "" {
		if err := s.swarms.FillStart(computer, from.Number, sessionID); err != nil {
			fmt.Fprintf(os.Stderr, "start of %s: %v\n", sessionID, err)
		}
	}
	if err := s.swarms.NoteGuestComputer(sessionID, computer); err != nil {
		fmt.Fprintf(os.Stderr, "computer of the swarm of %s: %v\n", sessionID, err)
	}
	if from.Levels != nil {
		if err := s.swarms.NoteGuestLevels(sessionID, *from.Levels, from.Places); err != nil {
			fmt.Fprintf(os.Stderr, "levels below %s: %v\n", sessionID, err)
		}
	}
	rules := []rune(from.Rules)
	if err := s.swarms.AddGuest(sessionID, string(rules[:min(len(rules), 2*maxSwarmRules)])); err != nil {
		fmt.Fprintf(os.Stderr, "%s gets no rules and no check for room: %v\n", sessionID, err)
	}
}

// awayRemote is how this computer reaches another one of a swarm. ok is false when the user
// has removed it.
func (s *Server) awayRemote(key string) (remote machines.Remote, ok bool) {
	if _, _, ok := websiteComputer(key); ok {
		return s.websiteRemote(key)
	}
	// Like the proxy, never use a stored token once the hub has none.
	if s.machines == nil || s.auth == nil || !s.auth.Enabled() {
		return remote, false
	}
	machine, ok := s.machines.Lookup(key)
	return machines.Remote{Machine: machine}, ok
}

// awayTarget is the computer where a session is to be started. key names it in the swarm.
type awayTarget struct {
	key  string
	send http.HandlerFunc // passes the request on and writes the answer, once
}

// createAway passes on a request for a new session on another machine. When a session of
// this computer asks, the new one takes a place in its swarm, which is kept here: the
// machine only runs it.
func (s *Server) createAway(w http.ResponseWriter, r *http.Request, target awayTarget) {
	if s.swarms == nil {
		target.send(w, r)
		return
	}
	caller, err := s.callingSession(r)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, "no session was created: "+err.Error()+". Try again")
		return
	}
	if caller == "" {
		target.send(w, r)
		return
	}
	if s.isPaused(caller) {
		writeJSON(w, http.StatusConflict, map[string]any{"error": "refused: " + pausedForAgent, "reason": "swarm_paused"})
		return
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxAwayBody))
	fields := map[string]json.RawMessage{}
	if err != nil || json.Unmarshal(body, &fields) != nil {
		writeJSONError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}
	// Its swarm is here. The machine sees a hub, and would refuse the first or begin
	// another. It reads the names in any case.
	maps.DeleteFunc(fields, func(name string, _ json.RawMessage) bool {
		return strings.EqualFold(name, "swarm") || strings.EqualFold(name, "newSwarm") || strings.EqualFold(name, "guest")
	})
	takesPlace := s.takesPlace(r.Context(), caller)
	place, err := s.swarms.ReserveAway(caller, target.key, takesPlace)
	if refusal := swarms.Refusal(""); errors.As(err, &refusal) {
		writeJSON(w, http.StatusConflict, map[string]any{"error": refusal.Error(), "reason": "swarm_limit"})
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "could not add the session to its swarm: "+err.Error())
		return
	}

	// Now there is a swarm. An older pi-web leaves this out of account.
	levels, err := s.swarms.LevelsBelow(caller)
	levels--
	places := 0
	if err == nil {
		var swarm swarms.Swarm
		if swarm, err = s.swarms.Of(caller); err == nil {
			places, err = s.swarms.Taken(swarm, takesPlace)
			places = max(0, swarm.MaxSessions-places)
		}
	}
	if err == nil {
		fields["guest"], err = json.Marshal(guest{Rules: s.rulesForAway(caller), Number: place, Levels: &levels, Places: places})
	}
	if err == nil {
		body, err = json.Marshal(fields)
	}
	if err != nil {
		_ = s.swarms.GiveBackAway(place)
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}

	// A program that hangs up must not leave a session that nobody counts.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), awayNewTimeout)
	defer cancel()
	var isSent atomic.Bool // there was a connection, so the request may have arrived
	ctx = httptrace.WithClientTrace(ctx, &httptrace.ClientTrace{GotConn: func(httptrace.GotConnInfo) { isSent.Store(true) }})
	request := r.Clone(ctx)
	request.Body, request.ContentLength = io.NopCloser(bytes.NewReader(body)), int64(len(body))
	request.Header.Del("Accept-Encoding") // the answer is read here
	answer := heldResponse{header: http.Header{}}
	passOn(target.send, &answer, request)

	var created map[string]any
	_ = json.Unmarshal(answer.body.Bytes(), &created)
	id, _ := created["id"].(string)
	isMade := answer.status >= 200 && answer.status < 300 && validMachineSessionID(id)
	isRefused := !isSent.Load() || isRefusal(answer.status, created)
	if !isMade && !isRefused {
		askCtx, cancelAsk := context.WithTimeout(context.WithoutCancel(r.Context()), awayAskTimeout)
		defer cancelAsk()
		found, err := s.askForStart(askCtx, target.key, place)
		if err == nil && found == "" {
			writeJSON(w, http.StatusBadGateway, map[string]any{"error": "the machine did not create the session. You can try again", "code": machines.CodeOffline})
			return
		}
		if isMade = err == nil; isMade {
			id, answer.status = found, http.StatusOK
			ctx = askCtx
		} else {
			s.machinePushesChanged() // it is asked again once it answers
		}
	}
	switch {
	case isMade:
		if remote, ok := s.awayRemote(target.key); ok && !strings.HasSuffix(r.URL.Path, "/new-session") {
			if err := s.noteCopyAway(ctx, remote, id); err != nil {
				fmt.Fprintf(os.Stderr, "the last answer in the copy %s on %s: %v\n", id, target.key, err)
			}
		}
		if err := s.swarms.FillAway(place, id); err != nil {
			fmt.Fprintf(os.Stderr, "session %s on %s is missing in its swarm: %v\n", id, target.key, err)
		}
		if _, _, ok := websiteComputer(target.key); ok {
			s.websiteSeen.change(target.key, id, false, func(session *swarmSession) { session.take(machines.Work{}, sessions.End{}) })
		}
		s.orderToPaused(ctx, caller)
		s.machinePushesChanged() // it is followed from now on
		// Nothing else of the machine: the agent follows what stands here.
		known := map[string]any{"ok": true, "id": id}
		if rules := s.rulesDue(caller); rules != "" {
			known["swarmRules"] = rules
		}
		writeJSON(w, 0, known)
		return
	case isRefused:
		if err := s.swarms.GiveBackAway(place); err != nil {
			fmt.Fprintf(os.Stderr, "give back a place in a swarm: %v\n", err)
		}
	default:
		// It may have created one all the same, so the place stays taken for a while.
	}
	if !isRefused {
		writeJSON(w, http.StatusBadGateway, map[string]any{
			"error": "the answer of the machine got lost, so it is not known whether the session was created. Look at `swarm status` in a minute before you try again",
			"code":  machines.CodeOffline,
		})
		return
	}
	if answer.status == 0 {
		writeJSON(w, http.StatusBadGateway, map[string]any{"error": "the machine did not answer in time", "code": machines.CodeOffline})
		return
	}
	for name, values := range answer.header {
		w.Header()[name] = values
	}
	w.WriteHeader(answer.status)
	_, _ = w.Write(answer.body.Bytes())
}

// passOn goes on when the answer breaks off: the proxy gives up the whole request then, and
// nobody would ask what became of it.
func passOn(proxy http.HandlerFunc, answer *heldResponse, request *http.Request) {
	defer func() {
		if reason := recover(); reason != nil && reason != http.ErrAbortHandler {
			panic(reason)
		}
	}()
	proxy(answer, request)
}

// noteCopyAway: the last answer in a fork or a clone is a copy, not a run that has ended.
func (s *Server) noteCopyAway(ctx context.Context, remote machines.Remote, sessionID string) error {
	end, err := readEndAway(ctx, remote, sessionID, true)
	if err != nil || end.ID == "" {
		return err
	}
	_, err = s.swarms.NoteEnd(awayKey(remote.Machine.ID, sessionID), shortEntryID(end.ID))
	return err
}

// isRefusal is true when the machine surely created nothing. Something between here and
// there can answer 5xx too, after the machine got the request.
func isRefusal(status int, answer map[string]any) bool {
	message, _ := answer["error"].(string)
	return status >= 400 && status < 500 || status >= 500 && message != "" && answer["code"] != machines.CodeOffline && answer["code"] != remote.CodeControlUnconfirmed
}

// heldResponse keeps a small answer.
type heldResponse struct {
	header http.Header
	status int
	body   bytes.Buffer
}

func (h *heldResponse) Header() http.Header { return h.header }
func (h *heldResponse) WriteHeader(status int) {
	if h.status == 0 {
		h.status = status
	}
}

func (h *heldResponse) Write(part []byte) (int, error) {
	h.WriteHeader(http.StatusOK)
	if h.body.Len()+len(part) > maxAwayBody {
		return 0, errors.New("the answer is too long")
	}
	return h.body.Write(part)
}

// awayEnd saves reading a session again that has not changed.
type awayEnd struct {
	lastActivity string
	end          sessions.End
}

// takesPlace says which sessions of caller's swarm still take up a place: those that are
// not archived. A machine that does not answer keeps its places.
func (s *Server) takesPlace(ctx context.Context, caller string) func(machineID, sessionID string) bool {
	isGone := map[[2]string]bool{}
	swarm, err := s.swarms.Of(caller)
	if err == nil && swarm.ID != "" {
		// Asking takes seconds, so not while the swarm is small. Sessions elsewhere can have
		// started others since the last look, so it begins at half of the limit.
		all, err := s.swarms.Away(swarm.ID)
		known := len(swarm.Nodes) + len(all)
		for _, away := range all {
			known += away.Below
		}
		if err == nil && known >= swarm.MaxSessions/2 {
			for _, session := range s.awaySessions(ctx, swarm.ID, false, false) {
				isGone[[2]string{session.Machine, session.ID}] = session.State == "archived"
			}
		}
	}
	return func(machineID, sessionID string) bool {
		if machineID != "" {
			return !isGone[[2]string{machineID, sessionID}]
		}
		_, err := s.resolveSummary(sessionID)
		return err == nil
	}
}

// awaySessions asks the other machines of a swarm, all at the same time, how its sessions
// there stand. withRuns: also whether each one runs, which is one more request for each.
// isForNews: of a computer that is reached through the website what is known is enough.
func (s *Server) awaySessions(ctx context.Context, swarmID string, withRuns, isForNews bool) []swarmSession {
	if swarmID == "" {
		return nil
	}
	all, err := s.swarms.Away(swarmID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "sessions on other machines: %v\n", err)
	}
	if len(all) == 0 {
		return nil
	}
	answer := make([]swarmSession, len(all))
	pauses := s.pausesAway()
	ofMachine := map[string][]int{}
	for i, away := range all {
		answer[i] = swarmSession{
			ID: away.SessionID, Name: away.Name, StartedBy: away.StartedBy, Level: away.Level,
			Machine: away.Machine, MachineName: away.Machine, State: "offline",
			Pause: pauses[awayKey(away.Machine, away.SessionID)], below: away.Below,
		}
		ofMachine[away.Machine] = append(ofMachine[away.Machine], i)
	}
	var asking sync.WaitGroup
	var mu sync.Mutex
	var started []swarmSession
	for id, places := range ofMachine {
		_, _, isWebsite := websiteComputer(id)
		if !isWebsite && (s.machines == nil || !s.auth.Enabled()) {
			continue // not removed: nobody can be asked
		}
		remote, ok := s.awayRemote(id)
		for _, i := range places {
			if answer[i].MachineName = remote.Machine.Name; !ok {
				answer[i].MachineName, answer[i].State = id, "archived" // the user removed the machine
				answer[i].Pause = ""                                    // nobody will answer to it
			}
		}
		if ok && isWebsite {
			asking.Go(func() {
				more := s.askWebsiteComputer(ctx, remote, answer, places, isForNews)
				mu.Lock()
				defer mu.Unlock()
				started = append(started, more...)
			})
			continue
		}
		if since, isOff := s.awayOff.Load(id); !ok || isOff && s.now().Sub(since.(time.Time)) < awayOffTime {
			continue
		}
		asking.Go(func() {
			more, _ := s.askMachine(ctx, remote, answer, places, withRuns)
			mu.Lock()
			defer mu.Unlock()
			started = append(started, more...)
		})
	}
	asking.Wait()
	return append(answer, started...)
}

func (s *Server) askMachine(ctx context.Context, remote machines.Remote, answer []swarmSession, places []int, withRuns bool) (started []swarmSession, err error) {
	listed, err := remote.Sessions(ctx)
	if err != nil {
		if ctx.Err() == nil {
			s.awayOff.Store(remote.Machine.ID, s.now())
		}
		return nil, err
	}
	s.awayOff.Delete(remote.Machine.ID)
	byID := make(map[string]machines.Session, len(listed))
	for _, session := range listed {
		byID[session.ID] = session
	}
	started = s.startedThere(listed, answer, places)
	asked := make([]*swarmSession, 0, len(places)+len(started))
	for _, i := range places {
		asked = append(asked, &answer[i])
	}
	for i := range started {
		asked = append(asked, &started[i])
	}
	var asking sync.WaitGroup
	for _, session := range asked {
		if session.ID == "" {
			continue // nobody knows whether it was created
		}
		row, ok := byID[session.ID]
		if !ok {
			session.State = "archived"
			continue
		}
		name := sessions.PlainLine(row.Name, 200)
		if name != session.Name {
			if err := s.swarms.NameAway(session.Machine, session.ID, name); err != nil {
				fmt.Fprintf(os.Stderr, "name of a session on %s: %v\n", session.Machine, err)
			}
		}
		session.Name, session.Project, session.LastActivity = name, sessions.PlainLine(row.Project, 1000), sessions.PlainLine(row.LastActivity, 64)
		session.Model = sessions.PlainLine(row.Model, 100)
		if row.Held {
			session.State = "held"
			continue
		}
		if !withRuns {
			continue
		}
		asking.Go(func() {
			key := awayKey(session.Machine, session.ID)
			known, _ := s.awayEnds.Load(key)
			last, isKnown := known.(awayEnd)
			isKnown = isKnown && last.lastActivity == session.LastActivity
			work, end, err := machines.Work{}, last.end, error(nil)
			if isKnown && remote.Send == nil { // through the website each request counts
				work, err = remote.Work(ctx, session.ID)
			} else if !isKnown {
				work, end, err = endAway(ctx, remote, session.ID)
			}
			if err != nil {
				return
			}
			if session.take(work, end); !work.IsResponding {
				s.awayEnds.Store(key, awayEnd{session.LastActivity, end})
			}
		})
	}
	asking.Wait()
	return started, nil
}

// startedThere are the sessions that those of this swarm have started there themselves. The
// machine is not trusted: no more of them than a swarm can have.
func (s *Server) startedThere(listed []machines.Session, answer []swarmSession, places []int) (started []swarmSession) {
	type above struct {
		session swarmSession
		top     string // the one that this computer has started
	}
	var parents []above
	isIn := map[string]bool{}
	for _, i := range places {
		if answer[i].ID != "" {
			parents = append(parents, above{answer[i], answer[i].ID})
			isIn[answer[i].ID] = true
		}
	}
	below := map[string]int{}
	for n := 0; n < len(parents); n++ {
		parent := parents[n]
		if parent.session.Level >= swarms.MaxLevel {
			continue
		}
		for _, row := range listed {
			if row.StartedBy != parent.session.ID || isIn[row.ID] || !validMachineSessionID(row.ID) || below[parent.top] >= swarms.MaxSessions {
				continue
			}
			isIn[row.ID] = true
			below[parent.top]++
			session := swarmSession{
				ID: row.ID, top: parent.top, StartedBy: parent.session.ID, Level: parent.session.Level + 1, State: "offline",
				// An order to the one above it is for it too.
				Machine: parent.session.Machine, MachineName: parent.session.MachineName, Pause: parent.session.Pause,
			}
			started = append(started, session)
			parents = append(parents, above{session, parent.top})
		}
	}
	for _, i := range places {
		if count := below[answer[i].ID]; answer[i].ID != "" && count != answer[i].below {
			if err := s.swarms.NoteBelow(answer[i].Machine, answer[i].ID, count); err != nil {
				fmt.Fprintf(os.Stderr, "sessions that %s has started: %v\n", answer[i].ID, err)
			}
		}
	}
	return started
}

// take is for a session on another machine: what it does, and how its last run ended.
func (session *swarmSession) take(work machines.Work, end sessions.End) {
	session.isResponding = work.IsResponding
	session.Question, session.Ended, session.EndKnown, session.Now = nil, "", false, ""
	if session.State = string(workers.WorkerStateIdle); work.IsRunning {
		session.State = string(workers.WorkerStateRunning)
	}
	if work.IsResponding {
		return
	}
	session.Question, session.Ended, session.EndKnown = end.Question, howItEnded(end), true
	if session.Ended == "failed" {
		session.Now = sessions.PlainLine(end.Error, 200)
	}
}
