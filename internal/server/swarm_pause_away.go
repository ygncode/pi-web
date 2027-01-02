package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"sync"
	"sync/atomic"

	"pi-web/internal/auth"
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
func (s *Server) orderAway(ctx context.Context, swarm swarms.Swarm, what string, isOnlyNew, isPressed bool) error {
	if err := s.swarms.OrderAway(swarm.ID, what, isOnlyNew, isPressed); err != nil {
		return err
	}
	all, err := s.swarms.Away(swarm.ID)
	if err != nil {
		return err
	}
	asked := map[string]bool{}
	var asking sync.WaitGroup
	for _, away := range all {
		remote, ok := s.awayRemote(away.Machine)
		if !ok || asked[away.Machine] {
			continue
		}
		asked[away.Machine] = true
		asking.Go(func() {
			if s.deliverOrders(ctx, remote) != nil {
				s.lookAtMachine(away.Machine) // it tries again
			}
		})
	}
	asking.Wait()
	s.machinePushesChanged() // it is followed while an order is open
	return nil
}

// maxWebsiteOrders are sent at once: the website lets other computers have only 2 stops
// open at one computer, and refuses more.
const maxWebsiteOrders = 2

// deliverOrders sends the open orders of one machine. An error: it has to be tried again.
func (s *Server) deliverOrders(ctx context.Context, remote machines.Remote) error {
	lock := s.orderLock(remote.Machine.ID)
	lock.Lock()
	defer lock.Unlock()
	orders, err := s.swarms.Orders()
	if err != nil {
		return err
	}
	errs := make([]error, len(orders))
	var sending sync.WaitGroup
	var isSettled atomic.Bool
	places := make(chan struct{}, len(orders)+1)
	if remote.Send != nil {
		places = make(chan struct{}, maxWebsiteOrders)
	}
	for i, order := range orders {
		if order.Machine != remote.Machine.ID || order.State != swarms.OrderOpen {
			continue
		}
		sending.Go(func() {
			places <- struct{}{}
			defer func() { <-places }()
			state := swarms.OrderDone
			remote := remote
			if order.IsPressed && order.What == swarms.OrderResume && remote.Send != nil {
				remote.Send = s.askThroughWebsite(order.Machine, true)
			}
			order, made, isNewest, err := s.giveOrder(ctx, remote, order)
			if refused := refusedOrder(err); refused != "" {
				state, made, isNewest, err = refused, order.Made, true, nil
			}
			if errors.Is(err, machines.ErrUnsupported) {
				state, made, err = swarms.OrderTooOld, order.Made, nil
				if order.What == swarms.OrderStop {
					made, err = stopOlder(ctx, remote, order)
				}
			}
			if err == nil && isNewest {
				err = s.swarms.SettleOrder(order, state, made)
				isSettled.Store(true)
				if order.What == swarms.OrderResume && remote.Send != nil {
					s.websiteSeen.drop(order.Machine) // no news come of a run that begins
				}
			}
			errs[i] = err
		})
	}
	sending.Wait()
	if isSettled.Load() {
		s.tellPagesToLook(remote.Machine.ID)
	}
	return errors.Join(errs...)
}

// tellPagesToLook makes the pages of each swarm with a session on that machine read it
// again. Nobody is told anything, so there is no sound.
func (s *Server) tellPagesToLook(machineID string) {
	all, err := s.swarms.AllAway()
	if err != nil {
		fmt.Fprintf(os.Stderr, "sessions on other machines: %v\n", err)
	}
	told := map[string]bool{}
	for _, away := range all {
		if away.Machine != machineID {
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

// giveOrder sends it until the machine has followed it, with a higher number when that one
// has had a higher one already. isNewest is false when there is another order by now.
func (s *Server) giveOrder(ctx context.Context, remote machines.Remote, order swarms.Order) (sent swarms.Order, made int64, isNewest bool, err error) {
	for range 3 {
		answer, err := remote.Order(ctx, order.SessionID, order.What, order.Number)
		if err != nil || answer.Newest <= order.Number {
			return order, answer.Made, true, err
		}
		if order, isNewest, err = s.swarms.Renumber(order, answer.Newest); err != nil || !isNewest {
			return order, 0, false, err
		}
	}
	return order, 0, true, errors.New("the machine does not follow an order")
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
			err = s.orderAway(ctx, swarm, what, true, false)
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
		if order.What != swarms.OrderResume || order.State == swarms.OrderRefused || order.State == swarms.OrderNeedsUser {
			states[awayKey(order.Machine, order.SessionID)] = order.State
		}
	}
	return states
}

// lookAtMachine is a sign for watchAway.
func (s *Server) lookAtMachine(machineID string) {
	if _, _, ok := websiteComputer(machineID); ok {
		s.websiteSeen.wantAll(machineID)
	}
	s.signMachine(machineID)
}

func (s *Server) signMachine(machineID string) {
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

// Why an order is refused, for the computer that gave it.
const (
	orderBySession       = "order_by_session"
	orderNotLedFromThere = "order_not_led_from_there"
	orderNeedsUser       = "order_needs_user"
)

// orderStart lets a session start without room for it. It has no number: once is as good
// as twice.
const orderStart = "start"

// handlePauseSession is the other side.
func (s *Server) handlePauseSession(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		made, over, isEnding, err := s.swarms.EndHere(r.URL.Query().Get("id"))
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		writeJSON(w, 0, map[string]any{"ok": true, "made": made, "over": over, "isEnding": isEnding})
		return
	}
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	id, what := r.URL.Query().Get("id"), r.URL.Query().Get("do")
	number, err := strconv.ParseInt(r.URL.Query().Get("number"), 10, 64)
	if what == orderStart {
		number, err = 1, nil
	}
	if err != nil || number < 1 || number > swarms.MaxOrderNumber || !validMachineSessionID(id) || what != swarms.OrderPause && what != swarms.OrderStop && what != swarms.OrderResume && what != orderStart {
		writeJSONError(w, http.StatusBadRequest, "do must be pause, stop, resume or start, with the id of the session and the number of the order")
		return
	}
	// Its numbers could put a session out of the user's reach.
	if caller, err := s.callingSession(r); err != nil || caller != "" {
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "only the computer of a swarm's lead can do this", "code": orderBySession})
		return
	}
	computer := s.guestComputer(r)
	isLead, err := s.isLedFrom(computer, id)
	if what == orderStart && !isLead {
		// One that a session of its swarm has started here. Not for the others: their
		// numbers are kept for each session.
		isLead = computer != "" && s.leadComputer(id) == computer
	}
	if err != nil || !isLead {
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "this session belongs to no swarm of that computer", "code": orderNotLedFromThere})
		return
	}
	// Another computer of the account can only give its word. It could run commands here anyway.
	other, _ := auth.FromOtherComputer(r.Context())
	if (what == swarms.OrderResume || what == orderStart) && !other.ByUser && !s.isByUser(r) {
		writeJSON(w, http.StatusForbidden, map[string]any{"error": "only the user can let a session go on", "code": orderNeedsUser})
		return
	}
	if what == orderStart {
		s.letIn(id)
		writeJSON(w, 0, map[string]any{"ok": true})
		return
	}
	newest, made, err := s.followOrder(id, what, number)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"ok": true, "newest": newest, "made": made})
}

// followOrder follows each order once. One with a lower number than the newest is not
// followed, and the answer says so. made: see swarms.OrdersHereTableDDL.
func (s *Server) followOrder(sessionID, what string, number int64) (newest, made int64, err error) {
	s.ordersHereMu.Lock()
	defer s.ordersHereMu.Unlock()
	if _, err := s.resolveSummary(sessionID); err != nil {
		isThere, thereErr := sessions.Exists(s.sessionsDir, sessionID)
		isArchived, archiveErr := sessions.Exists(s.archivesDir(), sessionID) // it can come back
		unread := errors.Join(thereErr, archiveErr)
		switch {
		case unread == nil && !isThere && !isArchived && !s.isResponding(sessionID):
			return number, 0, nil // it was deleted, or never there: nothing of it runs
		case what == swarms.OrderResume && (unread != nil || isThere):
			// It would be resumed without being told to go on.
			return 0, 0, fmt.Errorf("the session cannot be read now: %w", errors.Join(err, unread))
		}
		// Else followed: a run is stopped without its file.
	}
	// Nothing is above the highest number, so that one is always followed.
	newest, made, err = s.swarms.OrderHere(sessionID)
	if err != nil || number <= newest && number < swarms.MaxOrderNumber {
		return newest, made, err
	}
	if err := s.swarms.BeginOrderHere(sessionID, number); err != nil {
		return 0, 0, err
	}
	if what == swarms.OrderResume {
		err = s.resumeHere(sessionID)
	} else {
		err = s.pauseHere(sessionID, what == swarms.OrderStop)
	}
	if err == nil {
		err = s.swarms.NoteOrderHere(sessionID, number)
	}
	if err != nil {
		return 0, 0, err
	}
	return s.swarms.OrderHere(sessionID)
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
	if !s.isResponding(sessionID) {
		s.noteRunOver(sessionID)
	}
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
