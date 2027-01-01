package server

import (
	"fmt"
	"net/http"
	"os"
	"slices"
	"strings"
	"time"
	"unicode"

	"pi-web/internal/sessions"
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
// wakes the parent when that is idle.
func (s *Server) reportToParent(sessionID string) {
	if s.swarms == nil || s.chatQueue == nil {
		return
	}
	s.swarmTold.mu.Lock()
	isOfUser, wroteAt := s.swarmTold.startedByUser[sessionID], s.swarmTold.wroteAt[sessionID]
	delete(s.swarmTold.startedByUser, sessionID)
	delete(s.swarmTold.wroteAt, sessionID)
	s.swarmTold.mu.Unlock()
	resolved, err := s.resolveSummary(sessionID)
	if err != nil {
		return
	}
	end := s.sessionEnds.of(resolved.Path)
	if parent, err := s.swarms.Parent(sessionID); err != nil || parent == "" || end.ID == "" {
		return
	}
	// A file that was written for another reason looks like the end of a run too.
	if isNew, err := s.swarms.NoteEnd(sessionID, end.ID); err != nil || !isNew {
		return
	}
	parent, err := s.startedBy(sessionID)
	hasMore := slices.Contains(s.sessionsWithQueue(), sessionID)
	if err != nil || parent == "" || isOfUser || hasMore {
		return
	}
	if swarm, err := s.swarms.Of(sessionID); err != nil || !swarm.Reports {
		return
	}
	if end.Question != nil {
		return // the user is asked
	}
	isWhole := !end.IsCutOff && end.StopReason != "error" && end.StopReason != "aborted"
	if isWhole && !wroteAt.IsZero() && s.now().Sub(wroteAt) < ownReportTime {
		return
	}
	uuid := strings.TrimSuffix(sessionID[strings.LastIndex(sessionID, "_")+1:], ".jsonl")
	message := sessions.SenderMark(resolved.Session.Name, uuid) + "\n\n" + reportOf(end)
	if isHeld, err := s.swarms.HoldReport(parent, message); err != nil || isHeld {
		if err != nil {
			fmt.Fprintf(os.Stderr, "report of %s to %s: %v\n", sessionID, parent, err)
		}
		return
	}
	s.queueReport(sessionID, parent, message)
}

// queueReport: sessionID is "" when it is not known any more.
func (s *Server) queueReport(sessionID, parent, message string) {
	item, err := s.chatQueue.Add(parent, message, message, nil, "")
	if err != nil {
		fmt.Fprintf(os.Stderr, "report to %s: %v\n", parent, err)
		return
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
	if s.messageSource(r) != "" {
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
	queue, err := s.chatQueue.List(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "reports of stopped %s: %v\n", sessionID, err)
		return
	}
	var reports []string
	for _, item := range queue.Items {
		if isReport(item.Message) {
			if taken, ok, err := s.chatQueue.Take(sessionID, item.Position); err == nil && ok {
				reports = append(reports, taken.Message)
			}
		}
	}
	if err := s.swarms.Hold(sessionID, reports); err != nil {
		fmt.Fprintf(os.Stderr, "reports of stopped %s: %v\n", sessionID, err)
	}
	if len(reports) > 0 {
		s.notifyQueueChanged(sessionID)
	}
}

// releaseReports is called when a message to the session is on its way. They follow it.
func (s *Server) releaseReports(r *http.Request, sessionID string) {
	if s.swarms == nil || s.chatQueue == nil {
		return
	}
	if isHeld, err := s.swarms.IsHeld(sessionID); err != nil || !isHeld || !s.isByUser(r) {
		return
	}
	reports, err := s.swarms.Release(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "reports for %s: %v\n", sessionID, err)
	}
	for _, report := range reports {
		s.queueReport("", sessionID, report)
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
		heading = reportHeading + "the run of this session failed: " + sessions.PlainLine(end.Error, 500)
	case end.StopReason == "aborted":
		heading = reportHeading + "the run of this session was stopped. Do not start it again on your own."
	case end.IsCutOff:
		heading = reportHeading + "the run of this session was cut off before its end. Check what it did before anything is repeated."
	}
	if text == "" {
		return heading
	}
	return heading + " Its last answer:\n\n" + text
}
