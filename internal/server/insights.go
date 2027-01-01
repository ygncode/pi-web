package server

import (
	"net/http"
	"slices"
	"strconv"
	"time"

	"pi-web/internal/sessions"
)

// The periods the page offers, in days; 0 is all time.
var insightsPeriods = []int{7, 30, 90, 0}

// handleInsights adds up the sessions of this computer, archived ones too. It is not
// forwarded to other machines, and nothing of it is sent anywhere.
func (s *Server) handleInsights(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	days, err := strconv.Atoi(r.URL.Query().Get("days"))
	if err != nil || !slices.Contains(insightsPeriods, days) {
		writeJSONError(w, http.StatusBadRequest, "days must be 7, 30, 90 or 0")
		return
	}
	now := s.now()
	// The browser's time zone. Windows may not know its name; then this computer's.
	if zone := r.URL.Query().Get("tz"); zone != "" {
		if location, err := time.LoadLocation(zone); err == nil {
			now = now.In(location)
		}
	}
	summary, err := s.insights.Summarize(s.sessionsDir, s.archivesDir(), now, days)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "could not read the sessions")
		return
	}
	for i := range summary.Sessions {
		session := &summary.Sessions[i]
		var found sessions.SessionSummary
		if session.Archived {
			found, err = s.archiveCache.Summary(s.archivesDir(), session.ID)
		} else {
			found, err = s.cache.Summary(s.sessionsDir, session.ID)
		}
		session.Name = found.Name
		if err != nil {
			session.Name = session.ID
		}
	}
	writeJSON(w, 0, summary)
}
