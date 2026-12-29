package auth

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func sessionCookie(t *testing.T, rec *httptest.ResponseRecorder) *http.Cookie {
	t.Helper()
	for _, c := range rec.Result().Cookies() {
		if c.Name == TokenCookieName {
			return c
		}
	}
	t.Fatalf("no %s cookie was set", TokenCookieName)
	return nil
}

func signsIn(a *Middleware, cookies ...string) bool {
	return cookieRequest(a, cookies...).Code == http.StatusOK
}

func cookieRequest(a *Middleware, cookies ...string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodGet, "/api/sessions", nil)
	for _, value := range cookies {
		req.AddCookie(&http.Cookie{Name: TokenCookieName, Value: value})
	}
	rec := httptest.NewRecorder()
	a.Wrap(okHandler)(rec, req)
	return rec
}

func withKey(t *testing.T, token, path string) *Middleware {
	t.Helper()
	a := New(token)
	if err := a.LoadSessionKey(path); err != nil {
		t.Fatal(err)
	}
	return a
}

func TestSignInNeverSendsTheTokenBack(t *testing.T) {
	const token = "dummy-token"
	form := func() *http.Request {
		req := httptest.NewRequest(http.MethodPost, "/", strings.NewReader("token="+token))
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		req.Header.Set("Accept", "text/html")
		return req
	}
	oldCookie := httptest.NewRequest(http.MethodGet, "/", nil)
	oldCookie.AddCookie(&http.Cookie{Name: TokenCookieName, Value: token})
	for name, req := range map[string]*http.Request{
		"link":       httptest.NewRequest(http.MethodGet, "/?token="+token, nil),
		"form":       form(),
		"old cookie": oldCookie,
	} {
		t.Run(name, func(t *testing.T) {
			a := New(token)
			rec := httptest.NewRecorder()
			a.Wrap(okHandler)(rec, req)
			cookie := sessionCookie(t, rec)
			for header, values := range rec.Header() {
				if strings.Contains(strings.Join(values, "\n"), token) {
					t.Errorf("%s holds the token", header)
				}
			}
			if !signsIn(a, cookie.Value) {
				t.Error("the new cookie does not sign in")
			}
			if !cookie.HttpOnly || cookie.SameSite != http.SameSiteLaxMode || cookie.Path != "/" || cookie.MaxAge != 30*24*60*60 {
				t.Errorf("cookie attributes: %v", cookie)
			}
		})
	}
}

func TestOldCookieStaysSignedInAndIsReplaced(t *testing.T) {
	a := New("dummy-token")
	rec := cookieRequest(a, "dummy-token")
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200 without a redirect", rec.Code)
	}
	if !signsIn(a, sessionCookie(t, rec).Value) {
		t.Fatal("the replacement does not sign in")
	}
}

func TestHeaderSignInSetsNoCookie(t *testing.T) {
	a := New("dummy-token")
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("X-Pi-Token", "dummy-token")
	rec := httptest.NewRecorder()
	a.Wrap(okHandler)(rec, req)
	if rec.Code != http.StatusOK || len(rec.Result().Cookies()) != 0 {
		t.Fatalf("status = %d, cookies = %v", rec.Code, rec.Result().Cookies())
	}
}

func TestSessionIsNoToken(t *testing.T) {
	a := New("dummy-token")
	session := a.newSession()
	for name, req := range map[string]*http.Request{
		"query":  httptest.NewRequest(http.MethodGet, "/?token="+session, nil),
		"header": httptest.NewRequest(http.MethodGet, "/", nil),
	} {
		if name == "header" {
			req.Header.Set("Authorization", "Bearer "+session)
		}
		rec := httptest.NewRecorder()
		a.Wrap(okHandler)(rec, req)
		if rec.Code != http.StatusUnauthorized {
			t.Errorf("%s: status = %d, want 401", name, rec.Code)
		}
	}
}

func TestSessionSurvivesRestartButNotANewToken(t *testing.T) {
	path := filepath.Join(t.TempDir(), "pi-web", "session-key")
	before := withKey(t, "dummy-token", path)
	first, second := before.newSession(), before.newSession()

	restarted := withKey(t, "dummy-token", path)
	if !signsIn(restarted, first) || !signsIn(restarted, second) {
		t.Error("a restart signs browsers out")
	}
	newToken := withKey(t, "another-token", path)
	if signsIn(newToken, first) || signsIn(newToken, "dummy-token") {
		t.Error("a browser stays signed in after the token changed")
	}
	if signsIn(New("dummy-token"), first) {
		t.Error("a session is valid without the key: it can be computed from the token")
	}
}

func TestSessionExpires(t *testing.T) {
	a := New("dummy-token")
	now := time.Now()
	a.now = func() time.Time { return now }
	session := a.newSession()
	now = now.Add(sessionLifetime - time.Second)
	if !signsIn(a, session) {
		t.Error("the session ended early")
	}
	now = now.Add(time.Second)
	if signsIn(a, session) {
		t.Error("the session is still valid after its lifetime")
	}
}

func TestForgedSessionsAreRejected(t *testing.T) {
	a := New("dummy-token")
	expires, signature, _ := strings.Cut(a.newSession(), ".")
	for _, value := range []string{
		"", ".", expires, expires + ".", "9" + expires + "." + signature, expires + "." + signature + "0",
		New("dummy-token").newSession(), New("").newSession(),
	} {
		if signsIn(a, value) {
			t.Errorf("%q signs in", value)
		}
	}
}

// Another program on the hostname can add a cookie of the same name, for
// example with a longer path, which the browser then sends first.
func TestForeignCookieOfTheSameNameDoesNotSignOut(t *testing.T) {
	a := New("dummy-token")
	if !signsIn(a, "foreign", a.newSession()) || !signsIn(a, a.newSession(), "foreign") {
		t.Fatal("a second cookie of the same name signs the browser out")
	}
	sessionCookie(t, cookieRequest(a, a.newSession(), "dummy-token")) // the token is still replaced
}

func TestSessionKeyFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "session-key")
	withKey(t, "dummy-token", path)
	info, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	if info.Size() != sessionKeySize || info.Mode().Perm()&0o077 != 0 && os.PathSeparator == '/' {
		t.Errorf("size %d, mode %v", info.Size(), info.Mode())
	}

	if err := os.WriteFile(path, nil, 0o600); err != nil {
		t.Fatal(err)
	}
	session := withKey(t, "dummy-token", path).newSession()
	if !signsIn(withKey(t, "dummy-token", path), session) {
		t.Error("a damaged key file was not replaced")
	}

	unreadable := New("dummy-token")
	if err := unreadable.LoadSessionKey(t.TempDir()); err == nil {
		t.Error("no error for a key that cannot be read")
	}
	if !signsIn(unreadable, unreadable.newSession()) || signsIn(unreadable, New("dummy-token").newSession()) {
		t.Error("without a file the key must still be random and work")
	}
}
