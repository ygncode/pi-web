package server

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
)

var headlessPages = []string{
	"/", "/session", "/settings", "/schedules", "/login", "/future-route", "/custom-themes.css", "/themes/x.css",
	"/api/themes", "/sounds/done.mp3", "/api/sounds", "/metrics", "/api/debug/pprof/", "/api/debug/pprof/heap",
	"/api/debug/pprof/cmdline", "/api/push/vapid", "/manifest.webmanifest", "/sw.js", "/icon.svg",
	"/static/assets/app.js", "/api/unknown", "/artifact-preview", "/api/page-preview", "/page/key/index.html",
	"/api/terminals", "/api/terminals/socket", "/api/workspace",
}

func modeMux(t *testing.T, headless bool) (http.Handler, string) {
	return newMachinesMux(t, hubToken, func(d *Deps) {
		d.Headless = headless
		d.RenderAppShell = func(w io.Writer, _ string) error {
			_, err := io.WriteString(w, "spa shell")
			return err
		}
	})
}

func get(handler http.Handler, path string, headers map[string]string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodGet, "http://127.0.0.1"+path, nil)
	for name, value := range headers {
		req.Header.Set(name, value)
	}
	w := httptest.NewRecorder()
	handler.ServeHTTP(w, req)
	return w
}

func TestHeadlessServesNoPages(t *testing.T) {
	mux, _ := modeMux(t, true)
	for _, path := range headlessPages {
		t.Run(path, func(t *testing.T) {
			w := get(mux, path, map[string]string{"Authorization": "Bearer " + hubToken, "Accept": "text/html"})
			if w.Code != http.StatusNotFound || !strings.Contains(w.Body.String(), "headless") ||
				!strings.HasPrefix(w.Header().Get("Content-Type"), "text/plain") {
				t.Fatalf("%d %q %q", w.Code, w.Header().Get("Content-Type"), w.Body)
			}
		})
	}
}

func TestHeadlessHasNoBrowserLogin(t *testing.T) {
	mux, _ := modeMux(t, true)
	for _, path := range []string{"/", "/session?id=x", "/api/projects", "/events", "/m/pirc/", "/api/machines"} {
		for name, tc := range map[string]struct {
			query   string
			headers map[string]string
		}{
			"nothing":      {"", nil},
			"wrong header": {"", map[string]string{"Authorization": "Bearer wrong"}},
			"query token":  {"token=" + hubToken, nil},
			"cookie":       {"", map[string]string{"Cookie": auth.TokenCookieName + "=" + hubToken}},
		} {
			target := path
			if tc.query != "" {
				target += map[bool]string{true: "&", false: "?"}[strings.Contains(path, "?")] + tc.query
			}
			headers := map[string]string{"Accept": "text/html"}
			for k, v := range tc.headers {
				headers[k] = v
			}
			w := get(mux, target, headers)
			if w.Code != http.StatusUnauthorized || w.Header().Get("Set-Cookie") != "" || w.Header().Get("Location") != "" ||
				!strings.HasPrefix(w.Header().Get("Content-Type"), "text/plain") {
				t.Errorf("%s with %s: %d %v", path, name, w.Code, w.Header())
			}
		}
	}

	form := httptest.NewRequest(http.MethodPost, "http://127.0.0.1/", strings.NewReader("token="+hubToken))
	form.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	form.Header.Set("Accept", "text/html")
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, form)
	if w.Code != http.StatusUnauthorized || w.Header().Get("Set-Cookie") != "" {
		t.Errorf("login form: %d %v", w.Code, w.Header())
	}
}

func TestHeadlessIsNotAHub(t *testing.T) {
	mux, file := modeMux(t, true)
	saved := `[{"id":"pirc","name":"Pirc","url":"https://pirc.x.ts.net","token":"` + remoteToken + `"}]`
	if err := os.MkdirAll(filepath.Dir(file), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(file, []byte(saved), 0600); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{"/m", "/m/pirc/", "/m/pirc/api/projects", "/api/machines", "/api/machines/test", "/api/machines/events"} {
		for _, method := range []string{http.MethodGet, http.MethodPost, http.MethodDelete} {
			if code, got := callHub(t, mux, method, path+"?id=pirc", `{"id":"pirc","name":"x"}`); code != http.StatusForbidden || got["error"] == "" {
				t.Errorf("%s %s: %d %v", method, path, code, got)
			}
		}
	}
	if data, err := os.ReadFile(file); err != nil || string(data) != saved {
		t.Fatalf("machines.json changed: %s (%v)", data, err)
	}
}

// The whole forwarded API must answer exactly as on a normal pi-web.
func TestHeadlessKeepsTheAPI(t *testing.T) {
	headless, _ := modeMux(t, true)
	normal, _ := modeMux(t, false)
	for _, path := range []string{
		"/api/sessions", "/api/session-index", "/api/projects", "/api/archive", "/api/recent-locations", "/api/models",
		"/api/schedules", "/api/settings", "/api/mcp-servers", "/api/default-model", "/api/version", "/api/metrics",
		"/api/system-usage", "/api/insights/totals?days=7", "/api/scratchpad?project=/w",
	} {
		headers := map[string]string{"X-Pi-Token": hubToken}
		got, want := get(headless, path, headers), get(normal, path, headers)
		if got.Code != want.Code || got.Code == http.StatusNotFound || got.Header().Get("Content-Type") != want.Header().Get("Content-Type") {
			t.Errorf("%s: %d, a normal pi-web answers %d", path, got.Code, want.Code)
		}
	}

	ctx, cancel := context.WithTimeout(t.Context(), 100*time.Millisecond)
	defer cancel()
	req := httptest.NewRequest(http.MethodGet, "http://127.0.0.1/events?id=__all__", nil).WithContext(ctx)
	req.Header.Set("Authorization", "Bearer "+hubToken)
	w := httptest.NewRecorder()
	headless.ServeHTTP(w, req)
	if w.Code != 200 || w.Header().Get("Content-Type") != "text/event-stream" {
		t.Errorf("/events: %d %v", w.Code, w.Header())
	}
}

func TestMachineInfoReportsHeadless(t *testing.T) {
	for _, headless := range []bool{true, false} {
		mux, _ := modeMux(t, headless)
		if code, got := callHub(t, mux, http.MethodGet, "/api/machine-info", ""); code != 200 || got["headless"] != headless {
			t.Errorf("headless %v: %d %v", headless, code, got)
		}
	}
}

func TestNormalServerKeepsPagesAndLogin(t *testing.T) {
	mux, _ := modeMux(t, false)
	signedIn := map[string]string{"Authorization": "Bearer " + hubToken}
	for _, path := range []string{"/", "/session", "/settings", "/schedules", "/m/pirc/"} {
		if w := get(mux, path, signedIn); w.Code != 200 || w.Body.String() != "spa shell" {
			t.Errorf("%s: %d %q", path, w.Code, w.Body)
		}
	}
	for _, path := range []string{"/custom-themes.css", "/api/themes", "/api/sounds", "/metrics", "/api/debug/pprof/", "/api/push/vapid", "/api/machines"} {
		if w := get(mux, path, signedIn); w.Code != 200 {
			t.Errorf("%s: %d", path, w.Code)
		}
	}
	if w := get(mux, "/", map[string]string{"Accept": "text/html"}); w.Code != 401 || !strings.HasPrefix(w.Header().Get("Content-Type"), "text/html") {
		t.Errorf("login page: %d %v", w.Code, w.Header())
	}
	if w := get(mux, "/?token="+hubToken, nil); w.Code != 302 || w.Header().Get("Set-Cookie") == "" {
		t.Errorf("token link: %d %v", w.Code, w.Header())
	}
}
