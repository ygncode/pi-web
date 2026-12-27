package machines

import (
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
)

func TestRemoteAnswers(t *testing.T) {
	t.Setenv(AllowLoopbackEnv, "1")
	for _, tc := range []struct {
		name   string
		status int
		body   string
		want   error
	}{
		{"ok", 200, `{"status":"updated"}`, nil},
		{"not pi-web", 200, `<html>`, ErrUnsupported},
		{"token", 401, "unauthorized", ErrUnauthorized},
		{"no endpoint", 404, "404 page not found", ErrUnsupported},
		{"Tailscale Serve without pi-web", 502, "bad gateway", ErrOffline},
		{"redirect", 302, "", ErrOffline},
		{"its own error", 500, `{"error":"update failed: \u001b[31mno space\u001b[0m"}`, RefusedError("update failed: no space")},
		{"echoed token", 500, `{"error":"bad fixture-remote-token"}`, RefusedError("bad …")},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var requests atomic.Int32
			remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				requests.Add(1)
				if r.Method != http.MethodPost || r.URL.String() != "/api/update" || r.Header.Get("Authorization") != "Bearer "+fixtureToken {
					t.Errorf("got %s %s", r.Method, r.URL)
				}
				w.Header().Set("Location", "/elsewhere")
				w.WriteHeader(tc.status)
				io.WriteString(w, tc.body)
			}))
			defer remote.Close()
			err := Remote{Machine{URL: remote.URL, Token: fixtureToken}}.Install(t.Context())
			if !errors.Is(err, tc.want) || (tc.want == nil && err != nil) {
				t.Errorf("err = %v, want %v", err, tc.want)
			}
			if requests.Load() != 1 {
				t.Errorf("%d requests, want 1", requests.Load())
			}
		})
	}
}

func TestRemoteInstallIsNotRepeatedWhenTheConnectionDrops(t *testing.T) {
	t.Setenv(AllowLoopbackEnv, "1")
	var requests atomic.Int32
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		requests.Add(1)
		conn, _, err := w.(http.Hijacker).Hijack()
		if err != nil {
			t.Error(err)
			return
		}
		conn.Close()
	}))
	defer remote.Close()
	if err := (Remote{Machine{URL: remote.URL}}).Install(t.Context()); !errors.Is(err, ErrOffline) {
		t.Errorf("err = %v", err)
	}
	if requests.Load() != 1 {
		t.Errorf("%d requests, want 1", requests.Load())
	}
}

func TestRemoteRefusesAnIneligibleURL(t *testing.T) {
	t.Setenv(AllowLoopbackEnv, "")
	remote := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { t.Error("the token left the hub") }))
	defer remote.Close()
	if err := (Remote{Machine{URL: remote.URL, Token: fixtureToken}}).Restart(t.Context()); !errors.Is(err, ErrOffline) {
		t.Errorf("err = %v", err)
	}
}

func TestRefusedErrorKeepsTheEnd(t *testing.T) {
	message := string(NewRefusedError(strings.Repeat("é", 5000) + "the reason"))
	if !strings.HasSuffix(message, "the reason") || len([]rune(message)) != maxErrorRunes+1 {
		t.Errorf("%d runes: %.40q…", len([]rune(message)), message)
	}
}

func TestProcessReplacedBy(t *testing.T) {
	before := Process{PID: 7, Uptime: 100}
	for _, tc := range []struct {
		later Process
		want  bool
	}{
		{Process{PID: 7, Uptime: 102}, false},
		{Process{PID: 8, Uptime: 200}, true},
		{Process{PID: 7, Uptime: 1}, true},
	} {
		if got := before.ReplacedBy(tc.later); got != tc.want {
			t.Errorf("ReplacedBy(%+v) = %v", tc.later, got)
		}
	}
}
