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

// withTheme sets the server-persisted theme for one test.
func withTheme(t *testing.T, theme string) {
	t.Helper()
	prev := themeProvider
	t.Cleanup(func() { themeProvider = prev })
	SetThemeProvider(func() string { return theme })
}

func renderShell(t *testing.T) string {
	t.Helper()
	var shell bytes.Buffer
	if err := RenderAppShell(&shell, ""); err != nil {
		t.Fatal(err)
	}
	return shell.String()
}

func renderLoginGate(t *testing.T, cookieTheme string) string {
	t.Helper()
	var gate bytes.Buffer
	if err := RenderAuthPrompt(&gate, cookieTheme); err != nil {
		t.Fatal(err)
	}
	return gate.String()
}

// A seasonal theme's artwork must not be in a page that is not using it.
func TestLivePagesLoadSeasonalThemeCSSOnlyWhenActive(t *testing.T) {
	seasonal := map[string]string{"christmas-2026": christmas2026Css, "2027-new-year": newYear2027Css}

	withTheme(t, "dark")
	for page, html := range map[string]string{"app shell": renderShell(t), "login gate": renderLoginGate(t, "")} {
		for theme, css := range seasonal {
			if strings.Contains(html, css) || strings.Contains(html, `[data-theme="`+theme+`"]`) {
				t.Errorf("%s on Dark includes the %s stylesheet", page, theme)
			}
			if strings.Contains(html, `href="/themes/`+theme+`.css"`) {
				t.Errorf("%s on Dark links the %s stylesheet", page, theme)
			}
		}
	}

	for active := range seasonal {
		withTheme(t, active)
		for page, html := range map[string]string{"app shell": renderShell(t), "login gate": renderLoginGate(t, "")} {
			for theme, css := range seasonal {
				if strings.Contains(html, css) {
					t.Errorf("%s on %s inlines the %s stylesheet", page, active, theme)
				}
				link := `<link rel="stylesheet" href="/themes/` + theme + `.css" data-builtin-theme="` + theme + `">`
				if got := strings.Contains(html, link); got != (theme == active) {
					t.Errorf("%s on %s: links %s = %v, want %v", page, active, theme, got, theme == active)
				}
			}
			// It restyles page elements, so it follows the built-in styles; it is
			// in <head> ahead of the boot script, so the first paint has it; and
			// the user's own stylesheets still come after it.
			link := strings.Index(html, `href="/themes/`+active+`.css"`)
			if link < strings.Index(html, "</style>") {
				t.Errorf("%s on %s links the theme before the built-in styles", page, active)
			}
			if link > strings.Index(html, "var STORAGE_KEY") || link > strings.Index(html, "</head>") {
				t.Errorf("%s on %s links the theme too late for the first paint", page, active)
			}
			if link > strings.Index(html, `href="/custom-themes.css"`) {
				t.Errorf("%s on %s links the theme after the user's custom stylesheet", page, active)
			}
		}
	}

	// The login gate follows the theme cookie when there is one.
	withTheme(t, "dark")
	if !strings.Contains(renderLoginGate(t, "2027-new-year"), `href="/themes/2027-new-year.css"`) {
		t.Errorf("login gate ignores a seasonal theme cookie")
	}
}

func TestExportEmbedsOnlyTheChosenSeasonalTheme(t *testing.T) {
	seasonal := map[string]string{"christmas-2026": christmas2026Css, "2027-new-year": newYear2027Css}
	for chosen := range seasonal {
		html := RenderExportSessionPage(exportTestSession(), chosen)
		for theme, css := range seasonal {
			if got := strings.Contains(html, css); got != (theme == chosen) {
				t.Errorf("export in %s: embeds %s = %v, want %v", chosen, theme, got, theme == chosen)
			}
		}
		embedded := strings.Index(html, `<style data-builtin-theme="`+chosen+`">`)
		if embedded < 0 || embedded < strings.Index(html, liveSessionCss) {
			t.Errorf("export in %s does not embed its stylesheet after session.css", chosen)
		}
		if !strings.Contains(html, "var defaultTheme = '"+chosen+"';") {
			t.Errorf("export does not boot in %s", chosen)
		}
		if strings.Contains(html, `href="/themes/`) {
			t.Errorf("export in %s links back to the server for theme CSS", chosen)
		}
	}

	html := RenderExportSessionPage(exportTestSession(), "dark")
	for theme, css := range seasonal {
		if strings.Contains(html, css) || strings.Contains(html, "data-builtin-theme=\""+theme) {
			t.Errorf("a Dark export embeds the %s stylesheet", theme)
		}
	}
}

// Seasonal CSS is embedded unescaped, so it must never be able to end its own
// <style> element.
func TestSeasonalThemeCSSCannotCloseItsStyleTag(t *testing.T) {
	for theme, css := range seasonalThemeCSS {
		if styleCloseTag.MatchString(css) {
			t.Errorf("%s stylesheet contains </style", theme)
		}
	}
}
