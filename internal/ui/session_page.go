package ui

import (
	_ "embed"
	"encoding/base64"
	"encoding/json"
	"html/template"
	"os"
	"strconv"

	"pi-web/internal/sessions"
)

// share-session.html renders the static export/share snapshot only; the live
// session page is the Svelte SPA served via the app.html shell.
//go:embed embedded/share-session.html
var exportSessionHtml string

var exportSessionTmpl = template.Must(template.New("export_session").Parse(exportSessionHtml))

//go:embed embedded/styles/theme.css
var liveThemeCss string

//go:embed embedded/styles/christmas-2026.css
var christmas2026Css string

//go:embed embedded/styles/2027-new-year.css
var newYear2027Css string

// The seasonal themes also restyle page elements, so their CSS must come after
// every other stylesheet that is inlined with it.
var seasonalThemesCss = christmas2026Css + "\n" + newYear2027Css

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
// windows via /api/session?id=...&from=N&count=K. The export/share snapshot
// ignores both and always embeds every entry.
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

// prepareSessionPageData computes the payload (base64-encoded session data,
// themed CSS, and body attributes) for the static export/share snapshot.
//
// The snapshot has no server to load more from, so it always embeds every
// entry, however long the session (total == len(entries), from 0, not truncated).
func prepareSessionPageData(session sessions.Session, cssTemplate string) (dataBase64, css, bodyAttrs string) {
	leafID := ""
	for i := len(session.Entries) - 1; i >= 0; i-- {
		// Titles and labels are metadata pi-web appends beside the
		// conversation, never the leaf to show.
		if typ, _ := session.Entries[i]["type"].(string); typ == "label" || typ == "session_info" {
			continue
		}
		if id, ok := session.Entries[i]["id"].(string); ok && id != "" {
			leafID = id
			break
		}
	}

	sessionData := map[string]any{
		"header":        session.Header,
		"entries":       session.Entries,
		"name":          session.Name,
		"leafId":        leafID,
		"systemPrompt":  nil,
		"tools":         nil,
		"renderedTools": nil,
		"total":         len(session.Entries),
		"from":          0,
		"truncated":     false,
	}

	dataJSON, _ := json.Marshal(sessionData)
	dataBase64 = base64.StdEncoding.EncodeToString(dataJSON)

	css = cssTemplate

	if session.SessionUUID != "" {
		bodyAttrs = ` data-session-uuid="` + session.SessionUUID + `"`
	}
	return
}
