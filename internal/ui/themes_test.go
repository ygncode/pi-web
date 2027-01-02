package ui

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"slices"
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
	if err := RenderTokenPage(&gate, "", false, "n"); err != nil {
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
	if err := RenderTokenPage(&gate, cookieTheme, false, "n"); err != nil {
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

func withThemeCSS(t *testing.T, css map[string]string) {
	t.Helper()
	prev := themeCSSProvider
	t.Cleanup(func() { themeCSSProvider = prev })
	SetThemeCSSProvider(func(name string) (string, bool) { text, ok := css[name]; return text, ok })
}

func TestThemeBackground(t *testing.T) {
	withThemeCSS(t, map[string]string{
		"custom":   `[data-theme="custom"] { --body-bg: rgb(26, 27, 38) }`,
		"imported": `@import url("https://fonts.example/a.css"); html[data-theme='imported']{--surface:#fff;--body-bg:#FFEEDD !important;}`,
		"indirect": `:root[data-theme=indirect] { --paper: #fafafa; --body-bg: var(--paper); }`,
		"commented": `/* [data-theme="commented"] { --body-bg: red } */
			.box, [data-theme="commented"] { --body-bg: teal; }
			[data-theme="commented"] .box { --body-bg: red; }`,
		"computed": `[data-theme="computed"] { --body-bg: color-mix(in srgb, red, blue); }`,
		"circular": `[data-theme="circular"] { --body-bg: var(--a); --a: var(--body-bg); }`,
		"plain":    `[data-theme="plain"] { --text: red; }`,
		"hostile":  `[data-theme="hostile"] { --body-bg: "><script>alert(1)</script>; }`,
	})
	for theme, want := range map[string]string{
		"dark": "#182033", "light": "#f2f5fb", "nord": "#2e3440", "dracula": "#282a36",
		"christmas-2026": "#0f1f1a", "2027-new-year": "#0b0e23",
		"custom": "rgb(26, 27, 38)", "imported": "#FFEEDD", "indirect": "#fafafa", "commented": "teal",
		"computed": "#111116", "circular": "#111116", "hostile": "#111116", "removed": "#111116", "plain": "#111116", "": "#182033",
	} {
		if got := ThemeBackground(theme); got != want {
			t.Errorf("ThemeBackground(%q) = %q, want %q", theme, got, want)
		}
	}
}

func TestShellTitleBarHasTheThemeFromTheFirstHTML(t *testing.T) {
	withTheme(t, "light")
	if html := renderShell(t); !strings.Contains(html, `<meta name="theme-color" content="#f2f5fb">`) {
		t.Fatal("the title bar does not start in the color of the theme")
	}
}

func TestManifestHasTheThemeOnlyForWhoIsSignedIn(t *testing.T) {
	withTheme(t, "light")
	mux := http.NewServeMux()
	RegisterPWAHandlers(mux, func(r *http.Request) bool { return r.Header.Get("Cookie") == "signed-in" })
	for cookie, want := range map[string]string{"signed-in": "#f2f5fb", "": manifestColor} {
		request := httptest.NewRequest(http.MethodGet, "/manifest.webmanifest", nil)
		request.Header.Set("Cookie", cookie)
		response := httptest.NewRecorder()
		mux.ServeHTTP(response, request)
		var manifest struct {
			Background string `json:"background_color"`
			Theme      string `json:"theme_color"`
		}
		if err := json.Unmarshal(response.Body.Bytes(), &manifest); err != nil {
			t.Fatal(err)
		}
		if manifest.Background != want || manifest.Theme != want {
			t.Errorf("cookie %q: manifest colors %+v, want %s", cookie, manifest, want)
		}
		if got := response.Header().Get("Cache-Control"); got != "private, no-cache" {
			t.Errorf("Cache-Control = %q", got)
		}
	}
}

func BenchmarkThemeBackground(b *testing.B) {
	for b.Loop() {
		ThemeBackground("2027-new-year")
	}
}

func TestSkillListsTheThemeTokens(t *testing.T) {
	skill, err := os.ReadFile(filepath.Join("..", "..", ".pi", "skills", "pi-web", "references", "themes.md"))
	if err != nil {
		t.Fatal(err)
	}
	_, list, _ := strings.Cut(string(skill), "Color tokens, by what they paint:")
	list, _, _ = strings.Cut(list, "Keep body text at")
	var listed []string
	for _, match := range regexp.MustCompile("`(--[^`]+)`").FindAllStringSubmatch(list, -1) {
		listed = append(listed, match[1])
	}
	if !slices.Equal(listed, ThemeTokens) {
		t.Errorf("themes.md lists %v, ThemeTokens has %v", listed, ThemeTokens)
	}
}

// The boot scripts and theme.js have to know these before a stylesheet is there.
func TestBootColorsAreThoseOfTheStylesheet(t *testing.T) {
	themeJS, err := os.ReadFile(filepath.Join("..", "..", "web", "src", "shared", "theme.js"))
	if err != nil {
		t.Fatal(err)
	}
	for _, theme := range []string{"dark", "light", "nord", "dracula"} {
		variables := themeVariables(liveThemeCss, theme)
		page, bar := variables["--c-paper"], variables["--c-side"]
		for what, test := range map[string]struct{ text, want string }{
			"body, head script":  {wcoBootScript, theme + ":'" + page + "'"},
			"bar, head script":   {wcoBootScript, theme + ":'" + bar + "'"},
			"body script":        {string(liveThemeBootScript()), "chromeBg = '" + bar + "'"},
			"body, body script":  {string(liveThemeBootScript()), "bodyBg = '" + page + "'"},
			"body, theme.js":     {string(themeJS), theme + ": '" + page + "'"},
			"top bar, theme.js ": {string(themeJS), theme + ": '" + bar + "'"},
		} {
			if !strings.Contains(test.text, test.want) {
				t.Errorf("%s: %s lacks %q", theme, what, test.want)
			}
		}
	}
}

// What the built-in themes change beyond tokens must not reach any other theme.
func TestTheBuiltInLookIsOnlyForTheFourThemes(t *testing.T) {
	scope := `:is([data-theme="dark"], [data-theme="light"], [data-theme="nord"], [data-theme="dracula"]) {`
	css := strings.TrimSpace(withoutCSSComments(builtInLookCSS))
	if !strings.HasPrefix(css, scope) {
		t.Fatalf("starts with %.120s", css)
	}
	depth := 0
	for i, char := range css {
		switch char {
		case '{':
			depth++
		case '}':
			depth--
		}
		if depth == 0 && i > len(scope) && i < len(css)-1 {
			t.Fatalf("rules outside the scope: %.120s", css[i+1:])
		}
	}
}
