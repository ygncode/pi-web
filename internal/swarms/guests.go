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

// GuestComputersTableDDL has the computer that leads the swarm of each guest. A guest from
// before this table has none.
const GuestComputersTableDDL = `CREATE TABLE IF NOT EXISTS swarm_guest_computers (
	session_id TEXT PRIMARY KEY,
	computer   TEXT NOT NULL
)`

func (s *Store) NoteGuestComputer(sessionID, computer string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_guest_computers (session_id, computer) VALUES (?, ?) ON CONFLICT DO NOTHING`, sessionID, computer)
	return err
}

// GuestComputer is "" when it is not known.
func (s *Store) GuestComputer(sessionID string) (computer string, err error) {
	err = s.db.QueryRow(`SELECT computer FROM swarm_guest_computers WHERE session_id = ?`, sessionID).Scan(&computer)
	if errors.Is(err, sql.ErrNoRows) {
		err = nil
	}
	return computer, err
}

// GuestComputers are all computers that lead a session here.
func (s *Store) GuestComputers() ([]string, error) {
	rows, err := s.db.Query(`SELECT DISTINCT computer FROM swarm_guest_computers ORDER BY computer`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var all []string
	for rows.Next() {
		var computer string
		if err := rows.Scan(&computer); err != nil {
			return nil, err
		}
		all = append(all, computer)
	}
	return all, rows.Err()
}

// GuestLevelsTableDDL has how many levels may be below a session whose lead is on another
// computer, and below those that it has started here. places is how many its swarm had left
// when it was started: it may start no more than that.
const GuestLevelsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_guest_levels (
	session_id TEXT PRIMARY KEY,
	levels     INTEGER NOT NULL,
	places     INTEGER NOT NULL
)`

func (s *Store) NoteGuestLevels(sessionID string, levels, places int) error {
	_, err := s.db.Exec(`INSERT INTO swarm_guest_levels (session_id, levels, places) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`,
		sessionID, min(max(levels, 0), MaxLevel), min(max(places, 0), MaxSessions-1))
	return err
}

// LevelsBelow is how many levels may be below a session.
func (s *Store) LevelsBelow(sessionID string) (levels int, err error) {
	err = s.db.QueryRow(`SELECT COALESCE((SELECT levels FROM swarm_guest_levels WHERE session_id = ?1),
		?2 - COALESCE((SELECT level FROM swarm_nodes WHERE session_id = ?1), 0))`, sessionID, MaxLevel).Scan(&levels)
	return levels, err
}
