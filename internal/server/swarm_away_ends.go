package server

import (
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"net/http"
	"os"
	"slices"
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

// awayMachines are those with a session of a swarm here with somebody to
// tell: not all above it are archived.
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
		if s.listedFrom(away.StartedBy) != "" {
			found[away.Machine] = true
		}
	}
	orders, err := s.swarms.Orders()
	if err != nil {
		fmt.Fprintf(os.Stderr, "pause on other machines: %v\n", err)
	}
	for _, order := range orders {
		if order.State == swarms.OrderOpen {
			found[order.Machine] = true
		}
	}
	unsure, err := s.swarms.UnsureStarts()
	if err != nil {
		fmt.Fprintf(os.Stderr, "starts on other machines: %v\n", err)
	}
	for machine := range unsure {
		found[machine] = true
	}
	return found
}

// listedFrom is this session, or the nearest one above it that is not archived, or "".
func (s *Server) listedFrom(sessionID string) string {
	if sessionID == "" {
		return ""
	}
	if _, err := s.resolveSummary(sessionID); err == nil {
		return sessionID
	}
	parent, err := s.startedBy(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "who started %s: %v\n", sessionID, err)
	}
	return parent
}

// watchAway looks at the sessions of swarms on one machine each time something may have
// happened there, until ctx ends. What the machine sends is only the sign to look.
func (s *Server) watchAway(ctx context.Context, remote machines.Remote, signs <-chan struct{}) {
	seen := map[string]string{} // by session, its last activity when it was looked at
	waits := map[string]time.Time{}
	var retry <-chan time.Time
	for {
		select {
		case <-signs:
		case <-retry:
		case <-ctx.Done():
			return
		}
		retry = nil
		if err := errors.Join(s.settleStarts(ctx, remote), s.deliverOrders(ctx, remote), s.lookAway(ctx, remote, seen)); err != nil {
			retry = time.After(awayLookRetry)
		}
		if s.noteWaitsAway(ctx, remote, waits) {
			retry = time.After(awayLookRetry)
		}
	}
}

// noteWaitsAway tells the user once of a session that waits long for room on machine.
// waits has since when each does, and the zero time once he was told.
func (s *Server) noteWaitsAway(ctx context.Context, remote machines.Remote, waits map[string]time.Time) (isAnyWaiting bool) {
	all, err := s.swarms.AllAway()
	if err != nil || !slices.ContainsFunc(all, func(away swarms.Away) bool { return away.Machine == remote.Machine.ID }) {
		return false
	}
	rows, err := remote.Sessions(ctx)
	if err != nil {
		return false
	}
	held := map[string]bool{}
	for _, row := range rows {
		held[row.ID] = row.Held
	}
	for _, away := range all {
		if away.Machine != remote.Machine.ID || !held[away.SessionID] {
			if away.Machine == remote.Machine.ID {
				delete(waits, away.SessionID)
			}
			continue
		}
		isAnyWaiting = true
		since, isKnown := waits[away.SessionID]
		if !isKnown {
			waits[away.SessionID] = s.now()
			continue
		}
		parent := s.listedFrom(away.StartedBy)
		if since.IsZero() || s.now().Sub(since) < longWait || parent == "" || s.isPaused(parent) {
			continue
		}
		waits[away.SessionID] = time.Time{}
		if swarm, err := s.swarms.Of(parent); err == nil && swarm.ID != "" && s.mayTell(remote.Machine.ID) {
			s.tellNeedsYou(swarm, parent)
		}
	}
	return isAnyWaiting
}

// lookAway tells of every run of a swarm that has ended on machine since the last look.
// Which were told is on disk, so none is missed or told twice after an interruption.
func (s *Server) lookAway(ctx context.Context, remote machines.Remote, seen map[string]string) error {
	all, err := s.swarms.AllAway()
	if err != nil {
		return err
	}
	var listed map[string]machines.Session
	var rows []machines.Session
	var ofSwarms []swarmSession
	var places []int
	startedBy := map[string]string{}
	var failed error
	for _, away := range all {
		if away.Machine != remote.Machine.ID {
			continue
		}
		if listed == nil {
			if rows, err = remote.Sessions(ctx); err != nil {
				return err
			}
			listed = make(map[string]machines.Session, len(rows))
			for _, row := range rows {
				listed[row.ID] = row
			}
		}
		places = append(places, len(ofSwarms))
		ofSwarms = append(ofSwarms, swarmSession{ID: away.SessionID, Machine: away.Machine, Level: away.Level, below: away.Below})
		startedBy[away.SessionID] = away.StartedBy
		row, ok := listed[away.SessionID]
		if !ok || seen[away.SessionID] == row.LastActivity {
			continue
		}
		work, end, err := endAway(ctx, remote, away.SessionID)
		if err != nil {
			failed = err
			continue
		}
		away.Name = sessions.PlainLine(row.Name, 200)
		if err := s.endedAway(ctx, remote, away, end, !work.IsResponding); err != nil {
			failed = err
			continue
		}
		if !work.IsResponding { // else its end is another sign
			seen[away.SessionID] = row.LastActivity
			s.awayEnds.Store(awayKey(away.Machine, away.SessionID), awayEnd{row.LastActivity, end})
		}
	}
	// Their ends are reported there, to the session that started them. Only a question is
	// for the user.
	for _, session := range s.startedThere(rows, ofSwarms, places) {
		row := listed[session.ID]
		if seen[session.ID] == row.LastActivity {
			continue
		}
		work, end, err := endAway(ctx, remote, session.ID)
		if err == nil && !work.IsResponding && end.Question != nil {
			err = s.endedAway(ctx, remote, swarms.Away{
				Machine: remote.Machine.ID, SessionID: session.ID, StartedBy: startedBy[session.top],
				Name: sessions.PlainLine(row.Name, 200), Level: session.Level,
			}, end, true)
		}
		if err != nil {
			failed = err
		} else if !work.IsResponding {
			seen[session.ID] = row.LastActivity
		}
	}
	return failed
}

// How many of the last entries are read to find an end. Most ends are in the first few.
var endWindows = []int{12, 60}

// readEndAway: without hasEnded the last message of the user has no end yet, and it is the
// one before that.
func readEndAway(ctx context.Context, remote machines.Remote, sessionID string, hasEnded bool) (end sessions.End, err error) {
	total, err := remote.CountEntries(ctx, sessionID)
	if err != nil {
		return end, err
	}
	for i, count := range endWindows {
		from := max(0, total-count)
		// Those written since then, too.
		entries, err := remote.Entries(ctx, sessionID, from, count+endWindows[0])
		if errors.Is(err, machines.ErrUnsupported) && i == 0 && total > 2 {
			entries, err = remote.Entries(ctx, sessionID, total-2, 2+endWindows[0]) // very long ones
			from = 0                                                                // no more than that
		}
		if err != nil {
			if i > 0 {
				break // what is known will do
			}
			return end, err
		}
		isThere := false
		if hasEnded {
			end = sessions.EndOf(entries)
			isThere = end.ID != ""
		} else {
			end, isThere = sessions.EndBefore(entries)
		}
		if isThere || from == 0 {
			break
		}
	}
	return end, nil
}

// endAway reads how the last run of a session that is over ended. While one goes on, that
// is the run before it. The end is empty when there is none to tell of.
func endAway(ctx context.Context, remote machines.Remote, sessionID string) (work machines.Work, end sessions.End, err error) {
	const tries = 3 // while runs begin and end
	for try := range tries {
		if work, err = remote.Work(ctx, sessionID); err != nil {
			return work, end, err
		}
		if work.IsResponding {
			break
		}
		if end, err = readEndAway(ctx, remote, sessionID, true); err != nil || !end.IsCutOff || end.Question != nil {
			return work, end, err
		}
		// Cut off, or the next run has begun since the question above.
		if work, err = remote.Work(ctx, sessionID); err != nil {
			return work, end, err
		}
		if work.IsResponding {
			break
		}
		again, err := readEndAway(ctx, remote, sessionID, true)
		if err != nil || again.ID == end.ID || try == tries-1 {
			return work, again, err
		}
	}
	end, err = readEndAway(ctx, remote, sessionID, false)
	if end.IsCutOff || end.Question != nil {
		end = sessions.End{} // a message into a run, or an answer
	}
	return work, end, err
}

// shortEntryID is for the disk: another machine can send any length.
func shortEntryID(id string) string {
	if len(id) <= 64 {
		return id
	}
	return fmt.Sprintf("%x", sha256.Sum256([]byte(id)))
}

// endedAway does for a session on another machine what notifyResponseDone does for one
// of this computer.
func (s *Server) endedAway(ctx context.Context, remote machines.Remote, away swarms.Away, end sessions.End, isOver bool) error {
	if end.ID == "" {
		return nil
	}
	key, entryID := awayKey(away.Machine, away.SessionID), shortEntryID(end.ID)
	lock := s.orderLock(away.Machine)
	lock.Lock()
	isNew, err := s.swarms.IsNewEnd(key, entryID)
	isByPause := false
	if err == nil && isNew {
		isByPause, err = s.isEndByPause(ctx, remote, away, end, isOver)
		if err == nil {
			isNew, err = s.swarms.NoteEnd(key, entryID)
		}
	}
	lock.Unlock()
	if err != nil || !isNew || isByPause {
		return err // by a pause: it goes on with the resume, or has been told to already
	}
	parent := s.listedFrom(away.StartedBy)
	if parent == "" {
		return nil // machineRunNotifier tells the user
	}
	swarm, err := s.swarms.Of(parent)
	if err != nil || swarm.ID == "" {
		return err
	}
	name := strings.TrimSpace(away.Name + " on " + sessions.PlainLine(remote.Machine.Name, 80))
	if end.Question == nil && swarm.Reports && s.deliverReport(key, parent, name, end) {
		s.tellReportsWait(parent)
		return nil
	}
	if news, ok := s.newsIn(swarm, key); ok && news.Session != "" && s.mayTell(away.Machine) {
		s.tellSwarmNews(key, news)
	}
	return nil
}

// isEndByPause asks the machine, which knows what its pause has ended, also when a run
// began during the pause or the user resumed the session there.
func (s *Server) isEndByPause(ctx context.Context, remote machines.Remote, away swarms.Away, end sessions.End, isOver bool) (bool, error) {
	order, hasOrder, err := s.swarms.OrderOf(away.Machine, away.SessionID)
	if err != nil || !hasOrder {
		return false, err
	}
	last, err := remote.EndByPause(ctx, away.SessionID)
	if errors.Is(err, machines.ErrUnsupported) {
		// An older pi-web: what the last order did there.
		last, err = machines.EndByPause{Made: order.Made, IsEnding: order.What != swarms.OrderResume}, nil
	}
	if err != nil {
		return false, err
	}
	made := last.Made
	if !isOver { // the end that was seen is that of the run before
		if !wasStopped(end) {
			return false, nil
		}
		if last.IsEnding {
			made = last.Over
		}
	}
	return s.swarms.TakeEndByPause(away.Machine, away.SessionID, made, wasStopped(end))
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
		for _, key := range []string{machineID, s.websiteKey(machineID)} {
			s.dropReport(caller, awayKey(key, r.URL.Query().Get("id")))
		}
	}
	writeJSON(w, 0, map[string]any{"ok": true})
}
