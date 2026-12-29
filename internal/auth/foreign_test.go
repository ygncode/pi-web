package auth

import (
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func TestInsecureAcceptsOnlyOwnNames(t *testing.T) {
	hostname, err := os.Hostname()
	if err != nil {
		t.Fatal(err)
	}
	short, _, _ := strings.Cut(hostname, ".")
	for host, want := range map[string]int{
		"localhost:31415":              http.StatusOK,
		"127.0.0.1:31415":              http.StatusOK,
		"[::1]:31415":                  http.StatusOK,
		"192.168.1.20:31415":           http.StatusOK,
		"100.64.0.9:31415":             http.StatusOK,
		"[fd7a:115c:a1e0::1]:31415":    http.StatusOK,
		hostname + ":31415":            http.StatusOK,
		short + ":31415":               http.StatusOK,
		short + ".local:31415":         http.StatusOK,
		"mini.tailnet.ts.net:31415":    http.StatusOK,
		"evil.example:31415":           http.StatusForbidden,
		"127.0.0.1.evil.example:31415": http.StatusForbidden,
		"evil.localhost:31415":         http.StatusForbidden,
		"":                             http.StatusForbidden,
	} {
		for _, method := range []string{http.MethodGet, http.MethodPost} {
			a := New("")
			a.AllowOtherDevices()
			a.AllowHost("mini.tailnet.ts.net")
			r := httptest.NewRequest(method, "/api/bash", nil)
			r.Host = host
			if method == http.MethodPost {
				r.Header.Set("Origin", "http://"+host)
			}
			if host == "" && method == http.MethodPost {
				continue
			}
			rec := httptest.NewRecorder()
			a.Wrap(okHandler)(rec, r)
			if rec.Code != want {
				t.Errorf("%s %q = %d, want %d", method, host, rec.Code, want)
			}
			if rec.Code == http.StatusForbidden && !strings.Contains(rec.Body.String(), "PI_WEB_TOKEN") {
				t.Errorf("%q is refused without saying what to do: %s", host, rec.Body)
			}
		}
	}
}

func TestTokenAcceptsAnyName(t *testing.T) {
	r := httptest.NewRequest(http.MethodPost, "/api/chat", nil)
	r.Host = "pi.example.com"
	r.Header.Set("Origin", "https://pi.example.com")
	r.Header.Set("X-Forwarded-Proto", "https")
	r.Header.Set("X-Pi-Token", "secret")
	rec := httptest.NewRecorder()
	New("secret").Wrap(okHandler)(rec, r)
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d: %s", rec.Code, rec.Body)
	}
}

func TestForeignPages(t *testing.T) {
	type headers map[string]string
	const (
		own     = "http://192.168.1.20:31415"
		browser = "Mozilla/5.0"
	)
	for name, tc := range map[string]struct {
		method, path string
		headers      headers
		want         bool
	}{
		"own read":                      {"GET", "/api/sessions", headers{"Sec-Fetch-Site": "same-origin"}, true},
		"typed address":                 {"GET", "/api/sessions", headers{"Sec-Fetch-Site": "none"}, true},
		"script":                        {"GET", "/api/models", headers{"User-Agent": "curl/8"}, true},
		"script writes":                 {"POST", "/api/bash", nil, true},
		"link to a page":                {"GET", "/session", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "navigate"}, true},
		"link to a page of a machine":   {"GET", "/m/pirc/session", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "navigate"}, true},
		"foreign fetch":                 {"GET", "/api/sessions", headers{"Origin": "https://evil.example"}, false},
		"foreign event stream":          {"GET", "/events", headers{"Origin": "https://evil.example"}, false},
		"foreign preflight":             {"OPTIONS", "/api/bash", headers{"Origin": "https://evil.example"}, false},
		"sandboxed frame reads":         {"GET", "/api/sessions", headers{"Origin": "null"}, false},
		"foreign image":                 {"GET", "/api/commands", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "no-cors"}, false},
		"image of another port":         {"GET", "/api/commands", headers{"Sec-Fetch-Site": "same-site", "Sec-Fetch-Mode": "no-cors"}, false},
		"write of another port":         {"POST", "/api/bash", headers{"Sec-Fetch-Site": "same-site"}, false},
		"foreign link to data":          {"GET", "/api/session/raw", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "navigate"}, false},
		"foreign link to a machine":     {"GET", "/m/pirc/api/commands", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "navigate"}, false},
		"own page over HTTP":            {"GET", "/api/models", headers{"User-Agent": browser, "Referer": own + "/session?id=x"}, true},
		"foreign image over HTTP":       {"GET", "/api/models", headers{"User-Agent": browser, "Referer": "http://evil.example/"}, false},
		"the same, hiding its address":  {"GET", "/api/commands", headers{"User-Agent": browser}, false},
		"the same, for another machine": {"GET", "/m/pirc/api/models", headers{"User-Agent": browser}, false},
		"foreign image asks for models": {"GET", "/api/machine-info", headers{"User-Agent": browser, "Referer": "http://evil.example/"}, false},
		"the same, of another machine":  {"GET", "/m/pirc/api/machine-info", headers{"User-Agent": browser}, false},
		"foreign image asks machines":   {"GET", "/api/machines", headers{"User-Agent": browser}, false},
		"machine info for a hub":        {"GET", "/api/machine-info", headers{"User-Agent": "Go-http-client/2.0"}, true},
		"HTTP page, HTTPS server":       {"GET", "/api/sessions", headers{"Origin": own, "X-Forwarded-Proto": "https"}, false},
		"foreign image of a page":       {"GET", "/session", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "no-cors"}, false},
		"foreign form to a page":        {"POST", "/session", headers{"Sec-Fetch-Site": "cross-site", "Sec-Fetch-Mode": "navigate"}, false},
		"foreign image runs git":        {"GET", "/api/git/diff", headers{"User-Agent": browser}, false},
		"foreign image lists files":     {"GET", "/api/project-files", headers{"User-Agent": browser, "Referer": "http://evil.example/"}, false},
		"the same, on another machine":  {"GET", "/m/pirc/api/project-files", headers{"User-Agent": browser}, false},
		"own page lists files":          {"GET", "/api/project-files", headers{"User-Agent": browser, "Referer": own + "/session?id=x"}, true},
		"foreign image profiles":        {"GET", "/api/debug/pprof/profile", headers{"User-Agent": browser}, false},
		"page opened over HTTP":         {"GET", "/session", headers{"User-Agent": browser}, true},
	} {
		for _, token := range []string{"", "secret"} {
			a := New(token)
			a.AllowOtherDevices()
			r := httptest.NewRequest(tc.method, own+tc.path, nil)
			for key, value := range tc.headers {
				r.Header.Set(key, value)
			}
			if token != "" {
				r.AddCookie(&http.Cookie{Name: TokenCookieName, Value: a.newSession()})
			}
			rec := httptest.NewRecorder()
			a.Wrap(okHandler)(rec, r)
			if got := rec.Code == http.StatusOK; got != tc.want {
				t.Errorf("%s, token %q: status %d", name, token, rec.Code)
			}
		}
	}
}

func TestRefusedNameIsExplained(t *testing.T) {
	a := New("")
	a.AllowOtherDevices()
	for accept, wantType := range map[string]string{"text/html,*/*": "text/html", "*/*": "text/plain"} {
		r := httptest.NewRequest(http.MethodGet, "/", nil)
		r.Host = "<b>mini.lan"
		r.Header.Set("Accept", accept)
		rec := httptest.NewRecorder()
		a.Wrap(okHandler)(rec, r)
		body := rec.Body.String()
		if rec.Code != http.StatusForbidden || !strings.HasPrefix(rec.Header().Get("Content-Type"), wantType) {
			t.Errorf("%s: %d %v", accept, rec.Code, rec.Header())
		}
		if !strings.Contains(body, "IP address") || !strings.Contains(body, "PI_WEB_TOKEN") {
			t.Errorf("%s does not say what to do: %s", accept, body)
		}
		if wantType == "text/html" && strings.Contains(body, "<b>") {
			t.Errorf("the name is not escaped: %s", body)
		}
	}
}

func TestRefusedNamesAreLoggedOnceAndNotWithoutEnd(t *testing.T) {
	var refused refusedHosts
	logged := 0
	for i := range 100 {
		for range 2 {
			if refused.isNew(strings.Repeat("a", i+1)) {
				logged++
			}
		}
	}
	if logged != maxRefusedHosts {
		t.Fatalf("logged %d names, want %d", logged, maxRefusedHosts)
	}
}
