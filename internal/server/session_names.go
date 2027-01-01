package server

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"os"
	"sync"
	"time"
)

// pi writes a session's name itself while it has the session, and cannot mark it as an
// automatic title. So pi-web remembers its own titles. userMsgs is how many messages the
// user had sent before the title.
const autoTitlesSchema = `CREATE TABLE IF NOT EXISTS auto_titles (
	session_id TEXT NOT NULL,
	name       TEXT NOT NULL,
	user_msgs  INTEGER NOT NULL,
	PRIMARY KEY (session_id, name)
)`

var nameSessionTimeout = 15 * time.Second

var errNameUnanswered = errors.New("pi has not answered, so the name may not be saved; it can still appear later")

func (s *Server) nameSession(sessionID, name string, write func() error) error {
	if s.chatSender == nil {
		return write()
	}
	// Not the request's context: a closed tab must not leave it half done.
	ctx, cancel := context.WithTimeout(context.Background(), nameSessionTimeout)
	defer cancel()
	err := s.chatSender.NameSession(ctx, sessionID, name, write)
	if errors.Is(err, context.DeadlineExceeded) {
		return errNameUnanswered
	}
	return err
}

// lockName keeps a session's name from being changed between a look at it and the next
// write.
func (s *Server) lockName(sessionID string) (unlock func()) {
	lock, _ := s.nameLocks.LoadOrStore(sessionID, &sync.Mutex{})
	mutex := lock.(*sync.Mutex)
	mutex.Lock()
	return mutex.Unlock
}

func (s *Server) rememberAutoTitle(sessionID, name string, userMsgs int) error {
	if s.db == nil {
		return nil
	}
	_, err := s.db.Exec(`INSERT INTO auto_titles (session_id, name, user_msgs) VALUES (?, ?, ?)
		ON CONFLICT (session_id, name) DO UPDATE SET user_msgs = excluded.user_msgs`, sessionID, name, userMsgs)
	return err
}

func (s *Server) forgetAutoTitle(sessionID, name string) {
	if s.db == nil {
		return
	}
	if _, err := s.db.Exec(`DELETE FROM auto_titles WHERE session_id = ? AND name = ?`, sessionID, name); err != nil {
		fmt.Fprintf(os.Stderr, "forget title of %s: %v\n", sessionID, err)
	}
}

func (s *Server) isAutoTitle(sessionID, name string) (userMsgs int, ok bool) {
	if s.db == nil || name == "" {
		return 0, false
	}
	err := s.db.QueryRow(`SELECT user_msgs FROM auto_titles WHERE session_id = ? AND name = ?`, sessionID, name).Scan(&userMsgs)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		fmt.Fprintf(os.Stderr, "title of %s: %v\n", sessionID, err)
	}
	return userMsgs, err == nil
}

// mayBeAutoTitle is isAutoTitle for showing a name to others: yes when it is not known.
func (s *Server) mayBeAutoTitle(sessionID, name string) bool {
	var known bool
	err := s.db.QueryRow(`SELECT EXISTS (SELECT 1 FROM auto_titles WHERE session_id = ? AND name = ?)`, sessionID, name).Scan(&known)
	return err != nil || known
}

// copyAutoTitles is for a fork or clone, which has the names of its source.
func (s *Server) copyAutoTitles(fromID, toID string) {
	if s.db == nil {
		return
	}
	if _, err := s.db.Exec(`INSERT OR IGNORE INTO auto_titles (session_id, name, user_msgs)
		SELECT ?, name, user_msgs FROM auto_titles WHERE session_id = ?`, toID, fromID); err != nil {
		fmt.Fprintf(os.Stderr, "titles of %s: %v\n", toID, err)
	}
}
