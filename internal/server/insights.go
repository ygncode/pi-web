package server

import (
	"net/http"
	"slices"
	"strconv"
	"time"

	"pi-web/internal/insights"
	"pi-web/internal/sessions"
)

// The periods the page offers, in days; 0 is all time.
var insightsPeriods = []int{7, 30, 90, 0}

// summarizeInsights adds up the sessions of this computer, archived ones too. It reports
// false when it has already answered with an error.
func (s *Server) summarizeInsights(w http.ResponseWriter, r *http.Request) (insights.Summary, bool) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return insights.Summary{}, false
	}
	days, err := strconv.Atoi(r.URL.Query().Get("days"))
	if err != nil || !slices.Contains(insightsPeriods, days) {
		writeJSONError(w, http.StatusBadRequest, "days must be 7, 30, 90 or 0")
		return insights.Summary{}, false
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
		return insights.Summary{}, false
	}
	return summary, true
}

// handleInsightsTotals is for the page of a hub or the website that adds up several
// computers: no folders, and nothing of a session.
func (s *Server) handleInsightsTotals(w http.ResponseWriter, r *http.Request) {
	if summary, ok := s.summarizeInsights(w, r); ok {
		writeJSON(w, 0, summary.ComputerUse)
	}
}

// handleInsights also names projects and sessions. It is not forwarded to other machines.
func (s *Server) handleInsights(w http.ResponseWriter, r *http.Request) {
	summary, ok := s.summarizeInsights(w, r)
	if !ok {
		return
	}
	for i := range summary.Sessions {
		session := &summary.Sessions[i]
		var found sessions.SessionSummary
		var err error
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
