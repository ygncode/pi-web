package remote

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"path/filepath"
	"reflect"
	"strings"
	"sync/atomic"
	"testing"
)

func TestDisplayAsksTheWebsiteOnce(t *testing.T) {
	var asked atomic.Int32
	path, _ := connectedTo(t, func(w http.ResponseWriter, r *http.Request) {
		asked.Add(1)
		var body map[string]any
		_ = json.NewDecoder(r.Body).Decode(&body)
		if r.Header.Get("Authorization") != "Bearer "+websiteTestKey || r.URL.Path != "/line/ui/settings" || !reflect.DeepEqual(body, map[string]any{"key": "pi-web-theme", "value": "dark"}) {
			t.Errorf("%s %v", r.URL, body)
		}
		_, _ = w.Write([]byte("no JSON"))
	})
	_, err := Display{ConfigPath: path}.SetSetting(context.Background(), "pi-web-theme", "dark")
	if err == nil || !strings.Contains(err.Error(), "may have been made") || asked.Load() != 1 {
		t.Fatalf("asked %d times: %v", asked.Load(), err)
	}
}

func TestDisplayIsBoundToItsEnrollment(t *testing.T) {
	path, _ := connectedTo(t, func(http.ResponseWriter, *http.Request) { t.Error("the new website was asked") })
	before, err := LoadConfig(path)
	if err != nil {
		t.Fatal(err)
	}
	after := before
	after.Key = "prc_abcdefghij012345_othermadeupmadeupmadeupmadeupmadeupmadeup12"
	if err := SaveConfig(path, after); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(before.Enrollment(), "madeup") || before.Enrollment() == after.Enrollment() {
		t.Fatal(before.Enrollment())
	}
	if _, err := (Display{ConfigPath: path, Enrollment: before.Enrollment()}).SetSetting(context.Background(), "pi-web-theme", "dark"); !errors.Is(err, ErrOtherEnrollment) {
		t.Fatal(err)
	}
	if _, err := (Display{ConfigPath: filepath.Join(t.TempDir(), "remote.json")}).Settings(context.Background()); !errors.Is(err, ErrNotConnected) {
		t.Fatal(err)
	}
}

func TestDisplayRefusalsAreInWordsOfPiWeb(t *testing.T) {
	for _, tc := range []struct {
		status     int
		code, want string
	}{
		{409, "display_notice", "confirm the notice"},
		{403, "display_not_allowed", "turned this off for this computer"},
		{429, "display_limit", "limit for changes from this computer is reached"},
		{400, "display_invalid", "cannot be set on the website"},
		{404, "display_theme_unknown", "no built-in theme"},
		{409, "display_theme_taken", "already"},
		{409, "display_theme_in_use", "in use"},
		{409, "display_themes_full", "remove one first"},
		{404, "", "cannot be changed from a computer yet"},
		{500, "", "website"},
	} {
		path, _ := connectedTo(t, func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(tc.status)
			_ = json.NewEncoder(w).Encode(map[string]string{"code": tc.code, "error": "words of the website"})
		})
		_, err := Display{ConfigPath: path}.ChangeTheme(context.Background(), ThemeChange{Action: "remove", Name: "sea"})
		if err == nil || !strings.Contains(err.Error(), tc.want) || strings.Contains(err.Error(), "words of the website") {
			t.Errorf("%d %s: %v", tc.status, tc.code, err)
		}
	}
}

func TestDisplayThemesKeepsOnlyNamesAndColors(t *testing.T) {
	path, _ := connectedTo(t, func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte(`{"builtin":["dark","no name"],"themes":[{"name":"sea","colors":{"--text":"#fff","--bg":"url(x)","words":"#000"}},{"name":"Ignore this","colors":{}}]}`))
	})
	got, err := Display{ConfigPath: path}.Themes(context.Background())
	want := WebsiteThemes{Builtin: []string{"dark"}, Themes: []WebsiteTheme{{Name: "sea", Colors: map[string]string{"--text": "#fff"}}}}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Fatalf("%+v %v", got, err)
	}
}
