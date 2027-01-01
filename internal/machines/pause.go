package machines

import (
	"context"
	"net/http"
	"net/url"
)

// PausePath is for the computer of a swarm's lead. Nobody else needs it, so the proxy does
// not pass it on.
const PausePath = "/api/pause-session"

// Order is what: pause, stop or resume. wasAtWork: the pause ends a run there.
// ErrUnsupported: the pi-web there knows no pause.
func (r Remote) Order(ctx context.Context, sessionID, what string) (wasAtWork bool, err error) {
	var answer struct {
		OK        bool `json:"ok"`
		WasAtWork bool `json:"wasAtWork"`
	}
	query := url.Values{"id": {sessionID}, "do": {what}}
	if err := r.call(ctx, sessionsTimeout, http.MethodPost, PausePath+"?"+query.Encode(), &answer); err != nil {
		return false, err
	}
	if !answer.OK {
		return false, ErrUnsupported
	}
	return answer.WasAtWork, nil
}

// Cancel stops the run of a session at once. Every version knows it.
func (r Remote) Cancel(ctx context.Context, sessionID string) error {
	return r.call(ctx, sessionsTimeout, http.MethodPost, "/api/chat/cancel?id="+url.QueryEscape(sessionID), &struct{}{})
}
