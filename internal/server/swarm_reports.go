package server

import (
	"fmt"
	"os"
	"slices"
	"strings"
	"unicode"

	"pi-web/internal/sessions"
)

// How much of a session's last answer its parent gets. It can read the rest there.
const maxReport = 4000

// noteTold is called for a message to sessionID before it goes out. When a session that
// sessionID started wrote it itself, its parent needs no report of that run as well.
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
		if node.StartedBy == sessionID && strings.HasSuffix(node.SessionID, "_"+sender+".jsonl") && s.isResponding(node.SessionID) {
			s.skipReport(node.SessionID)
		}
	}
}

// skipReport is for the run of a session that goes on or is about to start.
func (s *Server) skipReport(sessionID string) {
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.noReport == nil {
		s.swarmTold.noReport = make(map[string]bool)
	}
	s.swarmTold.noReport[sessionID] = true
}

// reportToParent puts a message into the queue of the session that started sessionID,
// whose run has just ended. It waits there for the end of the parent's own run, and
// wakes the parent when that is idle.
func (s *Server) reportToParent(sessionID string) {
	if s.swarms == nil || s.chatQueue == nil {
		return
	}
	s.swarmTold.mu.Lock()
	skips := s.swarmTold.noReport[sessionID] || s.swarmTold.userRuns[sessionID]
	delete(s.swarmTold.noReport, sessionID)
	s.swarmTold.mu.Unlock()
	parent, err := s.startedBy(sessionID)
	hasMore := slices.Contains(s.sessionsWithQueue(), sessionID)
	if err != nil || parent == "" || skips || hasMore {
		return
	}
	resolved, err := s.resolveSummary(sessionID)
	if err != nil {
		return
	}
	end := s.sessionEnds.of(resolved.Path)
	if end.Question != nil {
		return // the user is asked
	}
	uuid := strings.TrimSuffix(sessionID[strings.LastIndex(sessionID, "_")+1:], ".jsonl")
	message := sessions.SenderMark(resolved.Session.Name, uuid) + "\n\n" + reportOf(end)
	if _, err := s.chatQueue.Add(parent, message, message, nil, ""); err != nil {
		fmt.Fprintf(os.Stderr, "report of %s to %s: %v\n", sessionID, parent, err)
		return
	}
	s.swarmTold.mu.Lock()
	if s.swarmTold.afterReport == nil {
		s.swarmTold.afterReport = make(map[string]bool)
	}
	s.swarmTold.afterReport[parent] = true
	s.swarmTold.mu.Unlock()
	s.notifyQueueChanged(parent)
}

func reportOf(end sessions.End) string {
	text := strings.Map(func(r rune) rune {
		if r != '\n' && r != '\t' && unicode.IsControl(r) {
			return -1
		}
		return r
	}, end.Text)
	if runes := []rune(text); len(runes) > maxReport {
		text = string(runes[:maxReport]) + "… (cut; read the session for the rest)"
	}
	heading := "pi-web reports: this session has finished its run."
	switch {
	case end.StopReason == "error":
		heading = "pi-web reports: the run of this session failed: " + sessions.PlainLine(end.Error, 500)
	case end.StopReason == "aborted":
		heading = "pi-web reports: the run of this session was stopped. Do not start it again on your own."
	case end.IsCutOff:
		heading = "pi-web reports: the run of this session was cut off before its end. Check what it did before anything is repeated."
	}
	if text == "" {
		return heading
	}
	return heading + " Its last answer:\n\n" + text
}
