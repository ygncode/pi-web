package preview

import (
	"net/http"
	"net/url"

	"pi-web/internal/auth"
)

// The sign-in is decided by pi-web's own middleware, but never on the app's
// request itself: apps use ?token= and Authorization too, and the middleware
// would refuse those as a wrong pi-web token.

// SignedInBy accepts requests whose cookies sign in to pi-web. The other headers
// tell that a request comes from another device, which needs a token.
func SignedInBy(middleware *auth.Middleware) func(*http.Request) bool {
	return func(r *http.Request) bool {
		header := http.Header{}
		for _, name := range []string{"Cookie", "X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto", "Forwarded"} {
			if values := r.Header.Values(name); len(values) > 0 {
				header[name] = values
			}
		}
		return allows(middleware, r.Host, header)
	}
}

// TokenOf recognizes the token of middleware.
func TokenOf(middleware *auth.Middleware) func(string) bool {
	return func(value string) bool {
		return middleware.Enabled() && value != "" &&
			allows(middleware, "localhost", http.Header{"X-Pi-Token": {value}})
	}
}

func allows(middleware *auth.Middleware, host string, header http.Header) bool {
	allowed := false
	question := &http.Request{Method: http.MethodGet, Host: host, URL: &url.URL{Path: "/"}, Header: header}
	middleware.Wrap(func(http.ResponseWriter, *http.Request) { allowed = true })(discard{}, question)
	return allowed
}

type discard struct{}

func (discard) Header() http.Header         { return http.Header{} }
func (discard) Write(p []byte) (int, error) { return len(p), nil }
func (discard) WriteHeader(int)             {}
