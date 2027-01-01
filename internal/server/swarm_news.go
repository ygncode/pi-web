package server

import (
	"fmt"
	"os"
	"slices"
	"strings"
	"sync"
)

// What the user is told about a swarm. Its sessions are silent otherwise.
const (
	swarmNeedsYou = "question"
	swarmDone     = "done"
	swarmFailed   = "failed"
)

// swarmNews is what the end of one run means for the user.
type swarmNews struct {
	// Session is the one to open, "" when there is nothing to tell.
	Session string
	// Kind is "" for an ordinary response.
	Kind string
	// Name is the one of the lead.
	Name string
}

// swarmNewsEvent makes the pages of a session play the done sound. In a swarm they do
// not decide that themselves.
const swarmNewsEvent = "swarm-news"

// swarmTold is what decides besides the sessions themselves. In memory only: after a
// restart the user is told once too often or too little.
type swarmTold struct {
	mu sync.Mutex
	// userRuns are the sessions that another one started and the user wrote to, until the
	// end of that run.
	userRuns map[string]bool
	// noReport are the sessions whose current run its parent hears of in another way.
	noReport map[string]bool
	// afterReport are the sessions that got a report since the swarm was last at rest.
	afterReport map[string]bool
	// rulesOnTheWay are the sessions whose first message got the rules and is not in the
	// session yet.
	rulesOnTheWay map[string]bool
	// restToldAt is, by swarm, its last activity when the user was told that it is done
	// or failed.
	restToldAt map[string]string
}

// noteUserMessage is called for each message that goes to pi. source is empty for one
// that no person wrote, see messageSource.
func (s *Server) noteUserMessage(sessionID, source string) {
	if source == "" || s.swarms == nil {
		return
	}
	if parent, err := s.swarms.Parent(sessionID); err != nil || parent == "" {
		return
	}
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.userRuns == nil {
		s.swarmTold.userRuns = make(map[string]bool)
	}
	s.swarmTold.userRuns[sessionID] = true
}

func (s *Server) takeUserRun(sessionID string) bool {
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	isUserRun := s.swarmTold.userRuns[sessionID]
	delete(s.swarmTold.userRuns, sessionID)
	return isUserRun
}

type swarmMember struct {
	id, name     string
	lastActivity string
	question     bool
	isAborted    bool
	hasFailed    bool // or was cut off
}

// newsOfSwarm says what to tell when a run of sessionID has ended. ok is false for a
// session that is in no swarm.
func (s *Server) newsOfSwarm(sessionID string) (news swarmNews, ok bool) {
	if s.swarms == nil {
		return swarmNews{}, false
	}
	swarm, err := s.swarms.Of(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "swarm of %s: %v\n", sessionID, err)
		return swarmNews{}, false // telling too much is better than too little
	}
	var members []swarmMember
	isWorking := false
	waiting := s.sessionsWithQueue()
	for _, node := range swarm.Nodes {
		resolved, err := s.resolveSummary(node.SessionID)
		if node.SessionID == "" || err != nil {
			continue // being created, archived or deleted
		}
		member := swarmMember{id: node.SessionID, name: resolved.Session.Name, lastActivity: resolved.Session.LastActivity}
		if node.SessionID != sessionID && (s.isResponding(node.SessionID) || slices.Contains(waiting, node.SessionID)) {
			isWorking = true
		} else {
			end := s.sessionEnds.of(resolved.Path)
			member.question, member.isAborted = end.Question != nil, end.StopReason == "aborted"
			member.hasFailed = end.StopReason == "error" || (end.IsCutOff && !member.question)
		}
		members = append(members, member)
	}
	if len(members) < 2 {
		return swarmNews{}, false
	}
	isUserRun := s.takeUserRun(sessionID)
	s.swarmTold.mu.Lock()
	hadReport := s.swarmTold.afterReport[sessionID]
	if !isWorking {
		delete(s.swarmTold.afterReport, sessionID)
	}
	s.swarmTold.mu.Unlock()
	news = tellSwarm(members, sessionID, isWorking, isUserRun, hadReport)
	if news.Kind == swarmDone || news.Kind == swarmFailed {
		// When two end together, each finds the other one at rest.
		last := slices.MaxFunc(members, func(a, b swarmMember) int { return strings.Compare(a.lastActivity, b.lastActivity) }).lastActivity
		s.swarmTold.mu.Lock()
		defer s.swarmTold.mu.Unlock()
		if s.swarmTold.restToldAt[swarm.ID] == last {
			return swarmNews{}, true
		}
		if s.swarmTold.restToldAt == nil {
			s.swarmTold.restToldAt = make(map[string]string)
		}
		s.swarmTold.restToldAt[swarm.ID] = last
	}
	return news, true
}

// isResponding is false while only a shell command or a manual compaction runs: no
// response comes at its end, and a command may never end.
func (s *Server) isResponding(sessionID string) bool {
	if s.chatSender != nil {
		if status := s.chatSender.Status(sessionID); manualCompactionRunning(status) || status.BashOnly {
			return false
		}
	}
	return s.computeRunningStatus(sessionID)
}

// tellSwarm decides. members are the sessions that are not archived, the lead first if
// it is one of them.
func tellSwarm(members []swarmMember, ended string, isWorking, isUserRun, hadReport bool) swarmNews {
	lead := members[0]
	at := slices.IndexFunc(members, func(member swarmMember) bool { return member.id == ended })
	if at < 0 {
		return swarmNews{}
	}
	own := members[at]
	switch {
	case own.question:
		return swarmNews{lead.id, swarmNeedsYou, lead.name}
	case at > 0 && isUserRun:
		return swarmNews{Session: ended}
	case isWorking:
		return swarmNews{}
	}
	isAsking := slices.ContainsFunc(members, func(member swarmMember) bool { return member.question })
	// One that failed before the lead's last run is the lead's to handle.
	hasFailed := slices.ContainsFunc(members, func(member swarmMember) bool {
		return member.hasFailed && (member.id == lead.id || member.lastActivity > lead.lastActivity)
	})
	switch {
	case hasFailed:
		return swarmNews{lead.id, swarmFailed, lead.name}
	case own.isAborted:
		return swarmNews{} // the user did it
	case at == 0 && !hadReport:
		return swarmNews{Session: lead.id}
	case isAsking:
		return swarmNews{} // told already
	}
	return swarmNews{lead.id, swarmDone, lead.name}
}

func (s *Server) soundOnPagesOf(sessionID string) {
	s.broadcast(sessionID, "event: "+swarmNewsEvent+"\ndata: {}")
}

func (s *Server) tellSwarmNews(ended string, news swarmNews) {
	if news.Session == "" {
		return
	}
	s.soundOnPagesOf(news.Session)
	if ended != news.Session {
		s.soundOnPagesOf(ended)
	}
	s.runEnds.add(runEnd{SessionID: news.Session, Swarm: news.Kind})
	if news.Kind == "" {
		s.push.NotifyDone(news.Session)
		return
	}
	s.push.NotifySwarm(news, ended)
}

func (s *Server) sessionsWithQueue() []string {
	if s.chatQueue == nil {
		return nil
	}
	waiting, err := s.chatQueue.SessionsWithItems()
	if err != nil {
		fmt.Fprintf(os.Stderr, "queues of a swarm: %v\n", err)
	}
	return waiting
}

func swarmNewsBody(kind string) string {
	switch kind {
	case swarmNeedsYou:
		return "needs you"
	case swarmDone:
		return "is done"
	case swarmFailed:
		return "stopped because of an error"
	}
	return ""
}
