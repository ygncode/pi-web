// Package control keeps what other computers of the account did on this one through the
// website: who, what and when, never the text. See docs/architecture/machine-control.md.
package control

import (
	"database/sql"
	"fmt"
	"time"
)

// maxLog is how many lines the log has at most; the oldest go first.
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
	Name      string    `json:"name"`
	Kind      Kind      `json:"kind"`
	SessionID string    `json:"sessionId,omitempty"`
	Count     int       `json:"count"`
	LastAt    time.Time `json:"lastAt"`
}

type Store struct {
	db  *sql.DB
	now func() time.Time
}

func NewStore(db *sql.DB, now func() time.Time) *Store { return &Store{db: db, now: now} }

// Note adds to the log.
func (s *Store) Note(caller Caller, kind Kind, sessionID string) error {
	now := s.now()
	if _, err := s.db.Exec(`INSERT INTO control_log (caller, kind, session_id, hour, name, count, last_at)
		VALUES (?, ?, ?, ?, ?, 1, ?)
		ON CONFLICT (caller, kind, session_id, hour) DO UPDATE SET
			name = excluded.name, count = count + 1, last_at = excluded.last_at`,
		caller.ID, kind, sessionID, now.Unix()/3600, caller.Name, now.UnixMilli()); err != nil {
		return fmt.Errorf("write the log of other computers: %w", err)
	}
	_, err := s.db.Exec(`DELETE FROM control_log WHERE last_at <
		(SELECT last_at FROM control_log ORDER BY last_at DESC LIMIT 1 OFFSET ?)`, maxLog-1)
	return err
}

// Log returns the newest lines first.
func (s *Store) Log(limit int) ([]Entry, error) {
	rows, err := s.db.Query(`SELECT name, kind, session_id, count, last_at FROM control_log
		ORDER BY last_at DESC, rowid DESC LIMIT ?`, limit)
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
