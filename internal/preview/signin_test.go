package preview

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"pi-web/internal/auth"
)

// signIn returns the cookie a browser gets from pi-web.
func signIn(t *testing.T, middleware *auth.Middleware) *http.Cookie {
	t.Helper()
	rec := httptest.NewRecorder()
	middleware.Wrap(func(http.ResponseWriter, *http.Request) {})(rec, httptest.NewRequest(http.MethodGet, "/?token=dummy-token", nil))
	cookies := rec.Result().Cookies()
	if len(cookies) != 1 || cookies[0].Name != auth.TokenCookieName {
		t.Fatalf("cookies = %v", cookies)
	}
	return cookies[0]
}

func TestSignedInByPiWebsCookieOnly(t *testing.T) {
	middleware := auth.New("dummy-token")
	signedIn := SignedInBy(middleware)
	cookie := signIn(t, middleware)
	for name, tc := range map[string]struct {
		change func(*http.Request)
		want   bool
	}{
		"cookie": {func(r *http.Request) { r.AddCookie(cookie) }, true},
		"with the app's own token": {func(r *http.Request) {
			r.AddCookie(cookie)
			r.URL.RawQuery = "token=vite"
			r.Header.Set("Authorization", "Bearer app")
		}, true},
		"app's form with a token": {func(r *http.Request) {
			r.AddCookie(cookie)
			r.Method = http.MethodPost
			r.Header.Set("Accept", "text/html")
		}, true},
		"nothing":                {func(*http.Request) {}, false},
		"wrong cookie":           {func(r *http.Request) { r.AddCookie(&http.Cookie{Name: auth.TokenCookieName, Value: "evil"}) }, false},
		"token without a cookie": {func(r *http.Request) { r.URL.RawQuery = "token=dummy-token" }, false},
	} {
		r := httptest.NewRequest(http.MethodGet, "/", nil)
		tc.change(r)
		if got := signedIn(r); got != tc.want {
			t.Errorf("%s: %v, want %v", name, got, tc.want)
		}
	}
}

func TestTokenOf(t *testing.T) {
	isToken := TokenOf(auth.New("dummy-token"))
	if !isToken("dummy-token") || isToken("") || isToken("vite") {
		t.Error("does not tell pi-web's token from others")
	}
	if TokenOf(auth.New(""))("anything") {
		t.Error("without a token, nothing is one")
	}
}
