package machines

import (
	"context"
	"net/http"
	"net/url"
	"strconv"
)

// PausePath is for the computer of a swarm's lead. Nobody else needs it, so the proxy does
// not pass it on.
const PausePath = "/api/pause-session"

// Order is what: pause, stop or resume. The machine does not follow one with a lower number
// than the newest it got. made is which end a pause has made there last, 0 for none.
// ErrUnsupported: the pi-web there knows no pause.
func (r Remote) Order(ctx context.Context, sessionID, what string, number int64) (made int64, err error) {
	var answer struct {
		OK   bool  `json:"ok"`
		Made int64 `json:"made"`
	}
	query := url.Values{"id": {sessionID}, "do": {what}, "number": {strconv.FormatInt(number, 10)}}
	if err := r.call(ctx, sessionsTimeout, http.MethodPost, PausePath+"?"+query.Encode(), &answer); err != nil {
		return 0, err
	}
	if !answer.OK {
		return 0, ErrUnsupported
	}
	return answer.Made, nil
}

// MadeEnd is which end a pause has made there last, as in the answer to an order.
func (r Remote) MadeEnd(ctx context.Context, sessionID string) (made int64, err error) {
	var answer struct {
		OK   bool  `json:"ok"`
		Made int64 `json:"made"`
	}
	if err := r.call(ctx, sessionsTimeout, http.MethodGet, PausePath+"?id="+url.QueryEscape(sessionID), &answer); err != nil {
		return 0, err
	}
	if !answer.OK {
		return 0, ErrUnsupported
	}
	return answer.Made, nil
}

// Cancel stops the run of a session at once. Every version knows it.
func (r Remote) Cancel(ctx context.Context, sessionID string) error {
	return r.call(ctx, sessionsTimeout, http.MethodPost, "/api/chat/cancel?id="+url.QueryEscape(sessionID), &struct{}{})
}
