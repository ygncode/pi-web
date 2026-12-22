package ui

import (
	"encoding/json"
	"regexp"
	"strings"
	"testing"

	"pi-web/internal/sessions"
)

var settingsBootPattern = regexp.MustCompile(`<script id="pi-web-settings-boot" type="application/json">(.*?)</script>`)

func withLocaleProvider(t *testing.T, locale, customLanguages string, persisted bool) {
	t.Helper()
	old := localeProvider
	SetLocaleProvider(func() (string, string, bool) { return locale, customLanguages, persisted })
	t.Cleanup(func() { localeProvider = old })
}

func TestHTMLLang(t *testing.T) {
	tests := []struct {
		name   string
		locale string
		want   string
	}{
		{"empty", "", "en"},
		{"simple", "de", "de"},
		{"region", "pt-BR", "pt-BR"},
		{"underscore", "zh_Hant", "zh_Hant"},
		{"custom code", "my-custom-1", "my-custom-1"},
		{"quote injection", `de" onload="x`, "en"},
		{"angle brackets", "<script>", "en"},
		{"space", "de DE", "en"},
		{"non ascii", "日本", "en"},
		{"max length", strings.Repeat("a", maxHTMLLangLength), strings.Repeat("a", maxHTMLLangLength)},
		{"too long", strings.Repeat("a", maxHTMLLangLength+1), "en"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := htmlLang(tt.locale); got != tt.want {
				t.Fatalf("htmlLang(%q) = %q, want %q", tt.locale, got, tt.want)
			}
		})
	}
}

func TestLiveDocumentStartInjectsLocaleSettings(t *testing.T) {
	const malicious = "</script><script>alert(1)</script>"
	tests := []struct {
		name            string
		locale          string
		customLanguages string
		persisted       bool
		wantLang        string
	}{
		{"default", "en", "", true, "en"},
		{"saved locale", "ja", "", true, "ja"},
		{"custom languages", "x-klingon", `[{"code":"x-klingon","name":"Klingon"}]`, true, "x-klingon"},
		{"empty locale", "", "", true, "en"},
		{"malicious locale", malicious, malicious, true, "en"},
		{"not persisted", "ja", "", false, "en"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			withLocaleProvider(t, tt.locale, tt.customLanguages, tt.persisted)
			html := renderLiveDocumentStart(liveDocumentData{Title: "pi-web"})

			if !strings.HasPrefix(html, "<!DOCTYPE html>\n<html lang=\""+tt.wantLang+"\">\n<head>\n") {
				t.Fatalf("unexpected html lang prefix:\n%s", html[:min(len(html), 80)])
			}
			if strings.Contains(html, "alert(1)</script>") || strings.Contains(html, "<script>alert") {
				t.Fatalf("unescaped value broke out of the settings script:\n%s", html)
			}

			match := settingsBootPattern.FindStringSubmatch(html)
			if !tt.persisted {
				if match != nil || strings.Contains(html, "pi-web-settings-boot") {
					t.Fatalf("settings boot script must be omitted when nothing is persisted:\n%s", html)
				}
				return
			}
			if match == nil {
				t.Fatalf("settings boot script missing:\n%s", html)
			}
			headEnd := strings.Index(html, "</head>")
			if strings.Index(html, match[0]) > headEnd || strings.Index(html, match[0]) > strings.Index(html, "<script>") {
				t.Fatalf("settings boot script must be in <head> before any other script")
			}
			var got map[string]string
			if err := json.Unmarshal([]byte(match[1]), &got); err != nil {
				t.Fatalf("settings boot payload is not JSON: %v (%s)", err, match[1])
			}
			want := map[string]string{
				"pi-web:v1:locale":           tt.locale,
				"pi-web:v1:custom-languages": tt.customLanguages,
				"pi-web:v1:home-view":        "",
			}
			if len(got) != len(want) {
				t.Fatalf("payload keys = %v, want exactly %v", got, want)
			}
			for key, value := range want {
				if got[key] != value {
					t.Fatalf("payload[%q] = %q, want %q", key, got[key], value)
				}
			}
		})
	}
}

func TestLiveDocumentStartInjectsHomeView(t *testing.T) {
	withLocaleProvider(t, "en", "", true)
	old := homeViewProvider
	SetHomeViewProvider(func() string { return "session" })
	t.Cleanup(func() { homeViewProvider = old })

	match := settingsBootPattern.FindStringSubmatch(renderLiveDocumentStart(liveDocumentData{Title: "pi-web"}))
	if match == nil {
		t.Fatal("settings boot script missing")
	}
	var got map[string]string
	if err := json.Unmarshal([]byte(match[1]), &got); err != nil {
		t.Fatal(err)
	}
	if got["pi-web:v1:home-view"] != "session" {
		t.Fatalf("payload home view = %q, want %q", got["pi-web:v1:home-view"], "session")
	}
}

func TestLocaleSettingsReachAppShellButNotExport(t *testing.T) {
	withLocaleProvider(t, "de", "", true)

	var shell strings.Builder
	if err := RenderAppShell(&shell, ""); err != nil {
		t.Fatalf("RenderAppShell: %v", err)
	}
	if !strings.Contains(shell.String(), `<html lang="de">`) || !strings.Contains(shell.String(), `id="pi-web-settings-boot"`) {
		t.Fatalf("app shell missing locale injection:\n%s", shell.String())
	}

	session := sessions.Session{SessionSummary: sessions.SessionSummary{ID: "s.jsonl", Filename: "s.jsonl"}, Entries: []map[string]any{{"id": "aaaaaaaa"}}}
	export := RenderExportSessionPage(session, "dark")
	if strings.Contains(export, "pi-web-settings-boot") {
		t.Fatalf("export snapshot must not include the live settings boot script")
	}
}
