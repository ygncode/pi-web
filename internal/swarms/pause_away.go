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
// do. It is repeated until that machine has confirmed it. is_noted: the end that the pause
// made was seen, so the next one is the session's own.
const OrdersTableDDL = `CREATE TABLE IF NOT EXISTS swarm_away_orders (
	machine      TEXT NOT NULL,
	session_id   TEXT NOT NULL,
	swarm_id     TEXT NOT NULL,
	what         TEXT NOT NULL,
	state        TEXT NOT NULL,
	is_noted     INTEGER NOT NULL,
	PRIMARY KEY (machine, session_id)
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
	IsNoted                         bool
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

func (s *Store) IsInterrupted(sessionID string) (bool, error) {
	var count int
	err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_interrupted WHERE session_id = ?`, sessionID).Scan(&count)
	return count > 0, err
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

// OrderAway gives an order to every session of the swarm on another machine. A stop is
// not weakened to a pause.
func (s *Store) OrderAway(swarmID, what string) error {
	_, err := s.db.Exec(`INSERT INTO swarm_away_orders (machine, session_id, swarm_id, what, state, is_noted)
		SELECT machine, session_id, swarm_id, ?1, 'open', 0 FROM swarm_away WHERE swarm_id = ?2 AND session_id <> ''
		ON CONFLICT(machine, session_id) DO UPDATE SET
			is_noted = CASE WHEN excluded.what <> 'resume' AND what = 'resume' THEN 0 ELSE is_noted END,
			state = CASE WHEN what = excluded.what OR (what = 'stop' AND excluded.what = 'pause') THEN state ELSE 'open' END,
			what = CASE WHEN what = 'stop' AND excluded.what = 'pause' THEN what ELSE excluded.what END`, what, swarmID)
	return err
}

func (s *Store) Orders() ([]Order, error) {
	rows, err := s.db.Query(`SELECT machine, session_id, what, state, is_noted FROM swarm_away_orders ORDER BY machine, session_id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var orders []Order
	for rows.Next() {
		var order Order
		if err := rows.Scan(&order.Machine, &order.SessionID, &order.What, &order.State, &order.IsNoted); err != nil {
			return nil, err
		}
		orders = append(orders, order)
	}
	return orders, rows.Err()
}

// SettleOrder notes the answer of the machine, unless there is another order by now.
// makesEnd: an end that the pause makes is still to come. Without one a resume is over at
// once, or the mark would hide an end of the session's own.
func (s *Store) SettleOrder(order Order, state string, makesEnd bool) error {
	if _, err := s.db.Exec(`UPDATE swarm_away_orders SET state = ?1, is_noted = CASE WHEN ?5 THEN is_noted ELSE 1 END
		WHERE machine = ?2 AND session_id = ?3 AND what = ?4`,
		state, order.Machine, order.SessionID, order.What, makesEnd); err != nil {
		return err
	}
	_, err := s.db.Exec(`DELETE FROM swarm_away_orders WHERE machine = ? AND session_id = ? AND what = 'resume'
		AND (state = 'too_old' OR state = 'done' AND is_noted)`, order.Machine, order.SessionID)
	return err
}

// NoteEndByPause is asked at each end of a session on another machine. isByPause: a pause
// made it, so nobody is told.
func (s *Store) NoteEndByPause(machine, sessionID string, wasStopped bool) (isByPause bool, err error) {
	if !wasStopped {
		// It came to its own end. After a resume the pause is over with that.
		_, err := s.db.Exec(`DELETE FROM swarm_away_orders WHERE machine = ? AND session_id = ? AND what = 'resume' AND state = 'done'`, machine, sessionID)
		return false, err
	}
	result, err := s.db.Exec(`UPDATE swarm_away_orders SET is_noted = 1 WHERE machine = ? AND session_id = ? AND state <> 'too_old'`, machine, sessionID)
	if err != nil {
		return false, err
	}
	count, err := result.RowsAffected()
	if err != nil || count == 0 {
		return false, err
	}
	_, err = s.db.Exec(`DELETE FROM swarm_away_orders WHERE machine = ? AND session_id = ? AND what = 'resume' AND state = 'done'`, machine, sessionID)
	return true, err
}
