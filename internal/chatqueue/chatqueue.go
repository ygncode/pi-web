// Package chatqueue is the SQLite-backed store for per-session chat message
// queues. The queue lets a user line up follow-up prompts that the worker
// drains autonomously when it becomes idle, even across browser refreshes
// (and, with the drainer running, across browser closes).
//
// Two tables back the feature:
//
//   - chat_queue_items: append-only list of pending messages, ordered by
//     position within a session.
//   - chat_queue_images: image attachments of a queued item, ordered by idx.
//     Kept in a separate table so databases created before image support
//     need no ALTER; rows always live and die with their item.
//   - chat_queue_state: per-session settings (currently just `paused`).
//
// Steers are intentionally not modelled here: they belong to a specific
// in-flight run on the browser and have no meaning after the page goes away.
package chatqueue

import (
	"database/sql"
	"errors"
	"fmt"
	"sync"
	"time"

	"pi-web/internal/chat"
)

// DefaultMaxQueuedImageBytes caps the stored (base64) image data queued per
// session, so a queue can't grow the database without bound. 64 MiB of
// base64 is ~48 MiB of raw image bytes: room for a few max-size messages.
const DefaultMaxQueuedImageBytes int64 = 64 << 20

var ErrEmptyItem = errors.New("message or image required")
var ErrQueuedImagesTooLarge = errors.New("queued images for this session exceed the size limit")

// ItemsTableDDL creates the queue items table. Registered in server.initDB.
const ItemsTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_items (
	session_id   TEXT NOT NULL,
	position     INTEGER NOT NULL,
	message      TEXT NOT NULL,
	display_text TEXT NOT NULL,
	created_at   DATETIME NOT NULL,
	PRIMARY KEY (session_id, position)
)`

// ItemsSessionIndexDDL speeds up the List + drainer scans.
const ItemsSessionIndexDDL = `CREATE INDEX IF NOT EXISTS chat_queue_items_session_idx
	ON chat_queue_items(session_id, position)`

// ImagesTableDDL creates the per-item image table. Registered in server.initDB
// after the items table.
const ImagesTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_images (
	session_id TEXT NOT NULL,
	position   INTEGER NOT NULL,
	idx        INTEGER NOT NULL,
	mime_type  TEXT NOT NULL,
	data       TEXT NOT NULL,
	PRIMARY KEY (session_id, position, idx)
)`

// StoppedTableDDL creates the table that marks the items of HoldStopped.
const StoppedTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_stopped (
	session_id TEXT NOT NULL,
	position   INTEGER NOT NULL,
	PRIMARY KEY (session_id, position)
)`

// UnsureTableDDL creates the table that marks the items of HoldUnsure.
const UnsureTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_unsure (
	session_id TEXT NOT NULL,
	position   INTEGER NOT NULL,
	PRIMARY KEY (session_id, position)
)`

// StateTableDDL creates the per-session settings table. `next_position` holds
// the next monotonic position for this session: positions are never reused even
// after an item is removed, so any client-side identifier stays stable.
const StateTableDDL = `CREATE TABLE IF NOT EXISTS chat_queue_state (
	session_id    TEXT PRIMARY KEY,
	paused        INTEGER NOT NULL DEFAULT 0,
	next_position INTEGER NOT NULL DEFAULT 1,
	updated_at    DATETIME NOT NULL
)`

// Item is a single queued message in the order the user added it.
type Item struct {
	SessionID   string    `json:"sessionId"`
	Position    int64     `json:"position"`
	Message     string    `json:"message"`
	DisplayText string    `json:"displayText"`
	ImageCount  int       `json:"imageCount"`
	CreatedAt   time.Time `json:"createdAt"`
	// Stopped: a stop took it back from pi, see HoldStopped. Only in listings.
	Stopped bool `json:"stopped,omitempty"`
	// Unsure: stopped, but pi may still have it, see HoldUnsure. Only in listings.
	Unsure bool `json:"unsure,omitempty"`
	// Images is filled only when an item is taken off the queue (PopHead /
	// Take); listings carry just ImageCount so image data never rides along.
	Images []chat.Image `json:"-"`
	// Source is chat.Request.Source, filled in like Images.
	Source string `json:"-"`
}

// Snapshot is the full state returned to the browser: the ordered items plus
// the paused flag.
type Snapshot struct {
	Items  []Item `json:"items"`
	Paused bool   `json:"paused"`
	// Waiting are the messages pi holds for the current response. Not from the store.
	Waiting []string `json:"waiting,omitempty"`
}

// Store is a thin SQLite-backed repository for queues and paused state. The
// schema must already be created (see ItemsTableDDL / StateTableDDL,
// registered in server.initDB).
type Store struct {
	// Owner marks the copies this pi-web makes, see SentTableDDL.
	Owner               string
	db                  *sql.DB
	Now                 func() time.Time
	MaxQueuedImageBytes int64

	ownersMu sync.Mutex
	piOwners map[string]bool // see HoldOwner
}

func NewStore(db *sql.DB) *Store {
	return &Store{db: db, Now: time.Now, MaxQueuedImageBytes: DefaultMaxQueuedImageBytes}
}

func (s *Store) now() time.Time {
	if s.Now != nil {
		return s.Now()
	}
	return time.Now()
}

// List returns the snapshot for a session: items in queue order plus the
// paused flag. An unknown session yields an empty snapshot (paused=false), not
// an error.
func (s *Store) List(sessionID string) (Snapshot, error) {
	if sessionID == "" {
		return Snapshot{}, errors.New("sessionID is required")
	}
	rows, err := s.db.Query(
		`SELECT q.position, q.message, q.display_text, q.created_at,
		        (SELECT COUNT(*) FROM chat_queue_images i
		         WHERE i.session_id = q.session_id AND i.position = q.position),
		        `+isSent+` OR EXISTS (SELECT 1 FROM chat_queue_stopped t
		                WHERE t.session_id = q.session_id AND t.position = q.position),
		        `+isSent+` OR EXISTS (SELECT 1 FROM chat_queue_unsure u
		                WHERE u.session_id = q.session_id AND u.position = q.position)
		 FROM chat_queue_items q WHERE q.session_id = ? AND`+notSentByUs+` ORDER BY q.position ASC`,
		sessionID, s.ourOwners(),
	)
	if err != nil {
		return Snapshot{}, fmt.Errorf("query items: %w", err)
	}
	defer rows.Close()
	var items []Item
	for rows.Next() {
		var item Item
		item.SessionID = sessionID
		if err := rows.Scan(&item.Position, &item.Message, &item.DisplayText, &item.CreatedAt, &item.ImageCount, &item.Stopped, &item.Unsure); err != nil {
			return Snapshot{}, fmt.Errorf("scan item: %w", err)
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return Snapshot{}, fmt.Errorf("iterate items: %w", err)
	}
	paused, err := s.isPaused(sessionID)
	if err != nil {
		return Snapshot{}, err
	}
	return Snapshot{Items: items, Paused: paused}, nil
}

// IsPaused returns whether autonomous draining is paused for the session.
// Unknown sessions are reported as not paused.
func (s *Store) IsPaused(sessionID string) (bool, error) {
	return s.isPaused(sessionID)
}

func (s *Store) isPaused(sessionID string) (bool, error) {
	var paused int
	err := s.db.QueryRow(
		`SELECT paused FROM chat_queue_state WHERE session_id = ?`, sessionID,
	).Scan(&paused)
	if err == sql.ErrNoRows {
		return false, nil
	}
	if err != nil {
		return false, fmt.Errorf("query paused: %w", err)
	}
	return paused != 0, nil
}

// Add appends an item to the session's queue and returns the new row. The
// position is the previous max+1 (or 1 if the queue was empty); positions are
// monotonic per session, never reused. The message may be empty when images
// are attached (the same rule as chat.ParseRequest). Images are stored in
// order; ErrQueuedImagesTooLarge is returned when they would push the
// session's queued image data past MaxQueuedImageBytes.
func (s *Store) Add(sessionID, message, displayText string, images []chat.Image, source string) (Item, error) {
	if sessionID == "" {
		return Item{}, errors.New("sessionID is required")
	}
	if message == "" && len(images) == 0 {
		return Item{}, ErrEmptyItem
	}
	tx, err := s.db.Begin()
	if err != nil {
		return Item{}, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	if len(images) > 0 {
		var newBytes int64
		for _, img := range images {
			newBytes += int64(len(img.Data))
		}
		var queuedBytes int64
		if err := tx.QueryRow(
			`SELECT COALESCE(SUM(LENGTH(data)), 0) FROM chat_queue_images q WHERE session_id = ? AND`+notSent, sessionID,
		).Scan(&queuedBytes); err != nil {
			return Item{}, fmt.Errorf("sum queued images: %w", err)
		}
		if queuedBytes+newBytes > s.MaxQueuedImageBytes {
			return Item{}, ErrQueuedImagesTooLarge
		}
	}
	item, err := s.insert(tx, sessionID, message, displayText, images, source)
	if err != nil {
		return Item{}, err
	}
	if err := tx.Commit(); err != nil {
		return Item{}, fmt.Errorf("commit: %w", err)
	}
	return item, nil
}

func (s *Store) insert(tx *sql.Tx, sessionID, message, displayText string, images []chat.Image, source string) (Item, error) {
	if displayText == "" {
		displayText = message
	}
	now := s.now().UTC()
	// Take the next position from chat_queue_state.next_position and bump it,
	// so positions are monotonic per session even across removals — that keeps
	// position usable as a stable identifier on the client.
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_state (session_id, paused, next_position, updated_at)
		 VALUES (?, 0, 1, ?)
		 ON CONFLICT(session_id) DO NOTHING`,
		sessionID, now,
	); err != nil {
		return Item{}, fmt.Errorf("ensure state: %w", err)
	}
	var next int64
	if err := tx.QueryRow(
		`SELECT next_position FROM chat_queue_state WHERE session_id = ?`, sessionID,
	).Scan(&next); err != nil {
		return Item{}, fmt.Errorf("read next position: %w", err)
	}
	if _, err := tx.Exec(
		`UPDATE chat_queue_state SET next_position = next_position + 1, updated_at = ? WHERE session_id = ?`,
		now, sessionID,
	); err != nil {
		return Item{}, fmt.Errorf("bump next position: %w", err)
	}
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_items (session_id, position, message, display_text, created_at)
		 VALUES (?, ?, ?, ?, ?)`,
		sessionID, next, message, displayText, now,
	); err != nil {
		return Item{}, fmt.Errorf("insert item: %w", err)
	}
	for idx, img := range images {
		if _, err := tx.Exec(
			`INSERT INTO chat_queue_images (session_id, position, idx, mime_type, data)
			 VALUES (?, ?, ?, ?, ?)`,
			sessionID, next, idx, img.MimeType, img.Data,
		); err != nil {
			return Item{}, fmt.Errorf("insert image: %w", err)
		}
	}
	if source != "" {
		if err := insertSource(tx, sessionID, next, source); err != nil {
			return Item{}, err
		}
	}
	return Item{
		SessionID:   sessionID,
		Position:    next,
		Message:     message,
		DisplayText: displayText,
		ImageCount:  len(images),
		CreatedAt:   now,
	}, nil
}

// Remove deletes a single item (and its images) by (sessionID, position).
// Returns nil if the row didn't exist — idempotent so the UI can
// fire-and-forget without racing.
func (s *Store) Remove(sessionID string, position int64) error {
	if sessionID == "" {
		return errors.New("sessionID is required")
	}
	tx, err := s.db.Begin()
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	if err := deleteItem(tx, sessionID, position); err != nil {
		return err
	}
	return tx.Commit()
}

// RemoveFrom deletes the messages that wait for pi, in every session, whose source begins
// with prefix, but not those of the source keep. It returns the session of each.
func (s *Store) RemoveFrom(prefix, keep string) (sessionIDs []string, err error) {
	tx, err := s.db.Begin()
	if err != nil {
		return nil, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	rows, err := tx.Query(`SELECT q.session_id, q.position FROM chat_queue_items q
		JOIN chat_queue_source f ON f.session_id = q.session_id AND f.position = q.position
		WHERE substr(f.source, 1, length(?1)) = ?1 AND f.source <> ?2 AND`+notSent, prefix, keep)
	if err != nil {
		return nil, fmt.Errorf("query items: %w", err)
	}
	var positions []int64
	for rows.Next() {
		var sessionID string
		var position int64
		if err := rows.Scan(&sessionID, &position); err != nil {
			rows.Close()
			return nil, fmt.Errorf("scan item: %w", err)
		}
		sessionIDs, positions = append(sessionIDs, sessionID), append(positions, position)
	}
	if err := errors.Join(rows.Err(), rows.Close()); err != nil {
		return nil, fmt.Errorf("iterate items: %w", err)
	}
	for i, position := range positions {
		if err := deleteItem(tx, sessionIDs[i], position); err != nil {
			return nil, err
		}
	}
	return sessionIDs, tx.Commit()
}

func deleteItem(tx *sql.Tx, sessionID string, position int64) error {
	if _, err := tx.Exec(
		`DELETE FROM chat_queue_images WHERE session_id = ? AND position = ?`,
		sessionID, position,
	); err != nil {
		return fmt.Errorf("delete images: %w", err)
	}
	if _, err := tx.Exec(
		`DELETE FROM chat_queue_items WHERE session_id = ? AND position = ?`,
		sessionID, position,
	); err != nil {
		return fmt.Errorf("delete item: %w", err)
	}
	if _, err := tx.Exec(
		`DELETE FROM chat_queue_stopped WHERE session_id = ? AND position = ?`,
		sessionID, position,
	); err != nil {
		return fmt.Errorf("delete stopped mark: %w", err)
	}
	if _, err := tx.Exec(
		`DELETE FROM chat_queue_unsure WHERE session_id = ? AND position = ?`,
		sessionID, position,
	); err != nil {
		return fmt.Errorf("delete unsure mark: %w", err)
	}
	if _, err := tx.Exec(
		`DELETE FROM chat_queue_sent WHERE session_id = ? AND position = ?`,
		sessionID, position,
	); err != nil {
		return fmt.Errorf("delete sent mark: %w", err)
	}
	if _, err := tx.Exec(
		`DELETE FROM chat_queue_source WHERE session_id = ? AND position = ?`,
		sessionID, position,
	); err != nil {
		return fmt.Errorf("delete source: %w", err)
	}
	return nil
}

func insertSource(tx *sql.Tx, sessionID string, position int64, source string) error {
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_source (session_id, position, source) VALUES (?, ?, ?)`, sessionID, position, source,
	); err != nil {
		return fmt.Errorf("insert source: %w", err)
	}
	return nil
}

const headOfQueue = `SELECT position, message, display_text, created_at
	 FROM chat_queue_items q WHERE session_id = ? AND NOT EXISTS (SELECT 1 FROM chat_queue_stopped t
	                 WHERE t.session_id = q.session_id AND t.position = q.position) AND` + notSent + `
	 ORDER BY position ASC LIMIT 1`

// PopHead removes and returns the lowest-position item for a session, images
// included, in one transaction. Returns (Item{}, false, nil) if the queue is
// empty.
func (s *Store) PopHead(sessionID string) (Item, bool, error) {
	return s.take(sessionID, headOfQueue, sessionID)
}

// Take removes and returns one item by position, images included, in one
// transaction. Returns (Item{}, false, nil) if it no longer exists (e.g. the
// drainer dispatched it first). Backs the panel's send-now and edit actions.
func (s *Store) Take(sessionID string, position int64) (Item, bool, error) {
	return s.take(sessionID, `SELECT position, message, display_text, created_at
		 FROM chat_queue_items q WHERE session_id = ? AND position = ? AND`+notSentByUs, sessionID, position, s.ourOwners())
}

func (s *Store) take(sessionID, selectItem string, args ...any) (Item, bool, error) {
	return s.read(sessionID, selectItem, func(tx *sql.Tx, item Item) error {
		return deleteItem(tx, sessionID, item.Position)
	}, args...)
}

// read returns one item with its images, and does the rest in the same transaction.
func (s *Store) read(sessionID, selectItem string, finish func(*sql.Tx, Item) error, args ...any) (Item, bool, error) {
	if sessionID == "" {
		return Item{}, false, errors.New("sessionID is required")
	}
	tx, err := s.db.Begin()
	if err != nil {
		return Item{}, false, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	item := Item{SessionID: sessionID}
	if err := tx.QueryRow(selectItem, args...).Scan(&item.Position, &item.Message, &item.DisplayText, &item.CreatedAt); err != nil {
		if err == sql.ErrNoRows {
			return Item{}, false, nil
		}
		return Item{}, false, fmt.Errorf("query item: %w", err)
	}
	rows, err := tx.Query(
		`SELECT mime_type, data FROM chat_queue_images
		 WHERE session_id = ? AND position = ? ORDER BY idx ASC`,
		sessionID, item.Position,
	)
	if err != nil {
		return Item{}, false, fmt.Errorf("query images: %w", err)
	}
	for rows.Next() {
		img := chat.Image{Type: "image"}
		if err := rows.Scan(&img.MimeType, &img.Data); err != nil {
			rows.Close()
			return Item{}, false, fmt.Errorf("scan image: %w", err)
		}
		item.Images = append(item.Images, img)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return Item{}, false, fmt.Errorf("iterate images: %w", err)
	}
	if err := rows.Close(); err != nil {
		return Item{}, false, fmt.Errorf("close images: %w", err)
	}
	item.ImageCount = len(item.Images)
	err = tx.QueryRow(`SELECT source FROM chat_queue_source WHERE session_id = ? AND position = ?`, sessionID, item.Position).Scan(&item.Source)
	if err != nil && err != sql.ErrNoRows {
		return Item{}, false, fmt.Errorf("query source: %w", err)
	}
	if err := finish(tx, item); err != nil {
		return Item{}, false, err
	}
	if err := tx.Commit(); err != nil {
		return Item{}, false, fmt.Errorf("commit: %w", err)
	}
	return item, true, nil
}

// Restore puts back an item that was taken off the queue but could not be
// delivered, at its original position and with its images. Positions are
// never reused, so the item returns to its place in the order.
func (s *Store) Restore(item Item) error {
	if item.SessionID == "" {
		return errors.New("sessionID is required")
	}
	tx, err := s.db.Begin()
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	if _, err := tx.Exec(
		`INSERT INTO chat_queue_items (session_id, position, message, display_text, created_at)
		 VALUES (?, ?, ?, ?, ?)`,
		item.SessionID, item.Position, item.Message, item.DisplayText, item.CreatedAt,
	); err != nil {
		return fmt.Errorf("restore item: %w", err)
	}
	for idx, img := range item.Images {
		if _, err := tx.Exec(
			`INSERT INTO chat_queue_images (session_id, position, idx, mime_type, data)
			 VALUES (?, ?, ?, ?, ?)`,
			item.SessionID, item.Position, idx, img.MimeType, img.Data,
		); err != nil {
			return fmt.Errorf("restore image: %w", err)
		}
	}
	if item.Source != "" {
		if err := insertSource(tx, item.SessionID, item.Position, item.Source); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// HoldStopped keeps messages that a stop took back from pi, in case the browser
// never gets them. They are marked as stopped and never leave by themselves, because
// nobody asked to send them again: PopHead skips them. The size limit does not apply:
// nobody else has them.
func (s *Store) HoldStopped(sessionID string, requests []chat.Request) ([]Item, error) {
	return s.hold(sessionID, requests, false)
}

// HoldUnsure is HoldStopped for a message that pi may still have.
func (s *Store) HoldUnsure(sessionID string, request chat.Request) (Item, error) {
	items, err := s.hold(sessionID, []chat.Request{request}, true)
	if err != nil {
		return Item{}, err
	}
	return items[0], nil
}

// SettleUnsure says that pi does not have it any more.
func (s *Store) SettleUnsure(sessionID string, position int64) error {
	_, err := s.db.Exec(`DELETE FROM chat_queue_unsure WHERE session_id = ? AND position = ?`, sessionID, position)
	return err
}

func (s *Store) hold(sessionID string, requests []chat.Request, unsure bool) ([]Item, error) {
	if sessionID == "" {
		return nil, errors.New("sessionID is required")
	}
	tx, err := s.db.Begin()
	if err != nil {
		return nil, fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	items := make([]Item, 0, len(requests))
	for _, request := range requests {
		item := Item{SessionID: sessionID, Position: request.CopyID, Message: request.Message, DisplayText: request.Message, ImageCount: len(request.Images)}
		wasCopy, err := stopSent(tx, sessionID, request.CopyID, unsure)
		if err == nil && !wasCopy {
			if item, err = s.insert(tx, sessionID, request.Message, request.Message, request.Images, request.Source); err == nil {
				err = markStopped(tx, sessionID, item.Position, unsure)
			}
		}
		if err != nil {
			return nil, err
		}
		item.Stopped, item.Unsure = true, unsure
		items = append(items, item)
	}
	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("commit: %w", err)
	}
	return items, nil
}

// SetPaused writes the per-session paused flag. paused=false with no items
// effectively clears any saved state, but we keep the row anyway for simplicity.
func (s *Store) SetPaused(sessionID string, paused bool) error {
	if sessionID == "" {
		return errors.New("sessionID is required")
	}
	val := 0
	if paused {
		val = 1
	}
	_, err := s.db.Exec(
		`INSERT INTO chat_queue_state (session_id, paused, next_position, updated_at)
		 VALUES (?, ?, 1, ?)
		 ON CONFLICT(session_id) DO UPDATE SET paused=excluded.paused, updated_at=excluded.updated_at`,
		sessionID, val, s.now().UTC(),
	)
	if err != nil {
		return fmt.Errorf("upsert paused: %w", err)
	}
	return nil
}

// SessionsWithItems lists session ids that have at least one queued item AND
// are not paused — the set the autonomous drainer needs to wake up.
func (s *Store) SessionsWithItems() ([]string, error) {
	rows, err := s.db.Query(
		`SELECT DISTINCT q.session_id
		 FROM chat_queue_items q
		 LEFT JOIN chat_queue_state st ON st.session_id = q.session_id
		 WHERE COALESCE(st.paused, 0) = 0 AND NOT EXISTS (SELECT 1 FROM chat_queue_stopped t
		                 WHERE t.session_id = q.session_id AND t.position = q.position) AND` + notSent,
	)
	if err != nil {
		return nil, fmt.Errorf("query sessions: %w", err)
	}
	defer rows.Close()
	var ids []string
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, fmt.Errorf("scan session id: %w", err)
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

// Clear drops everything for a session. Called when the session is deleted.
func (s *Store) Clear(sessionID string) error {
	if sessionID == "" {
		return errors.New("sessionID is required")
	}
	tx, err := s.db.Begin()
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()
	if _, err := tx.Exec(`DELETE FROM chat_queue_images WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("clear images: %w", err)
	}
	if _, err := tx.Exec(`DELETE FROM chat_queue_items WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("clear items: %w", err)
	}
	if _, err := tx.Exec(`DELETE FROM chat_queue_stopped WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("clear stopped marks: %w", err)
	}
	if _, err := tx.Exec(`DELETE FROM chat_queue_unsure WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("clear unsure marks: %w", err)
	}
	if _, err := tx.Exec(`DELETE FROM chat_queue_sent WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("clear sent marks: %w", err)
	}
	if _, err := tx.Exec(`DELETE FROM chat_queue_source WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("delete sources: %w", err)
	}
	if _, err := tx.Exec(`DELETE FROM chat_queue_state WHERE session_id = ?`, sessionID); err != nil {
		return fmt.Errorf("clear state: %w", err)
	}
	return tx.Commit()
}
