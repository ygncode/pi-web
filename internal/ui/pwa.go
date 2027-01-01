package ui

import (
	"bytes"
	"embed"
	"maps"
	"net/http"
	"strings"
	"time"
)

//go:embed embedded/assets/manifest.webmanifest
var manifestJSON string

// manifestColor is the color in the embedded manifest, for no theme in particular.
const manifestColor = "#0e0e13"

// appName is the name in the embedded manifest.
const appName = "Pi Web"

//go:embed embedded/assets/sw.js
var swJS string

//go:embed embedded/assets/icon.svg
var iconSVG string

//go:embed embedded/assets/icon-maskable.svg
var iconMaskableSVG string

// Made from the two above by scripts/build-icons.mjs, for phones, which want images.
//
//go:embed embedded/assets/*.png
var iconPNGs embed.FS

//go:embed embedded/assets/pi-logo.svg
var piLogoSVG string

//go:embed embedded/assets/cat.mp3
var CatMP3 []byte

//go:embed embedded/assets/done.mp3
var DoneMP3 []byte

//go:embed embedded/assets/cat.webm
var catWebm []byte

// indexCSS and settingsCSS are inlined into the SPA shell by
// appStylesheets() (spa_page.go); they are not served as standalone routes.
//
//go:embed embedded/styles/index.css
var indexCSS string

//go:embed embedded/styles/settings.css
var settingsCSS string

//go:embed embedded/styles/schedules.css
var schedulesCSS string

//go:embed embedded/styles/insights.css
var insightsCSS string

// registerPWAHandlers serves the manifest, service worker, and icons.
// Routes are registered without auth: a manifest/icon leaks nothing
// sensitive, and the service worker must be reachable for installability
// even before the user authenticates. Only whoever is signed in gets a manifest
// in the colors of the current theme.
func RegisterPWAHandlers(mux *http.ServeMux, signedIn func(*http.Request) bool) {
	mux.HandleFunc("/manifest.webmanifest", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/manifest+json")
		w.Header().Set("Cache-Control", "private, no-cache")
		manifest := manifestJSON
		if signedIn(r) {
			manifest = strings.ReplaceAll(manifest, manifestColor, ThemeBackground(themeProvider()))
		}
		_, _ = w.Write([]byte(manifest))
	})
	mux.HandleFunc("/sw.js", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		// Allow the SW to control the whole origin.
		w.Header().Set("Service-Worker-Allowed", "/")
		w.Header().Set("Cache-Control", "no-cache")
		_, _ = w.Write([]byte(swJS))
	})
	mux.HandleFunc("/icon.svg", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "image/svg+xml")
		w.Header().Set("Cache-Control", "public, max-age=86400")
		_, _ = w.Write([]byte(iconSVG))
	})
	mux.HandleFunc("/icon-maskable.svg", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "image/svg+xml")
		w.Header().Set("Cache-Control", "public, max-age=86400")
		_, _ = w.Write([]byte(iconMaskableSVG))
	})
	for name, png := range iconFiles() {
		mux.HandleFunc("/"+name, func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "image/png")
			w.Header().Set("Cache-Control", "public, max-age=86400")
			_, _ = w.Write(png)
		})
	}
	registerFonts(mux)
	mux.HandleFunc("/pi-logo.svg", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "image/svg+xml")
		w.Header().Set("Cache-Control", "public, max-age=86400")
		_, _ = w.Write([]byte(piLogoSVG))
	})
	mux.HandleFunc("/cat.webm", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "video/webm")
		w.Header().Set("Cache-Control", "public, max-age=86400")
		http.ServeContent(w, r, "cat.webm", time.Time{}, bytes.NewReader(catWebm))
	})
}

func iconFiles() map[string][]byte {
	files := map[string][]byte{}
	entries, _ := iconPNGs.ReadDir("embedded/assets")
	for _, entry := range entries {
		files[entry.Name()], _ = iconPNGs.ReadFile("embedded/assets/" + entry.Name())
	}
	return files
}

// StaticFiles are the files of the pages that every pi-web serves the same way, by
// path, for the piremotecontrol website.
func StaticFiles() map[string][]byte {
	files := map[string][]byte{
		"manifest.webmanifest": []byte(strings.ReplaceAll(manifestJSON, `"`+appName+`"`, `"`+serviceAppName+`"`)),
		"sw.js":                []byte(swJS),
		"icon.svg":             []byte(iconSVG),
		"icon-maskable.svg":    []byte(iconMaskableSVG),
		"pi-logo.svg":          []byte(piLogoSVG),
		"cat.webm":             catWebm,
	}
	maps.Copy(files, iconFiles())
	maps.Copy(files, fontFiles())
	return files
}
