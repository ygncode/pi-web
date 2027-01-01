package machines

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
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

func (r Remote) IsRunning(ctx context.Context, sessionID string) (bool, error) {
	var status struct {
		State string `json:"state"`
	}
	err := r.call(ctx, sessionsTimeout, http.MethodGet, "/api/worker-status?id="+url.QueryEscape(sessionID), &status)
	return status.State == "running", err
}

// LastEntries are the last ones of a session, oldest first, as its file has them.
func (r Remote) LastEntries(ctx context.Context, sessionID string) ([]json.RawMessage, error) {
	var session struct {
		Entries []json.RawMessage `json:"entries"`
	}
	path := "/api/session?paginate=1&outline=later&images=later&id=" + url.QueryEscape(sessionID)
	err := r.call(ctx, sessionsTimeout, http.MethodGet, path, &session)
	return session.Entries, err
}
