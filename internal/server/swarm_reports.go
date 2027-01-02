package server

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"slices"
	"strings"
	"time"
	"unicode"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
)

// How much of a session's last answer its parent gets. It can read the rest there.
const maxReport = 4000

// A session that wrote to its parent this shortly before its end has reported itself.
const ownReportTime = 2 * time.Minute

// noteTold is called for a message to sessionID before it goes out. When a session that
// sessionID started wrote it, that can be its own report.
func (s *Server) noteTold(sessionID, message string) {
	sender := sessions.SenderOf(message)
	if sender == "" || s.swarms == nil {
		return
	}
	swarm, err := s.swarms.Of(sessionID)
	if err != nil {
		return
	}
	for _, node := range swarm.Nodes {
		if node.StartedBy != sessionID || !strings.HasSuffix(node.SessionID, "_"+sender+".jsonl") || !s.isResponding(node.SessionID) {
			continue
		}
		s.swarmTold.mu.Lock()
		if s.swarmTold.wroteAt == nil {
			s.swarmTold.wroteAt = make(map[string]time.Time)
		}
		s.swarmTold.wroteAt[node.SessionID] = s.now()
		s.swarmTold.mu.Unlock()
	}
}

// reportToParent puts a message into the queue of the session that started sessionID,
// whose run has just ended. It waits there for the end of the parent's own run, and
// wakes the parent when that is idle. isWithheld: the swarm has had its runs by reports,
// so it waits for the user.
func (s *Server) reportToParent(sessionID string) (isWithheld bool) {
	if s.swarms == nil || s.chatQueue == nil {
		return false
	}
	s.noteRunOver(sessionID)
	s.swarmTold.mu.Lock()
	isOfUser, wroteAt := s.swarmTold.startedByUser[sessionID], s.swarmTold.wroteAt[sessionID]
	_, isByPause := s.swarmTold.byPause[sessionID]
	delete(s.swarmTold.startedByUser, sessionID)
	delete(s.swarmTold.wroteAt, sessionID)
	delete(s.swarmTold.byPause, sessionID)
	s.swarmTold.mu.Unlock()
	resolved, err := s.resolveSummary(sessionID)
	if err != nil {
		return false
	}
	end := s.sessionEnds.of(resolved.Path)
	if parent, err := s.swarms.Parent(sessionID); err != nil || parent == "" || end.ID == "" {
		return false
	}
	// It goes on when the swarm is resumed, or has been told to already.
	if (end.IsCutOff || end.StopReason == "aborted") && (isByPause || s.isPaused(sessionID)) {
		return false
	}
	// A file that was written for another reason looks like the end of a run too.
	if isNew, err := s.swarms.NoteEnd(sessionID, end.ID); err != nil || !isNew {
		return false
	}
	parent, err := s.startedBy(sessionID)
	hasMore := slices.Contains(s.sessionsWithQueue(), sessionID)
	if err != nil || parent == "" || isOfUser || hasMore {
		return false
	}
	if swarm, err := s.swarms.Of(sessionID); err != nil || !swarm.Reports {
		return false
	}
	if end.Question != nil {
		return false // the user is asked
	}
	if isWhole(end) && !wroteAt.IsZero() && s.now().Sub(wroteAt) < ownReportTime {
		return false
	}
	return s.deliverReport(sessionID, parent, resolved.Session.Name, end)
}

func isWhole(end sessions.End) bool {
	return !end.IsCutOff && end.StopReason != "error" && end.StopReason != "aborted"
}

// deliverReport: sessionID can be an awayKey.
func (s *Server) deliverReport(sessionID, parent, name string, end sessions.End) (isWithheld bool) {
	uuid := strings.TrimSuffix(sessionID[strings.LastIndexAny(sessionID, "_/")+1:], ".jsonl")
	if machineID, _, isAway := strings.Cut(sessionID, "/"); isAway {
		uuid = machineID + "_" + uuid // the machine chose its id, which can be that of a session here
	}
	message := sessions.SenderMark(name, uuid) + "\n\n" + reportOf(end)
	if isHeld, err := s.swarms.HoldReport(parent, message); err != nil || isHeld {
		if err != nil {
			fmt.Fprintf(os.Stderr, "report of %s to %s: %v\n", sessionID, parent, err)
		}
		return false
	}
	if !isWhole(end) {
		sessionID = "" // also a parent that waited must hear of it
	}
	return s.queueReport(sessionID, parent, message)
}

// queueReport: with a sessionID the parent can take the report away, see dropReport.
func (s *Server) queueReport(sessionID, parent, message string) (isWithheld bool) {
	swarm, err := s.swarms.Of(parent)
	if err != nil {
		fmt.Fprintf(os.Stderr, "report to %s: %v\n", parent, err)
		return false
	}
	if ok, err := s.swarms.TakeReportRun(swarm.ID); err != nil || !ok {
		if err := errors.Join(err, s.swarms.Withhold(swarms.Report{SessionID: parent, Message: message})); err != nil {
			fmt.Fprintf(os.Stderr, "report to %s: %v\n", parent, err)
		}
		return true
	}
	item, err := s.chatQueue.Add(parent, message, message, nil, "")
	if err != nil {
		fmt.Fprintf(os.Stderr, "report to %s: %v\n", parent, err)
		return false
	}
	s.swarmTold.mu.Lock()
	if s.swarmTold.afterReport == nil {
		s.swarmTold.afterReport, s.swarmTold.reports = make(map[string]bool), make(map[string]queuedReport)
	}
	s.swarmTold.afterReport[parent] = true
	if sessionID != "" {
		s.swarmTold.reports[sessionID] = queuedReport{parent, item.Position}
	}
	s.swarmTold.mu.Unlock()
	s.notifyQueueChanged(parent)
	return false
}

// The beginning of each report, after the line with the sender.
const reportHeading = "pi-web reports: "

func isReport(message string) bool {
	_, text, _ := strings.Cut(message, "\n\n")
	return sessions.SenderOf(message) != "" && strings.HasPrefix(text, reportHeading)
}

// isByUser is false for a program that a session runs. Only the user's Stop holds reports
// back, and only his message lets them come again.
func (s *Server) isByUser(r *http.Request) bool {
	if r.Header.Get(machines.AgentHeader) != "" {
		return false
	}
	// callingSession finds no session here for it, and that must not make it the user.
	if _, ok := auth.FromOtherComputer(r.Context()); ok {
		return false
	}
	if isPerson(s.messageSource(r)) {
		return true
	}
	caller, err := s.callingSession(r)
	return err == nil && caller == ""
}

// holdReports is for a session that the user stops: the next report would start it again
// at once.
func (s *Server) holdReports(sessionID string) {
	if s.swarms == nil || s.chatQueue == nil {
		return
	}
	// First, for a report that comes meanwhile.
	if err := s.swarms.Hold(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "reports of stopped %s: %v\n", sessionID, err)
		return
	}
	queue, err := s.chatQueue.List(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "reports of stopped %s: %v\n", sessionID, err)
		return
	}
	for _, item := range queue.Items {
		if !isReport(item.Message) {
			continue
		}
		// Kept first and removed then: twice is better than never.
		if isHeld, err := s.swarms.HoldReport(sessionID, item.Message); err != nil || !isHeld {
			fmt.Fprintf(os.Stderr, "a report of stopped %s stays in its queue: %v\n", sessionID, err)
			continue
		}
		if err := s.chatQueue.Remove(sessionID, item.Position); err != nil {
			fmt.Fprintf(os.Stderr, "reports of stopped %s: %v\n", sessionID, err)
		}
	}
	s.notifyQueueChanged(sessionID)
}

// releaseReports is called when a message to the session is on its way. If the user wrote
// it, the reports that waited for that follow it, and the swarm may have all its runs by
// reports again.
func (s *Server) releaseReports(r *http.Request, sessionID, message string) {
	if s.swarms == nil || s.chatQueue == nil || sessions.SenderOf(message) != "" {
		return
	}
	swarm, err := s.swarms.Of(sessionID)
	if err != nil || swarm.ID == "" {
		return
	}
	isHeld, heldErr := s.swarms.IsHeld(sessionID)
	runs, runsErr := s.swarms.ReportRuns(swarm.ID)
	if err := errors.Join(heldErr, runsErr); err != nil {
		fmt.Fprintf(os.Stderr, "reports for %s: %v\n", sessionID, err)
		return
	}
	// Who it was takes time to find out, so only when it matters.
	if (!isHeld && runs == 0) || !s.isByUser(r) {
		return
	}
	s.startReportsAgain(swarm.ID)
	reports, err := s.swarms.Release(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "reports for %s: %v\n", sessionID, err)
	}
	for _, report := range reports {
		s.queueReport("", sessionID, report)
	}
}

func (s *Server) startReportsAgain(swarmID string) {
	reports, err := s.swarms.StartReportRunsAgain(swarmID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "reports of a swarm: %v\n", err)
	}
	for _, report := range reports {
		s.queueReport("", report.SessionID, report.Message)
	}
}

// dropReport is for a parent that waited for the run and has its answer already
// (pi-web-ctl session send --wait). Its own run goes on meanwhile, so the report is
// still in its queue. Nobody else can take one away.
func (s *Server) dropReport(caller, sessionID string) {
	s.swarmTold.mu.Lock()
	report, ok := s.swarmTold.reports[sessionID]
	ok = ok && caller != "" && report.parent == caller
	if ok {
		delete(s.swarmTold.reports, sessionID)
	}
	s.swarmTold.mu.Unlock()
	if !ok {
		return
	}
	if err := s.chatQueue.Remove(report.parent, report.position); err != nil {
		fmt.Fprintf(os.Stderr, "report of %s: %v\n", sessionID, err)
	} else if swarm, err := s.swarms.Of(report.parent); err == nil {
		_ = s.swarms.GiveBackReportRun(swarm.ID)
	}
	s.notifyQueueChanged(report.parent)
}

func reportOf(end sessions.End) string {
	text := strings.Map(func(r rune) rune {
		switch {
		case r == '\n' || r == '\t' || r == '\u200c' || r == '\u200d': // see sessions.PlainLine
			return r
		case unicode.IsControl(r) || unicode.Is(unicode.Cf, r):
			return -1
		}
		return r
	}, end.Text)
	if runes := []rune(text); len(runes) > maxReport {
		text = string(runes[:maxReport]) + "… (cut; read the session for the rest)"
	}
	heading := reportHeading + "this session has finished its run."
	switch {
	case end.StopReason == "error":
		heading = reportHeading + "the run of this session failed: " + sessions.WithoutRuleLines(sessions.PlainLine(end.Error, 500))
	case end.StopReason == "aborted":
		heading = reportHeading + "the run of this session was stopped. Do not start it again on your own."
	case end.IsCutOff:
		heading = reportHeading + "the run of this session was cut off before its end. Check what it did before anything is repeated."
	}
	if text == "" {
		return heading
	}
	return heading + " Its last answer:\n\n" + sessions.WithoutRuleLines(text)
}
