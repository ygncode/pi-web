package server

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"sync"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

const (
	maxAwayBody    = 1 << 20
	awayNewTimeout = time.Minute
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

// createAway passes on a request for a new session on another machine. When a session of
// this computer asks, the new one takes a place in its swarm, which is kept here: the
// machine only runs it.
func (s *Server) createAway(w http.ResponseWriter, r *http.Request, machineID string, proxy http.HandlerFunc) {
	if s.swarms == nil {
		proxy(w, r)
		return
	}
	caller, err := s.callingSession(r)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, "no session was created: "+err.Error()+". Try again")
		return
	}
	if caller == "" {
		proxy(w, r)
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
	// Its swarm is here. The machine sees a hub, and would refuse the first or begin another.
	delete(fields, "swarm")
	delete(fields, "newSwarm")
	if body, err = json.Marshal(fields); err != nil {
		writeJSONError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	before, err := s.swarms.Of(caller)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	place, err := s.swarms.ReserveAway(caller, machineID, s.takesPlace(r.Context(), before.ID))
	if refusal := swarms.Refusal(""); errors.As(err, &refusal) {
		writeJSON(w, http.StatusConflict, map[string]any{"error": refusal.Error(), "reason": "swarm_limit"})
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "could not add the session to its swarm: "+err.Error())
		return
	}

	// A program that hangs up must not leave a session that nobody counts.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), awayNewTimeout)
	defer cancel()
	request := r.Clone(ctx)
	request.Body, request.ContentLength = io.NopCloser(bytes.NewReader(body)), int64(len(body))
	request.Header.Del("Accept-Encoding") // the answer is read here
	answer := heldResponse{header: http.Header{}}
	proxy(&answer, request)

	var created map[string]any
	_ = json.Unmarshal(answer.body.Bytes(), &created)
	id, _ := created["id"].(string)
	switch {
	case answer.status >= 200 && answer.status < 300 && validMachineSessionID(id):
		if err := s.swarms.FillAway(place, id); err != nil {
			fmt.Fprintf(os.Stderr, "session %s on %s is missing in its swarm: %v\n", id, machineID, err)
		}
		if before.ID == "" {
			if rules := s.rulesFor(caller); rules != "" {
				created["swarmRules"] = rules
			}
		}
		s.noteSessionChanged(caller)
		writeJSON(w, answer.status, created)
		return
	case answer.status >= 400 && created["code"] != machines.CodeOffline:
		if err := s.swarms.GiveBackAway(place); err != nil {
			fmt.Fprintf(os.Stderr, "give back a place in a swarm: %v\n", err)
		}
	default:
		// It may have created one all the same, so the place stays taken for a while.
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

// takesPlace says which sessions of a swarm still take up a place: those that are not
// archived. A machine that does not answer keeps its places.
func (s *Server) takesPlace(ctx context.Context, swarmID string) func(machineID, sessionID string) bool {
	isGone := map[[2]string]bool{}
	for _, session := range s.awaySessions(ctx, swarmID) {
		isGone[[2]string{session.Machine, session.ID}] = session.State == "archived"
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
// there stand.
func (s *Server) awaySessions(ctx context.Context, swarmID string) []swarmSession {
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
	ofMachine := map[string][]int{}
	for i, away := range all {
		answer[i] = swarmSession{
			ID: away.SessionID, Name: away.Name, StartedBy: away.StartedBy, Level: away.Level,
			Machine: away.Machine, MachineName: away.Machine, State: "offline",
		}
		ofMachine[away.Machine] = append(ofMachine[away.Machine], i)
	}
	var asking sync.WaitGroup
	for id, places := range ofMachine {
		// Like the proxy, never use a stored token once the hub has none.
		if s.machines == nil || !s.auth.Enabled() {
			break
		}
		machine, ok := s.machines.Lookup(id)
		for _, i := range places {
			if answer[i].MachineName = machine.Name; !ok {
				answer[i].MachineName, answer[i].State = id, "archived" // the user removed the machine
			}
		}
		if since, isOff := s.awayOff.Load(id); !ok || isOff && s.now().Sub(since.(time.Time)) < awayOffTime {
			continue
		}
		asking.Go(func() { s.askMachine(ctx, machines.Remote{Machine: machine}, answer, places) })
	}
	asking.Wait()
	return answer
}

func (s *Server) askMachine(ctx context.Context, remote machines.Remote, answer []swarmSession, places []int) {
	listed, err := remote.Sessions(ctx)
	if err != nil {
		if ctx.Err() == nil {
			s.awayOff.Store(remote.Machine.ID, s.now())
		}
		return
	}
	s.awayOff.Delete(remote.Machine.ID)
	byID := make(map[string]machines.Session, len(listed))
	for _, session := range listed {
		byID[session.ID] = session
	}
	var asking sync.WaitGroup
	for _, i := range places {
		session := &answer[i]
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
		session.Name, session.Project, session.LastActivity = name, row.Project, row.LastActivity
		session.Model = sessions.PlainLine(row.Model, 100)
		asking.Go(func() {
			if isRunning, err := remote.IsRunning(ctx, session.ID); err == nil {
				session.State = string(workers.WorkerStateIdle)
				if isRunning {
					session.State = string(workers.WorkerStateRunning)
				}
			}
		})
	}
	asking.Wait()
}
