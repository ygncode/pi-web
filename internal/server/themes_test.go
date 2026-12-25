package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/sessions"
	"pi-web/internal/ui"
)

func themesMux(t *testing.T, token string) (*Server, *http.ServeMux) {
	t.Helper()
	dir := t.TempDir()
	s, err := New(Deps{
		AgentDir:            dir,
		SessionsDir:         dir,
		Auth:                auth.New(token),
		Cache:               sessions.NewCache(),
		RenderExportSession: func(sessions.Session, string) string { return "" },
		Models:              func(context.Context, bool) (json.RawMessage, error) { return nil, nil },
	})
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	t.Cleanup(s.Shutdown)
	mux := http.NewServeMux()
	s.Register(mux)
	return s, mux
}

func themesRequest(mux *http.ServeMux, method, target, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, "http://localhost"+target, strings.NewReader(body))
	req.Header.Set("Accept", "application/json")
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	return rec
}

func themeNames(t *testing.T, rec *httptest.ResponseRecorder) []string {
	t.Helper()
	var payload struct {
		Themes []string `json:"themes"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &payload); err != nil {
		t.Fatalf("response is not a theme list: %s", rec.Body.String())
	}
	return payload.Themes
}

func saveThemeBody(name, css string, create bool) string {
	body, _ := json.Marshal(map[string]any{"action": "save", "name": name, "css": css, "create": create})
	return string(body)
}

const ghostyCSS = `[data-theme="ghosty"] { --body-bg: #282c34; }`

func TestThemesSaveListReadRemove(t *testing.T) {
	s, mux := themesMux(t, "")

	if rec := themesRequest(mux, http.MethodGet, "/api/themes", ""); rec.Code != http.StatusOK || len(themeNames(t, rec)) != 0 {
		t.Fatalf("empty list = %d %s", rec.Code, rec.Body.String())
	}

	rec := themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody("ghosty", ghostyCSS, true))
	if rec.Code != http.StatusOK {
		t.Fatalf("save = %d %s", rec.Code, rec.Body.String())
	}
	if got := themeNames(t, rec); len(got) != 1 || got[0] != "ghosty" {
		t.Fatalf("themes after save = %v", got)
	}
	if data, err := os.ReadFile(filepath.Join(s.agentDir, "pi-web", "themes", "ghosty.css")); err != nil || string(data) != ghostyCSS {
		t.Fatalf("theme file = %q, %v", data, err)
	}

	rec = themesRequest(mux, http.MethodGet, "/api/themes?name=ghosty", "")
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "#282c34") {
		t.Fatalf("read = %d %s", rec.Code, rec.Body.String())
	}

	rec = themesRequest(mux, http.MethodGet, "/themes/ghosty.css", "")
	if rec.Code != http.StatusOK || rec.Body.String() != ghostyCSS || !strings.Contains(rec.Header().Get("Content-Type"), "text/css") {
		t.Fatalf("stylesheet = %d %q %q", rec.Code, rec.Header().Get("Content-Type"), rec.Body.String())
	}

	edited := `[data-theme="ghosty"] { --body-bg: #000000; }`
	if rec := themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody("ghosty", edited, false)); rec.Code != http.StatusOK {
		t.Fatalf("overwrite = %d %s", rec.Code, rec.Body.String())
	}
	if css, ok := s.ThemeCSS("ghosty"); !ok || css != edited {
		t.Fatalf("ThemeCSS after overwrite = %q, %v", css, ok)
	}

	rec = themesRequest(mux, http.MethodPost, "/api/themes", `{"action":"remove","name":"ghosty"}`)
	if rec.Code != http.StatusOK || len(themeNames(t, rec)) != 0 {
		t.Fatalf("remove = %d %s", rec.Code, rec.Body.String())
	}
	if rec := themesRequest(mux, http.MethodGet, "/themes/ghosty.css", ""); rec.Code != http.StatusNotFound {
		t.Fatalf("removed stylesheet = %d, want 404", rec.Code)
	}
}

func TestThemesRejectBadRequests(t *testing.T) {
	_, mux := themesMux(t, "")
	if rec := themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody("taken", `[data-theme="taken"]{}`, true)); rec.Code != http.StatusOK {
		t.Fatalf("seed = %d %s", rec.Code, rec.Body.String())
	}

	cases := []struct {
		name string
		body string
		want int
	}{
		{"built-in name", saveThemeBody("dark", `[data-theme="dark"]{}`, true), http.StatusBadRequest},
		{"legacy custom name", saveThemeBody("custom", `[data-theme="custom"]{}`, true), http.StatusBadRequest},
		{"uppercase", saveThemeBody("Ghosty", `[data-theme="Ghosty"]{}`, true), http.StatusBadRequest},
		{"path traversal", saveThemeBody("../evil", `[data-theme="../evil"]{}`, true), http.StatusBadRequest},
		{"quote in name", saveThemeBody(`a"b`, `x`, true), http.StatusBadRequest},
		{"empty name", saveThemeBody("", `x`, true), http.StatusBadRequest},
		{"too long", saveThemeBody(strings.Repeat("a", 33), `x`, true), http.StatusBadRequest},
		{"css for another theme", saveThemeBody("mine", `[data-theme="other"]{}`, true), http.StatusBadRequest},
		{"create over existing", saveThemeBody("taken", `[data-theme="taken"]{}`, true), http.StatusConflict},
		{"remove missing", `{"action":"remove","name":"nope"}`, http.StatusNotFound},
		{"unknown action", `{"action":"rename","name":"taken"}`, http.StatusBadRequest},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if rec := themesRequest(mux, http.MethodPost, "/api/themes", tc.body); rec.Code != tc.want {
				t.Fatalf("status = %d, want %d: %s", rec.Code, tc.want, rec.Body.String())
			}
		})
	}

	for _, target := range []string{"/themes/dark.css", "/themes/..%2Fcustom-themes.css", "/themes/nope.css", "/themes/taken"} {
		if rec := themesRequest(mux, http.MethodGet, target, ""); rec.Code != http.StatusNotFound {
			t.Errorf("GET %s = %d, want 404", target, rec.Code)
		}
	}
}

func TestThemesAcceptSelectorQuoteStyles(t *testing.T) {
	_, mux := themesMux(t, "")
	for name, css := range map[string]string{
		"double": `[data-theme="double"]{}`,
		"single": `[data-theme='single']{}`,
		"bare":   `html[data-theme=bare] body{}`,
	} {
		if rec := themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody(name, css, true)); rec.Code != http.StatusOK {
			t.Errorf("%s: %d %s", name, rec.Code, rec.Body.String())
		}
	}
}

func TestThemesListsHandDroppedFilesOnly(t *testing.T) {
	s, mux := themesMux(t, "")
	dir := filepath.Join(s.agentDir, "pi-web", "themes")
	if err := os.MkdirAll(filepath.Join(dir, "folder.css"), 0755); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"zeta.css", "alpha.css", "dark.css", "Bad Name.css", "notes.txt"} {
		if err := os.WriteFile(filepath.Join(dir, name), []byte("x"), 0644); err != nil {
			t.Fatal(err)
		}
	}
	got := themeNames(t, themesRequest(mux, http.MethodGet, "/api/themes", ""))
	if strings.Join(got, ",") != "alpha,zeta" {
		t.Fatalf("themes = %v, want [alpha zeta]", got)
	}
}

func TestThemesRemovingActiveThemeFallsBackToDark(t *testing.T) {
	s, mux := themesMux(t, "")
	themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody("ghosty", ghostyCSS, true))
	themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody("other", `[data-theme="other"]{}`, true))
	themesRequest(mux, http.MethodPost, "/api/settings", `{"settings":{"pi-web-theme":"ghosty"}}`)
	if got := s.ThemeSetting(); got != "ghosty" {
		t.Fatalf("theme = %q, want ghosty", got)
	}

	themesRequest(mux, http.MethodPost, "/api/themes", `{"action":"remove","name":"other"}`)
	if got := s.ThemeSetting(); got != "ghosty" {
		t.Fatalf("removing another theme changed the active one to %q", got)
	}
	themesRequest(mux, http.MethodPost, "/api/themes", `{"action":"remove","name":"ghosty"}`)
	if got := s.ThemeSetting(); got != "dark" {
		t.Fatalf("theme after removing the active one = %q, want dark", got)
	}
}

func TestThemesAuth(t *testing.T) {
	s, mux := themesMux(t, "secret")
	if err := os.MkdirAll(s.userThemesDir(), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(s.userThemePath("ghosty"), []byte(ghostyCSS), 0644); err != nil {
		t.Fatal(err)
	}

	// The login gate links user theme stylesheets before the user authenticates.
	if rec := themesRequest(mux, http.MethodGet, "/themes/ghosty.css", ""); rec.Code != http.StatusOK {
		t.Fatalf("public stylesheet = %d, want 200", rec.Code)
	}
	if rec := themesRequest(mux, http.MethodGet, "/api/themes", ""); rec.Code == http.StatusOK {
		t.Fatalf("GET /api/themes without a token = 200, want it gated")
	}
	if rec := themesRequest(mux, http.MethodPost, "/api/themes", saveThemeBody("mine", `[data-theme="mine"]{}`, true)); rec.Code == http.StatusOK {
		t.Fatalf("POST /api/themes without a token = 200, want it gated")
	}
	if _, err := os.Stat(s.userThemePath("mine")); err == nil {
		t.Fatalf("an unauthenticated request wrote a theme file")
	}
}

func TestThemeCSSReadsLegacyCustomFile(t *testing.T) {
	s, _ := themesMux(t, "")
	if _, ok := s.ThemeCSS("custom"); ok {
		t.Fatalf("ThemeCSS(custom) reported a file that does not exist")
	}
	webDir := filepath.Join(s.agentDir, "pi-web")
	if err := os.MkdirAll(webDir, 0755); err != nil {
		t.Fatal(err)
	}
	css := `[data-theme="custom"] { --body-bg: #010203; }`
	if err := os.WriteFile(filepath.Join(webDir, "custom-themes.css"), []byte(css), 0644); err != nil {
		t.Fatal(err)
	}
	if got, ok := s.ThemeCSS("custom"); !ok || got != css {
		t.Fatalf("ThemeCSS(custom) = %q, %v", got, ok)
	}
	for _, name := range []string{"dark", "../custom-themes", "missing"} {
		if _, ok := s.ThemeCSS(name); ok {
			t.Errorf("ThemeCSS(%q) = ok, want not found", name)
		}
	}
}

func TestSeasonalThemeCSSIsServedPubliclyAndRevalidates(t *testing.T) {
	// A token is set: the route must stay public, since the login gate links it.
	s, mux := themesMux(t, "secret")
	for _, name := range []string{"christmas-2026", "2027-new-year"} {
		want, ok := ui.SeasonalThemeCSS(name)
		if !ok {
			t.Fatalf("no seasonal stylesheet for %s", name)
		}
		rec := themesRequest(mux, http.MethodGet, "/themes/"+name+".css", "")
		if rec.Code != http.StatusOK || rec.Body.String() != want {
			t.Fatalf("GET /themes/%s.css = %d, %d bytes; want 200 and the built-in stylesheet", name, rec.Code, rec.Body.Len())
		}
		if got := rec.Header().Get("Content-Type"); got != "text/css; charset=utf-8" {
			t.Errorf("%s Content-Type = %q", name, got)
		}
		etag := rec.Header().Get("ETag")
		if etag == "" || rec.Header().Get("Cache-Control") != "no-cache" {
			t.Fatalf("%s is not revalidatable: ETag %q, Cache-Control %q", name, etag, rec.Header().Get("Cache-Control"))
		}

		req := httptest.NewRequest(http.MethodGet, "http://localhost/themes/"+name+".css", nil)
		req.Header.Set("If-None-Match", etag)
		again := httptest.NewRecorder()
		mux.ServeHTTP(again, req)
		if again.Code != http.StatusNotModified || again.Body.Len() != 0 {
			t.Errorf("%s revalidation = %d with %d bytes, want 304 and no body", name, again.Code, again.Body.Len())
		}

		// A file of the same name in the user's folder never shadows the built-in.
		if err := os.MkdirAll(s.userThemesDir(), 0755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(s.userThemePath(name), []byte("body{}"), 0644); err != nil {
			t.Fatal(err)
		}
		if rec := themesRequest(mux, http.MethodGet, "/themes/"+name+".css", ""); rec.Body.String() != want {
			t.Errorf("a user file shadowed the built-in %s stylesheet", name)
		}
	}
}
