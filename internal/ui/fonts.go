package ui

import (
	"embed"
	"net/http"
	"strings"
)

// The fonts of the built-in themes, so that no page asks another site for them. They
// are the subsets of Fontsource 6.0.2, unchanged, with their licenses beside them.
//
//go:embed embedded/fonts
var fontFS embed.FS

//go:embed embedded/styles/fonts.css
var fontsCSS string

func registerFonts(mux *http.ServeMux) {
	for name, data := range fontFiles() {
		mux.HandleFunc("/"+name, func(w http.ResponseWriter, r *http.Request) {
			contentType := "font/woff2"
			if strings.HasSuffix(name, ".txt") {
				contentType = "text/plain; charset=utf-8"
			}
			w.Header().Set("Content-Type", contentType)
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			_, _ = w.Write(data)
		})
	}
}

// fontFiles are the fonts and their licenses by path, such as "fonts/name.woff2".
func fontFiles() map[string][]byte {
	files := map[string][]byte{}
	entries, _ := fontFS.ReadDir("embedded/fonts")
	for _, entry := range entries {
		files["fonts/"+entry.Name()], _ = fontFS.ReadFile("embedded/fonts/" + entry.Name())
	}
	return files
}
