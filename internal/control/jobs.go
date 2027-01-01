package control

import (
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"
	"time"
)

const (
	// MaxWaiting is how many jobs of one computer may wait for the user.
	MaxWaiting = 5
	// waitLimit is how long a job waits for the user before its text is deleted.
	waitLimit = 24 * time.Hour
	// yesLasts is how long a yes also covers further messages to its session.
	yesLasts = 24 * time.Hour
	// numberLasts is how long a number that was sent twice is still recognised.
	numberLasts = 30 * 24 * time.Hour
	// MaxPerHour is how much one computer may ask for, also without a question. The
	// website has the same limit; this one holds when it does not.
	MaxPerHour = 60
)

// JobsTableDDL: what another computer asked for. digest is of everything it asked. The
// text is kept only while the job waits: afterwards it is in the session, or nowhere.
const JobsTableDDL = `CREATE TABLE IF NOT EXISTS control_jobs (
	id           TEXT PRIMARY KEY,
	caller       TEXT NOT NULL,
	number       TEXT NOT NULL,
	digest       TEXT NOT NULL,
	name         TEXT NOT NULL,
	granted      TEXT NOT NULL,
	from_session TEXT NOT NULL,
	kind         TEXT NOT NULL,
	state        TEXT NOT NULL,
	session_id   TEXT NOT NULL,
	project      TEXT NOT NULL,
	title        TEXT NOT NULL,
	provider     TEXT NOT NULL,
	model        TEXT NOT NULL,
	thinking     TEXT NOT NULL,
	message      TEXT NOT NULL,
	problem      TEXT NOT NULL,
	queued_at    INTEGER NOT NULL DEFAULT 0, -- its position in the chat queue, 0: never there
	created_at   INTEGER NOT NULL,
	UNIQUE (caller, number)
)`

// SessionsTableDDL: the sessions that other computers started, and until when a yes
// covers further messages.
const SessionsTableDDL = `CREATE TABLE IF NOT EXISTS control_sessions (
	session_id TEXT PRIMARY KEY,
	caller     TEXT NOT NULL,
	yes_until  INTEGER NOT NULL,
	yes_grant  TEXT NOT NULL
)`

// What a job asks for.
const (
	KindStart   = "start"
	KindMessage = "message"
)

// State of a job.
type State string

const (
	Waiting State = "waiting" // for the user's yes
	Agreed  State = "agreed"  // being started
	Done    State = "started" // pi has it
	No      State = "refused"
	Expired State = "expired" // nobody answered, or the computer may not ask any more
	Failed  State = "failed"
)

// Job is one request for work. Nothing in it changes after it was asked, so the user
// agrees to exactly what was shown to him.
type Job struct {
	ID          string
	Caller      Caller
	Number      string
	Digest      string
	FromSession string // the session there, as it says itself
	Kind        string
	State       State
	SessionID   string
	Project     string
	Title       string
	Provider    string
	Model       string
	Thinking    string
	Message     string
	Problem     string
	CreatedAt   time.Time

	queuedAt int64
}

var (
	ErrTooManyWaiting = errors.New("refused: 5 requests of this computer already wait for the user. Do not ask again before he has answered")
	ErrTooMany        = errors.New("refused: this computer asked for 60 things within an hour, which is its limit. Tell the user")
	ErrOtherNumber    = errors.New("refused: this number was used for something else")
	ErrNotYours       = errors.New("this computer did not start that session")
	// ErrNotWaiting: answered already, or expired.
	ErrNotWaiting = errors.New("this request does not wait any more")
)

// Ask keeps a job, or returns the one that was asked with the same number before. It
// waits for the user unless withoutAsking, or a yes of before still covers the session.
// isNew is false for a repeated one, which must not be run again.
func (s *Store) Ask(job Job, withoutAsking bool) (kept Job, isNew bool, err error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.expire(); err != nil {
		return Job{}, false, err
	}
	known, err := s.jobs(`caller = ? AND number = ?`, job.Caller.ID, job.Number)
	if err != nil {
		return Job{}, false, err
	}
	if len(known) > 0 {
		if known[0].Digest != job.Digest {
			return Job{}, false, ErrOtherNumber
		}
		return known[0], false, nil
	}
	var lately int
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM control_jobs WHERE caller = ? AND created_at > ?`,
		job.Caller.ID, s.now().Add(-time.Hour).UnixMilli()).Scan(&lately); err != nil {
		return Job{}, false, err
	}
	if lately >= MaxPerHour {
		return Job{}, false, ErrTooMany
	}
	job.ID, job.State, job.CreatedAt = rand.Text(), Waiting, s.now()
	if job.Kind == KindMessage {
		yesUntil, err := s.yesUntil(job.Caller, job.SessionID)
		if err != nil {
			return Job{}, false, err
		}
		withoutAsking = withoutAsking || s.now().Before(yesUntil)
	}
	if withoutAsking {
		job.State = Agreed
	} else {
		waiting, err := s.jobs(`caller = ? AND state = ?`, job.Caller.ID, Waiting)
		if err != nil {
			return Job{}, false, err
		}
		if len(waiting) >= MaxWaiting {
			return Job{}, false, ErrTooManyWaiting
		}
	}
	_, err = s.db.Exec(`INSERT INTO control_jobs (id, caller, number, digest, name, granted, from_session, kind, state,
		session_id, project, title, provider, model, thinking, message, problem, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?)`,
		job.ID, job.Caller.ID, job.Number, job.Digest, job.Caller.Name, job.Caller.Grant, job.FromSession, job.Kind, job.State,
		job.SessionID, job.Project, job.Title, job.Provider, job.Model, job.Thinking, job.Message, job.CreatedAt.UnixMilli())
	if err != nil {
		return Job{}, false, fmt.Errorf("keep the request: %w", err)
	}
	return job, true, nil
}

// yesUntil fails for a session that caller did not start. A yes counts only for the
// permission under which it was given.
func (s *Store) yesUntil(caller Caller, sessionID string) (time.Time, error) {
	var until int64
	err := s.db.QueryRow(`SELECT CASE WHEN yes_grant = ? THEN yes_until ELSE 0 END FROM control_sessions WHERE session_id = ? AND caller = ?`,
		caller.Grant, sessionID, caller.ID).Scan(&until)
	if errors.Is(err, sql.ErrNoRows) {
		return time.Time{}, ErrNotYours
	}
	return time.UnixMilli(until), err
}

// Started reports whether caller started the session.
func (s *Store) Started(caller Caller, sessionID string) (bool, error) {
	_, err := s.yesUntil(caller, sessionID)
	if errors.Is(err, ErrNotYours) {
		return false, nil
	}
	return err == nil, err
}

// Of is the computer that started the session, a zero Caller without one.
func (s *Store) Of(sessionID string) (Caller, error) {
	var caller Caller
	err := s.db.QueryRow(`SELECT caller FROM control_sessions WHERE session_id = ?`, sessionID).Scan(&caller.ID)
	if errors.Is(err, sql.ErrNoRows) {
		return Caller{}, nil
	}
	return caller, err
}

// AllStarted says for each session that another computer started, which one it was.
func (s *Store) AllStarted() (map[string]string, error) {
	rows, err := s.db.Query(`SELECT session_id, caller FROM control_sessions`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	started := map[string]string{}
	for rows.Next() {
		var id, caller string
		if err := rows.Scan(&id, &caller); err != nil {
			return nil, err
		}
		started[id] = caller
	}
	return started, rows.Err()
}

// StartedBy are all sessions that caller started.
func (s *Store) StartedBy(caller Caller) (map[string]bool, error) {
	rows, err := s.db.Query(`SELECT session_id FROM control_sessions WHERE caller = ?`, caller.ID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	started := map[string]bool{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		started[id] = true
	}
	return started, rows.Err()
}

// Get returns a job by the number that caller gave it.
func (s *Store) Get(caller Caller, number string) (Job, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.expire(); err != nil {
		return Job{}, err
	}
	found, err := s.jobs(`caller = ? AND number = ?`, caller.ID, number)
	if err == nil && len(found) == 0 {
		err = sql.ErrNoRows
	}
	if err != nil {
		return Job{}, err
	}
	return found[0], nil
}

// WaitingJobs are those that the user has not answered, the oldest first.
func (s *Store) WaitingJobs() ([]Job, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.expire(); err != nil {
		return nil, err
	}
	return s.jobs(`state = ?`, Waiting)
}

// Answer is the user's. Only one of two answers at once counts. check is asked before
// a yes; its error leaves the job waiting.
func (s *Store) Answer(id string, yes bool, check func(Job) error) (Job, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.expire(); err != nil {
		return Job{}, err
	}
	found, err := s.jobs(`id = ? AND state = ?`, id, Waiting)
	if err != nil {
		return Job{}, err
	}
	if len(found) == 0 {
		return Job{}, ErrNotWaiting
	}
	job := found[0]
	if !yes {
		job.State = No
		return job, s.end(job.ID, No, "")
	}
	if err := check(job); err != nil {
		return Job{}, err
	}
	job.State = Agreed
	_, err = s.db.Exec(`UPDATE control_jobs SET state = ? WHERE id = ?`, Agreed, job.ID)
	return job, err
}

// Began says which session has the job, before pi gets it. Only a yes of the user covers
// further messages, from now on: not one that an earlier yes covered itself, or a
// computer that writes every day would never be asked about again.
func (s *Store) Began(job Job, sessionID string, isYes bool) error {
	yesUntil := int64(0)
	if isYes {
		yesUntil = s.now().Add(yesLasts).UnixMilli()
	}
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.Exec(`INSERT INTO control_sessions (session_id, caller, yes_until, yes_grant) VALUES (?, ?, ?, ?)
		ON CONFLICT (session_id) DO UPDATE SET yes_until = excluded.yes_until, yes_grant = excluded.yes_grant
			WHERE caller = excluded.caller AND excluded.yes_until > 0`,
		sessionID, job.Caller.ID, yesUntil, job.Caller.Grant); err != nil {
		return err
	}
	if _, err := tx.Exec(`UPDATE control_jobs SET state = ?, session_id = ?, message = '' WHERE id = ?`, Done, sessionID, job.ID); err != nil {
		return err
	}
	if err := tx.Commit(); err != nil {
		return err
	}
	return s.wipe()
}

// EndYes is for a session that the user stopped: the next message asks him again.
func (s *Store) EndYes(sessionID string) error {
	_, err := s.db.Exec(`UPDATE control_sessions SET yes_until = 0 WHERE session_id = ?`, sessionID)
	return err
}

// Queued says where in the chat queue a message waits for the present run to end.
func (s *Store) Queued(id string, position int64) error {
	_, err := s.db.Exec(`UPDATE control_jobs SET queued_at = ? WHERE id = ?`, position, id)
	return err
}

// StopQueued refuses the messages to a session that take removes from its queue. Those
// that pi has already are not there any more.
func (s *Store) StopQueued(sessionID string, take func(position int64) (bool, error)) (stopped []Job, err error) {
	jobs, err := s.jobs(`session_id = ? AND state = ? AND queued_at > 0`, sessionID, Done)
	if err != nil {
		return nil, err
	}
	for _, job := range jobs {
		taken, err := take(job.queuedAt)
		if err == nil && taken {
			job.State = No
			err = s.end(job.ID, No, "")
			stopped = append(stopped, job)
		}
		if err != nil {
			return stopped, err
		}
	}
	return stopped, nil
}

// Fail says why pi did not get a job.
func (s *Store) Fail(id, problem string) error { return s.end(id, Failed, problem) }

func (s *Store) end(id string, state State, problem string) error {
	_, err := s.db.Exec(`UPDATE control_jobs SET state = ?, problem = ?, message = '' WHERE id = ?`, state, problem, id)
	return errors.Join(err, s.wipe())
}

// Withdraw ends what waits from computers that may not ask any more, or only with another
// permission than they asked with, and every yes they had.
func (s *Store) Withdraw(may func(Caller) bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	waiting, err := s.jobs(`state = ?`, Waiting)
	if err != nil {
		return err
	}
	rows, err := s.db.Query(`SELECT DISTINCT caller, yes_grant FROM control_sessions WHERE yes_until > 0`)
	if err != nil {
		return err
	}
	var ended []Caller
	for rows.Next() {
		var caller Caller
		if err := rows.Scan(&caller.ID, &caller.Grant); err != nil {
			rows.Close()
			return err
		}
		if !may(caller) {
			ended = append(ended, caller)
		}
	}
	if err := rows.Err(); err != nil {
		return err
	}
	for _, caller := range ended {
		if _, err := s.db.Exec(`UPDATE control_sessions SET yes_until = 0 WHERE caller = ? AND yes_grant = ?`, caller.ID, caller.Grant); err != nil {
			return err
		}
	}
	for _, job := range waiting {
		if !may(job.Caller) {
			if err := s.end(job.ID, Expired, ""); err != nil {
				return err
			}
		}
	}
	return nil
}

// FailUnfinished is for the start: what a pi-web that has ended was starting is not
// started again, because nobody knows how far it got.
func (s *Store) FailUnfinished() error {
	_, err := s.db.Exec(`UPDATE control_jobs SET state = ?, problem = ?, message = '' WHERE state = ?`,
		Failed, "pi-web was restarted before the work had begun", Agreed)
	return errors.Join(err, s.wipe())
}

// Expire deletes the texts of jobs that nobody answered.
func (s *Store) Expire() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.expire()
}

func (s *Store) expire() error {
	now := s.now()
	expired, err := s.db.Exec(`UPDATE control_jobs SET state = ?, message = '' WHERE state = ? AND created_at <= ?`,
		Expired, Waiting, now.Add(-waitLimit).UnixMilli())
	if err != nil {
		return err
	}
	if n, _ := expired.RowsAffected(); n > 0 {
		if err := s.wipe(); err != nil {
			return err
		}
	}
	_, err = s.db.Exec(`DELETE FROM control_jobs WHERE created_at <= ?`, now.Add(-numberLasts).UnixMilli())
	return err
}

func (s *Store) jobs(where string, args ...any) ([]Job, error) {
	rows, err := s.db.Query(`SELECT id, caller, number, digest, name, granted, from_session, kind, state, session_id, project,
		title, provider, model, thinking, message, problem, queued_at, created_at FROM control_jobs WHERE `+where+` ORDER BY created_at, rowid`, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var jobs []Job
	for rows.Next() {
		var job Job
		var createdAt int64
		if err := rows.Scan(&job.ID, &job.Caller.ID, &job.Number, &job.Digest, &job.Caller.Name, &job.Caller.Grant, &job.FromSession, &job.Kind, &job.State,
			&job.SessionID, &job.Project, &job.Title, &job.Provider, &job.Model, &job.Thinking, &job.Message, &job.Problem, &job.queuedAt, &createdAt); err != nil {
			return nil, err
		}
		job.CreatedAt = time.UnixMilli(createdAt).UTC()
		jobs = append(jobs, job)
	}
	return jobs, rows.Err()
}
