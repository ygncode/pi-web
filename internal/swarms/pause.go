package swarms

import (
	"database/sql"
	"errors"
)

// PausedTableDDL has the swarms that the user paused. now: their runs are stopped at
// once, not at the end of a step.
const PausedTableDDL = `CREATE TABLE IF NOT EXISTS swarm_paused (
	swarm_id TEXT PRIMARY KEY,
	now      INTEGER NOT NULL
)`

// InterruptedTableDDL has the sessions of those that were at work, to go on with.
const InterruptedTableDDL = `CREATE TABLE IF NOT EXISTS swarm_interrupted (session_id TEXT PRIMARY KEY)`

type Pause struct {
	SwarmID string
	Now     bool
}

// Pause also turns a pause into one that stops now, never back.
func (s *Store) Pause(swarmID string, now bool) error {
	_, err := s.db.Exec(`INSERT INTO swarm_paused (swarm_id, now) VALUES (?, ?)
		ON CONFLICT(swarm_id) DO UPDATE SET now = MAX(now, excluded.now)`, swarmID, now)
	return err
}

func (s *Store) NoteInterrupted(sessionID string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_interrupted (session_id) VALUES (?) ON CONFLICT DO NOTHING`, sessionID)
	return err
}

// PauseOf is the pause of the swarm that a session is in.
func (s *Store) PauseOf(sessionID string) (now, isPaused bool, err error) {
	err = s.db.QueryRow(`SELECT p.now FROM swarm_nodes n JOIN swarm_paused p ON p.swarm_id = n.swarm_id
		WHERE n.session_id = ? AND n.session_id <> ''`, sessionID).Scan(&now)
	if errors.Is(err, sql.ErrNoRows) {
		return false, false, nil
	}
	return now, err == nil, err
}

// Resume returns the sessions that were interrupted.
func (s *Store) Resume(swarmID string) (interrupted []string, err error) {
	tx, err := s.db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	const ofSwarm = `FROM swarm_interrupted WHERE session_id IN (SELECT session_id FROM swarm_nodes WHERE swarm_id = ?)`
	rows, err := tx.Query(`SELECT session_id `+ofSwarm, swarmID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		interrupted = append(interrupted, id)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	for _, statement := range []string{`DELETE ` + ofSwarm, `DELETE FROM swarm_paused WHERE swarm_id = ?`} {
		if _, err := tx.Exec(statement, swarmID); err != nil {
			return nil, err
		}
	}
	return interrupted, tx.Commit()
}

// IsSwarmPaused is for the whole swarm, not for one of its sessions.
func (s *Store) IsSwarmPaused(swarmID string) (bool, error) {
	var count int
	err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_paused WHERE swarm_id = ?`, swarmID).Scan(&count)
	return count > 0, err
}

// IsPaused says whether the session is in a paused swarm, or was paused by itself for a
// swarm on another computer.
func (s *Store) IsPaused(sessionID string) (bool, error) {
	var one int
	err := s.db.QueryRow(`SELECT 1 FROM swarm_nodes n JOIN swarm_paused p ON p.swarm_id = n.swarm_id
		WHERE n.session_id = ?1 AND n.session_id <> ''
		UNION SELECT 1 FROM swarm_paused_here WHERE session_id = ?1`, sessionID).Scan(&one)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	return err == nil, err
}

// PausedSessions are all for which IsPaused is true.
func (s *Store) PausedSessions() (map[string]Pause, error) {
	rows, err := s.db.Query(`SELECT n.session_id, p.swarm_id, p.now FROM swarm_nodes n JOIN swarm_paused p ON p.swarm_id = n.swarm_id
		WHERE n.session_id <> ''
		UNION ALL SELECT session_id, '', now FROM swarm_paused_here`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	paused := make(map[string]Pause)
	for rows.Next() {
		var id string
		var pause Pause
		if err := rows.Scan(&id, &pause.SwarmID, &pause.Now); err != nil {
			return nil, err
		}
		pause.Now = pause.Now || paused[id].Now
		paused[id] = pause
	}
	return paused, rows.Err()
}
