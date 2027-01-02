package swarms

import (
	"database/sql"
	"errors"
	"time"
)

// StartsTableDDL is for the machine where a session is started: what became of the number
// that the computer of its swarm gave to the start. session_id is "" while it is being
// created. is_closed: that computer has asked and got the answer that there is none, so
// none is made for this number any more.
const StartsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_starts (
	computer   TEXT NOT NULL,
	number     TEXT NOT NULL,
	session_id TEXT NOT NULL DEFAULT '',
	is_closed  INTEGER NOT NULL DEFAULT 0,
	created_at INTEGER NOT NULL,
	PRIMARY KEY (computer, number)
)`

// UnsureStartsTableDDL is for the computer of the lead: the places in swarm_away whose
// start got no clear answer. Only these may be asked for: one that is still on its way
// would be closed by the question.
const UnsureStartsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_unsure_starts (id TEXT PRIMARY KEY)`

// AwayCopiesTableDDL is for the computer of the lead: the places whose start makes a fork or
// a clone. It is kept until the session is known, also over a restart.
const AwayCopiesTableDDL = `CREATE TABLE IF NOT EXISTS swarm_away_copies (id TEXT PRIMARY KEY)`

const startsKept = 7 * 24 * time.Hour

type Start struct {
	SessionID string
	IsClosed  bool
}

// BeginStart takes the number. isNew is false when it was taken before.
func (s *Store) BeginStart(computer, number string) (start Start, isNew bool, err error) {
	if _, err := s.db.Exec(`DELETE FROM swarm_starts WHERE created_at < ?`, s.now().Add(-startsKept).Unix()); err != nil {
		return start, false, err
	}
	return s.takeNumber(computer, number, false)
}

// CloseStart says what became of the number, and that nothing will if it was not taken.
func (s *Store) CloseStart(computer, number string) (Start, error) {
	start, isNew, err := s.takeNumber(computer, number, true)
	if isNew {
		start.IsClosed = true
	}
	return start, err
}

func (s *Store) takeNumber(computer, number string, isClosed bool) (start Start, isNew bool, err error) {
	result, err := s.db.Exec(`INSERT INTO swarm_starts (computer, number, is_closed, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING`,
		computer, number, isClosed, s.now().Unix())
	if err != nil {
		return start, false, err
	}
	if count, err := result.RowsAffected(); err != nil || count > 0 {
		return start, err == nil, err
	}
	err = s.db.QueryRow(`SELECT session_id, is_closed FROM swarm_starts WHERE computer = ? AND number = ?`, computer, number).
		Scan(&start.SessionID, &start.IsClosed)
	return start, false, err
}

func (s *Store) FillStart(computer, number, sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_starts SET session_id = ? WHERE computer = ? AND number = ?`, sessionID, computer, number)
	return err
}

// DropStart is for a start that made nothing: the number can be used again.
func (s *Store) DropStart(computer, number string) error {
	_, err := s.db.Exec(`DELETE FROM swarm_starts WHERE computer = ? AND number = ? AND session_id = '' AND NOT is_closed`, computer, number)
	return err
}

// NoteCopy is called before the start is sent.
func (s *Store) NoteCopy(id string) error {
	if _, err := s.db.Exec(`DELETE FROM swarm_away_copies WHERE id NOT IN (SELECT id FROM swarm_away WHERE session_id = '')`); err != nil {
		return err
	}
	_, err := s.db.Exec(`INSERT INTO swarm_away_copies (id) VALUES (?) ON CONFLICT DO NOTHING`, id)
	return err
}

func (s *Store) IsCopy(id string) (isCopy bool, err error) {
	err = s.db.QueryRow(`SELECT EXISTS (SELECT 1 FROM swarm_away_copies WHERE id = ?)`, id).Scan(&isCopy)
	return isCopy, err
}

// CloseOpenStarts is for the start of pi-web: what was being created then will not be.
func (s *Store) CloseOpenStarts() error {
	_, err := s.db.Exec(`UPDATE swarm_starts SET is_closed = 1 WHERE session_id = ''`)
	return err
}

func (s *Store) NoteUnsureStart(id string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_unsure_starts (id) VALUES (?) ON CONFLICT DO NOTHING`, id)
	return err
}

// NoteAllUnsureStarts is for the start of pi-web: nothing is on its way then.
func (s *Store) NoteAllUnsureStarts() error {
	_, err := s.db.Exec(`INSERT INTO swarm_unsure_starts (id) SELECT id FROM swarm_away WHERE session_id = '' ON CONFLICT DO NOTHING`)
	return err
}

func (s *Store) SettleUnsureStart(id string) error {
	_, err := s.db.Exec(`DELETE FROM swarm_unsure_starts WHERE id = ?`, id)
	return err
}

// UnsureStarts are the places by machine. Those that are given up by now are forgotten.
func (s *Store) UnsureStarts() (map[string][]string, error) {
	if _, err := s.db.Exec(`DELETE FROM swarm_unsure_starts WHERE id NOT IN (SELECT id FROM swarm_away WHERE session_id = '')`); err != nil {
		return nil, err
	}
	rows, err := s.db.Query(`SELECT a.machine, a.id FROM swarm_unsure_starts u JOIN swarm_away a ON a.id = u.id`)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	unsure := map[string][]string{}
	for rows.Next() {
		var machine, id string
		if err := rows.Scan(&machine, &id); err != nil {
			return nil, err
		}
		unsure[machine] = append(unsure[machine], id)
	}
	return unsure, rows.Err()
}
