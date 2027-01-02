package server

import (
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/fileinuse"
	"pi-web/internal/ui"
)

// User themes are one stylesheet per theme in <agentDir>/pi-web/themes/<name>.css.
// Each file styles [data-theme="<name>"]; the page links every file, so a theme
// dropped into the folder by hand works the same as one saved through the API.

func (s *Server) userThemesDir() string {
	return filepath.Join(agentdir.WebDir(s.agentDir), "themes")
}

func (s *Server) userThemePath(name string) string {
	return filepath.Join(s.userThemesDir(), name+".css")
}

// UserThemes lists the names of the user's themes, sorted.
func (s *Server) UserThemes() []string {
	names := []string{}
	files, err := os.ReadDir(s.userThemesDir())
	if err != nil {
		return names
	}
	for _, f := range files {
		name, isCSS := strings.CutSuffix(f.Name(), ".css")
		if isCSS && !f.IsDir() && ui.ValidUserThemeName(name) {
			names = append(names, name)
		}
	}
	sort.Strings(names)
	return names
}

// ThemeCSS returns the stylesheet behind a theme that is not compiled into
// pi-web: a user theme, or custom-themes.css for the legacy "custom" theme.
// Exports embed it so a shared snapshot renders in the chosen theme.
func (s *Server) ThemeCSS(name string) (string, bool) {
	path := ""
	switch {
	case name == "custom":
		path = filepath.Join(agentdir.WebDir(s.agentDir), "custom-themes.css")
	case ui.ValidUserThemeName(name):
		path = s.userThemePath(name)
	default:
		return "", false
	}
	css, err := os.ReadFile(path)
	if err != nil {
		return "", false
	}
	return string(css), true
}

// notifyThemesChanged tells open tabs the theme list, and which theme's
// stylesheet they must fetch again.
func (s *Server) notifyThemesChanged(changed string) {
	if msg, err := formatSSEJSONEvent("themes", map[string]any{"themes": s.UserThemes(), "changed": changed}); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

// handleUserThemeCSS serves /themes/<name>.css: a seasonal built-in theme, or
// one of the user's. Public like /custom-themes.css: the login gate links it
// before the user authenticates.
func (s *Server) handleUserThemeCSS(w http.ResponseWriter, r *http.Request) {
	name, isCSS := strings.CutSuffix(strings.TrimPrefix(r.URL.Path, "/themes/"), ".css")
	if css, ok := ui.SeasonalThemeCSS(name); isCSS && ok {
		serveSeasonalThemeCSS(w, r, css)
		return
	}
	if !isCSS || !ui.ValidUserThemeName(name) {
		http.NotFound(w, r)
		return
	}
	css, err := os.ReadFile(s.userThemePath(name))
	if err != nil {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "text/css; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache, no-store, must-revalidate")
	_, _ = w.Write(css)
}

// serveSeasonalThemeCSS serves a stylesheet compiled into pi-web. It only
// changes with the binary, so the browser revalidates it against an ETag and a
// reload costs a 304, not the artwork again.
func serveSeasonalThemeCSS(w http.ResponseWriter, r *http.Request, css string) {
	sum := sha256.Sum256([]byte(css))
	w.Header().Set("Content-Type", "text/css; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("ETag", `W/"`+hex.EncodeToString(sum[:8])+`"`)
	http.ServeContent(w, r, "", time.Time{}, strings.NewReader(css))
}

func (s *Server) writeThemeList(w http.ResponseWriter) {
	writeJSON(w, http.StatusOK, map[string]any{
		"themes":  s.UserThemes(),
		"builtin": ui.BuiltinThemes,
		"active":  s.ThemeSetting(),
		"dir":     s.userThemesDir(),
	})
}

func (s *Server) handleGetThemes(w http.ResponseWriter, r *http.Request) {
	name := r.URL.Query().Get("name")
	if name == "" {
		s.writeThemeList(w)
		return
	}
	if !ui.ValidUserThemeName(name) {
		writeJSONError(w, http.StatusNotFound, "theme not found")
		return
	}
	css, err := os.ReadFile(s.userThemePath(name))
	if err != nil {
		writeJSONError(w, http.StatusNotFound, "theme not found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"name": name, "css": string(css)})
}

func (s *Server) handleUpdateThemes(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Action string `json:"action"`
		Name   string `json:"name"`
		CSS    string `json:"css"`
		Create bool   `json:"create"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	name := strings.TrimSpace(body.Name)
	if !ui.ValidUserThemeName(name) {
		writeJSONError(w, http.StatusBadRequest, "theme name must be 1-32 lowercase letters, digits or hyphens, and not a built-in theme name")
		return
	}
	path := s.userThemePath(name)
	_, statErr := os.Stat(path)
	exists := statErr == nil

	switch body.Action {
	case "save":
		if body.Create && exists {
			writeJSONError(w, http.StatusConflict, "a theme named "+name+" already exists")
			return
		}
		if !themeCSSTargets(body.CSS, name) {
			writeJSONError(w, http.StatusBadRequest, `theme CSS must style the selector [data-theme="`+name+`"]`)
			return
		}
		if err := writeFileAtomic(path, []byte(body.CSS)); err != nil {
			writeJSONError(w, http.StatusInternalServerError, "failed to save theme: "+err.Error())
			return
		}
	case "remove":
		if !exists {
			writeJSONError(w, http.StatusNotFound, "theme not found")
			return
		}
		if err := fileinuse.Retry(func() error { return os.Remove(path) }); err != nil {
			writeJSONError(w, http.StatusInternalServerError, "failed to remove theme: "+err.Error())
			return
		}
		// A removed theme has no stylesheet left; fall back before tabs repaint.
		if s.db != nil && s.ThemeSetting() == name {
			s.settingChanges.mu.Lock()
			if err := s.storeSetting("pi-web-theme", "dark"); err == nil {
				s.settingChanges.noteLocked("pi-web-theme", settingsChange{})
				s.notifySettingsChanged(s.getSettings())
			}
			s.settingChanges.mu.Unlock()
		}
	default:
		writeJSONError(w, http.StatusBadRequest, "action must be save or remove")
		return
	}
	s.notifyThemesChanged(name)
	s.writeThemeList(w)
}

func themeCSSTargets(css, name string) bool {
	for _, quote := range []string{`"`, `'`, ``} {
		if strings.Contains(css, "data-theme="+quote+name+quote+"]") {
			return true
		}
	}
	return false
}

func writeFileAtomic(path string, data []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(filepath.Dir(path), ".theme-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	if err := os.Chmod(tmp.Name(), 0644); err != nil {
		return err
	}
	return fileinuse.Retry(func() error { return os.Rename(tmp.Name(), path) })
}
