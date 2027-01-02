package machines

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"strconv"
	"time"
)

const sessionsTimeout = 4 * time.Second

// Session is one row of a machine's session list.
type Session struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Project      string `json:"project"`
	Model        string `json:"model"`
	LastActivity string `json:"lastActivity"`
	// Held: its first message waits for room there.
	Held bool `json:"held"`
	// StartedBy is the session there that started it.
	StartedBy string `json:"startedBy"`
}

// Sessions are those that are not archived.
func (r Remote) Sessions(ctx context.Context) ([]Session, error) {
	var index struct {
		Sessions []Session `json:"sessions"`
	}
	if err := r.call(ctx, sessionsTimeout, http.MethodGet, "/api/session-index", &index); err != nil {
		return nil, err
	}
	if index.Sessions == nil {
		return nil, ErrUnsupported // not "all are archived"
	}
	return index.Sessions, nil
}

// Work is what a session does now. A shell command of the user and a compaction that he
// asked for run without a response.
type Work struct{ IsRunning, IsResponding bool }

func (r Remote) Work(ctx context.Context, sessionID string) (Work, error) {
	var status struct {
		State      string `json:"state"`
		BashOnly   bool   `json:"bashOnly"`
		Compaction *struct {
			State  string `json:"state"`
			Reason string `json:"reason"`
		} `json:"compaction"`
	}
	err := r.call(ctx, sessionsTimeout, http.MethodGet, "/api/worker-status?id="+url.QueryEscape(sessionID), &status)
	isRunning := status.State == "running"
	isCompacting := status.Compaction != nil && status.Compaction.State == "running" && status.Compaction.Reason == "manual"
	return Work{isRunning, isRunning && !status.BashOnly && !isCompacting}, err
}

// CountEntries is how many entries a session has.
func (r Remote) CountEntries(ctx context.Context, sessionID string) (int, error) {
	total, _, err := r.entries(ctx, sessionID, 0, 0)
	return total, err
}

// Entries are count entries of a session from one on, as its file has them.
func (r Remote) Entries(ctx context.Context, sessionID string, from, count int) ([]json.RawMessage, error) {
	_, entries, err := r.entries(ctx, sessionID, from, count)
	return entries, err
}

func (r Remote) entries(ctx context.Context, sessionID string, from, count int) (int, []json.RawMessage, error) {
	var session struct {
		Total   int               `json:"total"`
		Entries []json.RawMessage `json:"entries"`
	}
	query := url.Values{"id": {sessionID}, "images": {"later"}, "from": {strconv.Itoa(from)}, "count": {strconv.Itoa(count)}}
	err := r.call(ctx, sessionsTimeout, http.MethodGet, "/api/session?"+query.Encode(), &session)
	return session.Total, session.Entries, err
}
