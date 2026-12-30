package chatqueue

import (
	"database/sql"
	"errors"
	"fmt"

	"pi-web/internal/chat"
)

// SentTableDDL creates the table that marks the items pi-web has given to pi, or is
// about to. They are copies: not listed and never sent, until pi has written the message
// to the session (Remove) or cannot any more (HoldStopped, StopSent). offset is the size
// of the session file when the message was sent.
const SentTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_sent (
	session_id TEXT NOT NULL,
	position   INTEGER NOT NULL,
	offset     INTEGER NOT NULL,
	PRIMARY KEY (session_id, position)
)`

// Only for queries that name chat_queue_items q.
const notSent = ` NOT EXISTS (SELECT 1 FROM chat_queue_sent c
	WHERE c.session_id = q.session_id AND c.position = q.position)`

type Copy struct {
	Position int64
	Message  string
	Offset   int64
}

// AddSent keeps a copy of a message that is about to go to pi.
func (s *Store) AddSent(sessionID string, request chat.Request, offset int64) (position int64, err error) {
	if sessionID == "" {
		return 0, errors.New("sessionID is required")
	}
	tx, err := s.db.Begin()
	if err != nil {
		return 0, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	item, err := s.insert(tx, sessionID, request.Message, request.Message, request.Images)
	if err != nil {
		return 0, err
	}
	if err := markSent(tx, sessionID, item.Position, offset); err != nil {
		return 0, err
	}
	return item.Position, tx.Commit()
}

func markSent(tx *sql.Tx, sessionID string, position, offset int64) error {
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_sent (session_id, position, offset) VALUES (?, ?, ?)`, sessionID, position, offset,
	); err != nil {
		return fmt.Errorf("mark as sent: %w", err)
	}
	return nil
}

// SendHead makes the lowest-position queued item a copy, and returns it for sending.
func (s *Store) SendHead(sessionID string, offset int64) (Item, bool, error) {
	return s.read(sessionID, headOfQueue, func(tx *sql.Tx, item Item) error {
		return markSent(tx, sessionID, item.Position, offset)
	}, sessionID)
}

// Requeue makes a copy an ordinary queued message again, at its old place.
func (s *Store) Requeue(sessionID string, position int64) error {
	_, err := s.db.Exec(`DELETE FROM chat_queue_sent WHERE session_id = ? AND position = ?`, sessionID, position)
	return err
}

// MoveSent makes the copies with this text look for their message only after offset:
// the entry before it belongs to another copy.
func (s *Store) MoveSent(sessionID, message string, offset int64) error {
	_, err := s.db.Exec(`UPDATE chat_queue_sent SET offset = MAX(offset, ?) WHERE session_id = ? AND position IN
		(SELECT position FROM chat_queue_items WHERE session_id = ? AND message = ?)`, offset, sessionID, sessionID, message)
	return err
}

// StopSent shows a copy as stopped. unsure: pi may have used the message.
func (s *Store) StopSent(sessionID string, position int64, unsure bool) error {
	tx, err := s.db.Begin()
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	if _, err := stopSent(tx, sessionID, position, unsure); err != nil {
		return err
	}
	return tx.Commit()
}

// Nothing happens to an item that is no copy any more.
func stopSent(tx *sql.Tx, sessionID string, position int64, unsure bool) (wasCopy bool, err error) {
	result, err := tx.Exec(`DELETE FROM chat_queue_sent WHERE session_id = ? AND position = ?`, sessionID, position)
	if err != nil {
		return false, fmt.Errorf("delete sent mark: %w", err)
	}
	if n, err := result.RowsAffected(); err != nil || n == 0 {
		return false, err
	}
	return true, markStopped(tx, sessionID, position, unsure)
}

func markStopped(tx *sql.Tx, sessionID string, position int64, unsure bool) error {
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_stopped (session_id, position) VALUES (?, ?)`, sessionID, position,
	); err != nil {
		return fmt.Errorf("mark as stopped: %w", err)
	}
	if !unsure {
		return nil
	}
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_unsure (session_id, position) VALUES (?, ?)`, sessionID, position,
	); err != nil {
		return fmt.Errorf("mark as unsure: %w", err)
	}
	return nil
}

// Sent lists the copies of a session, oldest first.
func (s *Store) Sent(sessionID string) ([]Copy, error) {
	rows, err := s.db.Query(`SELECT c.position, q.message, c.offset
		FROM chat_queue_sent c JOIN chat_queue_items q ON q.session_id = c.session_id AND q.position = c.position
		WHERE c.session_id = ? ORDER BY c.position`, sessionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var copies []Copy
	for rows.Next() {
		var c Copy
		if err := rows.Scan(&c.Position, &c.Message, &c.Offset); err != nil {
			return nil, err
		}
		copies = append(copies, c)
	}
	return copies, rows.Err()
}

func (s *Store) SessionsWithSent() ([]string, error) {
	rows, err := s.db.Query(`SELECT DISTINCT session_id FROM chat_queue_sent`)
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
