package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"sync"

	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

// On the computer of the lead: a session on another machine gets an order, which is kept
// until that machine has confirmed it. On the other machine: the session is marked as
// paused, and everything that holds for a session of a paused swarm holds for it.

// orderAway gives the order and waits for the machines that answer. The others get it
// when they are back, see watchAway.
func (s *Server) orderAway(ctx context.Context, swarm swarms.Swarm, what string) error {
	if err := s.swarms.OrderAway(swarm.ID, what); err != nil {
		return err
	}
	if s.machines == nil || s.auth == nil || !s.auth.Enabled() {
		return nil
	}
	all, err := s.swarms.Away(swarm.ID)
	if err != nil {
		return err
	}
	asked := map[string]bool{}
	var asking sync.WaitGroup
	for _, away := range all {
		machine, ok := s.machines.Lookup(away.Machine)
		if !ok || asked[away.Machine] {
			continue
		}
		asked[away.Machine] = true
		asking.Go(func() {
			if s.deliverOrders(ctx, machine) != nil {
				s.lookAtMachine(machine.ID) // it tries again
			}
		})
	}
	asking.Wait()
	s.machinePushesChanged() // it is followed while an order is open
	return nil
}

// deliverOrders sends the open orders of one machine. An error: it has to be tried again.
func (s *Server) deliverOrders(ctx context.Context, machine machines.Machine) error {
	// One after the other: a pause that is still on its way must not arrive after a resume.
	lock, _ := s.orderLocks.LoadOrStore(machine.ID, &sync.Mutex{})
	lock.(*sync.Mutex).Lock()
	defer lock.(*sync.Mutex).Unlock()
	orders, err := s.swarms.Orders()
	if err != nil {
		return err
	}
	remote := machines.Remote{Machine: machine}
	errs := make([]error, len(orders))
	var sending sync.WaitGroup
	for i, order := range orders {
		if order.Machine != machine.ID || order.State != swarms.OrderOpen {
			continue
		}
		sending.Go(func() {
			state := swarms.OrderDone
			wasAtWork, err := remote.Order(ctx, order.SessionID, order.What)
			if errors.Is(err, machines.ErrUnsupported) {
				state, err = swarms.OrderTooOld, nil
				if order.What == swarms.OrderStop {
					err = remote.Cancel(ctx, order.SessionID)
				}
			}
			if err == nil {
				err = s.swarms.SettleOrder(order, state, wasAtWork || order.What == swarms.OrderResume)
			}
			errs[i] = err
		})
	}
	sending.Wait()
	return errors.Join(errs...)
}

// pausesAway says by awayKey how far the pause of each session is.
func (s *Server) pausesAway() map[string]string {
	orders, err := s.swarms.Orders()
	if err != nil {
		fmt.Fprintf(os.Stderr, "pause on other machines: %v\n", err)
	}
	states := make(map[string]string, len(orders))
	for _, order := range orders {
		if order.What != swarms.OrderResume {
			states[awayKey(order.Machine, order.SessionID)] = order.State
		}
	}
	return states
}

// lookAtMachine is a sign for watchAway.
func (s *Server) lookAtMachine(machineID string) {
	if signs, ok := s.awaySigns.Load(machineID); ok {
		select {
		case signs.(chan struct{}) <- struct{}{}:
		default: // it will look anyway
		}
	}
}

func wasStopped(end sessions.End) bool {
	return end.Question == nil && (end.IsCutOff || end.StopReason == "aborted")
}

// handlePauseSession is the other side.
func (s *Server) handlePauseSession(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	what := r.URL.Query().Get("do")
	if what != swarms.OrderPause && what != swarms.OrderStop && what != swarms.OrderResume {
		writeJSONError(w, http.StatusBadRequest, "do must be pause, stop or resume")
		return
	}
	resolved, err := s.resolveSummary(r.URL.Query().Get("id"))
	if err != nil {
		// Archived or deleted: nothing of it runs. Not a 404, which an older pi-web gives.
		writeJSON(w, 0, map[string]any{"ok": true, "gone": true})
		return
	}
	if what == swarms.OrderResume {
		if !s.isByUser(r) {
			writeJSONError(w, http.StatusForbidden, "only the user can resume a session")
			return
		}
		err = s.resumeHere(resolved.Session.ID)
	} else {
		err = s.pauseHere(resolved.Session.ID, what == swarms.OrderStop)
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	wasAtWork, err := s.swarms.IsInterrupted(resolved.Session.ID)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"ok": true, "wasAtWork": wasAtWork})
}

// pauseHere is safe to repeat. What the session started on this computer is paused too.
func (s *Server) pauseHere(sessionID string, now bool) error {
	swarm, err := s.swarms.Of(sessionID)
	if err != nil {
		return err
	}
	withSwarm := false
	if swarm.ID != "" {
		isPaused, err := s.swarms.IsSwarmPaused(swarm.ID)
		if err != nil {
			return err
		}
		withSwarm = !isPaused
	}
	if err := s.swarms.PauseHere(sessionID, now, withSwarm); err != nil {
		return err
	}
	if swarm.ID != "" {
		return s.pauseSwarm(swarm, now)
	}
	s.stopForPause(sessionID, now)
	s.noteSessionChanged(sessionID)
	return nil
}

func (s *Server) resumeHere(sessionID string) error {
	wasPaused, withSwarm, err := s.swarms.ResumeHere(sessionID)
	if err != nil || !wasPaused {
		return err
	}
	if withSwarm {
		swarm, err := s.swarms.Of(sessionID)
		if err != nil {
			return err
		}
		if swarm.ID != "" {
			return s.resumeSwarm(swarm)
		}
	}
	if s.isPaused(sessionID) {
		return nil // the user had paused its swarm here himself
	}
	if wasInterrupted, err := s.swarms.TakeInterrupted(sessionID); err != nil {
		return err
	} else if wasInterrupted {
		s.goOn(sessionID)
	}
	s.noteSessionChanged(sessionID)
	s.notifyQueueChanged(sessionID)
	return nil
}

// answerGuest is /api/swarm for a session in no swarm of this computer that waits here
// for one on another computer: it is paused, or there is no room. So its own page says
// why, and the user can let it go on.
func (s *Server) answerGuest(w http.ResponseWriter, r *http.Request) bool {
	id := r.URL.Query().Get("id")
	isPaused, pausedErr := s.swarms.IsPausedHere(id)
	isWaiting, waitingErr := s.swarms.IsWaiting(id)
	if pausedErr != nil || waitingErr != nil || !isPaused && !isWaiting {
		return false
	}
	resolved, err := s.resolveSummary(id)
	if err != nil {
		return false
	}
	if r.Method == http.MethodPost {
		var body struct {
			Resume      bool `json:"resume"`
			StartAnyway bool `json:"startAnyway"`
		}
		if !decodeJSONBody(w, r, &body) {
			return true
		}
		if (body.Resume || body.StartAnyway) && !s.isByUser(r) {
			writeJSONError(w, http.StatusForbidden, "only the user can let this session go on")
			return true
		}
		if body.StartAnyway {
			s.letIn(id)
			isWaiting = false
		}
		if body.Resume {
			if err := s.resumeHere(id); err != nil {
				writeJSONError(w, http.StatusInternalServerError, err.Error())
				return true
			}
		}
	}
	session := swarmSession{ID: id, Name: resolved.Session.Name, Project: resolved.Session.Project, State: string(workers.WorkerStateIdle)}
	if isWaiting {
		session.State = "held"
	} else if s.computeRunningStatus(id) {
		session.State = string(workers.WorkerStateRunning)
	}
	var why *noRoom
	if isWaiting {
		s.room.mu.Lock()
		why = s.lookForRoomLocked(r.Context())
		s.room.mu.Unlock()
	}
	writeJSON(w, 0, map[string]any{"paused": s.isPaused(id), "noRoom": why, "sessions": []swarmSession{session}, "tellsEnds": true})
	return true
}
