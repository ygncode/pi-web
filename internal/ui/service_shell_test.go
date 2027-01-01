package ui

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestServiceShellHasPlaceholdersInsteadOfThisMachinesSettings(t *testing.T) {
	before := fontProvider
	fontProvider = func() FontChoice {
		return FontChoice{UI: "MyFont", Content: "MyFont", Code: "MyFont", UISize: "12", ContentSize: "13"}
	}
	t.Cleanup(func() { fontProvider = before })
	var page bytes.Buffer
	if err := RenderServiceShell(&page); err != nil {
		t.Fatal(err)
	}
	html := page.String()
	for _, want := range []string{
		`<meta name="pi-web-service" content="1">`,
		`<html lang="` + ServiceLangPlaceholder + `">`,
		`content="` + ServiceThemeColorPlaceholder + `"`,
		`<style id="pi-web-fonts" nonce="` + ServiceNoncePlaceholder + `">` + ServiceFontsPlaceholder + `</style>`,
		ServiceThemePlaceholder,
		ServiceHeadPlaceholder,
		`<title>Pi Remote Control</title>`,
		`<meta name="apple-mobile-web-app-title" content="Pi Remote Control">`,
	} {
		if !strings.Contains(html, want) {
			t.Errorf("missing %s", want)
		}
	}
	if strings.Contains(html, "MyFont") {
		t.Error("this machine's fonts are in the page")
	}

	// pi-web's own page is not in service mode, also afterwards.
	var own bytes.Buffer
	if err := RenderAppShell(&own, ""); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(own.String(), "pi-web-service") || strings.Contains(own.String(), "__PRC_") || !strings.Contains(own.String(), "MyFont") ||
		!strings.Contains(own.String(), `<meta name="apple-mobile-web-app-title" content="Pi Web">`) {
		t.Error("pi-web's own page changed")
	}
}

func TestTheInstalledAppIsNamedAfterTheWebsiteOnlyThere(t *testing.T) {
	mux := http.NewServeMux()
	RegisterPWAHandlers(mux, func(*http.Request) bool { return false })
	own := httptest.NewRecorder()
	mux.ServeHTTP(own, httptest.NewRequest(http.MethodGet, "/manifest.webmanifest", nil))
	for want, data := range map[string][]byte{
		"Pi Web":            own.Body.Bytes(),
		"Pi Remote Control": StaticFiles()["manifest.webmanifest"],
	} {
		var manifest struct {
			Name      string `json:"name"`
			ShortName string `json:"short_name"`
		}
		if err := json.Unmarshal(data, &manifest); err != nil {
			t.Fatal(err)
		}
		if manifest.Name != want || manifest.ShortName != want {
			t.Errorf("manifest = %+v, want %s", manifest, want)
		}
	}
}
