package swarms

import (
	"database/sql"
	"errors"
	"time"
)

// WaitingTableDDL has the new sessions whose first message waits in the chat queue until
// the computer has room. told: the user knows that it takes long.
const WaitingTableDDL = `CREATE TABLE IF NOT EXISTS swarm_waiting (
	session_id TEXT PRIMARY KEY,
	since      INTEGER NOT NULL,
	told       INTEGER NOT NULL DEFAULT 0
)`

type Waiting struct {
	SessionID string
	Since     time.Time
	Told      bool
}

func (s *Store) Wait(sessionID string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_waiting (session_id, since) VALUES (?, ?) ON CONFLICT DO NOTHING`, sessionID, s.now().UnixMilli())
	return err
}

func (s *Store) IsWaiting(sessionID string) (bool, error) {
	var one int
	err := s.db.QueryRow(`SELECT 1 FROM swarm_waiting WHERE session_id = ?`, sessionID).Scan(&one)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	return err == nil, err
}

// Waiting returns them, the one that waits longest first.
func (s *Store) Waiting() ([]Waiting, error) {
	rows, err := s.db.Query(`SELECT session_id, since, told FROM swarm_waiting ORDER BY since, rowid`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var all []Waiting
	for rows.Next() {
		var one Waiting
		var since int64
		if err := rows.Scan(&one.SessionID, &since, &one.Told); err != nil {
			return nil, err
		}
		one.Since = time.UnixMilli(since)
		all = append(all, one)
	}
	return all, rows.Err()
}

// StopWaiting says whether the session was waiting.
func (s *Store) StopWaiting(sessionID string) (bool, error) {
	result, err := s.db.Exec(`DELETE FROM swarm_waiting WHERE session_id = ?`, sessionID)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	return changed > 0, err
}

func (s *Store) NoteTold(sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_waiting SET told = 1 WHERE session_id = ?`, sessionID)
	return err
}

// Started are all sessions that another one started, also one on another computer.
func (s *Store) Started() (map[string]bool, error) {
	rows, err := s.db.Query(`SELECT session_id FROM swarm_nodes WHERE level > 0 AND session_id <> '' UNION SELECT session_id FROM swarm_guests`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	started := make(map[string]bool)
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		started[id] = true
	}
	return started, rows.Err()
}
