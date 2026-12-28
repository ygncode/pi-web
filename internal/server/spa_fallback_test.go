package server

import (
	"io"
	"net/http"
	"net/http/httptest"
	"testing"

	"pi-web/internal/auth"
)

func TestSPAFallbackServesBrowserRoutesButNotAPIsOrAssets(t *testing.T) {
	s := &Server{
		auth: auth.New(""),
		renderAppShell: func(w io.Writer, bootstrap string) error {
			_, err := io.WriteString(w, "spa shell")
			return err
		},
	}
	mux := http.NewServeMux()
	s.Register(mux)

	for _, path := range []string{"/", "/login", "/session", "/settings", "/future-route", "/settings/profile"} {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "http://127.0.0.1:31415"+path, nil))
		if rec.Code != http.StatusOK || rec.Body.String() != "spa shell" {
			t.Fatalf("GET %s = (%d, %q), want SPA shell", path, rec.Code, rec.Body.String())
		}
		if got := rec.Header().Get("Content-Security-Policy"); got != "frame-ancestors 'self'; frame-src 'self'" {
			t.Fatalf("GET %s: Content-Security-Policy = %q", path, got)
		}
	}

	for _, path := range []string{"/api/unknown", "/static/assets/missing.js", "/missing.js", "/sounds/missing.mp3"} {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "http://127.0.0.1:31415"+path, nil))
		if rec.Code != http.StatusNotFound {
			t.Fatalf("GET %s = %d, want 404", path, rec.Code)
		}
	}
}
