package chatqueue

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"slices"

	"pi-web/internal/chat"
)

// SentTableDDL creates the table that marks the items pi-web has given to pi, or is
// about to. They are copies: not listed and never sent, until pi has written the message
// to the session (Remove) or cannot any more (HoldStopped, StopSent). offset is the size
// of the session file when the message was sent. owner is the pi-web that sent it: no other
// one may settle the copy before that has ended (ownerlock).
const SentTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_sent (
	session_id TEXT NOT NULL,
	position   INTEGER NOT NULL,
	offset     INTEGER NOT NULL,
	owner      TEXT NOT NULL,
	PRIMARY KEY (session_id, position)
)`

// Only for queries that name chat_queue_items q.
const notSent = ` NOT` + isSent

const isSent = ` EXISTS (SELECT 1 FROM chat_queue_sent c
	WHERE c.session_id = q.session_id AND c.position = q.position)`

// Copies of another pi-web are listed, with the warning, and the user can take them.
const notSentByUs = ` NOT EXISTS (SELECT 1 FROM chat_queue_sent c
	WHERE c.session_id = q.session_id AND c.position = q.position AND c.owner IN` + ours + `)`

// ours takes ourOwners.
const ours = ` (SELECT value FROM json_each(?))`

// SourceTableDDL creates the table with chat.Request.Source of an item. An item without
// a row is from a pi-web that did not know it.
const SourceTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_source (
	session_id TEXT NOT NULL,
	position   INTEGER NOT NULL,
	source     TEXT NOT NULL,
	PRIMARY KEY (session_id, position)
)`

// HoldOwner counts an owner as ours: a pi that a keeper holds for this pi-web has a lock of
// its own. Until ReleaseOwner only its worker settles its copies.
func (s *Store) HoldOwner(id string) {
	s.ownersMu.Lock()
	defer s.ownersMu.Unlock()
	if s.piOwners == nil {
		s.piOwners = map[string]bool{}
	}
	s.piOwners[id] = true
}

func (s *Store) ReleaseOwner(id string) {
	s.ownersMu.Lock()
	defer s.ownersMu.Unlock()
	delete(s.piOwners, id)
}

func (s *Store) ourOwners() string {
	s.ownersMu.Lock()
	defer s.ownersMu.Unlock()
	owners := []string{s.Owner}
	for id := range s.piOwners {
		owners = append(owners, id)
	}
	list, _ := json.Marshal(owners)
	return string(list)
}

// GiveSent makes a copy the one of the pi that is about to get the message.
func (s *Store) GiveSent(sessionID string, position int64, owner string) error {
	s.HoldOwner(owner)
	_, err := s.db.Exec(`UPDATE chat_queue_sent SET owner = ? WHERE session_id = ? AND position = ?`, owner, sessionID, position)
	return err
}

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
	item, err := s.insert(tx, sessionID, request.Message, request.Message, request.Images, request.Source)
	if err != nil {
		return 0, err
	}
	if err := s.markSent(tx, sessionID, item.Position, offset); err != nil {
		return 0, err
	}
	return item.Position, tx.Commit()
}

func (s *Store) markSent(tx *sql.Tx, sessionID string, position, offset int64) error {
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_sent (session_id, position, offset, owner) VALUES (?, ?, ?, ?)`, sessionID, position, offset, s.Owner,
	); err != nil {
		return fmt.Errorf("mark as sent: %w", err)
	}
	return nil
}

// SendHead makes the first queued item that may go a copy, and returns it for sending. One
// that may not go holds up none after it. may is asked before anything is locked.
func (s *Store) SendHead(sessionID string, offset int64, may func(source string) bool) (Item, bool, error) {
	rows, err := s.db.Query(`SELECT q.position, COALESCE(o.source, '') FROM chat_queue_items q
		LEFT JOIN chat_queue_source o ON o.session_id = q.session_id AND o.position = q.position
		WHERE q.session_id = ? AND NOT EXISTS (SELECT 1 FROM chat_queue_stopped t
			WHERE t.session_id = q.session_id AND t.position = q.position) AND`+notSent+`
		ORDER BY q.position`, sessionID)
	if err != nil {
		return Item{}, false, fmt.Errorf("list queue: %w", err)
	}
	defer rows.Close()
	type waiting struct {
		position int64
		source   string
	}
	var all []waiting
	for rows.Next() {
		var each waiting
		if err := rows.Scan(&each.position, &each.source); err != nil {
			return Item{}, false, fmt.Errorf("list queue: %w", err)
		}
		all = append(all, each)
	}
	if err := rows.Err(); err != nil {
		return Item{}, false, fmt.Errorf("list queue: %w", err)
	}
	rows.Close()
	first := slices.IndexFunc(all, func(each waiting) bool { return may(each.source) })
	if first < 0 {
		return Item{}, false, nil
	}
	return s.read(sessionID, itemInQueue, func(tx *sql.Tx, item Item) error {
		return s.markSent(tx, sessionID, item.Position, offset)
	}, sessionID, all[first].position)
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

// Sent lists the copies one owner has in a session, oldest first.
func (s *Store) Sent(sessionID, owner string) ([]Copy, error) {
	rows, err := s.db.Query(`SELECT c.position, q.message, c.offset
		FROM chat_queue_sent c JOIN chat_queue_items q ON q.session_id = c.session_id AND q.position = c.position
		WHERE c.session_id = ? AND c.owner = ? ORDER BY c.position`, sessionID, owner)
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

// OtherOwners lists the sessions in which other owners have copies.
func (s *Store) OtherOwners() (map[string][]string, error) {
	rows, err := s.db.Query(`SELECT DISTINCT owner, session_id FROM chat_queue_sent WHERE owner NOT IN`+ours, s.ourOwners())
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	sessions := map[string][]string{}
	for rows.Next() {
		var owner, sessionID string
		if err := rows.Scan(&owner, &sessionID); err != nil {
			return nil, err
		}
		sessions[owner] = append(sessions[owner], sessionID)
	}
	return sessions, rows.Err()
}

// WaitingSources are the sources of all items that no pi has yet.
func (s *Store) WaitingSources() ([]string, error) {
	rows, err := s.db.Query(`SELECT DISTINCT o.source FROM chat_queue_source o
		JOIN chat_queue_items q ON q.session_id = o.session_id AND q.position = o.position WHERE` + notSent)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var sources []string
	for rows.Next() {
		var source string
		if err := rows.Scan(&source); err != nil {
			return nil, err
		}
		sources = append(sources, source)
	}
	return sources, rows.Err()
}

// RemoveFrom deletes the items of a source that no pi has yet, and returns their sessions.
func (s *Store) RemoveFrom(source string) (sessionIDs []string, err error) {
	tx, err := s.db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	rows, err := tx.Query(`SELECT q.session_id, q.position FROM chat_queue_source o
		JOIN chat_queue_items q ON q.session_id = o.session_id AND q.position = o.position
		WHERE o.source = ? AND`+notSent, source)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	type place struct {
		sessionID string
		position  int64
	}
	var places []place
	for rows.Next() {
		var at place
		if err := rows.Scan(&at.sessionID, &at.position); err != nil {
			return nil, err
		}
		places = append(places, at)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	rows.Close()
	for _, at := range places {
		if err := deleteItem(tx, at.sessionID, at.position); err != nil {
			return nil, err
		}
		sessionIDs = append(sessionIDs, at.sessionID)
	}
	return sessionIDs, tx.Commit()
}
