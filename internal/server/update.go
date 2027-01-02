package server

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/updater"
)

// handleVersion returns the cached version/update snapshot. GET only.
func (s *Server) handleVersion(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	writeJSON(w, 0, s.versionInfo(s.updater.Info()))
}

// handleCheckUpdate forces a fresh remote check (bypassing the 6h cache) and
// returns the resulting snapshot. POST only.
func (s *Server) handleCheckUpdate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 30*time.Second)
	defer cancel()
	info, err := s.updater.Check(ctx)
	if err != nil {
		writeJSONError(w, http.StatusBadGateway, "could not check for updates: "+err.Error())
		return
	}
	writeJSON(w, 0, s.versionInfo(info))
}

// versionInfo adds what only the server knows to the updater's snapshot.
func (s *Server) versionInfo(info updater.Info) any {
	return struct {
		updater.Info
		CanRestart *bool `json:"canRestart,omitempty"`
		// AutoUpdate is an update that this pi-web made by itself, until somebody has
		// read what became of it.
		AutoUpdate *autoUpdateResult `json:"autoUpdate,omitempty"`
		// AutoUpdateDefault: it is on by default, until somebody has closed the notice.
		AutoUpdateDefault *autoUpdateDefault `json:"autoUpdateDefault,omitempty"`
	}{info, s.restartable(), s.unreadAutoUpdate(info.Current), s.untoldAutoUpdate()}
}

// restartable is whether a service starts pi-web again after /api/restart. It is
// nil when unknown.
func (s *Server) restartable() *bool {
	if s.canRestart == nil {
		return nil
	}
	canRestart, err := s.canRestart()
	if err != nil {
		return nil
	}
	return &canRestart
}

// installUpdate installs the latest release, one install at a time.
func (s *Server) installUpdate(ctx context.Context) error {
	s.updateMu.Lock()
	defer s.updateMu.Unlock()
	return s.installLocked(ctx)
}

func (s *Server) installLocked(ctx context.Context) error {
	ctx, cancel := WithDownloadLimit(ctx)
	defer cancel()
	return s.runInstall(ctx)
}

// handleUpdate runs the install command synchronously and reports whether a
// restart is needed to pick up the new binary. POST only. The actual restart
// is a separate call (/api/restart) so the UI can sequence it explicitly.
func (s *Server) handleUpdate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	if s.runInstall == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "in-place update is not available")
		return
	}
	s.EndWebsiteUpdateWait()
	s.updateMu.Lock()
	defer s.updateMu.Unlock()
	if s.machineUpdate.active() {
		writeJSONError(w, http.StatusConflict, "an update of your machines is running")
		return
	}
	if err := s.installLocked(r.Context()); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "update failed: "+err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"status": "updated", "needsRestart": true})
}

// handleRestart spawns a detached restart of the pi-web service and then lets
// the process exit. The response is flushed before the restart fires so the
// browser receives it; the browser then polls until the new process is up.
// POST only.
func (s *Server) handleRestart(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	if s.runRestart == nil {
		writeJSONError(w, http.StatusServiceUnavailable, "restart is not available")
		return
	}
	// Through a hub nobody could start it again. The hub's own update looks by itself.
	if _, isOther := auth.FromOtherComputer(r.Context()); isOther || r.Header.Get(machines.HubHeader) != "" {
		if can := s.restartable(); can == nil || !*can {
			writeJSONError(w, http.StatusConflict, "not restarted: nothing says that a service would start this pi-web again; restart it on its own computer")
			return
		}
	}
	s.EndWebsiteUpdateWait()
	if !s.machineUpdate.beginRestart() {
		writeJSONError(w, http.StatusConflict, "an update of your machines is running")
		return
	}
	writeJSON(w, 0, map[string]any{"status": "restarting"})
	if f, ok := w.(http.Flusher); ok {
		f.Flush()
	}
	// Give the response a moment to reach the client before we tear down.
	go func() {
		time.Sleep(300 * time.Millisecond)
		if err := s.runRestart(); err != nil {
			fmt.Fprintf(os.Stderr, "restart failed: %v\n", err)
			s.machineUpdate.restartFailed()
		}
	}()
}
