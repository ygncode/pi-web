package server

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"pi-web/internal/ui"

	_ "modernc.org/sqlite"
)

func newSettingsTestDB(t *testing.T) *sql.DB {
	t.Helper()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatalf("failed to open test db: %v", err)
	}
	_, err = db.Exec(`CREATE TABLE IF NOT EXISTS settings (
		key        TEXT PRIMARY KEY,
		value      TEXT,
		updated_at DATETIME
	)`)
	if err != nil {
		t.Fatalf("failed to create test table: %v", err)
	}
	t.Cleanup(func() { db.Close() })
	if _, err := db.Exec(autoTitlesSchema); err != nil {
		t.Fatal(err)
	}
	return db
}

func decodeSettings(t *testing.T, body []byte) map[string]string {
	t.Helper()
	var resp struct {
		Settings map[string]string `json:"settings"`
	}
	if err := json.Unmarshal(body, &resp); err != nil {
		t.Fatalf("failed to decode settings: %v (%s)", err, body)
	}
	return resp.Settings
}

func TestHandleGetSettingsDefaults(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}

	req := httptest.NewRequest(http.MethodGet, "/api/settings", nil)
	w := httptest.NewRecorder()
	s.handleGetSettings(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", w.Code, w.Body.String())
	}
	got := decodeSettings(t, w.Body.Bytes())
	if got["pi-web-theme"] != "dark" {
		t.Errorf("expected default theme 'dark', got %q", got["pi-web-theme"])
	}
	if len(got) != len(settingDefaults) {
		t.Errorf("expected %d settings, got %d", len(settingDefaults), len(got))
	}
}

func TestHandleSaveSettingsRoundTrip(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}

	body := bytes.NewBufferString(`{"settings":{"pi-web-theme":"nord","pi-sessions:spinner-style":"braille"}}`)
	req := httptest.NewRequest(http.MethodPost, "/api/settings", body)
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", w.Code, w.Body.String())
	}

	if got := s.getSetting("pi-web-theme", "dark"); got != "nord" {
		t.Errorf("expected stored theme 'nord', got %q", got)
	}
	if got := s.ThemeSetting(); got != "nord" {
		t.Errorf("ThemeSetting expected 'nord', got %q", got)
	}

	// Other keys keep their defaults.
	all := s.getSettings()
	if all["pi-share:v1:done-sound"] != "cat.mp3" {
		t.Errorf("expected default done-sound, got %q", all["pi-share:v1:done-sound"])
	}
	if all["pi-sessions:spinner-style"] != "braille" {
		t.Errorf("expected stored spinner 'braille', got %q", all["pi-sessions:spinner-style"])
	}
}

func TestAutoTitleSettingsDefaultsAndRoundTrip(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}

	all := s.getSettings()
	if all["pi-web:v1:auto-title:enabled"] != "true" {
		t.Errorf("expected auto-title enabled default 'true', got %q", all["pi-web:v1:auto-title:enabled"])
	}
	if all["pi-web:v1:auto-title:mode"] != "each-turn" {
		t.Errorf("expected auto-title mode default 'each-turn', got %q", all["pi-web:v1:auto-title:mode"])
	}
	if all["pi-web:v1:auto-title:model"] != "" {
		t.Errorf("expected auto-title model default '', got %q", all["pi-web:v1:auto-title:model"])
	}

	body := bytes.NewBufferString(`{"settings":{"pi-web:v1:auto-title:enabled":"false","pi-web:v1:auto-title:mode":"each-turn","pi-web:v1:auto-title:model":"anthropic/sonnet"}}`)
	req := httptest.NewRequest(http.MethodPost, "/api/settings", body)
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", w.Code, w.Body.String())
	}

	if !s.autoTitleEachTurn() {
		t.Error("expected autoTitleEachTurn() true after saving 'each-turn'")
	}
	if s.autoTitleEnabled() {
		t.Error("expected autoTitleEnabled() false after saving 'false'")
	}
	if got := s.autoTitleModel(); got != "anthropic/sonnet" {
		t.Errorf("expected stored model, got %q", got)
	}
}

func TestToggleDefaultSettingsRoundTrip(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}

	all := s.getSettings()
	if all["pi-web:v1:toggle:activity"] != "true" {
		t.Errorf("expected toggle:activity default 'true', got %q", all["pi-web:v1:toggle:activity"])
	}
	if all["pi-web:v1:toggle:thinking"] != "true" {
		t.Errorf("expected toggle:thinking default 'true', got %q", all["pi-web:v1:toggle:thinking"])
	}
	if all["pi-web:v1:toggle:tools"] != "true" {
		t.Errorf("expected toggle:tools default 'true', got %q", all["pi-web:v1:toggle:tools"])
	}
	if all["pi-web:v1:toggle:tool-outputs"] != "false" {
		t.Errorf("expected toggle:tool-outputs default 'false', got %q", all["pi-web:v1:toggle:tool-outputs"])
	}

	body := bytes.NewBufferString(`{"settings":{"pi-web:v1:toggle:activity":"false","pi-web:v1:toggle:thinking":"false","pi-web:v1:toggle:tool-outputs":"true"}}`)
	req := httptest.NewRequest(http.MethodPost, "/api/settings", body)
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", w.Code, w.Body.String())
	}

	if got := s.getSetting("pi-web:v1:toggle:activity", "true"); got != "false" {
		t.Errorf("expected stored toggle:activity 'false', got %q", got)
	}
	if got := s.getSetting("pi-web:v1:toggle:thinking", "true"); got != "false" {
		t.Errorf("expected stored toggle:thinking 'false', got %q", got)
	}
	if got := s.getSetting("pi-web:v1:toggle:tool-outputs", "false"); got != "true" {
		t.Errorf("expected stored toggle:tool-outputs 'true', got %q", got)
	}
	// Untouched key keeps its default.
	if got := s.getSetting("pi-web:v1:toggle:tools", "true"); got != "true" {
		t.Errorf("expected toggle:tools to keep default 'true', got %q", got)
	}
}

func TestHandleSaveSettingsIgnoresUnknownKeys(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}

	body := bytes.NewBufferString(`{"settings":{"pi-web:v1:right-sidebar-width":"320","pi-web-theme":"light"}}`)
	req := httptest.NewRequest(http.MethodPost, "/api/settings", body)
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}

	var stored string
	err := s.db.QueryRow("SELECT value FROM settings WHERE key = ?", "pi-web:v1:right-sidebar-width").Scan(&stored)
	if err != sql.ErrNoRows {
		t.Errorf("unknown key should not be persisted, got value %q (err %v)", stored, err)
	}
	if s.getSetting("pi-web-theme", "dark") != "light" {
		t.Errorf("known key in same request should still be saved")
	}
}

func TestHandleSaveSettingsEmptyBody(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}
	req := httptest.NewRequest(http.MethodPost, "/api/settings", bytes.NewBufferString(`{"settings":{}}`))
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for empty settings, got %d", w.Code)
	}
}

func TestSettingsNoDBDegradesGracefully(t *testing.T) {
	s := &Server{} // db == nil

	// Reads return defaults.
	req := httptest.NewRequest(http.MethodGet, "/api/settings", nil)
	w := httptest.NewRecorder()
	s.handleGetSettings(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 without db, got %d", w.Code)
	}
	got := decodeSettings(t, w.Body.Bytes())
	if got["pi-web-theme"] != "dark" {
		t.Errorf("expected default theme without db, got %q", got["pi-web-theme"])
	}

	// Writes are a no-op but report success.
	body := bytes.NewBufferString(`{"settings":{"pi-web-theme":"nord"}}`)
	req2 := httptest.NewRequest(http.MethodPost, "/api/settings", body)
	w2 := httptest.NewRecorder()
	s.handleSaveSettings(w2, req2)
	if w2.Code != http.StatusOK {
		t.Fatalf("expected 200 no-op write without db, got %d", w2.Code)
	}
	if s.ThemeSetting() != "dark" {
		t.Errorf("expected theme to remain default without db")
	}
}

func TestGetPostHandlerRejectsOtherMethods(t *testing.T) {
	s := &Server{}
	called := false
	h := s.getPostHandler(
		func(w http.ResponseWriter, r *http.Request) { called = true },
		func(w http.ResponseWriter, r *http.Request) { called = true },
	)

	for _, method := range []string{http.MethodDelete, http.MethodPut, http.MethodPatch} {
		req := httptest.NewRequest(method, "/api/settings", nil)
		w := httptest.NewRecorder()
		h(w, req)
		if w.Code != http.StatusMethodNotAllowed {
			t.Errorf("%s: expected 405, got %d", method, w.Code)
		}
		if got := w.Header().Get("Allow"); got != "GET, POST" {
			t.Errorf("%s: expected Allow 'GET, POST', got %q", method, got)
		}
	}
	if called {
		t.Error("get/post handlers should not run for unsupported methods")
	}
}

func TestHandleSaveSettingsBroadcastsSSE(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}
	client := s.addClient(globalSessID)
	defer s.removeClient(client)

	body := bytes.NewBufferString(`{"settings":{"pi-web-theme":"nord"}}`)
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, httptest.NewRequest(http.MethodPost, "/api/settings", body))
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, body %s", w.Code, w.Body.String())
	}

	select {
	case msg := <-client.ch:
		if !strings.Contains(msg, "event: settings") {
			t.Fatalf("sse = %q", msg)
		}
		if !strings.Contains(msg, `"pi-web-theme":"nord"`) {
			t.Fatalf("sse missing theme: %q", msg)
		}
	case <-time.After(time.Second):
		t.Fatal("timed out waiting for settings SSE")
	}
}

func TestHandleGetSettingsWrongMethod(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}
	req := httptest.NewRequest(http.MethodDelete, "/api/settings", nil)
	w := httptest.NewRecorder()
	s.handleGetSettings(w, req)
	if w.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected 405, got %d", w.Code)
	}
}

func TestLocaleSettings(t *testing.T) {
	tests := []struct {
		name                string
		stored              map[string]string
		withDB              bool
		wantLocale          string
		wantCustomLanguages string
		wantOK              bool
	}{
		{"no db", nil, false, "", "", false},
		{"defaults", nil, true, "en", "", true},
		{"saved locale", map[string]string{"pi-web:v1:locale": "ja"}, true, "ja", "", true},
		{
			"custom languages",
			map[string]string{"pi-web:v1:locale": "x-tlh", "pi-web:v1:custom-languages": `[{"code":"x-tlh"}]`},
			true, "x-tlh", `[{"code":"x-tlh"}]`, true,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := &Server{}
			if tt.withDB {
				s.db = newSettingsTestDB(t)
			}
			for key, value := range tt.stored {
				if _, err := s.db.Exec("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)", key, value, time.Now()); err != nil {
					t.Fatalf("insert %s: %v", key, err)
				}
			}
			locale, customLanguages, ok := s.LocaleSettings()
			if locale != tt.wantLocale || customLanguages != tt.wantCustomLanguages || ok != tt.wantOK {
				t.Fatalf("LocaleSettings() = (%q, %q, %v), want (%q, %q, %v)", locale, customLanguages, ok, tt.wantLocale, tt.wantCustomLanguages, tt.wantOK)
			}
		})
	}
}

func TestTerminalLiveSettingDefaultsOnAndRoundTrips(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}
	if got := s.getSettings()[settingTerminalLiveEnabled]; got != "true" {
		t.Fatalf("terminal-live default = %q, want true", got)
	}
	body := bytes.NewBufferString(`{"settings":{"pi-web:v1:terminal-live:enabled":"false"}}`)
	req := httptest.NewRequest(http.MethodPost, "/api/settings", body)
	w := httptest.NewRecorder()
	s.handleSaveSettings(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("save status = %d body = %s", w.Code, w.Body.String())
	}
	if got := s.getSettings()[settingTerminalLiveEnabled]; got != "false" {
		t.Fatalf("terminal-live after save = %q, want false", got)
	}
}

func TestSaveSettingsKeepsTheLastChangeOfAPage(t *testing.T) {
	const theme, spinner = "pi-web-theme", "pi-sessions:spinner-style"
	for _, tc := range []struct {
		name   string
		bodies []string
		want   string
	}{
		{"in order", []string{
			`{"settings":{"pi-web-theme":"light"},"change":{"page":"a","number":1}}`,
			`{"settings":{"pi-web-theme":"nord"},"change":{"page":"a","number":2}}`,
		}, "nord"},
		{"overtaken", []string{
			`{"settings":{"pi-web-theme":"nord"},"change":{"page":"a","number":2}}`,
			`{"settings":{"pi-web-theme":"light"},"change":{"page":"a","number":1}}`,
		}, "nord"},
		{"another page is not compared", []string{
			`{"settings":{"pi-web-theme":"nord"},"change":{"page":"a","number":2}}`,
			`{"settings":{"pi-web-theme":"light"},"change":{"page":"b","number":1}}`,
		}, "light"},
		{"a client without numbers", []string{
			`{"settings":{"pi-web-theme":"nord"},"change":{"page":"a","number":2}}`,
			`{"settings":{"pi-web-theme":"light"}}`,
		}, "light"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s := &Server{db: newSettingsTestDB(t)}
			var last map[string]string
			for _, body := range tc.bodies {
				w := httptest.NewRecorder()
				s.handleSaveSettings(w, httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body)))
				if w.Code != http.StatusOK {
					t.Fatalf("status = %d: %s", w.Code, w.Body)
				}
				last = decodeSettings(t, w.Body.Bytes())
			}
			if got := s.getSetting(theme, ""); got != tc.want || last[theme] != tc.want {
				t.Fatalf("stored %q, answered %q, want %q", got, last[theme], tc.want)
			}
		})
	}

	const (
		on     = `{"settings":{"pi-web:v1:terminal:enabled":"true"},"change":{"page":"a","number":1}}`
		off    = `{"settings":{"pi-web:v1:terminal:enabled":"false"},"change":{"page":"a","number":2}}`
		offByB = `{"settings":{"pi-web:v1:terminal:enabled":"false"},"change":{"page":"b","number":1}}`
		offCtl = `{"settings":{"pi-web:v1:terminal:enabled":"false"}}`
	)
	again := func(save string) string { return `{"repeat":` + save + `}` }
	for name, tc := range map[string]struct {
		bodies []string
		want   string
	}{
		"replaces an older change of its page":  {[]string{on, again(off)}, "false"},
		"does not undo another page":            {[]string{on, offByB, again(on)}, "false"},
		"does not undo pi-web-ctl":              {[]string{on, offCtl, again(on)}, "false"},
		"does not undo a newer one of its page": {[]string{off, again(on)}, "false"},
		"is ignored when nothing is known":      {[]string{again(off)}, "true"},
	} {
		t.Run("a repeat "+name, func(t *testing.T) {
			s := &Server{db: newSettingsTestDB(t)}
			for _, body := range tc.bodies {
				w := httptest.NewRecorder()
				s.handleSaveSettings(w, httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body)))
				if w.Code != http.StatusOK {
					t.Fatalf("status = %d: %s", w.Code, w.Body)
				}
			}
			if got := s.getSettings()[settingTerminalEnabled]; got != tc.want {
				t.Fatalf("terminal enabled = %q, want %q", got, tc.want)
			}
		})
	}

	t.Run("other keys of an overtaken save still count", func(t *testing.T) {
		s := &Server{db: newSettingsTestDB(t)}
		for _, body := range []string{
			`{"settings":{"pi-web-theme":"nord"},"change":{"page":"a","number":2}}`,
			`{"settings":{"pi-web-theme":"light","pi-sessions:spinner-style":"braille"},"change":{"page":"a","number":1}}`,
		} {
			s.handleSaveSettings(httptest.NewRecorder(), httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body)))
		}
		if got := s.getSettings(); got[theme] != "nord" || got[spinner] != "braille" {
			t.Fatalf("theme %q, spinner %q", got[theme], got[spinner])
		}
	})
}

// A font nobody picked is left to the theme; "mono" is a choice like any other.
func TestOnlyPickedFontsReplaceThoseOfTheTheme(t *testing.T) {
	s := &Server{db: newSettingsTestDB(t)}
	if got, want := s.FontStyles(), (ui.FontChoice{UISize: "12", ContentSize: "13"}); got != want {
		t.Errorf("nothing picked: got %+v, want %+v", got, want)
	}
	for value, want := range map[string]string{
		"theme":     "",
		"mono":      fontKeywords["mono"],
		"serif":     fontKeywords["serif"],
		"Fira Sans": "'Fira Sans', " + fontKeywords["mono"],
	} {
		if _, err := s.db.Exec("INSERT OR REPLACE INTO settings (key, value) VALUES ('pi-web:v1:font-ui', ?)", value); err != nil {
			t.Fatal(err)
		}
		if got := s.FontStyles(); got.UI != want || got.Content != "" || got.Code != "" {
			t.Errorf("picked %q: got %+v, want %q", value, got, want)
		}
	}
}
