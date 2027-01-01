package server

import (
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"strconv"
	"sync"
	"time"

	psnet "github.com/shirou/gopsutil/v4/net"
	"github.com/shirou/gopsutil/v4/process"

	"pi-web/internal/auth"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"
)

// callingSession is the session whose pi, or a program below that pi, opened the
// connection of r. It is "" for a page, a proxy, another device, and a program that no
// pi of this pi-web started. The system says who opened it, not the request: a session
// must not be able to name another one.
func (s *Server) callingSession(r *http.Request) string {
	if auth.FromRemoteLine(r.Context()) || auth.IsForwarded(r) || s.auth.FromOwnPage(r) {
		return ""
	}
	host, port, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil || !net.ParseIP(host).IsLoopback() {
		return ""
	}
	local, ok := r.Context().Value(http.LocalAddrContextKey).(net.Addr)
	if !ok {
		return ""
	}
	_, ownPort, _ := net.SplitHostPort(local.String())
	var running []workers.WorkerSnapshot
	for _, worker := range s.workerSnapshots() {
		if worker.PID > 0 {
			running = append(running, worker)
		}
	}
	if len(running) == 0 {
		return ""
	}
	connections, err := psnet.ConnectionsWithContext(r.Context(), "tcp")
	if err != nil {
		fmt.Fprintf(os.Stderr, "who asks for a session: %v\n", err)
		return ""
	}
	for _, connection := range connections {
		if connection.Pid > 0 && strconv.Itoa(int(connection.Laddr.Port)) == port && strconv.Itoa(int(connection.Raddr.Port)) == ownPort {
			return sessionOfProcess(connection.Pid, running)
		}
	}
	return ""
}

func sessionOfProcess(pid int32, running []workers.WorkerSnapshot) string {
	for range 64 {
		for _, worker := range running {
			if int(pid) == worker.PID {
				return worker.SessionID
			}
		}
		p, err := process.NewProcess(pid)
		if err != nil {
			return ""
		}
		if pid, err = p.Ppid(); err != nil || pid <= 1 {
			return ""
		}
	}
	return ""
}

// createSession runs create, and puts the new session below the one that asked for it.
// It answers the request itself when there is none.
func (s *Server) createSession(w http.ResponseWriter, r *http.Request, onlyInSwarm bool, create func() (string, error)) (id string, ok bool) {
	nodeID := ""
	caller := ""
	if s.swarms != nil {
		caller = s.callingSession(r)
	}
	if onlyInSwarm && caller == "" {
		writeJSONError(w, http.StatusConflict, "refused: only a session that this pi-web runs can add one to its swarm")
		return "", false
	}
	if caller != "" {
		var err error
		nodeID, err = s.swarms.Reserve(caller, func(id string) bool {
			_, err := s.resolveSummary(id)
			return err == nil
		})
		if refusal := swarms.Refusal(""); errors.As(err, &refusal) {
			writeJSON(w, http.StatusConflict, map[string]any{"error": refusal.Error(), "reason": "swarm_limit"})
			return "", false
		}
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, "could not add the session to its swarm: "+err.Error())
			return "", false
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
		return "", false
	}
	if nodeID != "" {
		if err := s.swarms.Fill(nodeID, id); err != nil {
			fmt.Fprintf(os.Stderr, "session %s is missing in its swarm: %v\n", id, err)
		}
		// The list may have been told of the file before it was known who started it.
		s.noteSessionChanged(id)
	}
	return id, true
}

type swarmSession struct {
	ID        string `json:"id"`
	Name      string `json:"name,omitempty"`
	Project   string `json:"project,omitempty"`
	StartedBy string `json:"startedBy,omitempty"`
	Level     int    `json:"level"`
	// State is running, idle or archived.
	State string `json:"state"`
	// Question is what the session asked and waits for.
	Question *sessions.Question `json:"question,omitempty"`
}

// openQuestions remembers what was found in each file until the file changes.
type openQuestions struct {
	mu    sync.Mutex
	found map[string]foundQuestion // by path
}

type foundQuestion struct {
	size     int64
	modTime  time.Time
	question *sessions.Question
}

func (o *openQuestions) of(path string) *sessions.Question {
	info, err := os.Stat(path)
	if err != nil {
		return nil
	}
	o.mu.Lock()
	known, ok := o.found[path]
	o.mu.Unlock()
	if ok && known.size == info.Size() && known.modTime.Equal(info.ModTime()) {
		return known.question
	}
	question, err := sessions.OpenQuestion(path)
	if err != nil {
		return nil
	}
	o.mu.Lock()
	defer o.mu.Unlock()
	if o.found == nil {
		o.found = make(map[string]foundQuestion)
	}
	o.found[path] = foundQuestion{info.Size(), info.ModTime(), question}
	return question
}

func (s *Server) handleSwarm(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	swarm, err := s.swarms.Of(r.URL.Query().Get("id"))
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if swarm.ID == "" {
		writeJSONError(w, http.StatusNotFound, "this session is in no swarm")
		return
	}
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
			session.State = string(workers.WorkerStateIdle)
			if s.computeRunningStatus(node.SessionID) {
				session.State = string(workers.WorkerStateRunning)
			} else {
				session.Question = s.openQuestions.of(resolved.Path)
			}
		}
		nodes = append(nodes, session)
	}
	writeJSON(w, 0, map[string]any{
		"id": swarm.ID, "sessions": nodes, "count": taken, "maxSessions": swarm.MaxSessions, "maxLevel": swarms.MaxLevel,
	})
}
