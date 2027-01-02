package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"slices"
	"strings"
	"sync"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/control"
	"pi-web/internal/fileinuse"
	"pi-web/internal/remote"
)

// What another computer set up here works on by itself: messages in the queue, schedules,
// runs. It ends when that computer may not use this one any more, or it could switch
// itself on again. See docs/architecture/machine-control.md.

const (
	// controlLeftCheck is short: until then a run of the other computer goes on.
	controlLeftCheck = 500 * time.Millisecond
	// controlLeftGrace is for how long the sessions are looked at again: a request can have
	// been let in just before. Switched on again meanwhile, it goes on as if it was not.
	controlLeftGrace = 10 * time.Second
)

// controlCallers is the website's list of who may use this computer.
type controlCallers struct {
	mu         sync.Mutex
	enrollment string
	ids        []string
	endedSince map[string]time.Time // by caller, see endLeft
}

// SetControlCallers gets the list of the line with this enrollment. Until it is there, after
// a start of pi-web, nothing that other computers left here starts, and nothing ends.
func (s *Server) SetControlCallers(enrollment string, ids []string) {
	s.controlCallers.mu.Lock()
	defer s.controlCallers.mu.Unlock()
	s.controlCallers.enrollment, s.controlCallers.ids = enrollment, ids
}

var errNoCallersYet = errors.New("the website has not said yet which computers may use this one")

// mayUseThis reports whether the computer may use this one now. An error: it cannot be told.
func (s *Server) mayUseThis(callerID string) (bool, error) {
	path := remote.ConfigPath(s.agentDir)
	if !remote.ControlAllowed(path) {
		return false, nil
	}
	config, err := remote.LoadConfig(path)
	if errors.Is(err, os.ErrNotExist) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	id, ok := strings.CutPrefix(callerID, remote.ControlCaller{}.Scope(config.Enrollment()))
	if !ok {
		return false, nil // this computer was connected anew
	}
	s.controlCallers.mu.Lock()
	defer s.controlCallers.mu.Unlock()
	if s.controlCallers.enrollment != config.Enrollment() {
		return false, errNoCallersYet
	}
	return slices.Contains(s.controlCallers.ids, id), nil
}

// leftFor is the computer for which r does something: the one that sent it, or the one whose
// session runs the program that sent it. "" for the user. An error: it cannot be told.
func (s *Server) leftFor(r *http.Request) (string, error) {
	if computer, ok := auth.FromOtherComputer(r.Context()); ok {
		return computer.ID, nil
	}
	if s.control == nil {
		return "", nil // a Server of a test, without a database
	}
	all, err := s.control.AllLeft()
	if err != nil {
		return "", err
	}
	// Most have none. Then it does not matter who asks, which takes a while to find out.
	if !slices.ContainsFunc(all, func(left control.Left) bool { return left.Kind == control.LeftSession }) {
		return "", nil
	}
	caller, err := s.callingSession(r)
	if err != nil || caller == "" {
		return "", err
	}
	return s.leftBy(control.LeftSession, caller)
}

func (s *Server) leftBy(kind control.LeftKind, id string) (string, error) {
	if s.control == nil {
		return "", nil // a Server of a test, without a database
	}
	return s.control.LeftBy(kind, id)
}

// noteLeft is called before the session or schedule can do anything.
func (s *Server) noteLeft(r *http.Request, kind control.LeftKind, id string) error {
	callerID, err := s.leftFor(r)
	if err != nil || callerID == "" || s.control == nil {
		return err
	}
	return s.control.Leave(control.Left{Kind: kind, ID: id, CallerID: callerID})
}

// noteMade is noteLeft for what r has made, which also gets into the log.
func (s *Server) noteMade(r *http.Request, kind control.LeftKind, id string) error {
	if err := s.noteLeft(r, kind, id); err != nil {
		return err
	}
	computer, ok := auth.FromOtherComputer(r.Context())
	if !ok || s.control == nil {
		return nil
	}
	did := control.Began
	if kind == control.LeftSchedule {
		did = control.Scheduled
	}
	return s.control.NoteMade(control.Caller{ID: computer.ID, Name: computer.Name}, did, id)
}

// noteMadeSession is noteMade for a new session, which goes again when that fails: nobody
// could tell later who started it.
func (s *Server) noteMadeSession(r *http.Request, id string) error {
	err := s.noteMade(r, control.LeftSession, id)
	if err == nil {
		return nil
	}
	err = fmt.Errorf("no session was created: it could not be noted who started it: %w", err)
	resolved, resolveErr := s.resolveSummary(id)
	if resolveErr != nil {
		return errors.Join(err, resolveErr)
	}
	return errors.Join(err, fileinuse.Retry(func() error { return os.Remove(resolved.Path) }))
}

// noteWrites is for a message or command that r sends to the session. source is that of the
// message: one of a session that another computer left is that computer's too.
func (s *Server) noteWrites(r *http.Request, sessionID string) (source string, err error) {
	source = s.messageSource(r)
	if isPerson(source) {
		s.takeSessionOver(sessionID)
		return source, nil
	}
	callerID, err := s.leftFor(r)
	if err != nil {
		return "", fmt.Errorf("not sent: it cannot be told who asks: %w", err)
	}
	if callerID != "" {
		source = sourceOtherComputer + " " + callerID
	}
	return source, s.startFrom(source, sessionID, func() error { return nil })
}

// startFrom gives work with this source to pi. The session gets the mark in the same step:
// between two messages of another computer the user can have taken it over.
func (s *Server) startFrom(source, sessionID string, start func() error) error {
	s.leftMu.Lock()
	defer s.leftMu.Unlock()
	if callerID, ok := strings.CutPrefix(source, sourceOtherComputer+" "); ok && s.control != nil {
		if err := s.control.Leave(control.Left{Kind: control.LeftSession, ID: sessionID, CallerID: callerID}); err != nil {
			return fmt.Errorf("not sent: it could not be noted for which computer: %w", err)
		}
	}
	return start()
}

// takeSessionOver: what the user starts in a session is his own, also where another
// computer worked before. A run or a shell command that goes on stays what it is.
func (s *Server) takeSessionOver(sessionID string) {
	s.leftMu.Lock()
	defer s.leftMu.Unlock()
	if !s.computeRunningStatus(sessionID) {
		s.takeOver(control.LeftSession, sessionID)
	}
}

func (s *Server) takeOver(kind control.LeftKind, id string) {
	if s.control == nil {
		return // a Server of a test, without a database
	}
	if err := s.control.TakeOver(kind, id); err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
}

// mayRunLeft reports whether what the computer left may start now. "" is the user. Not when
// it cannot be told whose it is, or whether that one may use this computer.
func (s *Server) mayRunLeft(callerID string, err error) bool {
	if err == nil && callerID == "" {
		return true
	}
	may := false
	if err == nil {
		may, err = s.mayUseThis(callerID)
	}
	if err != nil && !errors.Is(err, errNoCallersYet) {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	return may && err == nil && !s.isEnding(callerID)
}

// maySend reports whether a waiting message with this source may go to pi. One that is
// nobody's, such as a report, goes with its session.
func (s *Server) maySend(source, sessionID string) bool {
	if callerID, ok := strings.CutPrefix(source, sourceOtherComputer+" "); ok {
		return s.mayRunLeft(callerID, nil)
	}
	return isPerson(source) || s.mayRunLeft(s.leftBy(control.LeftSession, sessionID))
}

func (s *Server) followControlLeft(stop <-chan struct{}) {
	ticker := time.NewTicker(controlLeftCheck)
	defer ticker.Stop()
	for {
		if err := s.endLeft(); err != nil {
			fmt.Fprintf(os.Stderr, "end the work of other computers: %v\n", err)
		}
		select {
		case <-stop:
			return
		case <-ticker.C:
		}
	}
}

// endLeft ends what computers left here that may not use this one any more. The marks of
// sessions stay, so that nothing but the user's own message starts them, see drainSession.
func (s *Server) endLeft() error {
	all, err := s.control.AllLeft()
	if err != nil {
		return err
	}
	sources, err := s.chatQueue.WaitingSources()
	if err != nil {
		return err
	}
	// Once for all: it is ended also when somebody switches it on again meanwhile.
	isOver := map[string]bool{}
	look := func(callerID string) error {
		if _, ok := isOver[callerID]; ok {
			return nil
		}
		may, err := s.mayUseThis(callerID)
		isOver[callerID] = !may && err == nil || s.isEnding(callerID)
		if errors.Is(err, errNoCallersYet) {
			return nil
		}
		return err
	}
	var problems []error
	for _, left := range all {
		problems = append(problems, look(left.CallerID))
	}
	for _, source := range sources {
		callerID, ok := strings.CutPrefix(source, sourceOtherComputer+" ")
		if !ok {
			continue
		}
		if problems = append(problems, look(callerID)); !isOver[callerID] {
			continue
		}
		sessionIDs, err := s.chatQueue.RemoveFrom(source)
		problems = append(problems, err)
		for _, id := range sessionIDs {
			s.notifyQueueChanged(id)
		}
	}
	isGraceOver := s.noteEnded(isOver)
	var ending sync.WaitGroup
	for _, left := range all {
		if !isOver[left.CallerID] {
			continue
		}
		if left.Kind == control.LeftSchedule {
			problems = append(problems, s.endSchedule(left.ID))
			continue
		}
		// Not for ever: the user may open the session, which starts a pi.
		if !isGraceOver(left.CallerID) {
			ending.Go(func() { s.endSession(left.ID) })
		}
	}
	ending.Wait()
	return errors.Join(problems...)
}

// isEnding: what it started could have switched it on again before it was stopped.
func (s *Server) isEnding(callerID string) bool {
	s.controlCallers.mu.Lock()
	defer s.controlCallers.mu.Unlock()
	since, ok := s.controlCallers.endedSince[callerID]
	return ok && s.now().Sub(since) < controlLeftGrace
}

// noteEnded keeps since when each computer may not use this one.
func (s *Server) noteEnded(isOver map[string]bool) (isGraceOver func(callerID string) bool) {
	s.controlCallers.mu.Lock()
	defer s.controlCallers.mu.Unlock()
	since := map[string]time.Time{}
	for callerID, over := range isOver {
		if !over {
			continue
		}
		since[callerID] = s.now()
		if before, ok := s.controlCallers.endedSince[callerID]; ok {
			since[callerID] = before
		}
	}
	s.controlCallers.endedSince = since
	return func(callerID string) bool { return s.now().Sub(since[callerID]) >= controlLeftGrace }
}

// endSession stops its run and command, and ends its pi: jobs of it could wake it again.
func (s *Server) endSession(sessionID string) {
	if s.chatSender == nil {
		return
	}
	wasRunning := s.isResponding(sessionID)
	ctx, cancel := context.WithTimeout(context.Background(), stopTimeout)
	defer cancel()
	s.chatSender.StopBash(sessionID, "")
	if err := s.chatSender.Abort(ctx, sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "stop %s: %v\n", sessionID, err)
	}
	if closer, ok := s.chatSender.(interface{ CloseWorker(string) error }); ok {
		if err := closer.CloseWorker(sessionID); err != nil && wasRunning {
			fmt.Fprintf(os.Stderr, "end pi of %s: %v\n", sessionID, err)
		}
	}
	if wasRunning {
		s.recomputeAndBroadcastStatus(sessionID)
	}
}

// endSchedule switches it off. From then on it is the user's, who can switch it on.
func (s *Server) endSchedule(id string) error {
	if s.schedules == nil {
		return nil
	}
	found, err := s.schedules.SwitchOff(id)
	if err != nil {
		return err
	}
	if found {
		if schedule, err := s.schedules.Get(id); err == nil {
			s.notifySchedulesChanged("updated", schedule)
		}
	}
	return s.control.TakeOver(control.LeftSchedule, id)
}
