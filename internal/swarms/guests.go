package swarms

import (
	"database/sql"
	"errors"
)

// GuestsTableDDL has the sessions of this computer that belong to a swarm on another one.
// rules are for the first message, filled in by that computer.
const GuestsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_guests (
	session_id TEXT PRIMARY KEY,
	rules      TEXT NOT NULL
)`

func (s *Store) AddGuest(sessionID, rules string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_guests (session_id, rules) VALUES (?, ?) ON CONFLICT DO NOTHING`, sessionID, rules)
	return err
}

func (s *Store) Guest(sessionID string) (rules string, isGuest bool, err error) {
	err = s.db.QueryRow(`SELECT rules FROM swarm_guests WHERE session_id = ?`, sessionID).Scan(&rules)
	if errors.Is(err, sql.ErrNoRows) {
		return "", false, nil
	}
	return rules, err == nil, err
}
