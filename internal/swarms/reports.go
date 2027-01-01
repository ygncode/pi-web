package swarms

// ReportedTableDDL has, for each session, the last entry of its file when its parent was
// told of a run, or needed not to be. So no end is reported twice, also after a restart.
const ReportedTableDDL = `CREATE TABLE IF NOT EXISTS swarm_reported (
	session_id TEXT PRIMARY KEY,
	entry_id   TEXT NOT NULL
)`

// HoldsTableDDL has the sessions that the user stopped and has not written to since.
const HoldsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_holds (session_id TEXT PRIMARY KEY)`

// HeldReportsTableDDL has the reports for those: in the chat queue they would start them.
const HeldReportsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_held_reports (
	id         INTEGER PRIMARY KEY AUTOINCREMENT,
	session_id TEXT NOT NULL,
	message    TEXT NOT NULL
)`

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

// Hold keeps reports away from a session, from now on, and takes the ones given.
func (s *Store) Hold(sessionID string, reports []string) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.Exec(`INSERT INTO swarm_holds (session_id) VALUES (?) ON CONFLICT DO NOTHING`, sessionID); err != nil {
		return err
	}
	for _, report := range reports {
		if _, err := tx.Exec(`INSERT INTO swarm_held_reports (session_id, message) VALUES (?, ?)`, sessionID, report); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// HoldReport keeps the report if the session is held.
func (s *Store) HoldReport(sessionID, report string) (isHeld bool, err error) {
	result, err := s.db.Exec(`INSERT INTO swarm_held_reports (session_id, message)
		SELECT session_id, ? FROM swarm_holds WHERE session_id = ?`, report, sessionID)
	if err != nil {
		return false, err
	}
	added, err := result.RowsAffected()
	return added > 0, err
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
