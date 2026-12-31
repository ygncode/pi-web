package auth

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestOnlyTheMarkInTheContextPassesWithoutAToken(t *testing.T) {
	handler := New("secret").Wrap(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	status := func(r *http.Request) int {
		w := httptest.NewRecorder()
		handler(w, r)
		return w.Code
	}
	plain := httptest.NewRequest(http.MethodPost, "/api/chat", nil)
	// What the line gives its own requests, sent over the network.
	plain.RemoteAddr, plain.Host = "remote", "remote.invalid"
	if got := status(plain); got != http.StatusUnauthorized {
		t.Fatalf("without the mark: %d", got)
	}
	if got := status(plain.WithContext(WithRemoteLine(plain.Context(), "website:test"))); got != http.StatusNoContent {
		t.Fatalf("with the mark: %d", got)
	}
}
