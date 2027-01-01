package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"runtime"
	"sync"
	"time"

	"github.com/shirou/gopsutil/v4/load"
	"github.com/shirou/gopsutil/v4/mem"

	"pi-web/internal/chat"
)

const (
	settingSwarmLimits = "swarm-limits"
	// A session that was let in counts as running this long, until its pi does.
	startTime = 30 * time.Second
	// The user is told of one that waits longer.
	longWait = 10 * time.Minute
)

// swarmLimits is when this computer has room for one more session of a swarm. 0 turns a
// check off.
type swarmLimits struct {
	Running  int     `json:"running"`  // sessions that others started, at the same time
	MemoryGB float64 `json:"memoryGB"` // free at least
	DiskGB   float64 `json:"diskGB"`   // free at least, where pi's folder is
	Load     float64 `json:"load"`     // of the last minute, for each core
}

var originalSwarmLimits = swarmLimits{Running: 4, MemoryGB: 2, DiskGB: 5, Load: 1}

func (l swarmLimits) isValid() bool {
	return l.Running >= 0 && l.Running <= 1000 && l.MemoryGB >= 0 && l.MemoryGB <= 10000 &&
		l.DiskGB >= 0 && l.DiskGB <= 100000 && l.Load >= 0 && l.Load <= 1000
}

func (s *Server) swarmLimits() swarmLimits {
	limits := originalSwarmLimits
	var stored string
	if s.db == nil || s.db.QueryRow(`SELECT value FROM settings WHERE key = ?`, settingSwarmLimits).Scan(&stored) != nil {
		return limits
	}
	if json.Unmarshal([]byte(stored), &limits) != nil || !limits.isValid() {
		return originalSwarmLimits
	}
	return limits
}

// noRoom is why no session may start now.
type noRoom struct {
	Reason string  `json:"reason"` // running, memory, disk or load
	Have   float64 `json:"have"`
	Limit  float64 `json:"limit"`
}

// forAgent is for the session that asked for the new one: the whole sentence, as
// pausedForAgent is, so that nobody else has to know what a held message waits for.
func (n *noRoom) forAgent() string {
	if n == nil {
		return ""
	}
	why := fmt.Sprintf("the load of this computer is %.2f for each core, and %g is the limit", n.Have, n.Limit)
	switch n.Reason {
	case "running":
		why = fmt.Sprintf("%.0f sessions of swarms run on this computer, and %.0f may", n.Have, n.Limit)
	case "memory":
		why = fmt.Sprintf("%.2f GB of memory are free on this computer, and %g are needed", n.Have, n.Limit)
	case "disk":
		why = fmt.Sprintf("%.2f GB of the disk are free on this computer, and %g are needed", n.Have, n.Limit)
	}
	return why + "; it starts by itself when there is room"
}

// roomReading has nil for what the system does not say. That holds nobody up.
type roomReading struct{ memoryGB, diskGB, load *float64 }

func (s *Server) readRoom(ctx context.Context) roomReading {
	if s.room.read != nil {
		return s.room.read()
	}
	var reading roomReading
	const gb = 1 << 30
	if memory, err := mem.VirtualMemoryWithContext(ctx); err == nil && memory.Total > 0 {
		reading.memoryGB = new(float64(memory.Available) / gb)
	}
	if disk := readDisk(ctx, s.agentDir, s.sessionsDir); disk != nil {
		reading.diskGB = new(float64(disk.Free) / gb)
	}
	if average, err := load.AvgWithContext(ctx); err == nil {
		reading.load = new(average.Load1 / float64(runtime.NumCPU()))
	}
	return reading
}

// swarmRoom serializes looking for room and taking it.
type swarmRoom struct {
	mu   sync.Mutex
	read func() roomReading // for tests
	// starting are the sessions that were let in, until startTime later.
	starting map[string]time.Time
}

func (s *Server) lookForRoomLocked(ctx context.Context) *noRoom {
	limits := s.swarmLimits()
	if limits.Running > 0 {
		started, err := s.swarms.Started()
		if err != nil {
			fmt.Fprintf(os.Stderr, "running sessions of swarms: %v\n", err)
		}
		running := 0
		for _, worker := range s.workerSnapshots() {
			if started[worker.SessionID] && s.isResponding(worker.SessionID) {
				running++
				delete(s.room.starting, worker.SessionID)
			}
		}
		for id, at := range s.room.starting {
			if s.now().Sub(at) > startTime {
				delete(s.room.starting, id)
			}
		}
		if running += len(s.room.starting); running >= limits.Running {
			return &noRoom{"running", float64(running), float64(limits.Running)}
		}
	}
	reading := s.readRoom(ctx)
	switch {
	case limits.MemoryGB > 0 && reading.memoryGB != nil && *reading.memoryGB < limits.MemoryGB:
		return &noRoom{"memory", *reading.memoryGB, limits.MemoryGB}
	case limits.DiskGB > 0 && reading.diskGB != nil && *reading.diskGB < limits.DiskGB:
		return &noRoom{"disk", *reading.diskGB, limits.DiskGB}
	case limits.Load > 0 && reading.load != nil && *reading.load >= limits.Load:
		return &noRoom{"load", *reading.load, limits.Load}
	}
	return nil
}

func (s *Server) takeRoomLocked(sessionID string) {
	if s.room.starting == nil {
		s.room.starting = make(map[string]time.Time)
	}
	s.room.starting[sessionID] = s.now()
}

// waitForRoom is asked before a message goes to sessionID. isWaiting: the message belongs
// into the chat queue, which stays closed until there is room. Only the first message that
// a session writes to one below a lead waits. opens: it is the user's, so the caller calls
// letIn once it is in the queue; he can still stop it before.
func (s *Server) waitForRoom(r *http.Request, sessionID string) (why *noRoom, isWaiting, opens bool) {
	if s.swarms == nil || s.chatQueue == nil || s.cache == nil {
		return nil, false, false
	}
	isWaiting, err := s.swarms.IsWaiting(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "does %s wait: %v\n", sessionID, err)
		return nil, false, false
	}
	if !isWaiting && !s.isNewInSwarm(sessionID) {
		return nil, false, false
	}
	isByUser := s.isByUser(r) // before the lock: it can take seconds
	s.room.mu.Lock()
	defer s.room.mu.Unlock()
	if isWaiting, err = s.swarms.IsWaiting(sessionID); err != nil {
		return nil, false, false
	}
	if _, isStarting := s.room.starting[sessionID]; isStarting && !isWaiting {
		return nil, false, false
	}
	if isByUser {
		// Behind what waited.
		return nil, isWaiting, isWaiting
	}
	why = s.lookForRoomLocked(r.Context())
	if isWaiting {
		return why, true, false
	}
	if why == nil {
		s.takeRoomLocked(sessionID)
		return nil, false, false
	}
	if err := s.swarms.Wait(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "%s cannot wait for room: %v\n", sessionID, err)
		return nil, false, false
	}
	s.noteSessionChanged(sessionID)
	return why, true, false
}

// queueUntilRoom answers the request. held is for the agent, "" when it starts now.
func (s *Server) queueUntilRoom(w http.ResponseWriter, r *http.Request, sessionID, sendID string, message chat.Request, held string, opens bool) {
	text := message.Message
	var err error
	if s.stoppedSends.unlessStopped(sendID, func() {
		if queued, err := s.chatQueue.List(sessionID); err == nil && len(queued.Items) == 0 {
			message.Message = s.withSwarmRules(sessionID, text)
			s.rulesDidNotGoOut(sessionID) // it can still be deleted there
		}
		_, err = s.chatQueue.Add(sessionID, message.Message, text, message.Images, message.Source)
	}) {
		s.queueEmptied(sessionID) // it may have begun to wait for this message
		writeStoppedSend(w)
		return
	}
	if err != nil {
		s.writeQueueAddError(w, err)
		return
	}
	if opens {
		s.letIn(sessionID)
	}
	s.releaseReports(r, sessionID, text)
	s.notifyQueueChanged(sessionID)
	answer := map[string]any{"ok": true, "status": "queued"}
	if held != "" {
		answer["held"] = held
	}
	writeJSON(w, http.StatusAccepted, answer)
}

// queueEmptied is called when a message was taken out of a queue by hand. A session with
// nothing to start waits for nothing.
func (s *Server) queueEmptied(sessionID string) {
	if s.swarms == nil {
		return
	}
	if queued, err := s.chatQueue.List(sessionID); err != nil || len(queued.Items) > 0 {
		return
	}
	if wasWaiting, err := s.swarms.StopWaiting(sessionID); err == nil && wasWaiting {
		s.noteSessionChanged(sessionID)
	}
}

func (s *Server) isNewInSwarm(sessionID string) bool {
	if parent, err := s.swarms.Parent(sessionID); err != nil || parent == "" {
		if _, isGuest, err := s.swarms.Guest(sessionID); err != nil || !isGuest {
			return false
		}
	}
	resolved, err := s.resolveSummary(sessionID)
	if err != nil {
		return false
	}
	said, err := s.cache.TitleInputs(resolved.Path)
	// Not isResponding: the file of a new session was just written, which counts as running.
	return err == nil && said.UserMsgCount == 0 && !s.piWebRunsSession(sessionID)
}

func (s *Server) letIn(sessionID string) {
	s.room.mu.Lock()
	defer s.room.mu.Unlock()
	s.stopWaitingLocked(sessionID)
}

func (s *Server) stopWaitingLocked(sessionID string) {
	if wasWaiting, err := s.swarms.StopWaiting(sessionID); err != nil || !wasWaiting {
		return
	}
	s.takeRoomLocked(sessionID)
	s.noteSessionChanged(sessionID)
	s.notifyQueueChanged(sessionID)
}

// startWaiting lets the one that waits longest in, if there is room. One at a time: its pi
// has to take its memory before the next look. Called by the queue drainer, at the end of
// runs and every few seconds.
func (s *Server) startWaiting(ctx context.Context) {
	if s.swarms == nil {
		return
	}
	all, err := s.swarms.Waiting()
	if err != nil || len(all) == 0 {
		return
	}
	s.room.mu.Lock()
	defer s.room.mu.Unlock()
	for _, one := range all {
		if _, err := s.resolveSummary(one.SessionID); err != nil {
			continue // archived
		}
		if s.isPaused(one.SessionID) {
			continue
		}
		if s.lookForRoomLocked(ctx) == nil {
			s.stopWaitingLocked(one.SessionID)
			return
		}
		break
	}
	for _, one := range all {
		if !one.Told && !s.isPaused(one.SessionID) && s.now().Sub(one.Since) >= longWait {
			s.tellLongWait(one.SessionID)
			return
		}
	}
}

func (s *Server) tellLongWait(sessionID string) {
	if _, isGuest, err := s.swarms.Guest(sessionID); err != nil || isGuest {
		if err == nil {
			_ = s.swarms.NoteTold(sessionID) // the computer of its lead tells him, see lookAway
		}
		return
	}
	swarm, err := s.swarms.Of(sessionID)
	if err != nil || swarm.ID == "" {
		return
	}
	// All of the swarm at once: he is asked one time.
	for _, node := range swarm.Nodes {
		if err := s.swarms.NoteTold(node.SessionID); err != nil {
			return
		}
	}
	// Not here: a push can take long, and the queue drainer waits.
	s.startTask(func(context.Context) { s.tellNeedsYou(swarm, sessionID) })
}

var errBadLimit = errors.New("a limit is out of range or no number")

func (s *Server) changeSwarmLimits(changes json.RawMessage) error {
	s.room.mu.Lock()
	defer s.room.mu.Unlock()
	limits := s.swarmLimits()
	if json.Unmarshal(changes, &limits) != nil || !limits.isValid() {
		return errBadLimit
	}
	return s.saveSwarmLimits(limits)
}

func (s *Server) saveSwarmLimits(limits swarmLimits) error {
	value, err := json.Marshal(limits)
	if err != nil {
		return err
	}
	return s.storeSetting(settingSwarmLimits, string(value))
}

// waitingSessions is for the list of sessions.
func (s *Server) waitingSessions() (map[string]bool, error) {
	all, err := s.swarms.Waiting()
	waiting := make(map[string]bool, len(all))
	for _, one := range all {
		waiting[one.SessionID] = true
	}
	return waiting, err
}
