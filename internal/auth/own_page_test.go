package auth

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestFromOwnPage(t *testing.T) {
	open := func() *Middleware { return New("") }
	insecure := func() *Middleware { a := New(""); a.AllowAnyHost(); return a }
	withToken := func() *Middleware { return New("secret") }
	for name, tc := range map[string]struct {
		auth         *Middleware
		host, origin string
		want         bool
	}{
		"own page":                            {open(), "127.0.0.1:31415", "http://127.0.0.1:31415", true},
		"own page by name":                    {open(), "localhost:31415", "http://localhost:31415", true},
		"own page over HTTPS":                 {withToken(), "mini.tail.ts.net:31415", "https://mini.tail.ts.net:31415", true},
		"own page on a default port":          {withToken(), "mini.tail.ts.net", "https://mini.tail.ts.net", true},
		"another website":                     {open(), "127.0.0.1:31415", "https://evil.example", false},
		"another website, with token":         {withToken(), "mini.tail.ts.net:31415", "https://evil.example", false},
		"another port of the same host":       {open(), "127.0.0.1:31415", "http://127.0.0.1:5173", false},
		"another port, with token":            {withToken(), "mini.tail.ts.net:31415", "https://mini.tail.ts.net:9443", false},
		"localhost is not 127.0.0.1":          {open(), "127.0.0.1:31415", "http://localhost:31415", false},
		"sandboxed page":                      {open(), "127.0.0.1:31415", "null", false},
		"no origin":                           {open(), "127.0.0.1:31415", "", false},
		"DNS rebinding":                       {open(), "evil.example:31415", "http://evil.example:31415", false},
		"DNS rebinding with --insecure":       {insecure(), "evil.example:31415", "http://evil.example:31415", false},
		"IP address with --insecure":          {insecure(), "192.168.1.20:31415", "http://192.168.1.20:31415", true},
		"name that starts like an IP address": {insecure(), "127.0.0.1.evil.example", "http://127.0.0.1.evil.example", false},
	} {
		t.Run(name, func(t *testing.T) {
			// A WebSocket starts as a GET, which allowsBrowserOrigin lets through.
			r := httptest.NewRequest(http.MethodGet, "/", nil)
			r.Host = tc.host
			if tc.origin != "" {
				r.Header.Set("Origin", tc.origin)
			}
			if got := tc.auth.FromOwnPage(r); got != tc.want {
				t.Fatalf("FromOwnPage = %v, want %v", got, tc.want)
			}
		})
	}
}
