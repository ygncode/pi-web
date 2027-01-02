package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"sync"
	"time"

	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
)

// sessionIndexInterval is the shortest gap between two activity updates for
// one session, so a session writing many times a second can't flood every tab.
const sessionIndexInterval = time.Second

// sessionIndexDelay lets a burst of writes (header, model, first message) land
// before the file is read.
const sessionIndexDelay = 50 * time.Millisecond

// sessionIndexHelloInterval is how often a quiet __all__ stream repeats the
// current position. Browsers don't report a connection that died silently
// (sleep, network change), so the client reconnects when these stop coming.
const sessionIndexHelloInterval = 25 * time.Second

// sessionIndex numbers the changes to the session list that are sent to
// __all__ subscribers. A client holding the list as of (epoch, seq) is current
// exactly when the server still reports that pair; otherwise it missed
// something and refetches /api/session-index.
type sessionIndex struct {
	// publishMu serializes read-the-file-then-send, so an older read is never
	// sent after a newer one. Taken before mu.
	publishMu sync.Mutex

	mu     sync.Mutex
	epoch  string // changes on every server start
	seq    uint64
	sent   map[string]*sessionIndexRow // last row sent per session; nil = sent as removed
	next   map[string]time.Time        // earliest next activity update per session
	queued map[string]bool             // sessions with an update waiting for next
}

type sessionIndexRow struct {
	ID            string `json:"id"`
	SessionUUID   string `json:"sessionUUID,omitempty"`
	Project       string `json:"project"`
	Name          string `json:"name"`
	LastActivity  string `json:"lastActivity"`
	MessageCount  int    `json:"messageCount"`
	Model         string `json:"model,omitempty"`
	ModelProvider string `json:"modelProvider,omitempty"`
	// StartedBy is the session that started this one, see internal/swarms.
	StartedBy string `json:"startedBy,omitempty"`
	// Lead: the session leads a swarm, also one without other sessions yet.
	Lead bool `json:"lead,omitempty"`
	// Held: its first message waits for room on this computer.
	Held bool `json:"held,omitempty"`
	// Paused: it is in a swarm that the user paused.
	Paused bool `json:"paused,omitempty"`
}

type sessionIndexProject struct {
	Path    string `json:"path"`
	Enabled bool   `json:"enabled"`
}

// sessionIndexEvent is the payload of the `session-index` SSE event. Types:
//
//	hello    the server's current position; sent on connect and periodically
//	upsert   Session was created or changed
//	removed  session ID left the list
//	archive  the archive changed
//	reset    too much changed to list; refetch the snapshot
type sessionIndexEvent struct {
	Type           string           `json:"type"`
	Epoch          string           `json:"epoch"`
	Seq            uint64           `json:"seq"`
	ID             string           `json:"id,omitempty"`
	Session        *sessionIndexRow `json:"session,omitempty"`
	ProjectEnabled bool             `json:"projectEnabled,omitempty"`
}

func newSessionIndexRow(sum sessions.SessionSummary) *sessionIndexRow {
	return &sessionIndexRow{
		ID:            sum.ID,
		SessionUUID:   sum.SessionUUID,
		Project:       sum.Project,
		Name:          sum.Name,
		LastActivity:  sum.LastActivity,
		MessageCount:  sum.MessageCount,
		Model:         sum.Model,
		ModelProvider: sum.ModelProvider,
	}
}

func (s *Server) sessionIndexPosition() (string, uint64) {
	s.index.mu.Lock()
	defer s.index.mu.Unlock()
	return s.index.epoch, s.index.seq
}

// sendSessionIndexEventLocked numbers and broadcasts ev. Callers hold index.mu,
// which keeps events in seq order in every client's channel.
func (s *Server) sendSessionIndexEventLocked(ev sessionIndexEvent) {
	s.index.seq++
	ev.Epoch, ev.Seq = s.index.epoch, s.index.seq
	if msg, err := formatSSEJSONEvent("session-index", ev); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

func (s *Server) sendSessionIndexEvent(eventType string) {
	s.index.mu.Lock()
	defer s.index.mu.Unlock()
	s.sendSessionIndexEventLocked(sessionIndexEvent{Type: eventType})
}

func (s *Server) sessionIndexHello() string {
	epoch, seq := s.sessionIndexPosition()
	msg, _ := formatSSEJSONEvent("session-index", sessionIndexEvent{Type: "hello", Epoch: epoch, Seq: seq})
	return msg + "\n\n"
}

func (s *Server) writeSessionIndexHello(w http.ResponseWriter) {
	fmt.Fprint(w, s.sessionIndexHello())
}

// noteSessionChanged tells subscribers about a session file that was created,
// written or removed: almost at once when the session has been quiet, otherwise
// when its interval is up, with whatever the file holds by then.
func (s *Server) noteSessionChanged(id string) {
	s.index.mu.Lock()
	if s.index.queued[id] {
		s.index.mu.Unlock()
		return
	}
	if s.index.queued == nil {
		s.index.queued = make(map[string]bool)
	}
	s.index.queued[id] = true
	wait := time.Until(s.index.next[id])
	s.index.mu.Unlock()

	s.publishSessionAfter(id, max(sessionIndexDelay, wait))
}

func (s *Server) publishSessionAfter(id string, delay time.Duration) {
	time.AfterFunc(delay, func() {
		// A change that came while the file was being read did not know yet when
		// the interval of that update ends.
		s.index.publishMu.Lock()
		s.index.mu.Lock()
		wait := time.Until(s.index.next[id])
		s.index.mu.Unlock()
		s.index.publishMu.Unlock()
		if wait > 0 {
			s.publishSessionAfter(id, wait)
			return
		}
		s.startTask(func(context.Context) { s.publishSession(id) })
	})
}

// publishSession sends the session's current state to subscribers right away,
// unless it is what they were last told.
func (s *Server) publishSession(id string) {
	if s.cache == nil {
		return
	}
	s.index.publishMu.Lock()
	defer s.index.publishMu.Unlock()

	s.index.mu.Lock()
	delete(s.index.queued, id)
	if !s.hasClient(globalSessID) {
		// Nobody to tell, so skip reading the file. Advancing seq still makes a
		// tab that reconnects later see that it missed something.
		s.index.seq++
		delete(s.index.sent, id)
		s.index.mu.Unlock()
		return
	}
	s.index.mu.Unlock()

	started := time.Now()
	row, err := s.readSessionIndexRow(id)
	cost := time.Since(started)
	projectEnabled := row != nil && s.projectEnabled(row.Project)

	s.index.mu.Lock()
	defer s.index.mu.Unlock()
	if s.index.next == nil {
		s.index.next = make(map[string]time.Time)
		s.index.sent = make(map[string]*sessionIndexRow)
	}
	if err != nil {
		return
	}
	// Reading a huge session takes a while; spread those reads out further.
	s.index.next[id] = time.Now().Add(max(sessionIndexInterval, 10*cost))
	last, known := s.index.sent[id]
	if row == nil {
		if known && last == nil {
			return
		}
		s.index.sent[id] = nil
		delete(s.index.next, id)
		s.sendSessionIndexEventLocked(sessionIndexEvent{Type: "removed", ID: id})
		return
	}
	if last != nil && *last == *row {
		return
	}
	s.index.sent[id] = row
	s.sendSessionIndexEventLocked(sessionIndexEvent{Type: "upsert", Session: row, ProjectEnabled: projectEnabled})
}

var errSessionNotReady = errors.New("session file has no header yet")

// readSessionIndexRow returns nil when the session is not listed: its file is
// gone or it is a hidden btw chat.
func (s *Server) readSessionIndexRow(id string) (*sessionIndexRow, error) {
	sum, err := s.cache.Summary(s.sessionsDir, id)
	if errors.Is(err, sessions.ErrSessionNotFound) || errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	// A file caught between create and first write has no cwd yet; listing it
	// would invent a project from its directory name.
	if sum.SessionUUID == "" && sum.MessageCount == 0 {
		return nil, errSessionNotReady
	}
	if len(s.filterBtwSummaries([]sessions.SessionSummary{sum})) == 0 {
		return nil, nil
	}
	row := newSessionIndexRow(sum)
	if s.swarms != nil {
		if row.StartedBy, err = s.startedBy(id); err != nil {
			return nil, err
		}
		if row.Lead, err = s.swarms.IsLead(id); err != nil {
			return nil, err
		}
		if row.Held, err = s.swarms.IsWaiting(id); err != nil {
			return nil, err
		}
		if row.Paused, err = s.swarms.IsPaused(id); err != nil {
			return nil, err
		}
	}
	return row, nil
}

// projectEnabled reports a project's Manage Projects choice. A project without
// a row gets what syncProjectPrefs would give it, without writing one: its
// first-run rule needs to see every project at once.
func (s *Server) projectEnabled(path string) bool {
	if s.db == nil {
		return true
	}
	var enabled bool
	if err := s.db.QueryRow("SELECT enabled FROM project_prefs WHERE project_path = ?", path).Scan(&enabled); err == nil {
		return enabled
	}
	var count int
	_ = s.db.QueryRow("SELECT COUNT(*) FROM project_prefs").Scan(&count)
	return count == 0 || s.appSettingOn(settingShowNewProjects)
}

func (s *Server) handleApiSessionIndex(w http.ResponseWriter, r *http.Request) {
	// Read before the files: a change that lands during the read is then sent
	// again as an event, never missed.
	epoch, seq := s.sessionIndexPosition()
	summaries, err := s.loadSummaries()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	s.reapOrphanedReviewComments(summaries)
	discovered := distinctProjects(summaries)
	s.syncProjectPrefs(discovered)

	projects := make([]sessionIndexProject, 0, len(discovered))
	listed := make(map[string]bool)
	if s.db != nil {
		if rows, err := s.db.Query("SELECT project_path, enabled FROM project_prefs"); err == nil {
			defer rows.Close()
			for rows.Next() {
				var p sessionIndexProject
				if rows.Scan(&p.Path, &p.Enabled) == nil {
					projects = append(projects, p)
					listed[p.Path] = true
				}
			}
			rows.Close()
		}
	}
	for _, path := range discovered {
		if !listed[path] {
			projects = append(projects, sessionIndexProject{Path: path, Enabled: s.db == nil})
		}
	}

	var startedBy map[string]string
	var leads, held map[string]bool
	var paused map[string]swarms.Pause
	if s.swarms != nil {
		if startedBy, err = s.swarms.StartedBy(); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if paused, err = s.swarms.PausedSessions(); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if held, err = s.waitingSessions(); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if leads, err = s.swarms.Leads(); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
	}
	visible := s.filterBtwSummaries(summaries)
	isListed := make(map[string]bool, len(visible))
	for _, sum := range visible {
		isListed[sum.ID] = true
	}
	rows := make([]*sessionIndexRow, 0, len(visible))
	for _, sum := range visible {
		row := newSessionIndexRow(sum)
		row.StartedBy, row.Lead, row.Held = startedBy[sum.ID], leads[sum.ID], held[sum.ID]
		_, row.Paused = paused[sum.ID]
		for row.StartedBy != "" && !isListed[row.StartedBy] {
			row.StartedBy = startedBy[row.StartedBy]
		}
		rows = append(rows, row)
	}
	writeJSON(w, 0, map[string]any{
		"epoch":         epoch,
		"seq":           seq,
		"sessions":      rows,
		"projects":      projects,
		"filterEnabled": s.projectFilterEnabled(),
	})
}

func newSessionIndexEpoch() string {
	return strconv.FormatInt(time.Now().UnixNano(), 36)
}
