package ui

import (
	"bytes"
	"strings"
	"testing"
)

func withUserThemes(t *testing.T, css map[string]string) {
	t.Helper()
	prev := userThemesProvider
	t.Cleanup(func() { userThemesProvider = prev })
	SetUserThemesProvider(func() []string {
		names := []string{}
		for name := range css {
			if name != "custom" {
				names = append(names, name)
			}
		}
		return names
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
