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

// PressedOrdersTableDDL has the orders to resume that the user gave by a press on a page.
// number is that of the order, so the mark does not count for a later one.
const PressedOrdersTableDDL = `CREATE TABLE IF NOT EXISTS swarm_pressed_orders (
	machine    TEXT NOT NULL,
	session_id TEXT NOT NULL,
	number     INTEGER NOT NULL,
	PRIMARY KEY (machine, session_id)
)`

// OrderNumbersTableDDL has the last number that was given to an order, see nextNumber.
const OrderNumbersTableDDL = `CREATE TABLE IF NOT EXISTS swarm_order_numbers (number INTEGER PRIMARY KEY)`

// MaxOrderNumber is far above every time in milliseconds.
const MaxOrderNumber = 1 << 53

// OrdersHereTableDDL is for the other machine: the newest order of each session. One that
// arrives after a newer one is not followed. ends grows with each run that a pause ends.
// made: its value for the last of them, 0 when that run went on after all or came to its
// own end. is_ending: that run is not over, so it is not counted again.
//
// Not swarm_orders_here: a pi-web built between #537 and #556 made that one with other
// columns.
const OrdersHereTableDDL = `CREATE TABLE IF NOT EXISTS swarm_session_orders (
	session_id TEXT PRIMARY KEY,
	number     INTEGER NOT NULL,
	ends       INTEGER NOT NULL DEFAULT 0,
	made       INTEGER NOT NULL DEFAULT 0,
	is_ending  INTEGER NOT NULL DEFAULT 0
)`

// EndsOverTableDDL has the last end by a pause whose run is over, see OrdersHereTableDDL.
// It is lower than made while the pause ends the next run.
const EndsOverTableDDL = `CREATE TABLE IF NOT EXISTS swarm_ends_over (
	session_id TEXT PRIMARY KEY,
	made       INTEGER NOT NULL
)`

// What an order says, and how far it is.
const (
	OrderPause  = "pause" // at the end of the step
	OrderStop   = "stop"  // now
	OrderResume = "resume"

	OrderOpen   = "open"
	OrderDone   = "done"
	OrderTooOld = "too_old" // the pi-web there knows no pause
	// OrderRefused: that computer does not take this order from here, and will not later.
	OrderRefused = "refused"
	// OrderNeedsUser: a resume that the user did not press on a page of this computer.
	OrderNeedsUser = "needs_user"
)

type Order struct {
	Machine, SessionID, What, State string
	Number                          int64
	Made, Seen                      int64
	// IsPressed: a resume that the user gave by a press on a page.
	IsPressed bool
}

// OrderHere is the newest order of a session of this computer, number 0 without one.
func (s *Store) OrderHere(sessionID string) (number, made int64, err error) {
	err = s.db.QueryRow(`SELECT number, made FROM swarm_session_orders WHERE session_id = ?`, sessionID).Scan(&number, &made)
	if errors.Is(err, sql.ErrNoRows) {
		err = nil
	}
	return number, made, err
}

// NoteOrderHere never lowers the number.
func (s *Store) NoteOrderHere(sessionID string, number int64) error {
	_, err := s.db.Exec(`INSERT INTO swarm_session_orders (session_id, number) VALUES (?, ?)
		ON CONFLICT(session_id) DO UPDATE SET number = MAX(number, excluded.number)`, sessionID, number)
	return err
}

// BeginOrderHere is called before an order is followed. ends gets at least its number, so
// it is above everything that the computer of the lead has seen, also after this database
// was lost: the numbers follow the clock.
func (s *Store) BeginOrderHere(sessionID string, number int64) error {
	_, err := s.db.Exec(`INSERT INTO swarm_session_orders (session_id, number, ends) VALUES (?1, 0, ?2)
		ON CONFLICT(session_id) DO UPDATE SET ends = MAX(ends, excluded.ends)`, sessionID, number)
	return err
}

// EndHere is what a pause has made there last. isEnding: that run is not over yet, and
// over is the one before.
func (s *Store) EndHere(sessionID string) (made, over int64, isEnding bool, err error) {
	err = s.db.QueryRow(`SELECT o.made, COALESCE(e.made, 0), o.is_ending FROM swarm_session_orders o
		LEFT JOIN swarm_ends_over e ON e.session_id = o.session_id WHERE o.session_id = ?`, sessionID).Scan(&made, &over, &isEnding)
	if errors.Is(err, sql.ErrNoRows) {
		err = nil
	}
	return made, over, isEnding, err
}

// NoteEndMade is for a run that a pause ends, as often as it is asked to end. It does
// nothing for a session that never got an order.
func (s *Store) NoteEndMade(sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_session_orders SET ends = ends + 1, made = ends + 1, is_ending = 1 WHERE session_id = ? AND NOT is_ending`, sessionID)
	return err
}

// NoteRunOver is for the end of any run.
func (s *Store) NoteRunOver(sessionID string) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, statement := range []string{
		`INSERT INTO swarm_ends_over (session_id, made) SELECT session_id, made FROM swarm_session_orders WHERE session_id = ? AND is_ending
			ON CONFLICT(session_id) DO UPDATE SET made = excluded.made`,
		`UPDATE swarm_session_orders SET is_ending = 0 WHERE session_id = ? AND is_ending`,
	} {
		if _, err := tx.Exec(statement, sessionID); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// NoteAllRunsOver is for the start of pi-web, which may have missed ends. A run that goes on
// is counted once more then, before its end is seen, which changes nothing.
func (s *Store) NoteAllRunsOver() error {
	_, err := s.db.Exec(`UPDATE swarm_session_orders SET is_ending = 0 WHERE is_ending`)
	return err
}

// NoteMadeNoEnd is for a run that went on after a pause, or had come to its own end.
func (s *Store) NoteMadeNoEnd(sessionID string) error {
	_, err := s.db.Exec(`UPDATE swarm_session_orders SET made = 0, is_ending = 0 WHERE session_id = ?`, sessionID)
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
// any. A stop that has not arrived is not weakened to a pause. isPressed: see Order.
func (s *Store) OrderAway(swarmID, what string, isOnlyNew, isPressed bool) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	number, err := s.nextNumber(tx, 0)
	if err != nil {
		return err
	}
	if _, err := tx.Exec(`INSERT INTO swarm_away_orders (machine, session_id, swarm_id, what, number, state)
		SELECT machine, session_id, swarm_id, ?1, ?2, 'open' FROM swarm_away WHERE swarm_id = ?3 AND session_id <> ''
		ON CONFLICT(machine, session_id) DO UPDATE SET number = excluded.number, state = 'open',
			what = CASE WHEN what = 'stop' AND state = 'open' AND excluded.what = 'pause' THEN what ELSE excluded.what END
		WHERE NOT ?4`, what, number, swarmID, isOnlyNew); err != nil {
		return err
	}
	if isPressed && what == OrderResume {
		if _, err := tx.Exec(`INSERT INTO swarm_pressed_orders (machine, session_id, number)
			SELECT machine, session_id, number FROM swarm_away_orders WHERE swarm_id = ? AND number = ?
			ON CONFLICT(machine, session_id) DO UPDATE SET number = excluded.number`, swarmID, number); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// nextNumber is higher than every one before and than above. It follows the clock, so it is
// also higher after an older copy of the database was put back.
func (s *Store) nextNumber(tx *sql.Tx, above int64) (number int64, err error) {
	if err := tx.QueryRow(`SELECT COALESCE(MAX(number), 0) FROM swarm_order_numbers`).Scan(&number); err != nil {
		return 0, err
	}
	number = min(max(number+1, above+1, s.now().UnixMilli()), MaxOrderNumber)
	if _, err := tx.Exec(`DELETE FROM swarm_order_numbers`); err != nil {
		return 0, err
	}
	_, err = tx.Exec(`INSERT INTO swarm_order_numbers (number) VALUES (?)`, number)
	return number, err
}

// Renumber is for an order that a machine did not follow, because it has had a higher
// number. isNewest is false when there is another order by now.
func (s *Store) Renumber(order Order, above int64) (renumbered Order, isNewest bool, err error) {
	tx, err := s.db.Begin()
	if err != nil {
		return order, false, err
	}
	defer tx.Rollback()
	number, err := s.nextNumber(tx, above)
	if err != nil {
		return order, false, err
	}
	result, err := tx.Exec(`UPDATE swarm_away_orders SET number = ? WHERE machine = ? AND session_id = ? AND number = ?`,
		number, order.Machine, order.SessionID, order.Number)
	if err != nil {
		return order, false, err
	}
	if _, err := tx.Exec(`UPDATE swarm_pressed_orders SET number = ? WHERE machine = ? AND session_id = ? AND number = ?`,
		number, order.Machine, order.SessionID, order.Number); err != nil {
		return order, false, err
	}
	count, err := result.RowsAffected()
	if err != nil {
		return order, false, err
	}
	order.Number = number
	return order, count > 0, tx.Commit()
}

func (s *Store) Orders() ([]Order, error) {
	rows, err := s.db.Query(`SELECT o.machine, o.session_id, o.what, o.number, o.state, o.made, o.seen, p.number IS NOT NULL FROM swarm_away_orders o
		LEFT JOIN swarm_pressed_orders p ON p.machine = o.machine AND p.session_id = o.session_id AND p.number = o.number
		ORDER BY o.machine, o.session_id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var orders []Order
	for rows.Next() {
		var order Order
		if err := rows.Scan(&order.Machine, &order.SessionID, &order.What, &order.Number, &order.State, &order.Made, &order.Seen, &order.IsPressed); err != nil {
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

// OrderOf is the order of a session on another machine, if it has one. A pause may have
// made an end there.
func (s *Store) OrderOf(machine, sessionID string) (order Order, hasOrder bool, err error) {
	order = Order{Machine: machine, SessionID: sessionID}
	err = s.db.QueryRow(`SELECT what, number, state, made, seen FROM swarm_away_orders WHERE machine = ? AND session_id = ?`, machine, sessionID).
		Scan(&order.What, &order.Number, &order.State, &order.Made, &order.Seen)
	if errors.Is(err, sql.ErrNoRows) {
		return order, false, nil
	}
	return order, err == nil, err
}

// TakeEndByPause is asked when a new end of a session on another machine is seen. It is
// true for the one that a pause made. made is the last one that is over there.
func (s *Store) TakeEndByPause(machine, sessionID string, made int64, wasStopped bool) (isByPause bool, err error) {
	result, err := s.db.Exec(`UPDATE swarm_away_orders SET seen = ?3, made = MAX(made, ?3)
		WHERE machine = ?1 AND session_id = ?2 AND ?3 > seen`, machine, sessionID, made)
	if err != nil {
		return false, err
	}
	count, err := result.RowsAffected()
	return count > 0 && wasStopped, err // else the run came to its own end before the pause could end it
}
