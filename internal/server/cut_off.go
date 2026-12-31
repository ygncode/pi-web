package server

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"time"

	"pi-web/internal/auth"
)

// Runs that ended because pi-web itself ended. After a kill nothing could be written, so
// each run is on disk before pi gets its message, and is taken off when it has ended. The
// next pi-web finds what is left there of an earlier one that has ended with all its pis
// (ownerlock). A pi that outlives its pi-web keeps the lock, so nothing is said about its
// run until it ends too.

// How the runs' pi-web ended, as far as that is known.
const (
	endedByUser    = "user"    // he restarted or updated it on a page, which names the sessions first
	endedByRequest = "request" // a restart or update, not known by whom: a session, a hub, another program
	endedBySignal  = "signal"  // stopped from outside: a service, a terminal, the computer going off
	endedUnknown   = "unknown" // nothing was written: a crash, a kill, a power cut
)

const inboxRunsSchema = `CREATE TABLE IF NOT EXISTS inbox_runs (
	id         INTEGER PRIMARY KEY AUTOINCREMENT,
	session_id TEXT NOT NULL UNIQUE,
	owner      TEXT NOT NULL,
	began_at   INTEGER NOT NULL
)`

const inboxOwnerEndsSchema = `CREATE TABLE IF NOT EXISTS inbox_owner_ends (
	owner TEXT PRIMARY KEY,
	how   TEXT NOT NULL
)`

// The sessions of an entry of kind inboxCutOff or inboxRestarted. restart is its session_id
// in the table inbox, see restartKey.
const inboxCutOffSchema = `CREATE TABLE IF NOT EXISTS inbox_cut_off (
	session_id TEXT PRIMARY KEY,
	restart    TEXT NOT NULL,
	entry_id   TEXT NOT NULL,
	schedule   TEXT NOT NULL
)`

// restartKey is no name of a session file.
func restartKey(owner string) string { return "restart:" + owner }

type cutOffSession struct {
	SessionID string `json:"sessionId"`
	Name      string `json:"name"`
	Project   string `json:"project"`
	EntryID   string `json:"entryId"`
	Schedule  string `json:"schedule,omitempty"`
}

// While pi-web is stopped, its service often stops the pis at the same moment. An end that
// may be that waits this long for news of the stop.
const defaultStopNewsWait = 2 * time.Second

// addRunRow puts a new run of pi-web on disk and returns its row. Any new run takes the
// session out of an entry about a restart.
func (s *Server) addRunRow(sessionID string, run sessionRun) int64 {
	if s.db == nil || s.owner == nil || s.disableBackgroundJobs {
		return 0
	}
	if run.outside {
		// Activity in the file alone says nothing: it can be the last words of the old run.
		if s.readSessionStatus(sessionID) != nil {
			s.sessionGoesOn(sessionID)
		}
		return 0
	}
	s.sessionGoesOn(sessionID)
	if s.isBtwSession(sessionID) {
		return 0
	}
	result, err := s.db.Exec(`INSERT OR REPLACE INTO inbox_runs (session_id, owner, began_at) VALUES (?, ?, ?)`, sessionID, s.owner.ID, run.beganAt)
	if err != nil {
		fmt.Fprintf(os.Stderr, "note the run of %s: %v\n", sessionID, err)
		return 0
	}
	row, _ := result.LastInsertId()
	return row
}

// removeRunRow is about exactly this run: the session can have begun another.
func (s *Server) removeRunRow(run sessionRun) {
	if run.row == 0 {
		return
	}
	if _, err := s.db.Exec(`DELETE FROM inbox_runs WHERE id = ?`, run.row); err != nil {
		fmt.Fprintf(os.Stderr, "remove run: %v\n", err)
	}
}

// NoteStopSignal says that this pi-web was told to end. Call it before anything is shut
// down: runs that end from now on are cut off.
func (s *Server) NoteStopSignal() {
	s.endingOnce.Do(func() { close(s.ending) })
	s.noteOwnerEnd(`INSERT OR IGNORE INTO inbox_owner_ends (owner, how) VALUES (?, ?)`, endedBySignal)
}

func (s *Server) isEnding() bool {
	select {
	case <-s.ending:
		return true
	default:
		return false
	}
}

// noteRestartAsked is called right before pi-web restarts itself.
func (s *Server) noteRestartAsked(byUser bool) {
	how := endedByRequest
	if byUser {
		how = endedByUser
	}
	s.noteOwnerEnd(`INSERT OR REPLACE INTO inbox_owner_ends (owner, how) VALUES (?, ?)`, how)
}

// fromUserPage: only pages of this pi-web and of the website, not pi-web-ctl or a hub. The
// page names the running sessions before it asks for a restart.
func (s *Server) fromUserPage(r *http.Request) bool {
	return auth.FromRemoteLine(r.Context()) || s.auth.FromOwnPage(r)
}

// restartNotDone takes noteRestartAsked back.
func (s *Server) restartNotDone() {
	s.noteOwnerEnd(`DELETE FROM inbox_owner_ends WHERE owner = ? AND how <> ?`, endedBySignal)
}

func (s *Server) noteOwnerEnd(statement, how string) {
	if s.db == nil || s.owner == nil || s.disableBackgroundJobs {
		return
	}
	if _, err := s.db.Exec(statement, s.owner.ID, how); err != nil {
		fmt.Fprintf(os.Stderr, "note how pi-web ends: %v\n", err)
	}
}

// isCutOff reports whether the run ended because pi-web is ending. Then its row stays for
// the next pi-web. Only an end that looks like it waits for the news.
func (s *Server) isCutOff(ctx context.Context, sessionID string, run sessionRun) bool {
	if _, asked := s.stopAsked.Load(sessionID); asked || run.row == 0 {
		return false
	}
	resolved, err := s.cache.Resolve(s.sessionsDir, sessionID)
	if err != nil {
		return false
	}
	if kind := lastRunEnd(resolved.Session.Entries, run.beganAt).Kind; kind == inboxFinished {
		return false
	}
	select {
	case <-s.ending:
		return true
	case <-ctx.Done():
		return true
	case <-time.After(s.stopNewsWait):
		return false
	}
}

// noteCutOffRuns looks for runs of earlier pi-webs until stop.
func (s *Server) noteCutOffRuns(stop <-chan struct{}) {
	ticker := time.NewTicker(otherOwnersInterval)
	defer ticker.Stop()
	for {
		if err := s.noteCutOffRunsOnce(); err != nil {
			fmt.Fprintf(os.Stderr, "runs of an earlier pi-web: %v\n", err)
		}
		select {
		case <-stop:
			return
		case <-ticker.C:
		}
	}
}

type leftRun struct {
	id, beganAt int64
	sessionID   string
}

func (s *Server) noteCutOffRunsOnce() error {
	rows, err := s.db.Query(`SELECT owner, id, session_id, began_at FROM inbox_runs WHERE owner <> ?
		UNION ALL SELECT owner, 0, '', 0 FROM inbox_owner_ends WHERE owner <> ? AND owner NOT IN (SELECT owner FROM inbox_runs)`, s.owner.ID, s.owner.ID)
	if err != nil {
		return err
	}
	defer rows.Close()
	left := map[string][]leftRun{}
	for rows.Next() {
		var owner string
		var run leftRun
		if err := rows.Scan(&owner, &run.id, &run.sessionID, &run.beganAt); err != nil {
			return err
		}
		left[owner] = append(left[owner], run)
	}
	if err := rows.Err(); err != nil {
		return err
	}
	rows.Close()
	for owner, runs := range left {
		if hasEnded, _ := s.owner.HasEnded(owner); hasEnded {
			if err := s.noteEndOfOwner(owner, runs); err != nil {
				return err
			}
		}
	}
	return nil
}

func (s *Server) noteEndOfOwner(owner string, runs []leftRun) error {
	var how string
	if s.db.QueryRow(`SELECT how FROM inbox_owner_ends WHERE owner = ?`, owner).Scan(&how) != nil {
		how = endedUnknown
	}
	kind := inboxCutOff
	if how == endedByUser {
		kind = inboxRestarted
	}
	var cutOff []cutOffSession
	for _, run := range runs {
		if run.sessionID == "" {
			continue
		}
		resolved, err := s.cache.Resolve(s.sessionsDir, run.sessionID)
		if err != nil {
			continue // deleted
		}
		schedule, _ := s.scheduleNameForSession(run.sessionID)
		end := lastRunEnd(resolved.Session.Entries, run.beganAt)
		if end.Kind == inboxFinished {
			// It was done, only pi-web had no time to say so.
			s.noteInInbox(run.sessionID, schedule, "", sessionRun{beganAt: run.beganAt})
			continue
		}
		cutOff = append(cutOff, cutOffSession{SessionID: run.sessionID, EntryID: end.EntryID, Schedule: schedule})
	}

	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	added := 0
	for _, session := range cutOff {
		// Not when it has begun another run since: that one replaced the row.
		result, err := tx.Exec(`INSERT OR REPLACE INTO inbox_cut_off (session_id, restart, entry_id, schedule)
			SELECT session_id, ?, ?, ? FROM inbox_runs WHERE session_id = ? AND owner = ?`,
			restartKey(owner), session.EntryID, inboxText(session.Schedule), session.SessionID, owner)
		if err != nil {
			return err
		}
		n, _ := result.RowsAffected()
		added += int(n)
		// The end before is no news any more. An open question still waits.
		if n > 0 {
			if _, err := tx.Exec(`DELETE FROM inbox WHERE session_id = ? AND kind <> ?`, session.SessionID, inboxQuestion); err != nil {
				return err
			}
		}
	}
	if added > 0 {
		if _, err := tx.Exec(`INSERT OR REPLACE INTO inbox (session_id, kind, entry_id, text, schedule, ended_at) VALUES (?, ?, '', ?, '', ?)`,
			restartKey(owner), kind, how, s.now().UnixMilli()); err != nil {
			return err
		}
	}
	// A session is in one entry only, the newest, and an entry without sessions goes.
	for _, statement := range []string{
		`DELETE FROM inbox_cut_off WHERE restart NOT IN (SELECT session_id FROM inbox)`,
		`DELETE FROM inbox WHERE kind IN ('` + inboxCutOff + `', '` + inboxRestarted + `') AND session_id NOT IN (SELECT restart FROM inbox_cut_off)`,
	} {
		if _, err := tx.Exec(statement); err != nil {
			return err
		}
	}
	for _, statement := range []string{`DELETE FROM inbox_runs WHERE owner = ?`, `DELETE FROM inbox_owner_ends WHERE owner = ?`} {
		if _, err := tx.Exec(statement, owner); err != nil {
			return err
		}
	}
	if err := tx.Commit(); err != nil {
		return err
	}
	if added > 0 {
		s.broadcastInbox()
	}
	return nil
}

// sessionGoesOn takes a session that works again out of the entry about a restart, and the
// entry with its last session.
func (s *Server) sessionGoesOn(sessionID string) {
	result, err := s.db.Exec(`DELETE FROM inbox_cut_off WHERE session_id = ?`, sessionID)
	if err == nil {
		if n, _ := result.RowsAffected(); n == 0 {
			return
		}
		_, err = s.db.Exec(`DELETE FROM inbox WHERE kind IN (?, ?) AND session_id NOT IN (SELECT restart FROM inbox_cut_off)`, inboxCutOff, inboxRestarted)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "inbox entry of a restart: %v\n", err)
		return
	}
	s.broadcastInbox()
}

func (s *Server) cutOffSessions() (map[string][]cutOffSession, error) {
	rows, err := s.db.Query(`SELECT restart, session_id, entry_id, schedule FROM inbox_cut_off ORDER BY session_id DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	of := map[string][]cutOffSession{}
	for rows.Next() {
		var restart string
		var session cutOffSession
		if err := rows.Scan(&restart, &session.SessionID, &session.EntryID, &session.Schedule); err != nil {
			return nil, err
		}
		of[restart] = append(of[restart], session)
	}
	return of, rows.Err()
}
