package swarms

import (
	"database/sql"
	"errors"

	"pi-web/internal/sessions"
)

// MaxReportRuns is how many runs reports may start in a swarm until the user writes in
// it again. Two sessions could wake each other for ever otherwise.
const MaxReportRuns = 30

// ReportRunsTableDDL counts them. No row is 0. One more than MaxReportRuns: the user was
// told that reports wait.
const ReportRunsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_report_runs (
	swarm_id TEXT PRIMARY KEY,
	runs     INTEGER NOT NULL
)`

// ReportedTableDDL has, for each session, the last entry of its file when its parent was
// told of a run, or needed not to be. So no end is reported twice, also after a restart.
const ReportedTableDDL = `CREATE TABLE IF NOT EXISTS swarm_reported (
	session_id TEXT PRIMARY KEY,
	entry_id   TEXT NOT NULL
)`

// HoldsTableDDL has the sessions that the user stopped and has not written to since.
const HoldsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_holds (session_id TEXT PRIMARY KEY)`

// HeldReportsTableDDL has the reports for those, and the ones above MaxReportRuns: in the
// chat queue they would start a run.
const HeldReportsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_held_reports (
	id         INTEGER PRIMARY KEY AUTOINCREMENT,
	session_id TEXT NOT NULL,
	message    TEXT NOT NULL
)`

// Report is one that waits for the user.
type Report struct{ SessionID, Message string }

// TakeReportRun counts one more run, and says whether the swarm may have it.
func (s *Store) TakeReportRun(swarmID string) (ok bool, err error) {
	result, err := s.db.Exec(`INSERT INTO swarm_report_runs (swarm_id, runs) VALUES (?, 1)
		ON CONFLICT(swarm_id) DO UPDATE SET runs = runs + 1 WHERE runs < ?`, swarmID, MaxReportRuns)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	return changed > 0, err
}

// GiveBackReportRun is for a report that started none.
func (s *Store) GiveBackReportRun(swarmID string) error {
	_, err := s.db.Exec(`UPDATE swarm_report_runs SET runs = MIN(runs, ?) - 1 WHERE swarm_id = ? AND runs > 0`, MaxReportRuns, swarmID)
	return err
}

// NoteReportsWait is for a report that was withheld. isFirst is true once until the user
// lets them go on, also when several sessions end at the same time.
func (s *Store) NoteReportsWait(swarmID string) (isFirst bool, err error) {
	result, err := s.db.Exec(`INSERT INTO swarm_report_runs (swarm_id, runs) VALUES (?1, ?2 + 1)
		ON CONFLICT(swarm_id) DO UPDATE SET runs = excluded.runs WHERE runs <= ?2`, swarmID, MaxReportRuns)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	return changed > 0, err
}

func (s *Store) ReportRuns(swarmID string) (runs int, err error) {
	err = s.db.QueryRow(`SELECT runs FROM swarm_report_runs WHERE swarm_id = ?`, swarmID).Scan(&runs)
	if errors.Is(err, sql.ErrNoRows) {
		err = nil
	}
	return runs, err
}

// maxKept is how many reports of one session wait for the user in another one. The oldest
// of that session go first, never those of others.
const maxKept = 50

// Withhold keeps a report above the limit.
func (s *Store) Withhold(report Report) error {
	if _, err := s.db.Exec(`INSERT INTO swarm_held_reports (session_id, message) VALUES (?, ?)`, report.SessionID, report.Message); err != nil {
		return err
	}
	return s.dropOldReports(report.SessionID, report.Message)
}

// dropOldReports looks only at those with the sender of message, which its first line has
// at the end.
func (s *Store) dropOldReports(sessionID, message string) error {
	sender := sessions.SenderOf(message)
	if sender == "" {
		return nil
	}
	const ofSender = `session_id = ?1 AND instr(substr(message, 1, instr(message, char(10))), ?2) > 0`
	_, err := s.db.Exec(`DELETE FROM swarm_held_reports WHERE `+ofSender+` AND id NOT IN
		(SELECT id FROM swarm_held_reports WHERE `+ofSender+` ORDER BY id DESC LIMIT ?3)`, sessionID, "("+sender+")]", maxKept)
	return err
}

// Those of a session that the user stopped do not count: they wait for something else.
const withheld = `FROM swarm_held_reports WHERE session_id IN (SELECT session_id FROM swarm_nodes WHERE swarm_id = ?)
	AND session_id NOT IN (SELECT session_id FROM swarm_holds)`

func (s *Store) Withheld(swarmID string) (count int, err error) {
	err = s.db.QueryRow(`SELECT COUNT(*) `+withheld, swarmID).Scan(&count)
	return count, err
}

// StartReportRunsAgain sets the count to 0 and returns what was withheld, oldest first.
func (s *Store) StartReportRunsAgain(swarmID string) (reports []Report, err error) {
	tx, err := s.db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	rows, err := tx.Query(`SELECT session_id, message `+withheld+` ORDER BY id`, swarmID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var report Report
		if err := rows.Scan(&report.SessionID, &report.Message); err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	for _, statement := range []string{`DELETE ` + withheld, `DELETE FROM swarm_report_runs WHERE swarm_id = ?`} {
		if _, err := tx.Exec(statement, swarmID); err != nil {
			return nil, err
		}
	}
	return reports, tx.Commit()
}

// IsNewEnd is NoteEnd without the note.
func (s *Store) IsNewEnd(sessionID, entryID string) (bool, error) {
	var count int
	err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_reported WHERE session_id = ? AND entry_id = ?`, sessionID, entryID).Scan(&count)
	return count == 0, err
}

// NoteEnd says whether this end of a run is a new one.
func (s *Store) NoteEnd(sessionID, entryID string) (isNew bool, err error) {
	result, err := s.db.Exec(`INSERT INTO swarm_reported (session_id, entry_id) VALUES (?, ?)
		ON CONFLICT(session_id) DO UPDATE SET entry_id = excluded.entry_id WHERE entry_id <> excluded.entry_id`, sessionID, entryID)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	return changed > 0, err
}

// Hold keeps reports away from a session, from now on.
func (s *Store) Hold(sessionID string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_holds (session_id) VALUES (?) ON CONFLICT DO NOTHING`, sessionID)
	return err
}

// HoldReport keeps the report if the session is held.
func (s *Store) HoldReport(sessionID, report string) (isHeld bool, err error) {
	result, err := s.db.Exec(`INSERT INTO swarm_held_reports (session_id, message)
		SELECT session_id, ? FROM swarm_holds WHERE session_id = ?`, report, sessionID)
	if err != nil {
		return false, err
	}
	added, err := result.RowsAffected()
	if err != nil || added == 0 {
		return false, err
	}
	return true, s.dropOldReports(sessionID, report)
}

func (s *Store) IsHeld(sessionID string) (bool, error) {
	var count int
	err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_holds WHERE session_id = ?`, sessionID).Scan(&count)
	return count > 0, err
}

// Release ends a hold and returns the reports, oldest first.
func (s *Store) Release(sessionID string) (reports []string, err error) {
	tx, err := s.db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	rows, err := tx.Query(`SELECT message FROM swarm_held_reports WHERE session_id = ? ORDER BY id`, sessionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var report string
		if err := rows.Scan(&report); err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	for _, statement := range []string{`DELETE FROM swarm_held_reports WHERE session_id = ?`, `DELETE FROM swarm_holds WHERE session_id = ?`} {
		if _, err := tx.Exec(statement, sessionID); err != nil {
			return nil, err
		}
	}
	return reports, tx.Commit()
}
