package ui

import (
	"regexp"
	"slices"
	"strings"
)

// BuiltinThemes are the themes pi-web ships. "custom" is styled by the user's
// custom-themes.css; every other theme the user adds is a user theme.
var BuiltinThemes = []string{"dark", "light", "nord", "dracula", "christmas-2026", "2027-new-year", "custom"}

var userThemeNamePattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,31}$`)

// ValidUserThemeName reports whether name can be a user theme. The pattern also
// keeps the name safe to place in a URL, an HTML attribute and a script string.
func ValidUserThemeName(name string) bool {
	return userThemeNamePattern.MatchString(name) && !slices.Contains(BuiltinThemes, name)
}

// seasonalThemeCSS holds the built-in themes that also decorate the page. Their
// stylesheets are heavy (inline SVG artwork), so no page inlines them: a live
// page links /themes/<name>.css for the active theme only, and an export embeds
// the chosen one. They restyle page elements, so they must come after every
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

var userThemesProvider = func() []string { return nil }

// SetUserThemesProvider installs the function that lists the user's themes, so
// pages can link one stylesheet per theme.
func SetUserThemesProvider(fn func() []string) {
	if fn != nil {
		userThemesProvider = fn
	}
}

var themeCSSProvider = func(string) (string, bool) { return "", false }

// SetThemeCSSProvider installs the function that reads the stylesheet of a
// theme that is not compiled in ("custom" or a user theme), so exports can
// embed it.
func SetThemeCSSProvider(fn func(name string) (string, bool)) {
	if fn != nil {
		themeCSSProvider = fn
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

var styleCloseTag = regexp.MustCompile(`(?i)</style`)

// exportThemeStyle embeds the stylesheet of a seasonal, "custom" or user theme
// in an export, which cannot link back to the server.
func exportThemeStyle(theme string) string {
	if css, ok := seasonalThemeCSS[theme]; ok {
		return "\n<style data-builtin-theme=\"" + theme + "\">\n" + css + "\n</style>"
	}
	css, ok := themeCSSProvider(theme)
	if !ok {
		return ""
	}
	css = styleCloseTag.ReplaceAllString(css, `<\/style`)
	attr := ""
	if ValidUserThemeName(theme) {
		attr = ` data-user-theme="` + theme + `"`
	}
	return "\n<style" + attr + ">\n" + css + "\n</style>"
}
