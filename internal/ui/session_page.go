package ui

import (
	_ "embed"
	"os"
	"strconv"
)

//go:embed embedded/styles/theme.css
var liveThemeCss string

//go:embed embedded/styles/built-in-look.css
var builtInLookCSS string

//go:embed embedded/styles/christmas-2026.css
var christmas2026Css string

//go:embed embedded/styles/2027-new-year.css
var newYear2027Css string

//go:embed embedded/styles/session.css
var liveSessionCss string

//go:embed embedded/styles/menu.css
var liveMenuCss string

//go:embed embedded/styles/palette.css
var livePaletteCss string

// Sessions with more than LargeSessionThreshold entries load only their last
// LargeSessionTailEntries entries in full on the live page (/api/session
// paginate=1 and the /session bootstrap), plus an outline stub of every entry.
// The frontend exposes "Load earlier" and outline clicks that fetch preceding
// windows via /api/session?id=...&from=N&count=K.
//
// Defaults are production values; both are overridable via env vars so tests
// (and future config plumbing) can trigger truncation with a small session
// instead of rendering thousands of entries. Read once at startup.
var (
	LargeSessionThreshold   = envInt("PI_WEB_LARGE_SESSION_THRESHOLD", 200)
	LargeSessionTailEntries = envInt("PI_WEB_LARGE_SESSION_TAIL_ENTRIES", 150)
)

func envInt(name string, def int) int {
	if v := os.Getenv(name); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 {
			return n
		}
	}
	return def
}
