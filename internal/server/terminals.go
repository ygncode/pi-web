package server

import (
	"database/sql"
	"errors"
	"net/http"

	"pi-web/internal/terminal"
)

// syncTerminalSetting is also called before each request, because another
// process (the development server) can change the setting in the same database.
func (s *Server) syncTerminalSetting() {
	if s.terminals == nil {
		return
	}
	var value string
	err := s.db.QueryRow("SELECT value FROM settings WHERE key = ?", settingTerminalEnabled).Scan(&value)
	if errors.Is(err, sql.ErrNoRows) {
		value = settingDefaults[settingTerminalEnabled]
	} else if err != nil {
		// Unlike getSetting, never assume the default: it is on, and somebody may
		// have turned it off. The terminal stays as it was, which is off at first.
		return
	}
	s.terminals.SetOn(value == "true")
}

// openTerminals is never nil: that would mean unknown, see machines.Process.
func (s *Server) openTerminals() []string {
	ids := []string{}
	if s.terminals != nil {
		for _, info := range s.terminals.List() {
			ids = append(ids, info.ID)
		}
	}
	return ids
}

func (s *Server) notifyTerminalsChanged() {
	if msg, err := formatSSEJSONEvent("terminals", struct{}{}); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

func writeTerminalError(w http.ResponseWriter, err error) {
	status, code := http.StatusInternalServerError, "failed"
	switch {
	case errors.Is(err, terminal.ErrOff):
		status, code = http.StatusForbidden, "off"
	case errors.Is(err, terminal.ErrLimit):
		status, code = http.StatusConflict, "limit"
	case errors.Is(err, terminal.ErrFolder):
		status, code = http.StatusConflict, "folder"
	case errors.Is(err, terminal.ErrUnknown):
		status, code = http.StatusNotFound, "unknown"
	}
	writeJSON(w, status, map[string]string{"error": err.Error(), "code": code})
}

// terminalHandler lets only this server's own pages through, see
// auth.FromOwnPage. A browser sends no Origin with a plain GET of its own page,
// so reading the list checks the Host alone; other websites cannot read it.
func (s *Server) terminalHandler(handler http.HandlerFunc) http.HandlerFunc {
	return s.auth.Wrap(func(w http.ResponseWriter, r *http.Request) {
		plainRead := r.Method == http.MethodGet && r.Header.Get("Origin") == "" && r.Header.Get("Upgrade") == ""
		if !s.auth.FromOwnPage(r) && !(plainRead && s.auth.KnownHost(r)) {
			writeJSONError(w, http.StatusForbidden, "the terminal opens only from pi-web's own page")
			return
		}
		s.syncTerminalSetting()
		handler(w, r)
	})
}

// handleTerminals lists the terminals, starts one in a session's folder, or ends one.
func (s *Server) handleTerminals(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		if !s.terminals.On() {
			writeTerminalError(w, terminal.ErrOff)
			return
		}
		writeJSON(w, 0, map[string]any{"terminals": s.terminals.List(), "limit": terminal.Limit})
	case http.MethodPost:
		var body struct {
			SessionID string `json:"sessionId"`
			Cols      int    `json:"cols"`
			Rows      int    `json:"rows"`
		}
		if !decodeJSONBody(w, r, &body) {
			return
		}
		if !s.terminals.On() {
			writeTerminalError(w, terminal.ErrOff)
			return
		}
		_, cwd, err := s.resolveSessionCwd(body.SessionID)
		if resolveOrWriteError(w, err) {
			return
		}
		info, err := s.terminals.Start(cwd, body.Cols, body.Rows)
		if err != nil {
			writeTerminalError(w, err)
			return
		}
		writeJSON(w, http.StatusCreated, info)
	case http.MethodDelete:
		if err := s.terminals.End(r.URL.Query().Get("id")); err != nil {
			writeTerminalError(w, err)
			return
		}
		writeJSON(w, 0, map[string]bool{"ok": true})
	default:
		w.Header().Set("Allow", "GET, POST, DELETE")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (s *Server) handleTerminalSocket(w http.ResponseWriter, r *http.Request) {
	// Also without the Upgrade header, so that nothing here answers a plain GET.
	if !s.auth.FromOwnPage(r) {
		writeJSONError(w, http.StatusForbidden, "the terminal opens only from pi-web's own page")
		return
	}
	if err := s.terminals.ServeSocket(w, r); err != nil {
		writeTerminalError(w, err)
	}
}
