package server

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"slices"
	"strings"
	"time"

	"pi-web/internal/control"
	"pi-web/internal/remote"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

const (
	// maxControlSessions is how many sessions another computer gets in one list.
	maxControlSessions = 200
	maxControlName     = 100
)

// ServeControl answers another computer of the account. It has its own short list of
// what can be asked and never reaches the handlers of Register: those take whoever
// passes auth for the user.
func (s *Server) ServeControl(w http.ResponseWriter, r *http.Request, enrollment string, caller remote.ControlCaller) {
	from := control.Caller{ID: caller.Scope(enrollment), Name: caller.Name, Grant: caller.Grant}
	var answer http.HandlerFunc
	switch r.Method + " " + r.URL.Path {
	case "GET /sessions":
		answer = func(w http.ResponseWriter, _ *http.Request) { s.controlSessions(w, from) }
	case "POST /start":
		s.controlAsks(w, r, from, caller.WithoutAsking, control.KindStart)
		return
	case "POST /message":
		s.controlAsks(w, r, from, caller.WithoutAsking, control.KindMessage)
		return
	case "GET /job":
		s.controlJob(w, r, from)
		return
	case "GET /session":
		s.controlReads(w, r, from)
		return
	case "POST /stop":
		s.controlStops(w, r, from)
		return
	case "GET /projects":
		answer = s.controlProjects
	case "GET /models":
		answer = s.controlModels
	case "GET /usage":
		answer = s.handleSystemUsage
	default:
		s.noteControl(from, control.Refused, "")
		writeJSONError(w, http.StatusForbidden, "another computer may not do that here")
		return
	}
	if !s.noteControl(from, control.Looked, "") {
		writeJSONError(w, http.StatusInternalServerError, "refused: it could not be written to the log of this computer")
		return
	}
	answer(w, r)
}

func (s *Server) noteControl(caller control.Caller, kind control.Kind, sessionID string) bool {
	err := s.control.Note(caller, kind, sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	return err == nil
}

// controlSummaries are the sessions that the user sees in the sidebar here. Unlike there,
// nothing is listed when it is not known which projects he has hidden.
func (s *Server) controlSummaries(w http.ResponseWriter) ([]sessions.SessionSummary, bool) {
	summaries, err := s.loadSummaries()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the sessions could not be read")
		return nil, false
	}
	var filter string
	err = s.db.QueryRow("SELECT value FROM app_settings WHERE key = ?", settingProjectFilterEnabled).Scan(&filter)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		writeJSONError(w, http.StatusInternalServerError, "the sessions could not be read")
		return nil, false
	}
	summaries = s.filterBtwSummaries(summaries)
	if filter == "1" {
		s.syncProjectPrefs(distinctProjects(summaries))
		shown, ok := s.enabledProjectSet()
		if !ok {
			writeJSONError(w, http.StatusInternalServerError, "the sessions could not be read")
			return nil, false
		}
		summaries = slices.DeleteFunc(slices.Clone(summaries), func(summary sessions.SessionSummary) bool { return !shown[summary.Project] })
	}
	sessions.SortSummariesByActivity(summaries)
	return summaries, true
}

type controlSession struct {
	ID string `json:"id"`
	// Name is left out unless somebody gave it: pi-web's own titles, and the start of the
	// first message that stands for a missing one, are words of the session.
	Name         string        `json:"name,omitempty"`
	Project      string        `json:"project"`
	LastActivity string        `json:"lastActivity"`
	State        workers.State `json:"state"`
	// Own: the computer that asks started it.
	Own bool `json:"own,omitempty"`
}

func (s *Server) controlSessions(w http.ResponseWriter, from control.Caller) {
	summaries, ok := s.controlSummaries(w)
	if !ok {
		return
	}
	own, err := s.control.StartedBy(from)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the sessions could not be read")
		return
	}
	total := len(summaries)
	list := make([]controlSession, 0, min(total, maxControlSessions))
	for _, summary := range summaries[:min(total, maxControlSessions)] {
		session := controlSession{ID: summary.ID, Project: summary.Project, LastActivity: summary.LastActivity, State: workers.WorkerStateIdle, Own: own[summary.ID]}
		if summary.IsNamed && !s.mayBeAutoTitle(summary.ID, summary.Name) {
			session.Name = sessions.PlainLine(summary.Name, maxControlName)
		}
		if s.computeRunningStatus(summary.ID) {
			session.State = workers.WorkerStateRunning
		}
		list = append(list, session)
	}
	writeJSON(w, 0, map[string]any{"sessions": list, "total": total})
}

func (s *Server) controlProjects(w http.ResponseWriter, _ *http.Request) {
	summaries, ok := s.controlSummaries(w)
	if !ok {
		return
	}
	type project struct {
		Path         string `json:"path"`
		SessionCount int    `json:"sessionCount"`
	}
	list := []project{}
	at := map[string]int{}
	for _, summary := range summaries {
		if summary.Project == "" {
			continue
		}
		i, known := at[summary.Project]
		if !known {
			i = len(list)
			at[summary.Project] = i
			list = append(list, project{Path: summary.Project})
		}
		list[i].SessionCount++
	}
	writeJSON(w, 0, map[string]any{"projects": list})
}

func (s *Server) controlModels(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
	defer cancel()
	data, err := s.models(ctx, false)
	// Only these: the full list also has the addresses of the user's providers.
	var payload struct {
		Models []struct {
			Provider  string `json:"provider"`
			ID        string `json:"id"`
			Name      string `json:"name"`
			Reasoning bool   `json:"reasoning"`
		} `json:"models"`
	}
	if err != nil || json.Unmarshal(data, &payload) != nil {
		writeJSONError(w, http.StatusInternalServerError, "the models could not be read")
		return
	}
	writeJSON(w, 0, payload)
}

// handleControl tells the user what other computers may do and did here.
func (s *Server) handleControl(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	log, err := s.control.Log(maxControlSessions)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the log could not be read")
		return
	}
	running, err := s.controlRunning()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the sessions of other computers could not be read")
		return
	}
	writeJSON(w, 0, map[string]any{"on": remote.ControlAllowed(remote.ConfigPath(s.agentDir)), "log": log, "running": running})
}

// controlRun is a session that works for another computer now: one that it started, or one
// that such a session started. Computer is the website's
// id of it, which only the website's page knows.
type controlRun struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Computer string `json:"computer"`
}

func (s *Server) controlRunning() ([]controlRun, error) {
	list := []controlRun{}
	config, err := remote.LoadConfig(remote.ConfigPath(s.agentDir))
	if err != nil {
		return list, nil // not connected
	}
	started, err := s.control.AllStarted()
	if err != nil {
		return nil, err
	}
	startedBy, err := s.swarms.StartedBy()
	if err != nil {
		return nil, err
	}
	// Also what those sessions started here, however far down.
	for id := range startedBy {
		above := startedBy[id]
		for range 10 {
			if caller, ok := started[above]; ok && started[id] == "" {
				started[id] = caller
			}
			above = startedBy[above]
		}
	}
	for id, caller := range started {
		computer, ok := strings.CutPrefix(caller, remote.ControlCaller{}.Scope(config.Enrollment()))
		if !ok || !s.computeRunningStatus(id) {
			continue
		}
		if resolved, err := s.resolveSummary(id); err == nil {
			list = append(list, controlRun{ID: id, Name: sessions.PlainLine(resolved.Session.Name, maxControlName), Computer: computer})
		}
	}
	slices.SortFunc(list, func(a, b controlRun) int { return strings.Compare(a.ID, b.ID) })
	return list, nil
}
