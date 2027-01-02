package server

import (
	"context"
	"fmt"
	"os"
	"time"

	"pi-web/internal/swarms"
)

const (
	resumedMessage = "pi-web: The user paused this swarm and has resumed it now. Go on where you stopped. " +
		"If your last step was cut off, check what it did before you repeat it."
	pausedForAgent = "the user has paused this swarm; it goes on when he resumes it"
	stopTimeout    = 30 * time.Second
)

// pauseSwarm is safe to repeat. Nothing of the swarm starts from now on: the queue drainer
// leaves its sessions alone. now stops runs also in the middle of a tool.
func (s *Server) pauseSwarm(swarm swarms.Swarm, now bool) error {
	if err := s.swarms.Pause(swarm.ID, now); err != nil {
		return err
	}
	for _, node := range swarm.Nodes {
		if node.SessionID != "" {
			s.stopForPause(node.SessionID, now)
			s.noteSessionChanged(node.SessionID)
		}
	}
	return nil
}

func (s *Server) stopForPause(sessionID string, now bool) {
	if !s.isResponding(sessionID) {
		s.noteRunOver(sessionID)
		return
	}
	if err := s.swarms.NoteInterrupted(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "pause %s: %v\n", sessionID, err)
	}
	if err := s.swarms.NoteEndMade(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "pause %s: %v\n", sessionID, err)
	}
	s.noteStoppedByPause(sessionID, now)
	if now {
		s.startTask(func(ctx context.Context) {
			ctx, cancel := context.WithTimeout(ctx, stopTimeout)
			defer cancel()
			if err := s.chatSender.Abort(ctx, sessionID); err != nil {
				fmt.Fprintf(os.Stderr, "stop %s: %v\n", sessionID, err)
			}
		})
		return
	}
	s.stopWhenSafe(sessionID, true)
}

// noteStoppedByPause is for a run that goes on. It is forgotten at the end of that run.
func (s *Server) noteStoppedByPause(sessionID string, isAborted bool) {
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.byPause == nil {
		s.swarmTold.byPause = make(map[string]bool)
	}
	s.swarmTold.byPause[sessionID] = s.swarmTold.byPause[sessionID] || isAborted
}

func (s *Server) stopWhenSafe(sessionID string, stop bool) (isStopping bool) {
	stopper, ok := s.chatSender.(interface{ StopWhenSafe(string, bool) bool })
	return ok && stopper.StopWhenSafe(sessionID, stop)
}

// keepPaused is called by the queue drainer: for a message that was on its way to pi when
// the swarm was paused, and after a restart of pi-web.
func (s *Server) keepPaused() {
	if s.swarms == nil || s.chatSender == nil {
		return
	}
	paused, err := s.swarms.PausedSessions()
	if err != nil {
		return
	}
	for sessionID, pause := range paused {
		s.stopForPause(sessionID, pause.Now)
	}
}

func (s *Server) isPaused(sessionID string) bool {
	if s.swarms == nil {
		return false
	}
	isPaused, err := s.swarms.IsPaused(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "is %s paused: %v\n", sessionID, err)
	}
	return isPaused || err != nil // a message that waits is better than a run nobody wants
}

// resumeSwarm lets everything that waited start, and those that were interrupted go on.
func (s *Server) resumeSwarm(swarm swarms.Swarm) error {
	interrupted, err := s.swarms.Resume(swarm.ID)
	if err != nil {
		return err
	}
	for _, sessionID := range interrupted {
		s.goOn(sessionID)
	}
	for _, node := range swarm.Nodes {
		if node.SessionID != "" {
			s.noteSessionChanged(node.SessionID)
			s.notifyQueueChanged(node.SessionID)
		}
	}
	return nil
}

// goOn is for a session that was at work when it was paused.
func (s *Server) goOn(sessionID string) {
	isStopping := s.stopWhenSafe(sessionID, false)
	s.swarmTold.mu.Lock()
	isStopping = isStopping || s.swarmTold.byPause[sessionID]
	if !isStopping {
		delete(s.swarmTold.byPause, sessionID) // its next end is its own
	}
	s.swarmTold.mu.Unlock()
	if s.isResponding(sessionID) && !isStopping {
		s.pauseMadeNoEnd(sessionID)
		return // it had not come to the end of its step
	}
	resolved, err := s.resolveSummary(sessionID)
	if err != nil {
		return // archived
	}
	end := s.sessionEnds.of(resolved.Path)
	if !isStopping && !end.IsCutOff && end.StopReason != "aborted" && end.StopReason != "error" {
		s.pauseMadeNoEnd(sessionID)
		return // it came to its own end
	}
	if _, err := s.chatQueue.Add(sessionID, resumedMessage, resumedMessage, nil, ""); err != nil {
		fmt.Fprintf(os.Stderr, "resume %s: %v\n", sessionID, err)
	}
}

// noteRunOver is also called where nothing runs, because an end can be missed.
func (s *Server) noteRunOver(sessionID string) {
	if err := s.swarms.NoteRunOver(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "end of %s: %v\n", sessionID, err)
	}
}

// pauseMadeNoEnd is for the computer of the lead, which would not tell of the next end.
func (s *Server) pauseMadeNoEnd(sessionID string) {
	if err := s.swarms.NoteMadeNoEnd(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "resume %s: %v\n", sessionID, err)
	}
}

// backgroundJobs of the swarm go on during a pause.
func (s *Server) backgroundJobs(swarm swarms.Swarm) int {
	jobs := 0
	for _, worker := range s.workerSnapshots() {
		for _, node := range swarm.Nodes {
			if node.SessionID == worker.SessionID {
				jobs += worker.BackgroundJobs
			}
		}
	}
	return jobs
}
