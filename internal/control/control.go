// Package control keeps what other computers of the account did on this one through the
// website: who, what and when, never the text. See docs/architecture/machine-control.md.
package control

import (
	"database/sql"
	"fmt"
	"sync"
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

// Kind is what a computer did.
type Kind string

const (
	Looked   Kind = "looked"   // lists of sessions, projects and models; how busy it is here; its own sessions
	Refused  Kind = "refused"  // something it may not do
	Asked    Kind = "asked"    // for work that waits for the user
	Declined Kind = "declined" // the user said no
	Began    Kind = "started"  // a session
	Messaged Kind = "message"  // to a session it started
	Stopped  Kind = "stopped"  // a session it started
)

// Caller is the computer that asks. ID is that of the website, for one connection of
// this computer: another website or account cannot speak for a caller of before.
type Caller struct {
	ID   string
	Name string
	// Grant is the permission it has now, see remote.ControlCaller. Not in the log.
	Grant string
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
	mu  sync.Mutex // one change of a job at a time
}

func NewStore(db *sql.DB, now func() time.Time) *Store { return &Store{db: db, now: now} }

// wipe takes a deleted text out of the file as well: PRAGMA secure_delete, which initDB
// sets, writes over it, and this empties the log that still has the old pages. A program
// that reads the database at this moment can hold it up until the next time.
func (s *Store) wipe() error {
	_, err := s.db.Exec(`PRAGMA wal_checkpoint(TRUNCATE)`)
	return err
}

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
