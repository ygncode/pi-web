package ui

import (
	"bytes"
	"html/template"
)

// What the website's installed app is called, instead of pi-web's appName. The page
// takes the name for its titles from the apple-mobile-web-app-title tag.
const serviceAppName = "Pi Remote Control"

// Placeholders in the service shell, filled in by the piremotecontrol website
// for each signed-in account. Each is a whole attribute value or element, so
// the website escapes what it inserts and never parses HTML.
const (
	ServiceThemePlaceholder      = "__PRC_THEME__"
	ServiceThemeColorPlaceholder = "__PRC_THEME_COLOR__"
	ServiceLangPlaceholder       = "__PRC_LANG__"
	ServiceHeadPlaceholder       = "<!--PRC_HEAD-->"
	ServiceNoncePlaceholder      = "__PRC_NONCE__"
	ServiceFontsPlaceholder      = "/*PRC_FONTS*/"
)

// RenderServiceShell writes the SPA document for the piremotecontrol website:
// the same page as RenderAppShell, marked as service mode, with placeholders
// instead of this machine's settings. The website has no pi-web of its own;
// the page reaches machines only through /m/<id>/.
func RenderServiceShell(w *bytes.Buffer) error {
	savedTheme, savedLocale, savedFonts, savedUser, savedAddresses := themeProvider, localeProvider, fontProvider, userThemesProvider, ownAddresses
	defer func() {
		themeProvider, localeProvider, fontProvider, userThemesProvider, ownAddresses = savedTheme, savedLocale, savedFonts, savedUser, savedAddresses
	}()
	themeProvider = func() string { return ServiceThemePlaceholder }
	fontProvider = func() (string, string, string, string, string, string) {
		return ServiceFontsPlaceholder, "", "", "", "", ""
	}
	localeProvider = func() (string, string, bool) { return "en", "", false }
	userThemesProvider = func() []string { return nil }
	ownAddresses = nil
	var page bytes.Buffer
	if err := RenderAppShell(&page, ""); err != nil {
		return err
	}
	html := page.Bytes()
	html = bytes.Replace(html, []byte(`<html lang="en">`), []byte(`<html lang="`+ServiceLangPlaceholder+`">`), 1)
	html = bytes.Replace(html, []byte("<title>pi-web</title>"), []byte("<title>"+serviceAppName+"</title>"), 1)
	html = bytes.Replace(html, []byte(`app-title" content="`+appName+`">`), []byte(`app-title" content="`+serviceAppName+`">`), 1)
	html = bytes.Replace(html, []byte(`<meta name="theme-color" content="`+template.HTMLEscapeString(ThemeBackground(ServiceThemePlaceholder))+`">`),
		[]byte(`<meta name="theme-color" content="`+ServiceThemeColorPlaceholder+`">`), 1)
	html = bytes.Replace(html, []byte("</head>"), []byte(`<meta name="pi-web-service" content="1">`+"\n"+ServiceHeadPlaceholder+"\n</head>"), 1)
	// The fonts style becomes one placeholder the website fills with the account's.
	if start := bytes.Index(html, []byte(`<style id="pi-web-fonts">`)); start >= 0 {
		if end := bytes.Index(html[start:], []byte("</style>")); end >= 0 {
			html = append(html[:start:start], append([]byte(`<style id="pi-web-fonts">`+ServiceFontsPlaceholder+`</style>`), html[start+end+len("</style>"):]...)...)
		}
	}
	html = bytes.ReplaceAll(html, []byte("<script>"), []byte(`<script nonce="`+ServiceNoncePlaceholder+`">`))
	html = bytes.ReplaceAll(html, []byte(`<script type="module"`), []byte(`<script nonce="`+ServiceNoncePlaceholder+`" type="module"`))
	html = bytes.ReplaceAll(html, []byte(`<style>`), []byte(`<style nonce="`+ServiceNoncePlaceholder+`">`))
	html = bytes.ReplaceAll(html, []byte(`<style id="pi-web-fonts">`), []byte(`<style id="pi-web-fonts" nonce="`+ServiceNoncePlaceholder+`">`))
	_, err := w.Write(html)
	return err
}
