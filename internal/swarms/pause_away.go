package swarms

import (
	"database/sql"
	"errors"
)

// PausedHereTableDDL is for a machine that only runs the session: the computer of its lead
// has paused it. with_swarm: the swarm that it leads here was paused with it.
const PausedHereTableDDL = `CREATE TABLE IF NOT EXISTS swarm_paused_here (
	session_id TEXT PRIMARY KEY,
	now        INTEGER NOT NULL,
	with_swarm INTEGER NOT NULL
)`

// OrdersTableDDL is for the computer of the lead: what a session on another machine is to
// do. It is repeated until that machine has confirmed it. made: which end a pause has made
// there last, as the machine says. seen: the last one that was seen here. While made is
// higher, the next end is that of a pause, and is not told.
const OrdersTableDDL = `CREATE TABLE IF NOT EXISTS swarm_away_orders (
	machine      TEXT NOT NULL,
	session_id   TEXT NOT NULL,
	swarm_id     TEXT NOT NULL,
	what         TEXT NOT NULL,
	number       INTEGER NOT NULL,
	state        TEXT NOT NULL,
	made         INTEGER NOT NULL DEFAULT 0,
	seen         INTEGER NOT NULL DEFAULT 0,
	PRIMARY KEY (machine, session_id)
)`

// OrderNumbersTableDDL gives each order a higher number than all before, also than those
// that are settled and gone.
const OrderNumbersTableDDL = `CREATE TABLE IF NOT EXISTS swarm_order_numbers (number INTEGER PRIMARY KEY AUTOINCREMENT)`

// OrdersHereTableDDL is for the other machine: the newest order of each session. One that
// arrives after a newer one is not followed. ends counts the runs that a pause has ended.
// made: the last of them, 0 when that run went on after all or came to its own end.
// is_ending: that run is not over, so it is not counted again.
const OrdersHereTableDDL = `CREATE TABLE IF NOT EXISTS swarm_orders_here (
	session_id TEXT PRIMARY KEY,
	number     INTEGER NOT NULL,
	ends       INTEGER NOT NULL DEFAULT 0,
	made       INTEGER NOT NULL DEFAULT 0,
	is_ending  INTEGER NOT NULL DEFAULT 0
)`

// What an order says, and how far it is.
const (
	OrderPause  = "pause" // at the end of the step
	OrderStop   = "stop"  // now
	OrderResume = "resume"

	OrderOpen   = "open"
	OrderDone   = "done"
	OrderTooOld = "too_old" // the pi-web there knows no pause
)

type Order struct {
	Machine, SessionID, What, State string
	Number                          int64
	Made, Seen                      int64
}

// OrderHere is the newest order of a session of this computer, number 0 without one.
func (s *Store) OrderHere(sessionID string) (number, made int64, err error) {
	err = s.db.QueryRow(`SELECT number, made FROM swarm_orders_here WHERE session_id = ?`, sessionID).Scan(&number, &made)
	if errors.Is(err, sql.ErrNoRows) {
		err = nil
	}
	return number, made, err
}

// NoteOrderHere never lowers the number.
func (s *Store) NoteOrderHere(sessionID string, number int64) error {
	_, err := s.db.Exec(`INSERT INTO swarm_orders_here (session_id, number) VALUES (?, ?)
		ON CONFLICT(session_id) DO UPDATE SET number = MAX(number, excluded.number)`, sessionID, number)
	return err
}

// NoteEndMade is for a run that a pause ends, as often as it is asked to end. It does
// nothing for a session that never got an order.
func (s *Store) NoteEndMade(sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_orders_here SET ends = ends + 1, made = ends + 1, is_ending = 1 WHERE session_id = ? AND NOT is_ending`, sessionID)
	return err
}

// NoteRunOver is for the end of any run.
func (s *Store) NoteRunOver(sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_orders_here SET is_ending = 0 WHERE session_id = ? AND is_ending`, sessionID)
	return err
}

// NoteMadeNoEnd is for a run that went on after a pause, or had come to its own end.
func (s *Store) NoteMadeNoEnd(sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_orders_here SET made = 0, is_ending = 0 WHERE session_id = ?`, sessionID)
	return err
}

func (s *Store) PauseHere(sessionID string, now, withSwarm bool) error {
	_, err := s.db.Exec(`INSERT INTO swarm_paused_here (session_id, now, with_swarm) VALUES (?, ?, ?)
		ON CONFLICT(session_id) DO UPDATE SET now = MAX(now, excluded.now), with_swarm = MAX(with_swarm, excluded.with_swarm)`,
		sessionID, now, withSwarm)
	return err
}

func (s *Store) IsPausedHere(sessionID string) (bool, error) {
	var one int
	err := s.db.QueryRow(`SELECT 1 FROM swarm_paused_here WHERE session_id = ?`, sessionID).Scan(&one)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	return err == nil, err
}

// ResumeHere takes the mark away.
func (s *Store) ResumeHere(sessionID string) (wasPaused, withSwarm bool, err error) {
	err = s.db.QueryRow(`DELETE FROM swarm_paused_here WHERE session_id = ? RETURNING with_swarm`, sessionID).Scan(&withSwarm)
	if errors.Is(err, sql.ErrNoRows) {
		return false, false, nil
	}
	return err == nil, withSwarm, err
}

// TakeInterrupted is true once for a session that a pause has stopped.
func (s *Store) TakeInterrupted(sessionID string) (bool, error) {
	result, err := s.db.Exec(`DELETE FROM swarm_interrupted WHERE session_id = ?`, sessionID)
	if err != nil {
		return false, err
	}
	count, err := result.RowsAffected()
	return count > 0, err
}

// OrderAway gives an order to every session of the swarm on another machine, also one that
// has had it: the user can have resumed it there since. isOnlyNew: only to those without
// any. A stop that has not arrived is not weakened to a pause.
func (s *Store) OrderAway(swarmID, what string, isOnlyNew bool) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	result, err := tx.Exec(`INSERT INTO swarm_order_numbers DEFAULT VALUES`)
	if err != nil {
		return err
	}
	number, err := result.LastInsertId()
	if err != nil {
		return err
	}
	for _, change := range []struct {
		statement string
		args      []any
	}{
		{`DELETE FROM swarm_order_numbers WHERE number < ?`, []any{number}},
		{`INSERT INTO swarm_away_orders (machine, session_id, swarm_id, what, number, state)
			SELECT machine, session_id, swarm_id, ?1, ?2, 'open' FROM swarm_away WHERE swarm_id = ?3 AND session_id <> ''
			ON CONFLICT(machine, session_id) DO UPDATE SET number = excluded.number, state = 'open',
				what = CASE WHEN what = 'stop' AND state = 'open' AND excluded.what = 'pause' THEN what ELSE excluded.what END
			WHERE NOT ?4`, []any{what, number, swarmID, isOnlyNew}},
	} {
		if _, err := tx.Exec(change.statement, change.args...); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (s *Store) Orders() ([]Order, error) {
	rows, err := s.db.Query(`SELECT machine, session_id, what, number, state, made, seen FROM swarm_away_orders ORDER BY machine, session_id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var orders []Order
	for rows.Next() {
		var order Order
		if err := rows.Scan(&order.Machine, &order.SessionID, &order.What, &order.Number, &order.State, &order.Made, &order.Seen); err != nil {
			return nil, err
		}
		orders = append(orders, order)
	}
	return orders, rows.Err()
}

// SettleOrder notes the answer of the machine, unless there is a newer order by now.
func (s *Store) SettleOrder(order Order, state string, made int64) error {
	_, err := s.db.Exec(`UPDATE swarm_away_orders SET state = ?, made = ? WHERE machine = ? AND session_id = ? AND number = ?`,
		state, made, order.Machine, order.SessionID, order.Number)
	return err
}

// HasOrder: a pause may have made an end there.
func (s *Store) HasOrder(machine, sessionID string) (made int64, hasOrder bool, err error) {
	err = s.db.QueryRow(`SELECT made FROM swarm_away_orders WHERE machine = ? AND session_id = ?`, machine, sessionID).Scan(&made)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, false, nil
	}
	return made, err == nil, err
}

// TakeEndByPause is asked when a new end of a session on another machine is seen. It is
// true for the one that a pause made. isOver: nothing runs there, so the end is that of the
// last run. Else it is that of the run before, which a pause made only if it was resumed.
func (s *Store) TakeEndByPause(machine, sessionID string, made int64, wasStopped, isOver bool) (isByPause bool, err error) {
	result, err := s.db.Exec(`UPDATE swarm_away_orders SET seen = ?5, made = ?5
		WHERE machine = ?1 AND session_id = ?2 AND ?5 > seen AND (?3 OR ?4 AND what = 'resume')`, machine, sessionID, isOver, wasStopped, made)
	if err != nil {
		return false, err
	}
	count, err := result.RowsAffected()
	return count > 0 && wasStopped, err // else the run came to its own end before the pause could end it
}
