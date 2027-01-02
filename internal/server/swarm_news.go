package server

import (
	"fmt"
	"os"
	"slices"
	"strings"
	"sync"
	"time"

	"pi-web/internal/swarms"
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
	// startedByUser are the sessions whose current run the user started. Its parent gets no
	// report of it.
	startedByUser map[string]bool
	// wroteAt is when a session wrote to its parent during its current run.
	wroteAt map[string]time.Time
	// reports are, by session, its last report in the queue of its parent.
	reports map[string]queuedReport
	// afterReport are the sessions that got a report since the swarm was last at rest.
	afterReport map[string]bool
	// rulesOnTheWay are the sessions whose first message got the rules and is not in the
	// session yet.
	rulesOnTheWay map[string]bool
	// byPause are the sessions whose current run a pause ends. true: an abort is on its way.
	byPause map[string]bool
	// restToldAt is, by swarm, its last activity when the user was told that it is done
	// or failed.
	restToldAt map[string]string
}

type queuedReport struct {
	parent   string
	position int64
}

// noteUserMessage is called for each message before it goes to pi. Only one of the
// user counts, see isPerson.
func (s *Server) noteUserMessage(sessionID, source string) {
	if isPerson(source) {
		s.takeSessionOver(sessionID)
	}
	if !isPerson(source) || s.swarms == nil {
		return
	}
	if parent, err := s.swarms.Parent(sessionID); err != nil || parent == "" {
		return
	}
	// What he writes into a run of the parent, or as the answer to its question, leaves
	// it the parent's.
	startsOwnRun := !s.isResponding(sessionID)
	if resolved, err := s.resolveSummary(sessionID); err == nil && s.sessionEnds.of(resolved.Path).Question != nil {
		startsOwnRun = false
	}
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.userRuns == nil {
		s.swarmTold.userRuns, s.swarmTold.startedByUser = make(map[string]bool), make(map[string]bool)
	}
	s.swarmTold.userRuns[sessionID] = true
	if startsOwnRun {
		s.swarmTold.startedByUser[sessionID] = true
	}
}

// messageDidNotGoOut takes the marks of noteUserMessage back, unless they are those of a
// run that goes on.
func (s *Server) messageDidNotGoOut(sessionID string) {
	if s.isResponding(sessionID) {
		return
	}
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	delete(s.swarmTold.userRuns, sessionID)
	delete(s.swarmTold.startedByUser, sessionID)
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
	return s.newsIn(swarm, sessionID)
}

// newsIn: sessionID can be an awayKey.
func (s *Server) newsIn(swarm swarms.Swarm, sessionID string) (news swarmNews, ok bool) {
	var members []swarmMember
	isWorking := false
	waiting := s.sessionsWithQueue()
	for _, node := range swarm.Nodes {
		resolved, err := s.resolveSummary(node.SessionID)
		if node.SessionID == "" || err != nil {
			continue // being created, archived or deleted
		}
		member := swarmMember{id: node.SessionID, name: resolved.Session.Name, lastActivity: resolved.Session.LastActivity}
		isBusy := s.isResponding(node.SessionID) || slices.Contains(waiting, node.SessionID)
		isWorking = isWorking || isBusy // also the one that has just ended, with a report to read
		if !isBusy || node.SessionID == sessionID {
			end := s.sessionEnds.of(resolved.Path)
			member.question, member.isAborted = end.Question != nil, end.StopReason == "aborted"
			member.hasFailed = end.StopReason == "error" || (end.IsCutOff && !member.question)
		}
		members = append(members, member)
	}
	isAway := strings.Contains(sessionID, "/")
	elsewhere, err := s.swarms.Away(swarm.ID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "sessions on other machines: %v\n", err)
	}
	isAsked := slices.ContainsFunc(members, func(member swarmMember) bool { return member.id == sessionID && member.question })
	isUnknown := false // whether all of them are done
	// Asking the machines takes seconds, so only when their answer matters.
	needsAway := len(elsewhere) > 0 && len(members) > 0 && (isAway || !isWorking && !isAsked)
	if needsAway {
		for _, away := range s.awaySessions(s.taskCtx, swarm.ID, true, true) {
			if away.ID == "" || away.State == "archived" {
				continue
			}
			isWorking = isWorking || away.isResponding
			isUnknown = isUnknown || away.State == "offline"
			members = append(members, swarmMember{
				id: awayKey(away.Machine, away.ID), name: away.Name, lastActivity: away.LastActivity,
				question: away.Question != nil, isAborted: away.Ended == "stopped",
				hasFailed: away.Ended == "failed" || away.Ended == "cut_off",
			})
		}
	}
	if len(members) < 2 && (needsAway || len(elsewhere) == 0) || len(members) == 0 {
		return swarmNews{}, false
	}
	if len(elsewhere) > 0 && !needsAway {
		isWorking = true // nobody looked whether it is at rest
	}
	if waitingReports, err := s.swarms.Withheld(swarm.ID); err == nil && waitingReports > 0 {
		isWorking = true // not at rest: it goes on when the user says so, and he was told
	}
	isUserRun := s.takeUserRun(sessionID)
	s.swarmTold.mu.Lock()
	hadReport := s.swarmTold.afterReport[sessionID]
	if !isWorking {
		delete(s.swarmTold.afterReport, sessionID)
	}
	s.swarmTold.mu.Unlock()
	news = tellSwarm(members, sessionID, isWorking, isUserRun, hadReport)
	if news.Kind == swarmDone && isUnknown {
		news.Kind = "" // "Response ready" of the lead is true in any case
	}
	if news.Kind != swarmNeedsYou && s.isPaused(swarm.Nodes[0].SessionID) {
		return swarmNews{}, true // the page says when it is paused
	}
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

// tellReportsWait is for a report above swarms.MaxReportRuns. He is told of the first.
func (s *Server) tellReportsWait(sessionID string) {
	swarm, err := s.swarms.Of(sessionID)
	if err != nil {
		return
	}
	if isFirst, err := s.swarms.NoteReportsWait(swarm.ID); err == nil && !isFirst {
		return // better told twice than never
	}
	s.tellNeedsYou(swarm, sessionID)
}

func (s *Server) tellNeedsYou(swarm swarms.Swarm, sessionID string) {
	lead := swarm.Nodes[0].SessionID
	name := ""
	if resolved, err := s.resolveSummary(lead); err == nil {
		name = resolved.Session.Name
	}
	s.tellSwarmNews(sessionID, swarmNews{lead, swarmNeedsYou, name})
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
