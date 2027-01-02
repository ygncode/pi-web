package server

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/google/uuid"

	"pi-web/internal/control"
	"pi-web/internal/schedules"
	"pi-web/internal/workers"
)

// scheduleInput is the editable payload for create/update. Server-managed fields
// (id, timestamps, lastRun) are ignored on the way in.
type scheduleInput struct {
	Name          string `json:"name"`
	Instructions  string `json:"instructions"`
	ModelProvider string `json:"modelProvider"`
	ModelID       string `json:"modelId"`
	ThinkingLevel string `json:"thinkingLevel"`
	ProjectPath   string `json:"projectPath"`
	CronExpr      string `json:"cronExpr"`
	Timezone      string `json:"timezone"`
	Enabled       *bool  `json:"enabled"`
}

func (in scheduleInput) validate() (string, bool) {
	if strings.TrimSpace(in.Name) == "" {
		return "name is required", false
	}
	if strings.TrimSpace(in.Instructions) == "" {
		return "instructions are required", false
	}
	if (in.ModelProvider == "") != (in.ModelID == "") {
		return "model provider and id must be set together", false
	}
	if err := schedules.ValidateCron(in.CronExpr); err != nil {
		return "invalid cron expression: " + err.Error(), false
	}
	if _, err := schedules.LoadLocation(in.Timezone); err != nil {
		return "invalid timezone: " + err.Error(), false
	}
	return "", true
}

func (in scheduleInput) apply(sc *schedules.Schedule) {
	sc.Name = strings.TrimSpace(in.Name)
	sc.Instructions = in.Instructions
	sc.ModelProvider = in.ModelProvider
	sc.ModelID = in.ModelID
	sc.ThinkingLevel = in.ThinkingLevel
	sc.ProjectPath = strings.TrimSpace(in.ProjectPath)
	sc.CronExpr = strings.TrimSpace(in.CronExpr)
	sc.Timezone = strings.TrimSpace(in.Timezone)
	if in.Enabled != nil {
		sc.Enabled = *in.Enabled
	}
}

// withNextRun annotates a schedule with its next computed fire time (not stored).
func (s *Server) withNextRun(sc schedules.Schedule) schedules.Schedule {
	if !sc.Enabled || sc.IsManual() {
		return sc
	}
	if next, err := schedules.NextFire(sc.CronExpr, sc.Timezone, s.now()); err == nil {
		sc.NextRunAt = next.UTC().Format(time.RFC3339)
	}
	return sc
}

// handleApiSchedules is the collection endpoint: GET lists, POST creates.
func (s *Server) handleApiSchedules(w http.ResponseWriter, r *http.Request) {
	if s.schedules == nil {
		writeJSONError(w, http.StatusInternalServerError, "schedules unavailable")
		return
	}
	switch r.Method {
	case http.MethodGet:
		list, err := s.schedules.List()
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		out := make([]schedules.Schedule, 0, len(list))
		for _, sc := range list {
			out = append(out, s.withNextRun(sc))
		}
		writeJSON(w, 0, map[string]any{"schedules": out})
	case http.MethodPost:
		var in scheduleInput
		if !decodeJSONBody(w, r, &in) {
			return
		}
		if msg, ok := in.validate(); !ok {
			writeJSONError(w, http.StatusBadRequest, msg)
			return
		}
		sc := schedules.Schedule{ID: uuid.NewString(), Enabled: true}
		in.apply(&sc)
		if err := s.noteMade(r, control.LeftSchedule, sc.ID); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		created, err := s.schedules.Create(sc)
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		out := s.withNextRun(created)
		s.notifySchedulesChanged("created", out)
		writeJSON(w, http.StatusCreated, map[string]any{"schedule": out})
	default:
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

// handleApiSchedule is the item endpoint (?id=): GET reads, POST/PUT updates,
// DELETE removes.
func (s *Server) handleApiSchedule(w http.ResponseWriter, r *http.Request) {
	if s.schedules == nil {
		writeJSONError(w, http.StatusInternalServerError, "schedules unavailable")
		return
	}
	id := strings.TrimSpace(r.URL.Query().Get("id"))
	if id == "" {
		writeJSONError(w, http.StatusBadRequest, "id is required")
		return
	}
	existing, err := s.schedules.Get(id)
	if err == sql.ErrNoRows {
		writeJSONError(w, http.StatusNotFound, "schedule not found")
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}

	switch r.Method {
	case http.MethodGet:
		writeJSON(w, 0, map[string]any{"schedule": s.withNextRun(existing)})
	case http.MethodPost, http.MethodPut:
		var in scheduleInput
		if !decodeJSONBody(w, r, &in) {
			return
		}
		if msg, ok := in.validate(); !ok {
			writeJSONError(w, http.StatusBadRequest, msg)
			return
		}
		in.apply(&existing)
		if err := s.noteLeft(r, control.LeftSchedule, id); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		updated, err := s.schedules.Update(existing)
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if s.fromBrowser(r) { // who saves it has seen it
			s.takeOver(control.LeftSchedule, id)
		}
		out := s.withNextRun(updated)
		s.notifySchedulesChanged("updated", out)
		writeJSON(w, 0, map[string]any{"schedule": out})
	case http.MethodDelete:
		if err := s.schedules.Delete(id); err != nil {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
		s.takeOver(control.LeftSchedule, id)
		s.notifySchedulesChanged("deleted", existing)
		writeJSON(w, 0, map[string]any{"ok": true})
	default:
		w.Header().Set("Allow", "GET, POST, PUT, DELETE")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

// handleApiScheduleRun fires a schedule immediately (Run-now), independent of
// its cadence. Works for manual schedules too. With background=1 it answers once
// the session exists. Without, it waits until pi has the instructions, so that
// pi-web-ctl and hubs that do not send it get a failed start as the response.
func (s *Server) handleApiScheduleRun(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	if s.schedules == nil {
		writeJSONError(w, http.StatusInternalServerError, "schedules unavailable")
		return
	}
	id := strings.TrimSpace(r.URL.Query().Get("id"))
	if id == "" {
		writeJSONError(w, http.StatusBadRequest, "id is required")
		return
	}
	sc, err := s.schedules.Get(id)
	if err == sql.ErrNoRows {
		writeJSONError(w, http.StatusNotFound, "schedule not found")
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	sessionID, start, err := s.beginScheduleRun(sc)
	if err == nil {
		if noteErr := s.noteMade(r, control.LeftSession, sessionID); noteErr != nil {
			cancelled, cancel := context.WithCancel(context.Background())
			cancel()
			_ = start(cancelled)
			err = fmt.Errorf("not started: it could not be noted who asked for it: %w", noteErr)
		} else if r.URL.Query().Get("background") != "1" {
			err = start(context.Background())
		} else if !s.startTask(func(ctx context.Context) {
			if err := start(ctx); err != nil && !errors.Is(err, context.Canceled) {
				fmt.Fprintf(os.Stderr, "scheduler: run %q now: %v\n", sc.Name, err)
			}
		}) {
			cancelled, cancel := context.WithCancel(context.Background())
			cancel()
			_ = start(cancelled)
			err = errors.New("server is shutting down")
		}
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, workers.ForBrowser(err))
		return
	}
	if updated, getErr := s.schedules.Get(id); getErr == nil {
		s.notifySchedulesChanged("ran", s.withNextRun(updated))
	} else {
		s.notifySchedulesChanged("ran", sc)
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"ok": true, "sessionId": sessionID})
}

// handleApiScheduleRuns returns the run history for a schedule (?id=).
func (s *Server) handleApiScheduleRuns(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	if s.schedules == nil {
		writeJSONError(w, http.StatusInternalServerError, "schedules unavailable")
		return
	}
	id := strings.TrimSpace(r.URL.Query().Get("id"))
	if id == "" {
		writeJSONError(w, http.StatusBadRequest, "id is required")
		return
	}
	runs, err := s.schedules.ListRuns(id, 50)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"runs": runs})
}

// notifySchedulesChanged tells index/schedules SSE listeners to refetch.
// The payload is small; the page reloads /api/schedules for canonical state.
func (s *Server) notifySchedulesChanged(action string, sc schedules.Schedule) {
	payload := map[string]any{"action": action, "id": sc.ID}
	if msg, err := formatSSEJSONEvent("schedules", payload); err == nil {
		s.broadcast(globalSessID, msg)
	}
}
