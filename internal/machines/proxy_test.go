package machines

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync/atomic"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/chat"
)

const fixtureToken = "fixture-remote-token"

func proxyTo(t *testing.T, target string) http.Handler {
	t.Helper()
	t.Setenv(AllowLoopbackEnv, "1")
	return NewProxy(func(id string) (Machine, bool) {
		return Machine{ID: id, URL: target, Token: fixtureToken}, id == "test"
	})
}

func TestProxyKeepsCredentialsAtTheHub(t *testing.T) {
	remote := httptest.NewServer(auth.New(fixtureToken).Wrap(func(w http.ResponseWriter, r *http.Request) {
		for _, key := range []string{
			"Cookie", "X-Pi-Token", "Origin", "Referer", "Sec-Fetch-Site", "Sec-Fetch-Mode",
			"Tailscale-User-Login", "X-Forwarded-For", "Forwarded", "Idempotency-Key",
		} {
			if len(r.Header.Values(key)) != 0 {
				t.Errorf("browser header %s reached the remote", key)
			}
		}
		if values := r.Header.Values("Authorization"); len(values) != 1 || values[0] != "Bearer "+fixtureToken {
			t.Error("expected only the remote authorization header")
		}
		if r.URL.Query().Has("token") || r.URL.Query().Get("id") != "a/b &c" || len(r.URL.Query()["tag"]) != 2 {
			t.Error("expected query with all data parameters but no token")
		}
		http.SetCookie(w, &http.Cookie{Name: auth.TokenCookieName, Value: fixtureToken, Path: "/"})
		w.Header().Set("Refresh", "0;url=/")
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Content-Type", "application/json")
		io.WriteString(w, `{"ok":true}`)
	}))
	defer remote.Close()
	proxy := proxyTo(t, remote.URL)
	for _, method := range []string{http.MethodGet, http.MethodHead, http.MethodPost} {
		req := httptest.NewRequest(method, "https://hub.example/m/test/api/session?token=a&to%6ben=b&id=a%2Fb+%26c&tag=one&tag=two", nil)
		for _, header := range []string{
			"Cookie", "Authorization", "X-Pi-Token", "Origin", "Referer", "Sec-Fetch-Site", "Sec-Fetch-Mode",
			"Tailscale-User-Login", "X-Forwarded-For", "Forwarded", "Idempotency-Key",
		} {
			req.Header.Set(header, "hub-fixture")
		}
		rec := httptest.NewRecorder()
		proxy.ServeHTTP(rec, req)
		if rec.Code != http.StatusOK || rec.Header().Get("X-Content-Type-Options") != "nosniff" {
			t.Errorf("%s: status=%d, want 200 with nosniff", method, rec.Code)
		}
		for _, key := range []string{"Set-Cookie", "Refresh", "Access-Control-Allow-Origin"} {
			if len(rec.Header().Values(key)) != 0 {
				t.Errorf("%s: unexpected upstream header %s", method, key)
			}
		}
	}
}

func TestProxyErrorResponses(t *testing.T) {
	for _, tt := range []struct {
		name       string
		path       string
		status     int
		mediaType  string
		wantStatus int
		code       string
	}{
		{"unknown machine", "/m/gone/api/settings", 0, "", 404, CodeUnknown},
		{"remote rejected token", "/m/test/api/settings", 401, "text/html", 502, CodeUnauthorized},
		{"remote redirected", "/m/test/api/settings", 307, "text/html", 502, CodeOffline},
		{"remote HTML", "/m/test/api/settings", 200, "text/html", 502, CodeOffline},
		{"remote script", "/m/test/api/settings", 200, "application/javascript", 502, CodeOffline},
		{"Tailscale backend unavailable", "/m/test/api/settings", 502, "text/plain", 502, CodeOffline},
		{"still a forwarded app error", "/m/test/api/compact", 503, "application/json", 503, ""},
		{"offline", "/m/test/api/settings", 0, "", 502, CodeOffline},
	} {
		t.Run(tt.name, func(t *testing.T) {
			remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
				w.Header().Set("Content-Type", tt.mediaType)
				if tt.status == http.StatusTemporaryRedirect {
					w.Header().Set("Location", "/not-forwarded")
				}
				w.WriteHeader(tt.status)
				if tt.wantStatus == tt.status {
					io.WriteString(w, `{"error":"remote app error"}`)
				}
			}))
			defer remote.Close()
			target := remote.URL
			if tt.status == 0 {
				target = "http://127.0.0.1:1"
			}
			rec := httptest.NewRecorder()
			proxyTo(t, target).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, tt.path, nil))
			var payload struct{ Code, Error string }
			if err := json.Unmarshal(rec.Body.Bytes(), &payload); err != nil || rec.Code != tt.wantStatus || payload.Code != tt.code || payload.Error == "" {
				t.Fatalf("status=%d body=%q, want %d with code %q", rec.Code, rec.Body, tt.wantStatus, tt.code)
			}
			if rec.Header().Get("Location") != "" {
				t.Fatal("upstream redirect escaped")
			}
		})
	}
}

func TestProxyDoesNotReplayAnUnacknowledgedWrite(t *testing.T) {
	var writes atomic.Int32
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		writes.Add(1)
		io.Copy(io.Discard, r.Body)
		// The remote can complete a mutation and lose its connection before
		// the hub knows the result. Do not send the mutation again.
		conn, _, err := http.NewResponseController(w).Hijack()
		if err != nil {
			t.Error(err)
			return
		}
		conn.Close()
	}))
	defer remote.Close()
	proxy := proxyTo(t, remote.URL)
	path := "/m/test/api/chat"
	proxy.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(http.MethodGet, path, nil))
	req := httptest.NewRequest(http.MethodPost, path, strings.NewReader("message=hello"))
	req.Header.Set("Idempotency-Key", "browser-fixture")
	rec := httptest.NewRecorder()
	proxy.ServeHTTP(rec, req)
	if rec.Code != http.StatusBadGateway || writes.Load() != 1 {
		t.Fatalf("status=%d writes=%d, want 502 and exactly one write", rec.Code, writes.Load())
	}
}

func TestProxyRejectsOversizeUploads(t *testing.T) {
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// A remote that has no size limit still can't receive too many bytes.
		n, err := io.Copy(io.Discard, r.Body)
		if n > chat.DefaultMaxRequestBytes || err == nil {
			t.Errorf("remote read %d bytes with error %v", n, err)
		}
	}))
	defer remote.Close()
	proxy := proxyTo(t, remote.URL)
	for _, size := range []int64{-1, chat.DefaultMaxRequestBytes + 1} {
		req := httptest.NewRequest(http.MethodPost, "/m/test/api/chat", io.LimitReader(zeroReader{}, chat.DefaultMaxRequestBytes+1))
		req.ContentLength = size
		rec := httptest.NewRecorder()
		proxy.ServeHTTP(rec, req)
		if rec.Code != http.StatusRequestEntityTooLarge {
			t.Errorf("length %d: status=%d body=%q, want 413", size, rec.Code, rec.Body)
		}
	}
}

type zeroReader struct{}

func (zeroReader) Read(p []byte) (int, error) {
	clear(p)
	return len(p), nil
}

func TestEligibleProxyTarget(t *testing.T) {
	for _, tt := range []struct {
		url, flag string
		ok        bool
	}{
		{"https://remote.example.ts.net:31415", "", true},
		{"http://remote.example.ts.net:31415", "", false},
		{"https://example.com", "", false},
		{"https://remote.example.ts.net.other.test", "", false},
		{"https://user@remote.example.ts.net", "", false},
		{"http://127.0.0.1:31415", "", false},
		{"http://127.0.0.1:31415", "1", true},
		{"http://example.com", "1", false},
	} {
		t.Run(strings.TrimPrefix(tt.url, "https://")+"/"+tt.flag, func(t *testing.T) {
			t.Setenv(AllowLoopbackEnv, tt.flag)
			target, err := url.Parse(tt.url)
			if err != nil {
				t.Fatal(err)
			}
			if got := eligibleProxyTarget(target); got != tt.ok {
				t.Errorf("eligibleProxyTarget = %v, want %v", got, tt.ok)
			}
		})
	}
}
