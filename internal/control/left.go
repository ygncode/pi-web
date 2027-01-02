package control

import (
	"database/sql"
	"errors"
)

// LeftTableDDL: what works on by itself here because of another computer. It ends when
// that computer may not use this one any more.
const LeftTableDDL = `CREATE TABLE IF NOT EXISTS control_left (
	kind   TEXT NOT NULL,
	id     TEXT NOT NULL,
	caller TEXT NOT NULL,
	PRIMARY KEY (kind, id)
)`

// LeftKind is what a computer left here.
type LeftKind string

const (
	LeftSession  LeftKind = "session"  // it began the session, or its words or commands run there
	LeftSchedule LeftKind = "schedule" // it made or changed the schedule
)

type Left struct {
	Kind     LeftKind
	ID       string
	CallerID string
}

// Leave notes it. The last computer counts.
func (s *Store) Leave(left Left) error {
	_, err := s.db.Exec(`INSERT INTO control_left (kind, id, caller) VALUES (?, ?, ?)
		ON CONFLICT (kind, id) DO UPDATE SET caller = excluded.caller`, left.Kind, left.ID, left.CallerID)
	return err
}

// LeftBy is the id of the computer, "" for what is the user's own.
func (s *Store) LeftBy(kind LeftKind, id string) (callerID string, err error) {
	err = s.db.QueryRow(`SELECT caller FROM control_left WHERE kind = ? AND id = ?`, kind, id).Scan(&callerID)
	if errors.Is(err, sql.ErrNoRows) {
		err = nil
	}
	return callerID, err
}

func (s *Store) AllLeft() ([]Left, error) {
	rows, err := s.db.Query(`SELECT kind, id, caller FROM control_left`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var all []Left
	for rows.Next() {
		var left Left
		if err := rows.Scan(&left.Kind, &left.ID, &left.CallerID); err != nil {
			return nil, err
		}
		all = append(all, left)
	}
	return all, rows.Err()
}

// TakeOver makes it the user's own.
func (s *Store) TakeOver(kind LeftKind, id string) error {
	_, err := s.db.Exec(`DELETE FROM control_left WHERE kind = ? AND id = ?`, kind, id)
	return err
}
