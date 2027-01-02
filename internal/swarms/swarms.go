// Package swarms keeps which session started which: a session and everything it starts
// is a swarm, and each of its sessions is a node. The records are in SQLite, so the tree
// is the same after a stop or a restart. Whether a node runs is not stored here.
package swarms

import (
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"
	"sync"
	"time"
)

const (
	// MaxSessions is how many sessions a swarm has at most, its lead included.
	MaxSessions = 20
	// MaxLevel is how far below the lead a session may be.
	MaxLevel = 2
)

const SwarmsTableDDL = `CREATE TABLE IF NOT EXISTS swarms (
	id           TEXT PRIMARY KEY,
	max_sessions INTEGER NOT NULL,
	created_at   DATETIME NOT NULL
)`

// NodesTableDDL: parent_id is "" for the lead, and for what the lead started once the
// lead is deleted. session_id is "" while the session is being created.
const NodesTableDDL = `CREATE TABLE IF NOT EXISTS swarm_nodes (
	id         TEXT PRIMARY KEY,
	swarm_id   TEXT NOT NULL,
	parent_id  TEXT NOT NULL,
	level      INTEGER NOT NULL,
	session_id TEXT NOT NULL,
	created_at DATETIME NOT NULL
)`

// RulesTableDDL: a swarm keeps the rules it began with.
const RulesTableDDL = `CREATE TABLE IF NOT EXISTS swarm_rules (
	swarm_id   TEXT PRIMARY KEY,
	lead_rules TEXT NOT NULL,
	node_rules TEXT NOT NULL
)`

// RulesDueTableDDL has the swarms that began when their lead started a session: the lead
// has had its first message, so it gets its rules with the first session.
const RulesDueTableDDL = `CREATE TABLE IF NOT EXISTS swarm_rules_due (swarm_id TEXT PRIMARY KEY)`

// Rules are the texts that the sessions of a swarm get, see internal/server/swarm_rules.go.
type Rules struct{ Lead, Node string }

// OptionsTableDDL has a row only for a swarm where something was changed.
const OptionsTableDDL = `CREATE TABLE IF NOT EXISTS swarm_options (
	swarm_id TEXT PRIMARY KEY,
	reports  INTEGER NOT NULL
)`

const NodesSessionIndexDDL = `CREATE UNIQUE INDEX IF NOT EXISTS swarm_nodes_session_idx
	ON swarm_nodes(session_id) WHERE session_id <> ''`

// Refusal says why a session cannot start another one. It is for the agent that asked.
type Refusal string

func (r Refusal) Error() string { return string(r) }

type Node struct {
	SessionID string
	// StartedBy is the session of the parent, "" without one.
	StartedBy string
	Level     int
}

type Swarm struct {
	ID          string
	MaxSessions int
	Rules       Rules
	// Reports: a session gets the last answer of each one that it started.
	Reports bool
	Nodes   []Node // in the order they were started
}

type Store struct {
	// NewRules are the rules for a swarm that begins now.
	NewRules func() Rules

	db  *sql.DB
	now func() time.Time
	mu  sync.Mutex // one Reserve at a time, or two would take the last place
}

func NewStore(db *sql.DB, now func() time.Time) *Store { return &Store{db: db, now: now} }

// Reserve takes a place for a session that caller is about to start, below caller and
// nowhere else. A caller that is in no swarm becomes the lead of a new one. exists says
// whether a session still takes up a place; machine is "" for one of this computer.
func (s *Store) Reserve(caller string, exists func(machine, sessionID string) bool) (nodeID string, err error) {
	return s.reserve(caller, exists, func(tx *sql.Tx, swarmID, parentID string, level int) (string, error) {
		return s.insert(tx, swarmID, parentID, level, "")
	})
}

// ReserveAway is Reserve for a session on another machine. See FillAway.
func (s *Store) ReserveAway(caller, machine string, exists func(machine, sessionID string) bool) (id string, err error) {
	return s.reserve(caller, exists, func(tx *sql.Tx, swarmID, parentID string, level int) (string, error) {
		return s.insertAway(tx, swarmID, parentID, level, machine)
	})
}

// Taken is how many places of a swarm are taken, on all computers.
func (s *Store) Taken(swarm Swarm, exists func(machine, sessionID string) bool) (taken int, err error) {
	for i, node := range swarm.Nodes {
		if node.SessionID == "" || i == 0 && node.Level == 0 || exists("", node.SessionID) {
			taken++
		}
	}
	elsewhere, err := s.Away(swarm.ID)
	for _, away := range elsewhere {
		if exists(away.Machine, away.SessionID) {
			taken += 1 + away.Below
		}
	}
	return taken, err
}

func (s *Store) reserve(caller string, exists func(machine, sessionID string) bool, insert func(tx *sql.Tx, swarmID, parentID string, level int) (string, error)) (id string, err error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	swarm, err := s.Of(caller)
	if err != nil {
		return "", err
	}
	taken, err := s.Taken(swarm, exists)
	if err != nil {
		return "", err
	}
	if swarm.ID != "" && taken >= swarm.MaxSessions {
		return "", Refusal(fmt.Sprintf("refused: this swarm has %d sessions, which is its limit. "+
			"Do not start it another way. Archive sessions that are done, or tell the user", taken))
	}
	levels, err := s.LevelsBelow(caller)
	if err != nil {
		return "", err
	}
	if levels <= 0 {
		return "", Refusal(fmt.Sprintf("refused: this session is %d levels below the lead of its swarm and cannot start others. "+
			"Do the work here, or say in your report what is left", MaxLevel))
	}
	if swarm.ID == "" {
		var isFull bool
		if err := s.db.QueryRow(`SELECT EXISTS (SELECT 1 FROM swarm_guest_levels WHERE session_id = ? AND places = 0)`, caller).Scan(&isFull); err != nil {
			return "", err
		}
		if isFull {
			return "", Refusal(fmt.Sprintf("refused: the swarm of this session had %d sessions when it was started, which is its limit. "+
				"Do not start it another way. Do the work here, or say in your report what is left", MaxSessions))
		}
	}
	rules := s.newRules() // before the transaction: there is one connection
	tx, err := s.db.Begin()
	if err != nil {
		return "", err
	}
	defer tx.Rollback()
	if swarm.ID == "" {
		if swarm.ID, err = s.begin(tx, caller, rules); err != nil {
			return "", err
		}
		if _, err := tx.Exec(`INSERT INTO swarm_rules_due (swarm_id) VALUES (?)`, swarm.ID); err != nil {
			return "", err
		}
	}
	var parentID string
	var level int
	if err := tx.QueryRow(`SELECT id, level FROM swarm_nodes WHERE session_id = ?`, caller).Scan(&parentID, &level); err != nil {
		return "", fmt.Errorf("find the session that asks: %w", err)
	}
	if id, err = insert(tx, swarm.ID, parentID, level+1); err != nil {
		return "", err
	}
	return id, tx.Commit()
}

func (s *Store) begin(tx *sql.Tx, lead string, rules Rules) (swarmID string, err error) {
	swarmID = rand.Text()
	if _, err := tx.Exec(`INSERT INTO swarms (id, max_sessions, created_at)
		VALUES (?1, COALESCE((SELECT places + 1 FROM swarm_guest_levels WHERE session_id = ?4), ?2), ?3)`, swarmID, MaxSessions, s.now().UTC(), lead); err != nil {
		return "", fmt.Errorf("add swarm: %w", err)
	}
	if _, err := tx.Exec(`INSERT INTO swarm_rules (swarm_id, lead_rules, node_rules) VALUES (?, ?, ?)`, swarmID, rules.Lead, rules.Node); err != nil {
		return "", fmt.Errorf("add rules: %w", err)
	}
	_, err = s.insert(tx, swarmID, "", 0, lead)
	return swarmID, err
}

// TakeRulesDue is true once for a swarm whose lead has not had its rules.
func (s *Store) TakeRulesDue(lead string) (bool, error) {
	result, err := s.db.Exec(`DELETE FROM swarm_rules_due WHERE swarm_id =
		(SELECT swarm_id FROM swarm_nodes WHERE session_id = ? AND level = 0)`, lead)
	if err != nil {
		return false, err
	}
	count, err := result.RowsAffected()
	return count > 0, err
}

func (s *Store) newRules() Rules {
	if s.NewRules == nil {
		return Rules{}
	}
	return s.NewRules()
}

// Begin makes a new session the lead of a swarm that has no other one yet.
func (s *Store) Begin(lead string) error {
	rules := s.newRules() // before the transaction: there is one connection
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := s.begin(tx, lead, rules); err != nil {
		return err
	}
	return tx.Commit()
}

// Leads are the sessions that lead a swarm, also one without others.
func (s *Store) Leads() (map[string]bool, error) {
	rows, err := s.db.Query(`SELECT session_id FROM swarm_nodes WHERE level = 0 AND session_id <> ''`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	leads := make(map[string]bool)
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		leads[id] = true
	}
	return leads, rows.Err()
}

func (s *Store) IsLead(sessionID string) (bool, error) {
	var count int
	err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_nodes WHERE level = 0 AND session_id = ?`, sessionID).Scan(&count)
	return count > 0 && sessionID != "", err
}

func (s *Store) insert(tx *sql.Tx, swarmID, parentID string, level int, sessionID string) (string, error) {
	id := rand.Text()
	_, err := tx.Exec(`INSERT INTO swarm_nodes (id, swarm_id, parent_id, level, session_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
		id, swarmID, parentID, level, sessionID, s.now().UTC())
	if err != nil {
		return "", fmt.Errorf("add node: %w", err)
	}
	return id, nil
}

// Fill says which session was created for a reserved place.
func (s *Store) Fill(nodeID, sessionID string) error {
	if _, err := s.db.Exec(`UPDATE swarm_nodes SET session_id = ? WHERE id = ?`, sessionID, nodeID); err != nil {
		return err
	}
	_, err := s.db.Exec(`INSERT INTO swarm_guest_levels (session_id, levels, places)
		SELECT ?, MAX(g.levels - 1, 0), g.places FROM swarm_nodes n JOIN swarm_nodes p ON p.id = n.parent_id
		JOIN swarm_guest_levels g ON g.session_id = p.session_id WHERE n.id = ? ON CONFLICT DO NOTHING`, sessionID, nodeID)
	return err
}

// GiveBack frees a reserved place that got no session.
func (s *Store) GiveBack(nodeID string) error {
	_, err := s.db.Exec(`DELETE FROM swarm_nodes WHERE id = ? AND session_id = ''`, nodeID)
	return err
}

// GiveBackAll is for the start: whoever reserved those places is gone.
func (s *Store) GiveBackAll() error {
	_, err := s.db.Exec(`DELETE FROM swarm_nodes WHERE session_id = ''`)
	return err
}

// Forget removes a deleted session. What it started goes to whoever started it.
func (s *Store) Forget(sessionID string) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, statement := range []string{
		`DELETE FROM swarm_paused_here WHERE session_id = ?`,
		`DELETE FROM swarm_guests WHERE session_id = ?`,
		`DELETE FROM swarm_guest_computers WHERE session_id = ?`,
		`DELETE FROM swarm_guest_levels WHERE session_id = ?`,
		`DELETE FROM swarm_ends_over WHERE session_id = ?`,
		`DELETE FROM swarm_waiting WHERE session_id = ?`,
		`DELETE FROM swarm_session_orders WHERE session_id = ?`,
	} {
		if _, err := tx.Exec(statement, sessionID); err != nil {
			return err
		}
	}
	var id, swarmID, parentID string
	err = tx.QueryRow(`SELECT id, swarm_id, parent_id FROM swarm_nodes WHERE session_id = ?`, sessionID).Scan(&id, &swarmID, &parentID)
	if errors.Is(err, sql.ErrNoRows) {
		return tx.Commit()
	}
	if err != nil {
		return err
	}
	for _, change := range []struct {
		statement string
		args      []any
	}{
		{`UPDATE swarm_nodes SET parent_id = ? WHERE parent_id = ?`, []any{parentID, id}},
		{`UPDATE swarm_away SET parent_id = ? WHERE parent_id = ?`, []any{parentID, id}},
		{`DELETE FROM swarm_nodes WHERE id = ?`, []any{id}},
		{`DELETE FROM swarm_reported WHERE session_id = ?`, []any{sessionID}},
		{`DELETE FROM swarm_interrupted WHERE session_id = ?`, []any{sessionID}},
		{`DELETE FROM swarm_holds WHERE session_id = ?`, []any{sessionID}},
		{`DELETE FROM swarm_held_reports WHERE session_id = ?`, []any{sessionID}},
		{`DELETE FROM swarms WHERE id = ? AND NOT EXISTS (SELECT 1 FROM swarm_nodes WHERE swarm_id = swarms.id)`, []any{swarmID}},
		{`DELETE FROM swarm_away_orders WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_away_orders.swarm_id)`, []any{swarmID}},
		{`DELETE FROM swarm_pressed_orders WHERE NOT EXISTS (SELECT 1 FROM swarm_away_orders o WHERE o.machine = swarm_pressed_orders.machine AND o.session_id = swarm_pressed_orders.session_id)`, nil},
		{`DELETE FROM swarm_away WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_away.swarm_id)`, []any{swarmID}},
		{`DELETE FROM swarm_rules_due WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_rules_due.swarm_id)`, []any{swarmID}},
		{`DELETE FROM swarm_rules WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_rules.swarm_id)`, []any{swarmID}},
		{`DELETE FROM swarm_report_runs WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_report_runs.swarm_id)`, []any{swarmID}},
		{`DELETE FROM swarm_paused WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_paused.swarm_id)`, []any{swarmID}},
		{`DELETE FROM swarm_options WHERE swarm_id = ? AND NOT EXISTS (SELECT 1 FROM swarms WHERE id = swarm_options.swarm_id)`, []any{swarmID}},
	} {
		if _, err := tx.Exec(change.statement, change.args...); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (s *Store) SetReports(swarmID string, on bool) error {
	_, err := s.db.Exec(`INSERT INTO swarm_options (swarm_id, reports) VALUES (?, ?)
		ON CONFLICT(swarm_id) DO UPDATE SET reports = excluded.reports`, swarmID, on)
	return err
}

// Of returns the swarm a session is in, a zero Swarm when it is in none.
func (s *Store) Of(sessionID string) (Swarm, error) {
	rows, err := s.db.Query(`SELECT w.id, w.max_sessions, COALESCE(o.reports, 1), COALESCE(r.lead_rules, ''), COALESCE(r.node_rules, ''), n.session_id, COALESCE(p.session_id, ''), n.level
		FROM swarm_nodes me JOIN swarms w ON w.id = me.swarm_id LEFT JOIN swarm_options o ON o.swarm_id = w.id LEFT JOIN swarm_rules r ON r.swarm_id = w.id
		JOIN swarm_nodes n ON n.swarm_id = w.id LEFT JOIN swarm_nodes p ON p.id = n.parent_id
		WHERE me.session_id = ? AND me.session_id <> '' ORDER BY n.created_at, n.level, n.id`, sessionID)
	if err != nil {
		return Swarm{}, err
	}
	defer rows.Close()
	var swarm Swarm
	for rows.Next() {
		var node Node
		if err := rows.Scan(&swarm.ID, &swarm.MaxSessions, &swarm.Reports, &swarm.Rules.Lead, &swarm.Rules.Node, &node.SessionID, &node.StartedBy, &node.Level); err != nil {
			return Swarm{}, err
		}
		swarm.Nodes = append(swarm.Nodes, node)
	}
	return swarm, rows.Err()
}

// StartedBy returns, for every session that another one started, that other session.
func (s *Store) StartedBy() (map[string]string, error) {
	rows, err := s.db.Query(`SELECT n.session_id, p.session_id FROM swarm_nodes n JOIN swarm_nodes p ON p.id = n.parent_id
		WHERE n.session_id <> ''`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	startedBy := make(map[string]string)
	for rows.Next() {
		var id, parent string
		if err := rows.Scan(&id, &parent); err != nil {
			return nil, err
		}
		startedBy[id] = parent
	}
	return startedBy, rows.Err()
}

// Parent is StartedBy for one session.
func (s *Store) Parent(sessionID string) (string, error) {
	var parent string
	err := s.db.QueryRow(`SELECT p.session_id FROM swarm_nodes n JOIN swarm_nodes p ON p.id = n.parent_id
		WHERE n.session_id = ?`, sessionID).Scan(&parent)
	if errors.Is(err, sql.ErrNoRows) {
		return "", nil
	}
	return parent, err
}
