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

// exportThemeStyle embeds the stylesheet of a "custom" or user theme in an
// export, which cannot link back to the server.
func exportThemeStyle(theme string) string {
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
