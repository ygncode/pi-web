package auth

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

const (
	// TokenCookieName is the session cookie. It held the token itself in older
	// versions; under the same name a new one overwrites it.
	TokenCookieName = "pi_token"
	sessionLifetime = 30 * 24 * time.Hour
	sessionKeySize  = 32
)

// LoadSessionKey reads the key that signs session cookies, or creates it, so
// that browsers stay signed in when pi-web restarts. Call it before serving.
// Without it, or after an error, the key lasts as long as the process.
func (a *Middleware) LoadSessionKey(path string) error {
	key, err := os.ReadFile(path)
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	if len(key) == sessionKeySize {
		a.sessionKey = key
		return nil
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	return os.WriteFile(path, a.sessionKey, 0o600)
}

func newSessionKey() []byte {
	key := make([]byte, sessionKeySize)
	rand.Read(key) // never fails: it ends the program instead
	return key
}

// newSession returns a cookie value that proves a sign-in: when it expires, and
// a signature. The browser sends it to every program on this hostname, whatever
// the port, so the token must not follow from it. The random key in the
// signature also stops anyone from testing guesses of a short token against it.
func (a *Middleware) newSession() string {
	expires := strconv.FormatInt(a.now().Add(sessionLifetime).Unix(), 10)
	return expires + "." + a.signSession(expires)
}

func (a *Middleware) signSession(expires string) string {
	mac := hmac.New(sha256.New, a.sessionKey)
	mac.Write([]byte(expires + "." + a.token))
	return hex.EncodeToString(mac.Sum(nil))
}

func (a *Middleware) validSession(value string) bool {
	expires, signature, _ := strings.Cut(value, ".")
	if !hmac.Equal([]byte(signature), []byte(a.signSession(expires))) {
		return false
	}
	unix, err := strconv.ParseInt(expires, 10, 64)
	return err == nil && a.now().Unix() < unix
}

// checkCookies reports whether a cookie signs the request in, and whether that
// cookie still holds the token, as those of older versions did. It looks at all
// of them because another program on this hostname can add one of the same name.
func (a *Middleware) checkCookies(r *http.Request) (signedIn, holdsToken bool) {
	for _, cookie := range r.CookiesNamed(TokenCookieName) {
		if a.matches(cookie.Value) {
			return true, true
		}
		signedIn = signedIn || a.validSession(cookie.Value)
	}
	return signedIn, false
}

func (a *Middleware) setSessionCookie(w http.ResponseWriter, r *http.Request) {
	http.SetCookie(w, &http.Cookie{
		Name:     TokenCookieName,
		Value:    a.newSession(),
		Path:     "/",
		HttpOnly: true,
		Secure:   isTLSRequest(r),
		SameSite: http.SameSiteLaxMode,
		MaxAge:   int(sessionLifetime.Seconds()),
	})
}
