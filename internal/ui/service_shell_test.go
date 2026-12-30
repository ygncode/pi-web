package ui

import (
	"bytes"
	"strings"
	"testing"
)

func TestServiceShellHasPlaceholdersInsteadOfThisMachinesSettings(t *testing.T) {
	before := fontProvider
	fontProvider = func() (string, string, string, string, string, string) {
		return "MyFont", "MyFont", "MyFont", "MyFont", "12", "13"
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
	if strings.Contains(own.String(), "pi-web-service") || strings.Contains(own.String(), "__PRC_") || !strings.Contains(own.String(), "MyFont") {
		t.Error("pi-web's own page changed")
	}
}
