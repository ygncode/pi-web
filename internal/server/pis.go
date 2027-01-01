package server

import (
	"context"
	"errors"
	"fmt"
	"os"
	"time"

	"pi-web/internal/pikeeper"
	"pi-web/internal/workers"
)

// takeOverLimit is how long the start of pi-web waits for the pis of an earlier one. A
// version that does not answer in time would be taken for one that does not start.
var takeOverLimit = 10 * time.Second

var (
	adoptAgain  = 2 * time.Second
	adoptGiveUp = time.Minute
)

// adoptAtOnce limits the memory: the lines of a long run can be large.
const adoptAtOnce = 2

// PiAdopter is how the server gets pis from their keeper.
type PiAdopter interface {
	Adopt(pi pikeeper.Pi, copies map[int64]string, keeper workers.SteerKeeper) (workers.Adoption, error)
	// End returns once the pi is gone.
	End(id string) error
}

// adopter is implemented by workers.Manager.
type adopter interface {
	Expect(sessionIDs []string)
	Adopt(sessionID string, adopted workers.Adoption) (runBash func(context.Context) workers.BashCommand, runCompaction func(context.Context) workers.Compaction)
}

// TakeOverPis goes on with the pis that an earlier pi-web has left. Call it before
// StartBackgroundJobs and before serving requests: a message to one of these sessions must
// not start a second pi. One that takes longer than the limit is taken over later, and its
// session waits until then.
func (s *Server) TakeOverPis(pis []pikeeper.Pi, from PiAdopter) {
	manager, ok := s.chatSender.(adopter)
	if !ok || len(pis) == 0 {
		return
	}
	ids := make([]string, len(pis))
	for i, pi := range pis {
		ids[i] = pi.SessionID
		if s.chatQueue != nil {
			s.chatQueue.HoldOwner(pi.Owner)
		}
	}
	manager.Expect(ids)
	done := make(chan struct{})
	go func() {
		defer close(done)
		turns := make(chan struct{}, adoptAtOnce)
		for _, pi := range pis {
			turns <- struct{}{}
			go func() {
				defer func() { <-turns }()
				s.takeOverPi(manager, pi, from)
			}()
		}
		for range adoptAtOnce {
			turns <- struct{}{}
		}
	}()
	select {
	case <-done:
	case <-time.After(takeOverLimit):
		fmt.Fprintln(os.Stderr, "some sessions of the earlier pi-web are still being taken over")
	}
}

func (s *Server) takeOverPi(manager adopter, pi pikeeper.Pi, from PiAdopter) {
	adopted, err := s.adoptPi(pi, from)
	// In doubt it goes on, and its session shows as running.
	for deadline := time.Now().Add(adoptGiveUp); errors.As(err, new(notAttached)) && time.Now().Before(deadline); {
		select {
		case <-s.stopCh:
			return // the next pi-web tries it
		case <-time.After(adoptAgain):
		}
		adopted, err = s.adoptPi(pi, from)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "the running pi of %s ends: %v\n", pi.SessionID, err)
	}
	if err != nil || adopted.IsIdle {
		if adopted.Worker != nil {
			err = adopted.Worker.Close()
		} else {
			err = from.End(pi.ID)
		}
		if err != nil {
			fmt.Fprintf(os.Stderr, "the running pi of %s: %v\n", pi.SessionID, err)
		} else if adopted.Worker == nil {
			s.ReleaseOwner(pi.Owner)
		}
		adopted = workers.Adoption{}
	}
	runBash, runCompaction := manager.Adopt(pi.SessionID, adopted)
	if runBash != nil || runCompaction != nil {
		s.markWithoutResponse(pi.SessionID)
	}
	if runBash != nil {
		s.followBash(pi.SessionID, runBash)
	}
	if runCompaction != nil {
		s.followCompaction(pi.SessionID, runCompaction)
	}
}

func (s *Server) adoptPi(pi pikeeper.Pi, from PiAdopter) (workers.Adoption, error) {
	resolved, err := s.resolveSummary(pi.SessionID)
	if err != nil {
		return workers.Adoption{}, err
	}
	if resolved.Path != pi.SessionPath {
		return workers.Adoption{}, fmt.Errorf("the session is now at %s", resolved.Path)
	}
	copies := map[int64]string{}
	if s.chatQueue != nil {
		sent, err := s.chatQueue.Sent(pi.SessionID, pi.Owner)
		if err != nil {
			return workers.Adoption{}, err
		}
		for _, c := range sent {
			copies[c.Position] = c.Message
		}
	}
	adopted, err := from.Adopt(pi, copies, stoppedSteerKeeper{s, pi.SessionID, make(chan []stoppedSteer, 1)})
	if err != nil && !errors.Is(err, pikeeper.ErrUnknown) {
		err = notAttached{err}
	}
	return adopted, err
}

// notAttached: the keeper has the pi, but did not hand it over.
type notAttached struct{ error }
