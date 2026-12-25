package ui

import (
	"bytes"
	"strings"
	"testing"

	"pi-web/internal/sessions"
)

func withUserThemes(t *testing.T, css map[string]string) {
	t.Helper()
	prevList, prevCSS := userThemesProvider, themeCSSProvider
	t.Cleanup(func() { userThemesProvider, themeCSSProvider = prevList, prevCSS })
	SetUserThemesProvider(func() []string {
		names := []string{}
		for name := range css {
			if name != "custom" {
				names = append(names, name)
			}
		}
		return names
	})
	SetThemeCSSProvider(func(name string) (string, bool) {
		value, ok := css[name]
		return value, ok
	})
}

func TestValidUserThemeName(t *testing.T) {
	cases := map[string]bool{
		"ghosty":                true,
		"solarized-dark":        true,
		"9lives":                true,
		strings.Repeat("a", 32): true,
		"":                      false,
		"dark":                  false,
		"custom":                false,
		"christmas-2026":        false,
		"2027-new-year":         false,
		"Ghosty":                false,
		"-lead":                 false,
		"with space":            false,
		"a.b":                   false,
		"../evil":               false,
		`a"b`:                   false,
		"a'b":                   false,
		"<script>":              false,
		strings.Repeat("a", 33): false,
	}
	for name, want := range cases {
		if got := ValidUserThemeName(name); got != want {
			t.Errorf("ValidUserThemeName(%q) = %v, want %v", name, got, want)
		}
	}
}

func TestLivePagesLinkUserThemes(t *testing.T) {
	withUserThemes(t, map[string]string{"ghosty": "x"})
	want := `<link rel="stylesheet" href="/themes/ghosty.css" data-user-theme="ghosty">`

	var shell bytes.Buffer
	if err := RenderAppShell(&shell, ""); err != nil {
		t.Fatal(err)
	}
	var gate bytes.Buffer
	if err := RenderAuthPrompt(&gate, ""); err != nil {
		t.Fatal(err)
	}
	for page, html := range map[string]string{"app shell": shell.String(), "login gate": gate.String()} {
		if !strings.Contains(html, want) {
			t.Errorf("%s does not link the user theme stylesheet", page)
		}
		// The boot script reads --body-bg from the theme, so its stylesheet must
		// already be in the document.
		if strings.Index(html, want) > strings.Index(html, "var STORAGE_KEY") {
			t.Errorf("%s links the user theme after the theme boot script", page)
		}
	}
}

func TestUserThemeLinksSkipUnsafeNames(t *testing.T) {
	prev := userThemesProvider
	t.Cleanup(func() { userThemesProvider = prev })
	SetUserThemesProvider(func() []string { return []string{`x"><script>alert(1)</script>`, "dark", "ok"} })
	if got := userThemeLinks(); strings.Contains(got, "script") || strings.Contains(got, "dark") || !strings.Contains(got, "/themes/ok.css") {
		t.Fatalf("userThemeLinks() = %q", got)
	}
}

func exportTestSession() sessions.Session {
	return sessions.Session{SessionSummary: sessions.SessionSummary{ID: "s.jsonl", Filename: "s.jsonl"}, Entries: []map[string]any{{"id": "aaaaaaaa"}}}
}

func TestExportEmbedsTheChosenUserTheme(t *testing.T) {
	withUserThemes(t, map[string]string{
		"ghosty": `[data-theme="ghosty"]{--body-bg:#282c34}`,
		"other":  `[data-theme="other"]{--body-bg:#abcdef}`,
		"custom": `[data-theme="custom"]{--body-bg:#0f111a}`,
	})

	html := RenderExportSessionPage(exportTestSession(), "ghosty")
	if !strings.Contains(html, `<style data-user-theme="ghosty">`) || !strings.Contains(html, "--body-bg:#282c34") {
		t.Fatalf("export does not embed the chosen user theme")
	}
	if !strings.Contains(html, "var defaultTheme = 'ghosty';") {
		t.Fatalf("export does not boot in the chosen user theme")
	}
	if strings.Contains(html, "#abcdef") {
		t.Fatalf("export embeds a theme that was not chosen")
	}
	if strings.Contains(html, `href="/themes/`) || strings.Contains(html, `href="/custom-themes.css"`) {
		t.Fatalf("export links back to the server for theme CSS")
	}

	html = RenderExportSessionPage(exportTestSession(), "custom")
	if !strings.Contains(html, "--body-bg:#0f111a") || !strings.Contains(html, "var defaultTheme = 'custom';") {
		t.Fatalf("export does not embed custom-themes.css for the custom theme")
	}

	html = RenderExportSessionPage(exportTestSession(), "dark")
	if strings.Contains(html, "data-user-theme=") || strings.Contains(html, "#282c34") {
		t.Fatalf("a built-in theme export embeds user theme CSS")
	}
}

func TestExportFallsBackToDarkForUnknownTheme(t *testing.T) {
	withUserThemes(t, map[string]string{"ghosty": "x"})
	for _, theme := range []string{"missing", "'; alert(1); //", "Ghosty", ""} {
		html := RenderExportSessionPage(exportTestSession(), theme)
		if !strings.Contains(html, "var defaultTheme = 'dark';") {
			t.Errorf("export for theme %q did not fall back to dark", theme)
		}
	}
}

func TestExportThemeCSSCannotCloseItsStyleTag(t *testing.T) {
	withUserThemes(t, map[string]string{"ghosty": `[data-theme="ghosty"]{}</style><script>alert(1)</script>`})
	html := RenderExportSessionPage(exportTestSession(), "ghosty")
	if strings.Contains(html, `</style><script>alert(1)`) {
		t.Fatalf("theme CSS broke out of its <style> element")
	}
}

func TestSeasonalThemeStylesFollowTheStylesTheyOverride(t *testing.T) {
	var shell bytes.Buffer
	if err := RenderAppShell(&shell, ""); err != nil {
		t.Fatal(err)
	}
	for theme, css := range map[string]string{"christmas-2026": christmas2026Css, "2027-new-year": newYear2027Css} {
		export := RenderExportSessionPage(exportTestSession(), theme)
		for page, html := range map[string]string{"app shell": shell.String(), "export": export} {
			at := strings.Index(html, css)
			if at < 0 || at < strings.Index(html, liveSessionCss) {
				t.Errorf("%s does not include the %s stylesheet after session.css", page, theme)
			}
		}
		if !strings.Contains(export, "var defaultTheme = '"+theme+"';") {
			t.Errorf("export does not boot in %s", theme)
		}
	}
}
