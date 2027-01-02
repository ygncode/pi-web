package machines

import (
	"context"
	"net/http"
	"net/url"
)

// StartPath says what became of a start whose answer got lost. Like PausePath it is only
// for the computer of a swarm's lead, and not passed on.
const StartPath = "/api/swarm-start"

// WhatBecameOf a start: the session it made, or "" and none will be made for this number
// any more. isOpen: it is being made right now. ErrUnsupported: the pi-web there keeps no
// numbers.
func (r Remote) WhatBecameOf(ctx context.Context, number string) (sessionID string, isOpen bool, err error) {
	var answer struct {
		OK     bool   `json:"ok"`
		ID     string `json:"id"`
		IsOpen bool   `json:"isOpen"`
	}
	if err := r.call(ctx, sessionsTimeout, http.MethodPost, StartPath+"?number="+url.QueryEscape(number), &answer); err != nil {
		return "", false, err
	}
	if !answer.OK {
		return "", false, ErrUnsupported
	}
	return answer.ID, answer.IsOpen, nil
}
