package server

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
)

// A look at another machine that failed is repeated after this long.
const awayLookRetry = time.Minute

// awayKey names a session on another machine where sessions of this computer have their
// id. No id has a slash.
func awayKey(machineID, sessionID string) string { return machineID + "/" + sessionID }

// awayMachines are those with a session of a swarm here whose starter is not archived.
func (s *Server) awayMachines() map[string]bool {
	if s.swarms == nil {
		return nil
	}
	all, err := s.swarms.AllAway()
	if err != nil {
		fmt.Fprintf(os.Stderr, "sessions on other machines: %v\n", err)
	}
	found := map[string]bool{}
	for _, away := range all {
		if _, err := s.resolveSummary(away.StartedBy); err == nil {
			found[away.Machine] = true
		}
	}
	return found
}

// watchAway looks at the sessions of swarms on one machine each time something may have
// happened there, until ctx ends. What the machine sends is only the sign to look.
func (s *Server) watchAway(ctx context.Context, machine machines.Machine, signs <-chan struct{}) {
	seen := map[string]string{} // by session, its last activity when it was looked at
	var retry <-chan time.Time
	for {
		select {
		case <-signs:
		case <-retry:
		case <-ctx.Done():
			return
		}
		retry = nil
		if err := s.lookAway(ctx, machine, seen); err != nil {
			retry = time.After(awayLookRetry)
		}
	}
}

// lookAway tells of every run of a swarm that has ended on machine since the last look.
// Which were told is on disk, so none is missed or told twice after an interruption.
func (s *Server) lookAway(ctx context.Context, machine machines.Machine, seen map[string]string) error {
	all, err := s.swarms.AllAway()
	if err != nil {
		return err
	}
	remote := machines.Remote{Machine: machine}
	var listed map[string]machines.Session
	var failed error
	for _, away := range all {
		if away.Machine != machine.ID {
			continue
		}
		if listed == nil {
			rows, err := remote.Sessions(ctx)
			if err != nil {
				return err
			}
			listed = make(map[string]machines.Session, len(rows))
			for _, row := range rows {
				listed[row.ID] = row
			}
		}
		row, ok := listed[away.SessionID]
		if !ok || seen[away.SessionID] == row.LastActivity {
			continue
		}
		isRunning, end, err := endAway(ctx, remote, away.SessionID)
		switch {
		case err != nil:
			failed = err
		case !isRunning: // else its end is another sign
			seen[away.SessionID] = row.LastActivity
			away.Name = sessions.PlainLine(row.Name, 200)
			s.endedAway(away, machine.Name, end)
		}
	}
	return failed
}

// endAway reads how the last run of a session ended, if it is over.
func endAway(ctx context.Context, remote machines.Remote, sessionID string) (isRunning bool, end sessions.End, err error) {
	if isRunning, err = remote.IsRunning(ctx, sessionID); err != nil || isRunning {
		return isRunning, end, err
	}
	entries, err := remote.LastEntries(ctx, sessionID)
	if err != nil {
		return false, end, err
	}
	if end = sessions.EndOf(entries); end.IsCutOff {
		// Or the next run has begun meanwhile.
		isRunning, err = remote.IsRunning(ctx, sessionID)
	}
	return isRunning, end, err
}

// endedAway does for a session on another machine what notifyResponseDone does for one
// of this computer.
func (s *Server) endedAway(away swarms.Away, machineName string, end sessions.End) {
	key := awayKey(away.Machine, away.SessionID)
	if end.ID == "" {
		return
	}
	if isNew, err := s.swarms.NoteEnd(key, end.ID); err != nil || !isNew {
		return
	}
	parent := away.StartedBy
	if _, err := s.resolveSummary(parent); err != nil {
		if parent, err = s.startedBy(parent); err != nil || parent == "" {
			return // all above it are archived
		}
	}
	swarm, err := s.swarms.Of(parent)
	if err != nil || swarm.ID == "" {
		return
	}
	name := strings.TrimSpace(away.Name + " on " + sessions.PlainLine(machineName, 80))
	if end.Question == nil && swarm.Reports && s.deliverReport(key, parent, name, end) {
		s.tellReportsWait(parent)
		return
	}
	if news, ok := s.newsIn(swarm, key); ok {
		s.tellSwarmNews(key, news)
	}
}

// hasAnswerFromAway is hasAnswer of /api/swarm for a session on another machine.
func (s *Server) hasAnswerFromAway(w http.ResponseWriter, r *http.Request, machineID string) {
	var body struct {
		HasAnswer bool `json:"hasAnswer"`
	}
	if r.Method != http.MethodPost || !decodeJSONBody(w, r, &body) {
		if r.Method != http.MethodPost {
			writeJSONError(w, http.StatusBadRequest, "ask for the swarm by the session that started this one")
		}
		return
	}
	caller, err := s.callingSession(r)
	if err != nil {
		writeJSONError(w, http.StatusServiceUnavailable, err.Error())
		return
	}
	if body.HasAnswer {
		s.dropReport(caller, awayKey(machineID, r.URL.Query().Get("id")))
	}
	writeJSON(w, 0, map[string]any{"ok": true})
}
