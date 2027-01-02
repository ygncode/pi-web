package swarms

import (
	"crypto/rand"
	"database/sql"
	"fmt"
	"time"
)

// AwayTableDDL has the sessions of a swarm that run on another machine. They are not in
// swarm_nodes: nothing of them is on this computer. parent_id is the node that started
// one. name is the last one that was seen, for when the machine is off.
const AwayTableDDL = `CREATE TABLE IF NOT EXISTS swarm_away (
	id         TEXT PRIMARY KEY,
	swarm_id   TEXT NOT NULL,
	parent_id  TEXT NOT NULL,
	level      INTEGER NOT NULL,
	machine    TEXT NOT NULL,
	session_id TEXT NOT NULL,
	name       TEXT NOT NULL DEFAULT '',
	created_at INTEGER NOT NULL
)`

// UnknownTime is how long a place stays taken when a machine did not say whether it
// created the session.
const UnknownTime = 10 * time.Minute

type Away struct {
	// SessionID is "" while nobody knows it.
	Machine, SessionID, Name string
	StartedBy                string
	Level                    int
	// Below is how many sessions it had started there itself at the last look.
	Below int
}

// AwayBelowTableDDL keeps Away.Below for when the machine is off.
const AwayBelowTableDDL = `CREATE TABLE IF NOT EXISTS swarm_away_below (
	machine    TEXT NOT NULL,
	session_id TEXT NOT NULL,
	count      INTEGER NOT NULL,
	PRIMARY KEY (machine, session_id)
)`

func (s *Store) NoteBelow(machine, sessionID string, count int) error {
	_, err := s.db.Exec(`INSERT INTO swarm_away_below (machine, session_id, count) VALUES (?, ?, ?)
		ON CONFLICT(machine, session_id) DO UPDATE SET count = excluded.count`, machine, sessionID, count)
	return err
}

func (s *Store) Away(swarmID string) ([]Away, error) {
	return s.away(`a.swarm_id = ? AND (a.session_id <> '' OR a.created_at > ?)`, swarmID, s.now().Add(-UnknownTime).Unix())
}

// AllAway are those of all swarms whose session is known.
func (s *Store) AllAway() ([]Away, error) { return s.away(`a.session_id <> ''`) }

// AwayStartedBy is the session here that started one there, "" without one.
func (s *Store) AwayStartedBy(machine, sessionID string) (string, error) {
	all, err := s.away(`a.machine = ? AND a.session_id = ?`, machine, sessionID)
	if err != nil || len(all) == 0 {
		return "", err
	}
	return all[0].StartedBy, nil
}

func (s *Store) away(where string, args ...any) ([]Away, error) {
	rows, err := s.db.Query(`SELECT a.machine, a.session_id, a.name, COALESCE(p.session_id, ''), a.level, COALESCE(b.count, 0)
		FROM swarm_away a LEFT JOIN swarm_nodes p ON p.id = a.parent_id
		LEFT JOIN swarm_away_below b ON b.machine = a.machine AND b.session_id = a.session_id
		WHERE `+where+` ORDER BY a.created_at, a.id`, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var all []Away
	for rows.Next() {
		var away Away
		if err := rows.Scan(&away.Machine, &away.SessionID, &away.Name, &away.StartedBy, &away.Level, &away.Below); err != nil {
			return nil, err
		}
		all = append(all, away)
	}
	return all, rows.Err()
}

func (s *Store) insertAway(tx *sql.Tx, swarmID, parentID string, level int, machine string) (string, error) {
	id := rand.Text()
	// One that can still be asked for is kept longer, but takes up no place, see Away.
	if _, err := tx.Exec(`DELETE FROM swarm_away WHERE session_id = '' AND created_at <= ?
		AND (created_at <= ? OR id NOT IN (SELECT id FROM swarm_unsure_starts))`,
		s.now().Add(-UnknownTime).Unix(), s.now().Add(-startsKept).Unix()); err != nil {
		return "", err
	}
	_, err := tx.Exec(`INSERT INTO swarm_away (id, swarm_id, parent_id, level, machine, session_id, created_at) VALUES (?, ?, ?, ?, ?, '', ?)`,
		id, swarmID, parentID, level, machine, s.now().Unix())
	if err != nil {
		return "", fmt.Errorf("add a session on another machine: %w", err)
	}
	return id, nil
}

// FillAway says which session a machine created for a reserved place.
func (s *Store) FillAway(id, sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_away SET session_id = ? WHERE id = ?`, sessionID, id)
	return err
}

// GiveBackAway is for a machine that surely created nothing.
func (s *Store) GiveBackAway(id string) error {
	_, err := s.db.Exec(`DELETE FROM swarm_away WHERE id = ? AND session_id = ''`, id)
	return err
}

func (s *Store) NameAway(machine, sessionID, name string) error {
	_, err := s.db.Exec(`UPDATE swarm_away SET name = ? WHERE machine = ? AND session_id = ?`, name, machine, sessionID)
	return err
}
