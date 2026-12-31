package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"regexp"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
)

// Routes without auth.Wrap. They hold nothing private and change nothing.
var publicRoutes = map[string]bool{
	"/custom-themes.css": true,
	"/themes/":           true,
	"/artifact-preview":  true,
	"/sounds/":           true,
	"/page/":             true, // the key in the address is the permission
}

// A new route has to go through auth.Wrap, which refuses foreign pages and names.
func TestEveryRouteRefusesForeignRequests(t *testing.T) {
	var routes []string
	for _, file := range []string{"server.go", "metrics.go", "push.go"} {
		source, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		for _, match := range regexp.MustCompile(`mux\.HandleFunc\(("[^"]+"|runEndsPath)`).FindAllStringSubmatch(string(source), -1) {
			route := strings.Trim(match[1], `"`)
			if route == "runEndsPath" {
				route = runEndsPath
			}
			routes = append(routes, route)
		}
	}
	if len(routes) < 60 {
		t.Fatalf("found only %d routes", len(routes))
	}
	s, _, _ := startTerminalServer(t, "", true)
	s.auth = auth.New("")
	s.auth.AllowOtherDevices()
	mux := http.NewServeMux()
	s.Register(mux)
	for _, route := range routes {
		if publicRoutes[route] {
			continue
		}
		for name, from := range map[string]struct{ host, origin string }{
			"rebound name":    {"evil.example:31415", "http://evil.example:31415"},
			"foreign website": {"127.0.0.1:31415", "https://evil.example"},
		} {
			for _, method := range []string{http.MethodGet, http.MethodPost} {
				// Ends an event stream that was let through.
				ctx, cancel := context.WithTimeout(t.Context(), time.Second)
				defer cancel()
				r := httptest.NewRequestWithContext(ctx, method, route, strings.NewReader("{}"))
				r.Host = from.host
				r.Header.Set("Origin", from.origin)
				rec := httptest.NewRecorder()
				mux.ServeHTTP(rec, r)
				if _, pattern := mux.Handler(r); pattern == "/" && route != "/" {
					continue // not installed here
				}
				if rec.Code != http.StatusForbidden {
					t.Errorf("%s: %s %s = %d", name, method, route, rec.Code)
				}
			}
		}
	}
}
