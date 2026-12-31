package ui

import (
	"bytes"
	"encoding/json"
	"fmt"
	"image/png"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestIconsArePicturesOfTheSizeTheyAreNamedFor(t *testing.T) {
	mux := http.NewServeMux()
	RegisterPWAHandlers(mux, func(*http.Request) bool { return false })
	var manifest struct {
		Icons []struct{ Src, Sizes, Type string }
	}
	if err := json.Unmarshal([]byte(manifestJSON), &manifest); err != nil {
		t.Fatal(err)
	}
	sizes := map[string]string{
		"/apple-touch-icon.png": "180x180", // live_page.go
		"/badge-96.png":         "96x96",   // sw.js
	}
	for _, icon := range manifest.Icons {
		sizes[icon.Src] = icon.Sizes
	}
	if len(sizes) != 6 {
		t.Fatalf("icons = %v", sizes)
	}
	website := StaticFiles()
	for path, want := range sizes {
		response := httptest.NewRecorder()
		mux.ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
		if got := response.Header().Get("Content-Type"); got != "image/png" {
			t.Errorf("%s: Content-Type = %q", path, got)
		}
		if !bytes.Equal(response.Body.Bytes(), website[path[1:]]) {
			t.Errorf("%s: the website gets another file", path)
		}
		picture, err := png.DecodeConfig(response.Body)
		if err != nil {
			t.Fatalf("%s: %v", path, err)
		}
		if got := fmt.Sprintf("%dx%d", picture.Width, picture.Height); got != want {
			t.Errorf("%s is %s, want %s", path, got, want)
		}
	}
}
