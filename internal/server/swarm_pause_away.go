package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strconv"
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
func (s *Server) orderAway(ctx context.Context, swarm swarms.Swarm, what string, isOnlyNew bool) error {
	if err := s.swarms.OrderAway(swarm.ID, what, isOnlyNew); err != nil {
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
	lock := s.orderLock(machine.ID)
	lock.Lock()
	defer lock.Unlock()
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
			made, err := remote.Order(ctx, order.SessionID, order.What, order.Number)
			if errors.Is(err, machines.ErrUnsupported) {
				state, made, err = swarms.OrderTooOld, order.Made, nil
				if order.What == swarms.OrderStop {
					made, err = stopOlder(ctx, remote, order)
				}
			}
			if err == nil {
				err = s.swarms.SettleOrder(order, state, made)
			}
			errs[i] = err
		})
	}
	sending.Wait()
	return errors.Join(errs...)
}

// stopOlder is Stop all for a pi-web that knows no orders.
func stopOlder(ctx context.Context, remote machines.Remote, order swarms.Order) (made int64, err error) {
	work, err := remote.Work(ctx, order.SessionID)
	isUnknown := errors.Is(err, machines.ErrUnsupported)
	if err != nil && !isUnknown {
		return 0, err
	}
	if !isUnknown && !work.IsResponding {
		return order.Made, nil
	}
	err = remote.Cancel(ctx, order.SessionID)
	var refused machines.RefusedError
	if errors.Is(err, machines.ErrUnsupported) || errors.As(err, &refused) {
		return order.Made, nil // it is gone, or runs in a terminal: asking again changes nothing
	}
	return max(order.Made, order.Seen) + 1, err
}

// orderLock is held while an order is on its way to a machine, and while it is decided
// whether an end there was made by one.
func (s *Server) orderLock(machineID string) *sync.Mutex {
	lock, _ := s.orderLocks.LoadOrStore(machineID, &sync.Mutex{})
	return lock.(*sync.Mutex)
}

// orderToPaused is for a session that was created on another machine while its swarm was
// being paused.
func (s *Server) orderToPaused(ctx context.Context, caller string) {
	now, isPaused, err := s.swarms.PauseOf(caller)
	if err == nil && isPaused {
		what := swarms.OrderPause
		if now {
			what = swarms.OrderStop
		}
		var swarm swarms.Swarm
		if swarm, err = s.swarms.Of(caller); err == nil {
			err = s.orderAway(ctx, swarm, what, true)
		}
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "pause a new session on another machine: %v\n", err)
	}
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
	if r.Method == http.MethodGet {
		_, made, err := s.swarms.OrderHere(r.URL.Query().Get("id"))
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		writeJSON(w, 0, map[string]any{"ok": true, "made": made})
		return
	}
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	id, what := r.URL.Query().Get("id"), r.URL.Query().Get("do")
	number, err := strconv.ParseInt(r.URL.Query().Get("number"), 10, 64)
	if err != nil || number < 1 || what != swarms.OrderPause && what != swarms.OrderStop && what != swarms.OrderResume {
		writeJSONError(w, http.StatusBadRequest, "do must be pause, stop or resume, with the number of the order")
		return
	}
	if what == swarms.OrderResume && !s.isByUser(r) {
		writeJSONError(w, http.StatusForbidden, "only the user can resume a session")
		return
	}
	made, err := s.followOrder(id, what, number)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"ok": true, "made": made})
}

// followOrder follows each order once. One that was overtaken by a newer one is answered,
// but not followed. made: see swarms.OrdersHereTableDDL.
func (s *Server) followOrder(sessionID, what string, number int64) (made int64, err error) {
	s.ordersHereMu.Lock()
	defer s.ordersHereMu.Unlock()
	newest, made, err := s.swarms.OrderHere(sessionID)
	if err != nil || number <= newest {
		return made, err
	}
	// The ends that it makes are counted from now on.
	if err := s.swarms.NoteOrderHere(sessionID, newest); err != nil {
		return 0, err
	}
	if what == swarms.OrderResume {
		err = s.resumeHere(sessionID)
	} else { // also for one that is archived by now: it can come back
		err = s.pauseHere(sessionID, what == swarms.OrderStop)
	}
	if err == nil {
		err = s.swarms.NoteOrderHere(sessionID, number)
	}
	if err != nil {
		return 0, err
	}
	_, made, err = s.swarms.OrderHere(sessionID)
	return made, err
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

// resumeHere also takes the mark of a session that is archived by now.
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
	wasAtWork, err := s.swarms.TakeInterrupted(sessionID)
	if err != nil {
		return err
	}
	if _, err := s.resolveSummary(sessionID); err != nil {
		return nil // archived
	}
	if wasAtWork {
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
