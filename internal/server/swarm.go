package server

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/netip"
	"os"
	"sync"
	"time"

	psnet "github.com/shirou/gopsutil/v4/net"
	"github.com/shirou/gopsutil/v4/process"

	"pi-web/internal/auth"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

// How long it may take to find out which program opened a connection.
const callerTimeout = 10 * time.Second

var errUnknownCaller = errors.New("could not find out which program asks")

// callingSession is the session whose pi, or a program below that pi, opened the
// connection of r. It is "" for a page, a proxy, another device, and a program that no
// pi of this pi-web started. The system says who opened it, not the request: a session
// must not be able to name another one. An error means that nobody can tell, for example
// because the program has hung up.
func (s *Server) callingSession(r *http.Request) (string, error) {
	if auth.FromRemoteLine(r.Context()) || auth.IsForwarded(r) || s.auth.FromOwnPage(r) {
		return "", nil
	}
	remote, err := netip.ParseAddrPort(r.RemoteAddr)
	if err != nil || !remote.Addr().Unmap().IsLoopback() {
		return "", nil
	}
	var running []workers.WorkerSnapshot
	for _, worker := range s.workerSnapshots() {
		if worker.PID > 0 {
			running = append(running, worker)
		}
	}
	if len(running) == 0 {
		return "", nil
	}
	local, ok := r.Context().Value(http.LocalAddrContextKey).(net.Addr)
	if !ok {
		return "", errUnknownCaller
	}
	own, err := netip.ParseAddrPort(local.String())
	if err != nil {
		return "", errUnknownCaller
	}
	// The program must not be able to stop this by hanging up.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), callerTimeout)
	defer cancel()
	connections, err := psnet.ConnectionsWithContext(ctx, "tcp")
	if err != nil {
		return "", fmt.Errorf("%w: %w", errUnknownCaller, err)
	}
	for _, connection := range connections {
		if !isAddress(connection.Laddr, remote) || !isAddress(connection.Raddr, own) {
			continue
		}
		if connection.Pid > 0 {
			return sessionOfProcess(connection.Pid, running)
		}
		// A program of another user, which no pi started. A closed one has no program either.
		if connection.Status == "ESTABLISHED" {
			return "", nil
		}
	}
	return "", errUnknownCaller
}

func isAddress(a psnet.Addr, want netip.AddrPort) bool {
	ip, err := netip.ParseAddr(a.IP)
	return err == nil && ip.Unmap() == want.Addr().Unmap() && a.Port == uint32(want.Port())
}

func sessionOfProcess(pid int32, running []workers.WorkerSnapshot) (string, error) {
	for level := range 64 {
		for _, worker := range running {
			if int(pid) == worker.PID {
				return worker.SessionID, nil
			}
		}
		p, err := process.NewProcess(pid)
		if err == nil {
			pid, err = p.Ppid()
		}
		if err != nil && level == 0 {
			return "", fmt.Errorf("%w: %w", errUnknownCaller, err)
		}
		if err != nil || pid <= 1 {
			return "", nil // detached from whoever started it
		}
	}
	return "", nil
}

// createSession runs create, and puts the new session below the one that asked for it.
// It answers the request itself when there is none. leadRules is for a caller that has
// just become a lead: it has had its first message already.
func (s *Server) createSession(w http.ResponseWriter, r *http.Request, onlyInSwarm bool, create func() (string, error)) (id, leadRules string, ok bool) {
	nodeID := ""
	caller := ""
	if s.swarms != nil {
		var err error
		if caller, err = s.callingSession(r); err != nil {
			// Not outside the swarm instead: that would be a way around its limits.
			writeJSONError(w, http.StatusServiceUnavailable, "no session was created: "+err.Error()+". Try again")
			return "", "", false
		}
	}
	if onlyInSwarm && caller == "" {
		writeJSONError(w, http.StatusConflict, "refused: only a session that this pi-web runs can add one to its swarm")
		return "", "", false
	}
	if caller != "" && s.isPaused(caller) {
		writeJSON(w, http.StatusConflict, map[string]any{"error": "refused: " + pausedForAgent, "reason": "swarm_paused"})
		return "", "", false
	}
	if caller != "" {
		var err error
		nodeID, err = s.swarms.Reserve(caller, s.takesPlace(r.Context(), caller))
		if refusal := swarms.Refusal(""); errors.As(err, &refusal) {
			writeJSON(w, http.StatusConflict, map[string]any{"error": refusal.Error(), "reason": "swarm_limit"})
			return "", "", false
		}
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, "could not add the session to its swarm: "+err.Error())
			return "", "", false
		}
	}
	id, err := create()
	if err != nil {
		if nodeID != "" {
			if err := s.swarms.GiveBack(nodeID); err != nil {
				fmt.Fprintf(os.Stderr, "give back a place in a swarm: %v\n", err)
			}
		}
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return "", "", false
	}
	if err := s.noteMadeSession(r, id); err != nil {
		if nodeID != "" {
			_ = s.swarms.GiveBack(nodeID)
		}
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return "", "", false
	}
	if nodeID != "" {
		if err := s.swarms.Fill(nodeID, id); err != nil {
			fmt.Fprintf(os.Stderr, "session %s is missing in its swarm: %v\n", id, err)
			_ = s.swarms.GiveBack(nodeID)
		}
		leadRules = s.rulesDue(caller)
		// The list may have been told of the file before it was known who started it.
		s.noteSessionChanged(id)
	}
	return id, leadRules, true
}

// startedBy is the nearest session above this one that is listed: one between them can
// be archived.
func (s *Server) startedBy(sessionID string) (string, error) {
	for {
		parent, err := s.swarms.Parent(sessionID)
		if err != nil || parent == "" {
			return "", err
		}
		if sum, err := s.cache.Summary(s.sessionsDir, parent); err == nil && len(s.filterBtwSummaries([]sessions.SessionSummary{sum})) > 0 {
			return parent, nil
		}
		sessionID = parent
	}
}

func (s *Server) isInSwarm(sessionID string) bool {
	if s.swarms == nil {
		return false
	}
	swarm, err := s.swarms.Of(sessionID)
	return err == nil && swarm.ID != ""
}

type swarmSession struct {
	ID        string `json:"id"`
	Name      string `json:"name,omitempty"`
	Project   string `json:"project,omitempty"`
	StartedBy string `json:"startedBy,omitempty"`
	// Machine is "" for this computer. Of a session elsewhere only the state is known.
	Machine     string `json:"machine,omitempty"`
	MachineName string `json:"machineName,omitempty"`
	Level       int    `json:"level"`
	// Pause is how far the pause is on another machine: open, done or too_old.
	Pause string `json:"pause,omitempty"`
	// State is running, idle, held (it waits for room on this computer) or archived.
	State string `json:"state"`
	// Why is the code of the reason when a computer of the website refuses: see whyOffline.
	Why string `json:"why,omitempty"`
	// Question is what the session asked and waits for.
	Question *sessions.Question `json:"question,omitempty"`
	Model    string             `json:"model,omitempty"`
	// EndKnown: of a session on another machine it is known how its last run ended.
	EndKnown bool `json:"endKnown,omitempty"`
	// Ended is how its last run ended when that was not well: failed, stopped or cut_off.
	Ended string `json:"ended,omitempty"`
	// Now is the step it is at, or why it failed.
	Now          string `json:"now,omitempty"`
	LastActivity string `json:"lastActivity,omitempty"`

	isResponding bool   // only of one on another machine
	below        int    // what it had started there when its machine last answered
	levelsBelow  int    // how far below top
	top          string // of one that a session elsewhere has started: the one above it that this computer has started
}

func howItEnded(end sessions.End) string {
	switch {
	case end.Question != nil:
		return ""
	case end.StopReason == "error":
		return "failed"
	case end.StopReason == "aborted":
		return "stopped"
	case end.IsCutOff:
		return "cut_off"
	}
	return ""
}

// sessionEnds remembers what was read from each file until the file changes.
type sessionEnds struct {
	mu   sync.Mutex
	read map[string]readEnd // by path
}

type readEnd struct {
	size    int64
	modTime time.Time
	end     sessions.End
}

func (e *sessionEnds) of(path string) sessions.End {
	info, err := os.Stat(path)
	if err != nil {
		return sessions.End{}
	}
	e.mu.Lock()
	known, ok := e.read[path]
	e.mu.Unlock()
	if ok && known.size == info.Size() && known.modTime.Equal(info.ModTime()) {
		return known.end
	}
	end, err := sessions.ReadEnd(path)
	if err != nil {
		return sessions.End{}
	}
	e.mu.Lock()
	defer e.mu.Unlock()
	if e.read == nil {
		e.read = make(map[string]readEnd)
	}
	e.read[path] = readEnd{info.Size(), info.ModTime(), end}
	return end
}

func (s *Server) handleSwarm(w http.ResponseWriter, r *http.Request) {
	if machineID := r.URL.Query().Get("machine"); machineID != "" {
		s.hasAnswerFromAway(w, r, machineID)
		return
	}
	swarm, err := s.swarms.Of(r.URL.Query().Get("id"))
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if swarm.ID == "" {
		if s.answerGuest(w, r) {
			return
		}
		writeJSONError(w, http.StatusNotFound, "this session is in no swarm")
		return
	}
	if r.Method == http.MethodPost {
		var body struct {
			Reports *bool `json:"reports"`
			// HasAnswer: the session that asks has the answer of this one and needs no report.
			HasAnswer bool `json:"hasAnswer"`
			// GoOn: reports that wait for the user may come.
			GoOn bool `json:"goOn"`
			// StartAnyway: this session need not wait for room.
			StartAnyway bool `json:"startAnyway"`
			// Pause stops each run at the end of its step, Stop now.
			Pause  bool       `json:"pause"`
			Stop   bool       `json:"stop"`
			Resume bool       `json:"resume"`
			Away   *awayPress `json:"away"`
		}
		if !decodeJSONBody(w, r, &body) {
			return
		}
		if body.Away != nil && !s.pressAway(w, r, swarm, *body.Away) {
			return
		}
		if body.HasAnswer {
			caller, err := s.callingSession(r)
			if err != nil {
				writeJSONError(w, http.StatusServiceUnavailable, err.Error())
				return
			}
			s.dropReport(caller, r.URL.Query().Get("id"))
		}
		if body.GoOn {
			if !s.isByUser(r) {
				writeJSONError(w, http.StatusForbidden, "only the user can let the reports of a swarm go on")
				return
			}
			s.startReportsAgain(swarm.ID)
		}
		if body.Pause || body.Stop {
			what := swarms.OrderPause
			if body.Stop {
				what = swarms.OrderStop
			}
			if err := errors.Join(s.pauseSwarm(swarm, body.Stop), s.orderAway(r.Context(), swarm, what, false, false)); err != nil {
				writeJSONError(w, http.StatusInternalServerError, err.Error())
				return
			}
		}
		if body.Resume {
			if !s.isByUser(r) {
				writeJSONError(w, http.StatusForbidden, "only the user can resume a swarm")
				return
			}
			for _, node := range swarm.Nodes { // also one that another computer had paused
				if _, _, err := s.swarms.ResumeHere(node.SessionID); err != nil {
					writeJSONError(w, http.StatusInternalServerError, err.Error())
					return
				}
			}
			// Not isByUser: that is also true when nobody can be found who asks.
			if err := errors.Join(s.resumeSwarm(swarm), s.orderAway(r.Context(), swarm, swarms.OrderResume, false, s.fromBrowser(r))); err != nil {
				writeJSONError(w, http.StatusInternalServerError, err.Error())
				return
			}
		}
		if body.StartAnyway {
			if !s.isByUser(r) {
				writeJSONError(w, http.StatusForbidden, "only the user can start a session without room for it")
				return
			}
			s.room.mu.Lock()
			s.stopWaitingLocked(r.URL.Query().Get("id"))
			s.room.mu.Unlock()
		}
		if body.Reports != nil {
			if err := s.swarms.SetReports(swarm.ID, *body.Reports); err != nil {
				writeJSONError(w, http.StatusInternalServerError, err.Error())
				return
			}
			swarm.Reports = *body.Reports
		}
	}
	isWaiting, err := s.waitingSessions()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	hasHeld := false
	nodes := make([]swarmSession, 0, len(swarm.Nodes))
	taken := 0
	for _, node := range swarm.Nodes {
		if node.SessionID == "" {
			taken++
			continue
		}
		session := swarmSession{ID: node.SessionID, StartedBy: node.StartedBy, Level: node.Level, State: "archived"}
		if resolved, err := s.resolveSummary(node.SessionID); err == nil {
			taken++
			session.Name, session.Project = resolved.Session.Name, resolved.Session.Project
			session.Model, session.LastActivity = resolved.Session.Model, resolved.Session.LastActivity
			end := s.sessionEnds.of(resolved.Path)
			session.State = string(workers.WorkerStateIdle)
			if isWaiting[node.SessionID] {
				session.State, hasHeld = "held", true
			} else if s.computeRunningStatus(node.SessionID) {
				session.State = string(workers.WorkerStateRunning)
				if end.IsCutOff { // in the middle of a step, as a run is
					session.Now = end.Step
				}
			} else {
				session.Question, session.Ended = end.Question, howItEnded(end)
				if session.Ended == "failed" {
					session.Now = sessions.PlainLine(end.Error, 200)
				}
			}
		}
		nodes = append(nodes, session)
	}
	for _, session := range s.awaySessions(r.Context(), swarm.ID, true, false) {
		if session.State != "archived" {
			taken++
		}
		if session.State == "offline" {
			taken += session.below
		}
		if session.ID != "" {
			nodes = append(nodes, session)
		}
	}
	waitingReports, err := s.swarms.Withheld(swarm.ID)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	var why *noRoom
	if hasHeld {
		s.room.mu.Lock()
		why = s.lookForRoomLocked(r.Context())
		s.room.mu.Unlock()
	}
	writeJSON(w, 0, map[string]any{
		"noRoom":         why,
		"tellsEnds":      true, // that `ended` is known here, also where there is none
		"paused":         s.isPaused(r.URL.Query().Get("id")),
		"backgroundJobs": s.backgroundJobs(swarm),
		"waitingReports": waitingReports, "maxReportRuns": swarms.MaxReportRuns,
		"id": swarm.ID, "sessions": nodes, "count": taken, "maxSessions": swarm.MaxSessions, "maxLevel": swarms.MaxLevel, "reports": swarm.Reports,
	})
}
