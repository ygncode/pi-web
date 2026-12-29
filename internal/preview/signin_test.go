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

// Whoever publishes the port, also the user with a rule of his own: Tailscale
// keeps a forged Host, but adds these headers.
func TestWithoutATokenOnlyThisComputerOpensAPreview(t *testing.T) {
	for _, tc := range []struct {
		name, token, forwarded string
		want                   int
	}{
		{name: "this computer", want: http.StatusOK},
		{name: "X-Forwarded-For", forwarded: "X-Forwarded-For", want: http.StatusUnauthorized},
		{name: "X-Forwarded-Host", forwarded: "X-Forwarded-Host", want: http.StatusUnauthorized},
		{name: "X-Forwarded-Proto", forwarded: "X-Forwarded-Proto", want: http.StatusUnauthorized},
		{name: "Forwarded", forwarded: "Forwarded", want: http.StatusUnauthorized},
		{name: "signed in with a token", token: "dummy-token", forwarded: "X-Forwarded-For", want: http.StatusOK},
	} {
		t.Run(tc.name, func(t *testing.T) {
			reached := false
			port := startApp(t, func(http.ResponseWriter, *http.Request) { reached = true })
			middleware := auth.New(tc.token)
			proxy := newProxy(port, []string{"localhost:31420"}, nil, SignedInBy(middleware), TokenOf(middleware))
			r := httptest.NewRequest(http.MethodGet, "/", nil)
			r.Host = "localhost:31420"
			if tc.token != "" {
				r.AddCookie(signIn(t, middleware))
			}
			if tc.forwarded != "" {
				r.Header.Set(tc.forwarded, "100.64.0.9")
			}
			rec := httptest.NewRecorder()
			proxy.ServeHTTP(rec, r)
			if rec.Code != tc.want || reached != (tc.want == http.StatusOK) {
				t.Fatalf("status = %d, want %d; reached the app: %v", rec.Code, tc.want, reached)
			}
		})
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
