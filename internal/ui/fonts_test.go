package ui

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
)

func TestEveryFontOfTheStylesheetIsServedHereAndOnTheWebsite(t *testing.T) {
	mux := http.NewServeMux()
	RegisterPWAHandlers(mux, func(*http.Request) bool { return false })
	website := StaticFiles()
	used := map[string]bool{}
	for _, match := range regexp.MustCompile(`url\('([^']*)'\)`).FindAllStringSubmatch(fontsCSS, -1) {
		path := match[1]
		used[strings.TrimPrefix(path, "/")] = true
		response := httptest.NewRecorder()
		mux.ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
		if response.Code != http.StatusOK || response.Header().Get("Content-Type") != "font/woff2" || !bytes.HasPrefix(response.Body.Bytes(), []byte("wOF2")) {
			t.Errorf("%s: %d %s", path, response.Code, response.Header().Get("Content-Type"))
		}
		if !bytes.Equal(response.Body.Bytes(), website[path[1:]]) {
			t.Errorf("%s: the website gets another file", path)
		}
	}
	licenses := 0
	for name := range fontFiles() {
		if strings.Contains(name, "LICENSE") {
			licenses++
		} else if !used[name] {
			t.Errorf("%s is never used", name)
		}
	}
	if len(used) == 0 || licenses != 3 {
		t.Errorf("%d fonts, %d licenses", len(used), licenses)
	}
}

func TestPickedFontsComeAfterTheThemeAndOthersAreLeftToIt(t *testing.T) {
	before := fontProvider
	t.Cleanup(func() { fontProvider = before })
	SetFontProvider(func() FontChoice { return FontChoice{Code: "'Fira Code', monospace", UISize: "12", ContentSize: "15"} })
	html := renderShell(t)
	style := `<style id="pi-web-fonts">:root{--font-code:'Fira Code', monospace;--font-size-ui:12px;--font-content-size:15px;}</style>`
	if at := strings.Index(html, style); at < strings.Index(html, `href="/custom-themes.css"`) {
		t.Errorf("the picked font is at %d, before the themes or missing", at)
	}
}
