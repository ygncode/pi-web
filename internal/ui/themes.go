package ui

import (
	"maps"
	"regexp"
	"slices"
	"strings"
)

// BuiltinThemes are the themes pi-web ships. "custom" is styled by the user's
// custom-themes.css; every other theme the user adds is a user theme.
var BuiltinThemes = []string{"dark", "light", "nord", "dracula", "christmas-2026", "2027-new-year", "custom"}

// ThemeTokens are the colours of a theme, by what they paint: what the pi-web skill
// lists, and all that a theme made by pi for the piremotecontrol website can have.
var ThemeTokens = []string{
	"--body-bg", "--surface", "--surface-2", "--container-bg", "--info-bg", "--code-bg", "--bg",
	"--text", "--text-soft", "--muted", "--gray", "--dimGray", "--darkGray", "--toolOutput", "--thinkingText",
	"--dim", "--dim-2", "--border", "--borderAccent", "--borderMuted", "--border-accent",
	"--accent", "--accent-color", "--danger", "--success", "--error", "--warning", "--bashMode",
	"--red", "--green", "--yellow", "--blue", "--cyan",
	"--selectedBg", "--selected-bg", "--hover",
	"--userMessageBg", "--userMessageText", "--customMessageBg", "--customMessageLabel", "--customMessageText", "--toolPendingBg", "--toolSuccessBg", "--toolErrorBg",
	"--mdHeading", "--mdLink", "--mdLinkUrl", "--mdCode", "--mdCodeBlock", "--mdCodeBlockBorder", "--mdQuote", "--mdQuoteBorder", "--mdHr", "--mdListBullet",
	"--syntaxComment", "--syntaxKeyword", "--syntaxFunction", "--syntaxVariable", "--syntaxString", "--syntaxNumber", "--syntaxType", "--syntaxOperator", "--syntaxPunctuation",
	"--toolDiffAdded", "--toolDiffRemoved", "--toolDiffContext",
	"--thinkingOff", "--thinkingMinimal", "--thinkingLow", "--thinkingMedium", "--thinkingHigh", "--thinkingXhigh",
	"--pi-menu-bg", "--pi-menu-border", "--pi-menu-item-color", "--pi-menu-item-hover-color", "--pi-menu-muted-color", "--pi-menu-accent-color", "--pi-menu-hover-bg",
}

var userThemeNamePattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,31}$`)

// ValidUserThemeName reports whether name can be a user theme. The pattern also
// keeps the name safe to place in a URL, an HTML attribute and a script string.
func ValidUserThemeName(name string) bool {
	return userThemeNamePattern.MatchString(name) && !slices.Contains(BuiltinThemes, name)
}

// seasonalThemeCSS holds the built-in themes that also decorate the page. Their
// stylesheets are heavy (inline SVG artwork), so no page inlines them: a live
// page links /themes/<name>.css for the active theme only. They restyle page elements, so they must come after every
// other built-in stylesheet.
var seasonalThemeCSS = map[string]string{
	"christmas-2026": christmas2026Css,
	"2027-new-year":  newYear2027Css,
}

// SeasonalThemeCSS returns the stylesheet of a seasonal built-in theme.
func SeasonalThemeCSS(name string) (string, bool) {
	css, ok := seasonalThemeCSS[name]
	return css, ok
}

// seasonalThemeLink links the active theme's stylesheet when it is a seasonal
// one. It blocks rendering, so the first paint already has the theme.
func seasonalThemeLink(theme string) string {
	if _, ok := seasonalThemeCSS[theme]; !ok {
		return ""
	}
	return `<link rel="stylesheet" href="/themes/` + theme + `.css" data-builtin-theme="` + theme + `">` + "\n"
}

var themeCSSProvider = func(string) (string, bool) { return "", false }

// SetThemeCSSProvider installs the function that reads the stylesheet of a theme
// that is not compiled into pi-web.
func SetThemeCSSProvider(fn func(name string) (string, bool)) {
	if fn != nil {
		themeCSSProvider = fn
	}
}

var cssLiteralColor = regexp.MustCompile(`^(#[0-9a-fA-F]{3,8}|[a-zA-Z]+|(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([\d\s.,%/a-z-]+\))$`)

// ThemeBackground is the page background of a theme as a literal color, for the
// places that take no CSS variable: the manifest and the theme-color tag. A theme
// that computes its background, or no longer exists, gets the one that theme.css has
// for themes without their own.
func ThemeBackground(theme string) string {
	if theme == "" {
		theme = "dark"
	}
	variables := themeVariables(liveThemeCss, theme)
	fallback := themeVariables(liveThemeCss, "custom")["--body-bg"]
	css := seasonalThemeCSS[theme]
	if theme == "custom" || ValidUserThemeName(theme) {
		css, _ = themeCSSProvider(theme)
	}
	maps.Copy(variables, themeVariables(css, theme))
	color := variables["--body-bg"]
	for range variables {
		name, isVariable := strings.CutPrefix(color, "var(")
		if !isVariable {
			break
		}
		color = variables[strings.TrimSpace(strings.TrimSuffix(name, ")"))]
	}
	if cssLiteralColor.MatchString(color) {
		return color
	}
	return fallback
}

// themeVariables reads the CSS variables that a stylesheet sets on the page itself
// for a theme. Every page load does this, and a theme can hold much artwork, so it
// goes through the text once and looks into the matching rules only.
func themeVariables(css, theme string) map[string]string {
	variables := map[string]string{}
	css = withoutCSSComments(css)
	for {
		selectors, rest, found := strings.Cut(css, "{")
		if !found {
			return variables
		}
		end := strings.IndexAny(rest, "{}")
		if end < 0 {
			return variables
		}
		if rest[end] == '{' { // a group such as @media: go on with the rules in it
			css = rest
			continue
		}
		css = rest[end+1:]
		if !selectsThemedPage(selectors, theme) {
			continue
		}
		for _, declaration := range strings.Split(rest[:end], ";") {
			name, value, _ := strings.Cut(declaration, ":")
			if name = strings.TrimSpace(name); strings.HasPrefix(name, "--") {
				variables[name] = strings.TrimSpace(strings.Replace(value, "!important", "", 1))
			}
		}
	}
}

func selectsThemedPage(selectors, theme string) bool {
	// Behind an @import, or the end of a group.
	selectors = selectors[strings.LastIndexAny(selectors, ";}")+1:]
	for _, selector := range strings.Split(selectors, ",") {
		selector = strings.TrimSpace(strings.NewReplacer(`"`, "", "'", "").Replace(selector))
		selector = strings.TrimPrefix(strings.TrimPrefix(selector, ":root"), "html")
		if selector == "" || selector == "[data-theme="+theme+"]" {
			return true
		}
	}
	return false
}

func withoutCSSComments(css string) string {
	var kept strings.Builder
	for {
		before, comment, found := strings.Cut(css, "/*")
		kept.WriteString(before)
		if !found {
			return kept.String()
		}
		_, css, _ = strings.Cut(comment, "*/")
	}
}

var userThemesProvider = func() []string { return nil }

// SetUserThemesProvider installs the function that lists the user's themes, so
// pages can link one stylesheet per theme.
func SetUserThemesProvider(fn func() []string) {
	if fn != nil {
		userThemesProvider = fn
	}
}

// userThemeLinks links each user theme as its own stylesheet, so a theme may
// start with its own @import (web fonts) the way custom-themes.css can.
func userThemeLinks() string {
	var b strings.Builder
	for _, name := range userThemesProvider() {
		if !ValidUserThemeName(name) {
			continue
		}
		b.WriteString(`<link rel="stylesheet" href="/themes/` + name + `.css" data-user-theme="` + name + `">` + "\n")
	}
	return b.String()
}

// SeasonalThemes returns every seasonal theme's stylesheet by name.
func SeasonalThemes() map[string]string {
	themes := make(map[string]string, len(seasonalThemeCSS))
	for name, css := range seasonalThemeCSS {
		themes[name] = css
	}
	return themes
}
