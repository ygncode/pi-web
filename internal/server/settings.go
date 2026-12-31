package server

import (
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"pi-web/internal/auth"
)

// handleSettingsPage renders the global /settings page through the SPA shell.
func (s *Server) handleSettingsPage(w http.ResponseWriter, r *http.Request) {
	s.handleAppShell(w, r, "")
}

// handleAppShell renders the Svelte SPA shell for browser-owned routes. The
// optional bootstrap is the base64 session payload embedded so the session
// route can paint without a round-trip to /api/session (empty for other routes).
func (s *Server) handleAppShell(w http.ResponseWriter, r *http.Request, bootstrap string) {
	if s.renderAppShell == nil {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	// The shell references content-hashed asset paths, so it must never be
	// cached: a stale shell would point at old (now-404) chunks and pin the
	// browser to an outdated bundle after a rebuild.
	w.Header().Set("Cache-Control", "no-cache, no-store, must-revalidate")
	// A connected machine's own pages are same-site with this one, so they must
	// not be able to frame it and trick clicks. frame-src keeps the frame of an
	// artifact preview from going to another address with the file's content.
	w.Header().Set("Content-Security-Policy", "frame-ancestors 'self'; frame-src 'self'")
	if err := s.renderAppShell(w, bootstrap); err != nil {
		if !isBrokenPipe(err) {
			fmt.Fprintf(os.Stderr, "app shell template error: %v\n", err)
		}
	}
}

// settingDefaults defines the server-backed user settings and their default
// values. The keys mirror the localStorage keys the frontend already uses so
// the write-through cache maps 1:1. Only keys listed here are accepted by
// POST /api/settings; everything else is ignored. Genuinely per-window or
// live-timer state (sidebar widths, focus countdown, tree toggles) is NOT
// listed here — it stays in localStorage only.
// settingTerminalLiveEnabled lets a terminal pi with the pi-web extension show
// pi-web's runs live (see docs/sequence-flows/web-to-terminal.md). The
// extension reads it from GET /api/settings when a session starts.
const settingTerminalLiveEnabled = "pi-web:v1:terminal-live:enabled"

// settingTerminalEnabled turns the terminal off (terminals.go). While it is off,
// the server refuses everything about it. A stored "false" is always somebody's
// own choice, because defaults are never stored.
const settingTerminalEnabled = "pi-web:v1:terminal:enabled"

const settingDiffExplainModel = "pi-web:v1:diff:explain-model"

const settingProjectFilesEdit = "pi-web:v1:files:edit"

var settingDefaults = map[string]string{
	"pi-web-theme":                   "dark",
	"pi-web:v1:locale":               "en",
	"pi-web:v1:custom-languages":     "",
	"pi-web:v1:font-ui":              "mono",
	"pi-web:v1:font-content":         "mono",
	"pi-web:v1:font-code":            "mono",
	"pi-web:v1:font-ui-size":         "12",
	"pi-web:v1:font-content-size":    "13",
	"pi-sessions:spinner-style":      "runcat",
	"pi-share:v1:notify-on-done":     "false",
	"pi-share:v1:done-sound":         "cat.mp3",
	"pi-web:v1:show-btw-in-index":    "false",
	"pi-web:v1:cat:enabled":          "true",
	"pi-web:v1:cat:focus-min":        "25",
	"pi-web:v1:cat:break-min":        "5",
	"pi-web:v1:cat:bedtime":          "23:00",
	"pi-web:v1:cat:wakeup":           "07:00",
	"pi-web:v1:cat:sleep-min":        "2",
	settingAutoTitleEnabled:          "true",
	settingAutoTitleMode:             "each-turn",
	settingAutoTitleModel:            "",
	settingDiffExplainModel:          "",
	"pi-web:v1:artifacts:enabled":    "true",
	"pi-web:v1:artifacts:include":    "*.md, *.html",
	"pi-web:v1:toggle:activity":      "true",
	"pi-web:v1:toggle:thinking":      "true",
	"pi-web:v1:toggle:tools":         "true",
	"pi-web:v1:toggle:tool-outputs":  "false",
	settingTerminalLiveEnabled:       "true",
	"pi-web:v1:system-usage:enabled": "true",
	settingTerminalEnabled:           "true",
	settingProjectFilesEdit:          "true",
	"pi-web:v1:touch-focus:enabled":  "false",
	// JSON of the changed keyboard shortcuts (web/src/shared/keybindings.js).
	"pi-web:v1:shortcuts": "",
	// Seasonal greetings (web/src/shared/seasonal-greeting.js): "seen" holds the
	// id of the last greeting shown, so it is shown once and not per browser.
	"pi-web:v1:greetings:enabled": "true",
	"pi-web:v1:greetings:seen":    "",
}

// getSettings returns every server-backed setting: defaults overlaid with any
// values stored in the DB. Degrades gracefully to defaults when there is no DB.
func (s *Server) getSettings() map[string]string {
	out := make(map[string]string, len(settingDefaults))
	for k, v := range settingDefaults {
		out[k] = v
	}
	if s.db == nil {
		return out
	}
	rows, err := s.db.Query("SELECT key, value FROM settings")
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var key, value string
		if err := rows.Scan(&key, &value); err != nil {
			continue
		}
		// Only surface keys we still recognize.
		if _, ok := settingDefaults[key]; ok {
			out[key] = value
		}
	}
	return out
}

// getSetting returns a single server-backed setting, falling back to its
// default (or the supplied fallback for unknown keys).
func (s *Server) getSetting(key, fallback string) string {
	if def, ok := settingDefaults[key]; ok {
		fallback = def
	}
	if s.db == nil {
		return fallback
	}
	var value string
	err := s.db.QueryRow("SELECT value FROM settings WHERE key = ?", key).Scan(&value)
	if err != nil {
		return fallback
	}
	return value
}

// isSettingStored tells a value the user saved from a default, also when they are equal.
func (s *Server) isSettingStored(key string) bool {
	if s.db == nil {
		return false
	}
	var found int
	return s.db.QueryRow("SELECT 1 FROM settings WHERE key = ?", key).Scan(&found) == nil
}

// ThemeSetting returns the persisted theme, used for server-side injection so
// the page paints the correct theme before any JS runs.
func (s *Server) ThemeSetting() string {
	return s.getSetting("pi-web-theme", "dark")
}

// LocaleSettings returns the persisted locale and the raw stored custom
// languages JSON, used for server-side injection so the SPA renders in the
// saved language on first paint, even on a fresh browser origin. ok is false
// without a DB: nothing is persisted, so the browser's local choice must win.
func (s *Server) LocaleSettings() (locale, customLanguages string, ok bool) {
	if s.db == nil {
		return "", "", false
	}
	return s.getSetting("pi-web:v1:locale", "en"), s.getSetting("pi-web:v1:custom-languages", ""), true
}

// fontKeywords maps a curated font name to a full CSS font-family stack. The
// stored font value is either one of these keywords or a raw family name the
// user typed / picked from their installed fonts. Kept in sync with
// web/src/shared/fonts.js.
var fontKeywords = map[string]string{
	"mono":   "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace",
	"system": "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
	"sans":   "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
	"serif":  "Georgia, 'Times New Roman', Times, serif",
}

// sanitizeFontFamily strips a raw family name down to a safe subset so it can be
// injected into a CSS <style> block without breaking out of the value context.
func sanitizeFontFamily(value string) string {
	var b strings.Builder
	for _, r := range value {
		switch {
		case r >= 'a' && r <= 'z', r >= 'A' && r <= 'Z', r >= '0' && r <= '9', r == ' ', r == '-':
			b.WriteRune(r)
		}
		if b.Len() >= 64 {
			break
		}
	}
	return strings.TrimSpace(b.String())
}

// resolveFontStack turns a stored font value (a keyword or a raw family name)
// into a CSS font-family stack. Raw families are sanitized, quoted, and given
// the monospace stack as a fallback so text always renders.
func resolveFontStack(value string) string {
	if stack, ok := fontKeywords[value]; ok {
		return stack
	}
	family := sanitizeFontFamily(value)
	if family == "" {
		return fontKeywords["mono"]
	}
	return "'" + family + "', " + fontKeywords["mono"]
}

func sanitizeFontSize(value, fallback string) string {
	n, err := strconv.Atoi(strings.TrimSpace(value))
	if err != nil {
		n, _ = strconv.Atoi(fallback)
	}
	if n < 8 {
		n = 8
	}
	if n > 32 {
		n = 32
	}
	return strconv.Itoa(n)
}

// FontStyles returns the resolved interface/content/code font stacks and pixel
// sizes for server-side injection so the page paints with the chosen
// fonts/sizes before any JS runs.
// interfaceStack is for the screens in the new look: the interface font if the
// user picked one, also the monospace one, else the font of the device.
func (s *Server) FontStyles() (uiStack, interfaceStack, contentStack, codeStack, uiSize, contentSize string) {
	uiStack = resolveFontStack(s.getSetting("pi-web:v1:font-ui", "mono"))
	interfaceStack = uiStack
	if !s.isSettingStored("pi-web:v1:font-ui") {
		interfaceStack = fontKeywords["system"]
	}
	contentStack = resolveFontStack(s.getSetting("pi-web:v1:font-content", "mono"))
	codeStack = resolveFontStack(s.getSetting("pi-web:v1:font-code", "mono"))
	uiSize = sanitizeFontSize(s.getSetting("pi-web:v1:font-ui-size", "12"), "12")
	contentSize = sanitizeFontSize(s.getSetting("pi-web:v1:font-content-size", "13"), "13")
	return
}

func (s *Server) handleGetSettings(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"settings": s.getSettings()})
}

// settingsChange numbers the saves of one browser page. Clients that do not send it
// (pi-web-ctl, an older hub) are saved in the order they arrive.
type settingsChange struct {
	Page   string `json:"page"`
	Number int64  `json:"number"`
}

// How long a save can be on its way and still be recognised as overtaken.
const settingChangeMemory = 10 * time.Minute

type settingChangeKey struct{ page, key string }

type settingChangeNote struct {
	number int64
	at     time.Time
}

// settingChanges remembers the last change per page and setting. Of two saves of one
// page the one made last counts, whichever arrives first.
type settingChanges struct {
	mu   sync.Mutex
	last map[settingChangeKey]settingChangeNote
	// Per setting, whose change is stored. Its Page is empty for a client without numbers.
	stored map[string]settingsChange
}

// mayRepeatLocked: a save that is sent again may only replace an older change of the same
// page. Anything else could undo what another page, device or pi-web-ctl saved meanwhile,
// such as turning the terminal off. After a restart nothing is known, so it is ignored.
func (c *settingChanges) mayRepeatLocked(key string, change settingsChange) bool {
	stored := c.stored[key]
	return change.Page != "" && stored.Page == change.Page && stored.Number < change.Number
}

func (c *settingChanges) isOvertakenLocked(key string, change settingsChange) bool {
	return change.Page != "" && change.Number < c.last[settingChangeKey{change.Page, key}].number
}

func (c *settingChanges) noteLocked(key string, change settingsChange) {
	if c.stored == nil {
		c.stored = make(map[string]settingsChange)
	}
	c.stored[key] = change
	if change.Page == "" {
		return
	}
	if c.last == nil {
		c.last = make(map[settingChangeKey]settingChangeNote)
	}
	now := time.Now()
	for other, note := range c.last {
		if now.Sub(note.at) > settingChangeMemory {
			delete(c.last, other)
		}
	}
	c.last[settingChangeKey{change.Page, key}] = settingChangeNote{change.Number, now}
}

func (s *Server) handleSaveSettings(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	type save struct {
		Settings map[string]string `json:"settings"`
		Change   settingsChange    `json:"change"`
	}
	var body struct {
		save
		// A save that is sent again. In a field of its own, so that an older pi-web, which
		// would take it as a new one, refuses it.
		Repeat *save `json:"repeat"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.Repeat != nil {
		body.save = *body.Repeat
	}
	if len(body.Settings) == 0 {
		writeJSONError(w, http.StatusBadRequest, "settings is required")
		return
	}
	if len(body.Change.Page) > 100 {
		writeJSONError(w, http.StatusBadRequest, "change.page is too long")
		return
	}

	// The terminal setting would end the terminals that are open on this computer. The
	// one for Files keeps the website from changing files, so it cannot be the
	// website's to turn on.
	if auth.FromRemoteLine(r.Context()) {
		for _, key := range []string{settingTerminalEnabled, settingProjectFilesEdit} {
			if _, ok := body.Settings[key]; ok {
				writeJSONError(w, http.StatusForbidden, "this setting can be changed only on this computer")
				return
			}
		}
	}

	// Without a DB, writes are a no-op but still report success so the
	// write-through cache (localStorage) keeps working read-only.
	if s.db == nil {
		writeJSON(w, http.StatusOK, map[string]any{"ok": true, "settings": s.getSettings()})
		return
	}

	// Held until the change is announced, so that pages also hear the last one last.
	s.settingChanges.mu.Lock()
	defer s.settingChanges.mu.Unlock()
	for key, value := range body.Settings {
		if _, ok := settingDefaults[key]; !ok {
			continue // ignore unknown keys
		}
		if s.settingChanges.isOvertakenLocked(key, body.Change) {
			continue
		}
		if body.Repeat != nil && !s.settingChanges.mayRepeatLocked(key, body.Change) {
			continue
		}
		if err := s.storeSetting(key, value); err != nil {
			writeJSONError(w, http.StatusInternalServerError, "failed to save settings: "+err.Error())
			return
		}
		s.settingChanges.noteLocked(key, body.Change)
		if key == settingTerminalEnabled {
			s.syncTerminalSetting()
		}
	}

	out := s.getSettings()
	s.notifySettingsChanged(out)
	if _, ok := body.Settings[settingShowBtwInIndex]; ok {
		s.sendSessionIndexEvent("reset")
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "settings": out})
}

func (s *Server) storeSetting(key, value string) error {
	if key == settingTerminalEnabled && value != "true" {
		// Save the revocation with the switch, not after the keeper answers.
		now := time.Now()
		_, err := s.db.Exec(`INSERT INTO settings (key, value, updated_at)
			VALUES (?, ?, ?), (?, '1', ?)
			ON CONFLICT(key) DO UPDATE SET
				value=CASE WHEN excluded.key = ? THEN CAST(settings.value AS INTEGER) + 1 ELSE excluded.value END,
				updated_at=excluded.updated_at`, key, value, now, terminalOffRevisionKey, now, terminalOffRevisionKey)
		return err
	}
	_, err := s.db.Exec(`INSERT INTO settings (key, value, updated_at)
		VALUES (?, ?, ?)
		ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`,
		key, value, time.Now())
	return err
}

func (s *Server) notifySettingsChanged(settings map[string]string) {
	if msg, err := formatSSEJSONEvent("settings", map[string]any{"settings": settings}); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

// machineSettingKeys are the settings each machine keeps for itself, as
// web/src/shared/settings-store.js lists them. The rest belong to the hub.
var machineSettingKeys = map[string]bool{
	settingAutoTitleEnabled:    true,
	settingAutoTitleMode:       true,
	settingAutoTitleModel:      true,
	settingDiffExplainModel:    true,
	settingTerminalLiveEnabled: true,
	settingShowBtwInIndex:      true,
	settingProjectFilesEdit:    true,
}

// HubSettingDefaults returns the settings a hub keeps for all machines, with
// their defaults, for the piremotecontrol website, which keeps them per account.
func HubSettingDefaults() map[string]string {
	out := map[string]string{}
	for key, value := range settingDefaults {
		if !machineSettingKeys[key] {
			out[key] = value
		}
	}
	return out
}

// FontStack is the CSS font-family stack a stored font setting stands for.
// Raw family names are sanitised, so the result is safe inside a <style>.
func FontStack(value string) string { return resolveFontStack(value) }
