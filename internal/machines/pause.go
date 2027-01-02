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

// Followed is the answer to an order. Newest is the highest number the machine has had for
// the session: when it is above the order's own, the order was not followed. Made is which
// end a pause has made there last, 0 for none.
type Followed struct {
	OK     bool  `json:"ok"`
	Newest int64 `json:"newest"`
	Made   int64 `json:"made"`
}

// Order is what: pause, stop or resume. ErrUnsupported: the pi-web there knows no pause.
func (r Remote) Order(ctx context.Context, sessionID, what string, number int64) (Followed, error) {
	var answer Followed
	query := url.Values{"id": {sessionID}, "do": {what}, "number": {strconv.FormatInt(number, 10)}}
	if err := r.call(ctx, sessionsTimeout, http.MethodPost, PausePath+"?"+query.Encode(), &answer); err != nil {
		return Followed{}, err
	}
	if !answer.OK {
		return Followed{}, ErrUnsupported
	}
	return answer, nil
}

// MadeEnd is which end a pause has made there last, as in the answer to an order. isEnding:
// the run that it ends is not over yet.
func (r Remote) MadeEnd(ctx context.Context, sessionID string) (made int64, isEnding bool, err error) {
	var answer struct {
		OK       bool  `json:"ok"`
		Made     int64 `json:"made"`
		IsEnding bool  `json:"isEnding"`
	}
	if err := r.call(ctx, sessionsTimeout, http.MethodGet, PausePath+"?id="+url.QueryEscape(sessionID), &answer); err != nil {
		return 0, false, err
	}
	if !answer.OK {
		return 0, false, ErrUnsupported
	}
	return answer.Made, answer.IsEnding, nil
}

// Cancel stops the run of a session at once. Every version knows it.
func (r Remote) Cancel(ctx context.Context, sessionID string) error {
	return r.call(ctx, sessionsTimeout, http.MethodPost, "/api/chat/cancel?id="+url.QueryEscape(sessionID), &struct{}{})
}
