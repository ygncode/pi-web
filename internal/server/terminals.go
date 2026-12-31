package server

import (
	"context"
	"errors"
	"net/http"
	"net/url"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/terminal"
)

const terminalOffRevisionKey = "terminal.offRevision"

// syncTerminalSetting is also called before each request, because another
// process (the development server) can change the setting in the same database.
func (s *Server) syncTerminalSetting() {
	if s.terminals == nil || s.db == nil {
		return
	}
	var value string
	var offRevision int64
	err := s.db.QueryRow(`SELECT COALESCE((SELECT value FROM settings WHERE key = ?), ?),
		COALESCE((SELECT value FROM settings WHERE key = ?), '0')`,
		settingTerminalEnabled, settingDefaults[settingTerminalEnabled], terminalOffRevisionKey).Scan(&value, &offRevision)
	if err != nil {
		// Unlike getSetting, never assume the default: it is on, and somebody may
		// have turned it off. The terminal stays as it was, which is off at first.
		return
	}
	s.terminals.SetOn(value == "true", offRevision)
}

// terminalsEndingWithPiWeb are those that a restart ends, see terminal.Keeper. It is never
// nil: that would mean unknown, see machines.Process.
func (s *Server) terminalsEndingWithPiWeb() []string {
	if s.terminals == nil {
		return []string{}
	}
	return s.terminals.EndingWithPiWeb()
}

// UseTerminalKeeper is for the one regular pi-web of this agent folder, before it serves.
func (s *Server) UseTerminalKeeper(keeper *terminal.KeeperClient) error {
	if s.terminals == nil {
		return nil
	}
	s.terminals.UseKeeper(keeper)
	// Somebody can have turned them off while no pi-web ran.
	s.syncTerminalSetting()
	return s.terminals.TakeBack()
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
		if auth.FromRemoteLine(r.Context()) {
			// The website has checked its Origin. An owner is there only while the
			// user allows the website a terminal, see internal/remote.
			if auth.WebsiteTerminalOwner(r.Context()) == "" {
				writeTerminalError(w, terminal.ErrOff)
				return
			}
			s.syncTerminalSetting()
			handler(w, r)
			return
		}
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
	owner := auth.WebsiteTerminalOwner(r.Context())
	switch r.Method {
	case http.MethodGet:
		if !s.terminals.OnFor(owner) {
			writeTerminalError(w, terminal.ErrOff)
			return
		}
		writeJSON(w, 0, map[string]any{"terminals": s.terminals.List(owner), "limit": terminal.Limit})
	case http.MethodPost:
		var body struct {
			SessionID string `json:"sessionId"`
			Cols      int    `json:"cols"`
			Rows      int    `json:"rows"`
		}
		if !decodeJSONBody(w, r, &body) {
			return
		}
		if !s.terminals.OnFor(owner) {
			writeTerminalError(w, terminal.ErrOff)
			return
		}
		_, cwd, err := s.resolveSessionCwd(body.SessionID)
		if resolveOrWriteError(w, err) {
			return
		}
		info, err := s.terminals.Start(r.Context(), owner, cwd, body.Cols, body.Rows)
		if err != nil {
			writeTerminalError(w, err)
			return
		}
		writeJSON(w, http.StatusCreated, info)
	case http.MethodDelete:
		if err := s.terminals.End(owner, r.URL.Query().Get("id")); err != nil {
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

// What internal/remote uses of the terminals. None of it can be reached by a
// request.

// AllowWebsiteTerminals follows the switch in remote.json.
func (s *Server) AllowWebsiteTerminals(allowed bool) {
	if s.terminals != nil {
		s.terminals.AllowWebsite(allowed)
	}
}

// TerminalsOn is the setting for the terminal on this computer.
func (s *Server) TerminalsOn() bool {
	s.syncTerminalSetting()
	return s.terminals != nil && !s.headless && s.terminals.OnFor("")
}

// EndWebsiteTerminals ends the terminals of one signed-in browser.
func (s *Server) EndWebsiteTerminals(owner string, signedOut bool) {
	if s.terminals != nil {
		s.terminals.EndOwned(owner, signedOut)
	}
}

// WebsiteTerminalOwners lists the browsers that have terminals here.
func (s *Server) WebsiteTerminalOwners() []string {
	if s.terminals == nil {
		return nil
	}
	return s.terminals.Owners()
}

// WebsiteConnects, ConfirmWebsite, WebsiteAnswered and NoteWebsiteSignIn are for the
// website's terminals that survive a restart, see terminal/kept_website.go.
func (s *Server) WebsiteConnects(enrollment string) {
	if s.terminals != nil {
		s.terminals.WebsiteConnects(enrollment)
	}
}

func (s *Server) ConfirmWebsite(owners []string, hasAnswer bool) {
	if s.terminals != nil {
		s.terminals.ConfirmWebsite(owners, hasAnswer)
	}
}

func (s *Server) WebsiteAnswered() {
	if s.terminals != nil {
		s.terminals.WebsiteAnswered()
	}
}

func (s *Server) NoteWebsiteSignIn(owner string, until time.Time) {
	if s.terminals != nil {
		s.terminals.NoteWebsiteSignIn(owner, until)
	}
}

// ServeWebsiteTerminal shows a terminal over the line until ctx ends.
func (s *Server) ServeWebsiteTerminal(ctx context.Context, owner string, query url.Values, conn terminal.Conn) error {
	if s.terminals == nil || s.headless || owner == "" {
		return terminal.ErrOff
	}
	s.syncTerminalSetting()
	return s.terminals.Serve(ctx, owner, query, conn)
}
