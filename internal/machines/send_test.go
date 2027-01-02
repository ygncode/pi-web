package machines

import (
	"context"
	"errors"
	"io"
	"net/http"
	"strings"
	"testing"
)

// Another way to a machine needs neither its URL nor its token, and never gets the token.
func TestARemoteCanBeReachedAnotherWay(t *testing.T) {
	var asked []string
	var answer string
	var fails error
	remote := Remote{Machine: Machine{ID: "x", Token: "secret"}, Send: func(_ context.Context, method, path string, header http.Header, _ io.Reader) (*http.Response, error) {
		asked = append(asked, method+" "+path)
		if header.Get("Authorization") != "" || header.Get(HubHeader) != "" {
			t.Error("it is told who asks by the other way", header)
		}
		if fails != nil {
			return nil, fails
		}
		return &http.Response{StatusCode: http.StatusOK, Body: io.NopCloser(strings.NewReader(answer))}, nil
	}}
	answer = `{"ok":true,"newest":7,"made":3}`
	if got, err := remote.Order(t.Context(), "a b.jsonl", "pause", 7); err != nil || got.Newest != 7 || got.Made != 3 {
		t.Fatal(got, err)
	}
	if want := "POST " + PausePath + "?do=pause&id=a+b.jsonl&number=7"; len(asked) != 1 || asked[0] != want {
		t.Fatalf("%q, want %q", asked, want)
	}
	for _, tc := range []struct{ fails, want error }{
		{errors.New("no line"), ErrOffline}, {ErrUnsupported, ErrUnsupported}, {ErrUnauthorized, ErrUnauthorized},
	} {
		fails = tc.fails
		if _, err := remote.Sessions(t.Context()); !errors.Is(err, tc.want) {
			t.Errorf("%v: %v", tc.fails, err)
		}
	}
}

// Half an answer does not say that the pi-web there is too old.
func TestAnUnreadableAnswerIsALostOne(t *testing.T) {
	remote := Remote{Send: func(context.Context, string, string, http.Header, io.Reader) (*http.Response, error) {
		return &http.Response{StatusCode: http.StatusOK, Body: io.NopCloser(strings.NewReader(`{"ok":tr`))}, nil
	}}
	_, _, startErr := remote.WhatBecameOf(t.Context(), "n")
	_, orderErr := remote.Order(t.Context(), "a.jsonl", "pause", 1)
	_, endErr := remote.EndByPause(t.Context(), "a.jsonl")
	for name, err := range map[string]error{"start": startErr, "order": orderErr, "end": endErr} {
		if !errors.Is(err, ErrOffline) || errors.Is(err, ErrUnsupported) {
			t.Errorf("%s: %v", name, err)
		}
	}
	if _, err := remote.Version(t.Context()); !errors.Is(err, ErrUnsupported) {
		t.Error("an update still says that this is no pi-web it can update:", err)
	}
}
