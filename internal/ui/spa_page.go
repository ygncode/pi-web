package ui

import (
	"bytes"
	_ "embed"
	"html/template"
	"io"
)

//go:embed embedded/app.html
var appTmplStr string

var appTmpl = template.Must(template.New("app").Parse(appTmplStr))

var ownAddresses []string

// SetOwnAddresses tells pages which origins are this pi-web, so that a link to a
// session written with another of them opens in the page. Call it before serving.
func SetOwnAddresses(origins []string) {
	ownAddresses = origins
}

func appStylesheets() template.HTML {
	return template.HTML("<style>\n" + fontsCSS + "\n" + liveThemeCss + "\n" + indexCSS + "\n" + settingsCSS + "\n" + schedulesCSS + "\n" + insightsCSS + "\n" + liveSessionCss + "\n" + liveMenuCss + "\n" + livePaletteCss + "\n" + startLogoCSS + "\n" + builtInLookCSS + "\n</style>")
}

// RenderAppShell renders the Svelte SPA host document. It deliberately reuses
// the same live-document boot path as the existing Go-rendered pages so the
// installed PWA keeps its viewport, theme, WCO, font, and service-worker
// behavior while routes migrate into Svelte incrementally.
//
// bootstrap, when non-empty, is the base64 session payload the SPA reads to
// render the first paint without fetching /api/session — see the session route.
func RenderAppShell(w io.Writer, bootstrap string) error {
	scriptSrc := template.HTMLEscapeString(appScriptPath)
	preload := template.HTML(`<link rel="modulepreload" href="` + scriptSrc + `">`)
	bootstrapTag := template.HTML("")
	if bootstrap != "" {
		// base64 only (A-Za-z0-9+/=), so it cannot break out of the script tag.
		bootstrapTag = template.HTML(`<script id="pi-session-bootstrap" type="application/json">` + template.HTMLEscapeString(bootstrap) + `</script>`)
	}
	data := struct {
		LiveDocumentStart template.HTML
		StartLogoScript   template.HTML
		ThemeBoot         template.HTML
		Bootstrap         template.HTML
		AppScript         template.HTML
		ServiceWorker     template.HTML
		LiveDocumentEnd   template.HTML
	}{
		LiveDocumentStart: template.HTML(renderLiveDocumentStart(liveDocumentData{
			Title:     "pi-web",
			Preload:   preload,
			Styles:    appStylesheets(),
			Addresses: ownAddresses,
		})),
		StartLogoScript: startLogoScript,
		ThemeBoot:       liveThemeBootScript(),
		Bootstrap:       bootstrapTag,
		AppScript:       template.HTML(`<script type="module" id="app-script" src="` + scriptSrc + `"></script>`),
		ServiceWorker:   liveServiceWorkerScript(),
		LiveDocumentEnd: liveDocumentEnd(),
	}
	var buf bytes.Buffer
	if err := appTmpl.Execute(&buf, data); err != nil {
		return err
	}
	_, err := w.Write(buf.Bytes())
	return err
}
