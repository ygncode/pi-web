package server

import (
	"fmt"
	"net/http"
	"os"

	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/swarms"
)

// maxControlLog is how many lines of each computer and kind the user sees.
const maxControlLog = 50

// controlKinds are the requests that the log names by what they do. Others are "looked"
// when they only read, and else "changed".
var controlKinds = map[string]control.Kind{
	"/api/new-session":      control.Began,
	"/api/fork-session":     control.Began,
	"/api/clone-session":    control.Began,
	"/api/btw/new":          control.Began,
	"/api/schedule/run":     control.Began,
	"/api/schedule":         control.Scheduled,
	"/api/schedules":        control.Scheduled,
	"/api/chat":             control.Messaged,
	"/api/chat/queue":       control.Messaged,
	"/api/compact":          control.Messaged,
	"/api/chat/cancel":      control.Stopped,
	"/api/bash/stop":        control.Stopped,
	machines.PausePath:      control.Stopped,
	"/api/restart":          control.Restarted,
	machines.SelfUpdatePath: control.Updated,
	"/api/archive":          control.Archived,
}

func controlKind(method, path string) control.Kind {
	if method == http.MethodGet || method == http.MethodHead {
		return control.Looked
	}
	if method == http.MethodDelete {
		return control.Deleted
	}
	if kind, ok := controlKinds[path]; ok {
		return kind
	}
	return control.Changed
}

// NoteControl writes to the log which computer sends r, before it is carried out.
func (s *Server) NoteControl(r *http.Request, enrollment string, caller remote.ControlCaller) bool {
	from := control.Caller{ID: caller.Scope(enrollment), Name: caller.Name}
	kind := controlKind(r.Method, r.URL.Path)
	if do := r.URL.Query().Get("do"); kind == control.Stopped && (do == swarms.OrderResume || do == orderStart) {
		kind = control.Resumed
	}
	// Only one that is here: any other text could fill the log.
	sessionID := ""
	if id := r.URL.Query().Get("id"); id != "" {
		if resolved, err := s.resolveSummary(id); err == nil {
			sessionID = resolved.Session.ID
		}
	}
	about := sessionID
	switch kind {
	case control.Began:
		about = "" // noteMade writes which one
	case control.Scheduled:
		about = ""
		if schedule, err := s.schedules.Get(r.URL.Query().Get("id")); err == nil {
			about = schedule.ID
		}
	}
	err := s.control.Note(from, kind, about)
	if err == nil && kind == control.Messaged && sessionID != "" {
		err = s.control.Uses(from, sessionID)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	return err == nil
}

// NoteControlRefused writes to the log that a request was refused before it got here.
func (s *Server) NoteControlRefused(enrollment string, caller remote.ControlCaller) {
	if err := s.control.Note(control.Caller{ID: caller.Scope(enrollment), Name: caller.Name}, control.Refused, ""); err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
}

// handleControl tells the user whether other computers may use this one, and what they did.
func (s *Server) handleControl(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	log, err := s.control.Log(maxControlLog)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the log could not be read")
		return
	}
	writeJSON(w, 0, map[string]any{"on": remote.ControlAllowed(remote.ConfigPath(s.agentDir)), "log": log})
}
