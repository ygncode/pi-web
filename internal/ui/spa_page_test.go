package ui

import (
	"strings"
	"testing"
)

func TestAppShellPreservesPWAContract(t *testing.T) {
	old := appScriptPath
	appScriptPath = "/static/assets/app-test.js"
	defer func() { appScriptPath = old }()

	var b strings.Builder
	if err := RenderAppShell(&b, ""); err != nil {
		t.Fatalf("RenderAppShell: %v", err)
	}
	html := b.String()
	for _, want := range []string{
		`<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, interactive-widget=resizes-content">`,
		`<link rel="icon" type="image/svg+xml" href="/icon.svg">`,
		`<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
		`<link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials">`,
		`<meta name="theme-color" content="#111116">`,
		`<meta name="mobile-web-app-capable" content="yes">`,
		`<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`,
		`<meta name="apple-mobile-web-app-title" content="Pi Web">`,
		`<meta name="pi-web-theme"`,
		`navigator.windowControlsOverlay`,
		`<link rel="stylesheet" href="/custom-themes.css">`,
		`<style id="pi-web-fonts">`,
		`<div id="spa-root"></div>`,
		`<script type="module" id="app-script" src="/static/assets/app-test.js"></script>`,
		`navigator.serviceWorker.register('/sw.js',{scope:'/'})`,
	} {
		if !strings.Contains(html, want) {
			t.Fatalf("app shell missing %q\n%s", want, html)
		}
	}
}

func TestAppShellNamesOwnAddresses(t *testing.T) {
	old := ownAddresses
	defer func() { ownAddresses = old }()
	SetOwnAddresses([]string{"http://127.0.0.1:31415", `https://x.ts.net"><script>`})

	var b strings.Builder
	if err := RenderAppShell(&b, ""); err != nil {
		t.Fatalf("RenderAppShell: %v", err)
	}
	want := `<meta name="pi-web-addresses" content="http://127.0.0.1:31415 https://x.ts.net&#34;&gt;&lt;script&gt;">`
	if !strings.Contains(b.String(), want) {
		t.Fatalf("app shell missing %q", want)
	}
}
