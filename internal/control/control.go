// Package control keeps what other computers of the account did on this one through the
// website: who, what and when, never the text. See docs/architecture/machine-control.md.
package control

import (
	"database/sql"
	"fmt"
	"time"
)

// maxLog is how many lines the log has at most for one computer and one kind; the oldest
// go first. So looking at much never pushes out what was started or changed.
const maxLog = 1000

// LogTableDDL: one line for what one computer did of one kind in one hour, so that
// asking again and again cannot push the rest out of the log.
const LogTableDDL = `CREATE TABLE IF NOT EXISTS control_log (
	caller     TEXT NOT NULL,
	kind       TEXT NOT NULL,
	session_id TEXT NOT NULL,
	hour       INTEGER NOT NULL,
	name       TEXT NOT NULL,
	count      INTEGER NOT NULL,
	last_at    INTEGER NOT NULL,
	PRIMARY KEY (caller, kind, session_id, hour)
)`

// UsersTableDDL says which computers wrote to a session, so that they hear when a run of
// it ends.
const UsersTableDDL = `CREATE TABLE IF NOT EXISTS control_users (
	session_id TEXT NOT NULL,
	caller     TEXT NOT NULL,
	last_at    INTEGER NOT NULL,
	PRIMARY KEY (session_id, caller)
)`

// Kind is what a computer did.
type Kind string

const (
	Looked    Kind = "looked"
	Began     Kind = "started" // a session
	Messaged  Kind = "message"
	Stopped   Kind = "stopped" // a run or a command
	Deleted   Kind = "deleted"
	Archived  Kind = "archived"  // sessions were archived, brought back or deleted: only the body says which
	Resumed   Kind = "resumed"   // a paused session: that computer says that its user did it
	Restarted Kind = "restarted" // pi-web
	Updated   Kind = "updated"   // an update of pi-web was started, see machines.SelfUpdatePath
	Scheduled Kind = "scheduled" // a schedule was made
	Refused   Kind = "refused"   // it is switched off here, or nothing another computer may ask
	Changed   Kind = "changed"   // anything else
)

// Caller is the computer that asks. ID is that of the website, for one connection of
// this computer: another website or account cannot speak for a caller of before.
type Caller struct {
	ID   string
	Name string
}

// Entry is one line of the log.
type Entry struct {
	Name      string `json:"name"`
	Kind      Kind   `json:"kind"`
	SessionID string `json:"sessionId,omitempty"`
	// ScheduleID instead, for Scheduled.
	ScheduleID string    `json:"scheduleId,omitempty"`
	Count      int       `json:"count"`
	LastAt     time.Time `json:"lastAt"`
}

type Store struct {
	db  *sql.DB
	now func() time.Time
}

func NewStore(db *sql.DB, now func() time.Time) *Store { return &Store{db: db, now: now} }

// Note adds to the log. id is that of the session, or of the schedule for Scheduled.
func (s *Store) Note(caller Caller, kind Kind, id string) error {
	return s.note(s.db, caller, kind, id)
}

// NoteMade gives a line of Note, written before the request was carried out, the id of
// what it has made.
func (s *Store) NoteMade(caller Caller, kind Kind, id string) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err := s.note(tx, caller, kind, id); err != nil {
		return err
	}
	const newest = `(SELECT MAX(hour) FROM control_log WHERE caller = ? AND kind = ? AND session_id = '')`
	if _, err := tx.Exec(`UPDATE control_log SET count = count - 1 WHERE caller = ? AND kind = ? AND session_id = '' AND hour = `+newest,
		caller.ID, kind, caller.ID, kind); err != nil {
		return err
	}
	if _, err := tx.Exec(`DELETE FROM control_log WHERE count < 1`); err != nil {
		return err
	}
	return tx.Commit()
}

type execer interface {
	Exec(query string, args ...any) (sql.Result, error)
}

func (s *Store) note(db execer, caller Caller, kind Kind, id string) error {
	now := s.now()
	if _, err := db.Exec(`INSERT INTO control_log (caller, kind, session_id, hour, name, count, last_at)
		VALUES (?, ?, ?, ?, ?, 1, ?)
		ON CONFLICT (caller, kind, session_id, hour) DO UPDATE SET
			name = excluded.name, count = count + 1, last_at = excluded.last_at`,
		caller.ID, kind, id, now.Unix()/3600, caller.Name, now.UnixMilli()); err != nil {
		return fmt.Errorf("write the log of other computers: %w", err)
	}
	_, err := db.Exec(`DELETE FROM control_log WHERE caller = ?1 AND kind = ?2 AND last_at <
		(SELECT last_at FROM control_log WHERE caller = ?1 AND kind = ?2 ORDER BY last_at DESC LIMIT 1 OFFSET ?3)`, caller.ID, kind, maxLog-1)
	return err
}

// Log returns the newest lines first, at most limit of each computer and kind.
func (s *Store) Log(limit int) ([]Entry, error) {
	rows, err := s.db.Query(`SELECT name, kind, session_id, count, last_at FROM (
			SELECT *, rowid AS id, ROW_NUMBER() OVER (PARTITION BY caller, kind ORDER BY last_at DESC, rowid DESC) AS place FROM control_log)
		WHERE place <= ? ORDER BY last_at DESC, id DESC`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	entries := []Entry{}
	for rows.Next() {
		var entry Entry
		var lastAt int64
		if err := rows.Scan(&entry.Name, &entry.Kind, &entry.SessionID, &entry.Count, &lastAt); err != nil {
			return nil, err
		}
		if entry.Kind == Scheduled {
			entry.SessionID, entry.ScheduleID = "", entry.SessionID
		}
		entry.LastAt = time.UnixMilli(lastAt).UTC()
		entries = append(entries, entry)
	}
	return entries, rows.Err()
}

// Uses notes that caller writes to the session.
func (s *Store) Uses(caller Caller, sessionID string) error {
	_, err := s.db.Exec(`INSERT INTO control_users (session_id, caller, last_at) VALUES (?, ?, ?)
		ON CONFLICT (session_id, caller) DO UPDATE SET last_at = excluded.last_at`, sessionID, caller.ID, s.now().UnixMilli())
	return err
}

// Users are the ids of the computers that wrote to the session.
func (s *Store) Users(sessionID string) ([]string, error) {
	return s.callers(`SELECT caller FROM control_users WHERE session_id = ?`, sessionID)
}

// RecentUsers are the ids of the computers that wrote to any session since then.
func (s *Store) RecentUsers(since time.Time) ([]string, error) {
	return s.callers(`SELECT DISTINCT caller FROM control_users WHERE last_at >= ?`, since.UnixMilli())
}

func (s *Store) callers(query string, arg any) ([]string, error) {
	rows, err := s.db.Query(query, arg)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var ids []string
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}
