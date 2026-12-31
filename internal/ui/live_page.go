package ui

import (
	"encoding/json"
	"fmt"
	"html/template"
	"strings"
)

type liveDocumentData struct {
	Title     string
	Preload   template.HTML
	Styles    template.HTML
	BodyAttrs template.HTMLAttr
	Addresses []string
}

// themeProvider returns the server-persisted theme so it can be injected into
// the HTML shell before any JS runs (no flash of the wrong theme). It defaults
// to "dark"; app wiring overrides it via SetThemeProvider to read the DB.
var themeProvider = func() string { return "dark" }

// SetThemeProvider installs the function used to resolve the current
// server-backed theme for server-side injection.
func SetThemeProvider(fn func() string) {
	if fn != nil {
		themeProvider = fn
	}
}

// localeProvider returns the server-persisted locale and the raw stored custom
// languages JSON. They are injected into the shell so the SPA can seed i18n
// before it mounts, even on a fresh origin with empty localStorage. ok=false
// means nothing is persisted (no DB), so the browser keeps its local choice and
// no boot script is injected. Defaults to English; app wiring overrides it via
// SetLocaleProvider to read the DB.
var localeProvider = func() (locale, customLanguages string, ok bool) { return "en", "", true }

// SetLocaleProvider installs the function used to resolve the current
// server-backed locale and custom languages for server-side injection.
func SetLocaleProvider(fn func() (locale, customLanguages string, ok bool)) {
	if fn != nil {
		localeProvider = fn
	}
}

const maxHTMLLangLength = 35

// htmlLang reduces a stored locale code to a safe <html lang> value, falling
// back to "en" when it is empty, too long or contains unexpected characters.
func htmlLang(locale string) string {
	if locale == "" || len(locale) > maxHTMLLangLength {
		return "en"
	}
	for _, r := range locale {
		switch {
		case r >= 'a' && r <= 'z', r >= 'A' && r <= 'Z', r >= '0' && r <= '9', r == '-', r == '_':
		default:
			return "en"
		}
	}
	return locale
}

// settingsBootScript embeds the server-backed settings the first render needs
// (locale, custom languages) as JSON keyed by their localStorage
// keys. encoding/json escapes <, > and & so stored values cannot close the
// script element.
func settingsBootScript(locale, customLanguages string) string {
	payload, _ := json.Marshal(map[string]string{
		"pi-web:v1:locale":           locale,
		"pi-web:v1:custom-languages": customLanguages,
	})
	return `<script id="pi-web-settings-boot" type="application/json">` + string(payload) + `</script>`
}

const defaultInterfaceStack = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const defaultMonoStack = "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace"

// fontProvider returns the resolved CSS font-family stacks and pixel sizes for
// the interface (--font-sans, --font-interface / --font-size-ui), content (--font-content /
// --font-content-size) and code (--font-code). Injected into the shell so the
// page paints with the chosen fonts/sizes before any JS runs. Defaults to the
// monospace stack; app wiring overrides it via SetFontProvider to read the DB.
var fontProvider = func() (uiStack, interfaceStack, contentStack, codeStack, uiSize, contentSize string) {
	return defaultMonoStack, defaultInterfaceStack, defaultMonoStack, defaultMonoStack, "12", "13"
}

// SetFontProvider installs the function used to resolve the current
// server-backed interface/content/code font stacks and sizes for server-side
// injection.
func SetFontProvider(fn func() (string, string, string, string, string, string)) {
	if fn != nil {
		fontProvider = fn
	}
}

// chromeColorJS is the color of the top bar for a theme that is not built in, or ''.
// The same as readChromeBg in web/src/shared/theme.js, which says why it is computed.
const chromeColorJS = `
  function chromeColor(){
    try{
      var root = document.documentElement;
      root.style.backgroundColor = 'var(--chrome-bg)';
      var color = getComputedStyle(root).backgroundColor;
      var mixed = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/.exec(color);
      if(mixed) return 'rgb(' + mixed.slice(1).map(function(part){ return Math.round(part * 255); }) + ')';
      return color === 'rgba(0, 0, 0, 0)' ? '' : color;
    }catch(e){ return ''; }
  }`

// wcoBootScript toggles a `wco` class on <html> when the PWA is running with
// Window Controls Overlay so the app can paint its own header into the OS title
// bar. It runs in <head> before <body> exists (so the class and background are
// set with no flash) but *after* the stylesheets — including the user-defined
// /custom-themes.css — so a parser-blocking <script> guarantees those styles are
// loaded and getComputedStyle can resolve the custom theme's --body-bg.
// It does three things:
//   1. Sets data-theme + an inline background-color on <html> matching the
//      current theme and WCO state so the correct colour is present from the
//      very first paint, eliminating the white/gray flash in the title-bar
//      area. Built-in themes use the hardcoded maps; the custom theme reads
//      its --body-bg from the loaded stylesheet.
//   2. Toggles the `wco` class when Window Controls Overlay is active.
//   3. Colors the title bar like the start logo, for a theme whose color the server
//      could not read from its stylesheet.
const wcoBootScript = `<script>
(function(){` + chromeColorJS + `
  var chromeBgs = {dark:'#0f0f14',light:'#ddddda',nord:'#292f3a',dracula:'#242631','christmas-2026':'#0f1f1a','2027-new-year':'#0b0e23'};
  var bodyBgs   = {dark:'#111116',light:'#f6f5f2',nord:'#2e3440',dracula:'#282a36','christmas-2026':'#0f1f1a','2027-new-year':'#0b0e23'};
  // Detect WCO via the display-mode media query — the reliable, synchronous
  // signal. navigator.windowControlsOverlay.visible is commonly false during
  // initial load (and the SPA shell renders an empty body first), so relying on
  // it left the .wco class unset and the header showing the standalone body-bg.
  var mql = window.matchMedia('(display-mode: window-controls-overlay)');
  var o = navigator.windowControlsOverlay;
  function isWCO(){ return mql.matches || !!(o && o.visible); }
  function serverTheme(){
    var m = document.querySelector('meta[name="pi-web-theme"]');
    return m && m.content ? m.content : '';
  }
  function resolveTheme(){
    // Prefer the live data-theme: once the SPA/theme boot script sets it (and on
    // every client-side switch) it is the source of truth, so later sync() calls
    // from geometrychange don't revert to the stale server-injected meta value.
    var t = document.documentElement.dataset.theme;
    if(t) return t;
    t = serverTheme();
    if(!t){ try{ t = localStorage.getItem('pi-web-theme') || 'dark'; }catch(e){ t = 'dark'; } }
    return t;
  }
  function applyBg(){
    var t = resolveTheme();
    // Seed data-theme on the first run (before the body theme script sets it) so
    // the stylesheets — including the user-defined /custom-themes.css this script
    // follows in <head> and therefore waits for — resolve the active theme.
    if(!document.documentElement.dataset.theme){ document.documentElement.dataset.theme = t; }
    var map = isWCO() ? chromeBgs : bodyBgs;
    var color = map[t], body = bodyBgs[t];
    if(!color){
      // User-defined custom theme: its colors live in its stylesheet as
      // variables rather than in this hardcoded map.
      try{ body = getComputedStyle(document.documentElement).getPropertyValue('--body-bg').trim(); }catch(e){}
      color = (isWCO() && chromeColor()) || body;
    }
    document.documentElement.style.backgroundColor = color || map.dark;
    var meta = document.querySelector('meta[name="theme-color"]');
    // As in updateBtn: the start logo covers the page in the color of its background.
    var logo = document.getElementById('start-logo');
    var isCovered = !document.body || (logo && !/uncovered|leaving/.test(logo.className));
    if(meta) meta.content = (isCovered ? body : color) || bodyBgs.dark;
  }
  function sync(){
    document.documentElement.classList.toggle('wco', isWCO());
    applyBg();
  }
  sync();
  try{ mql.addEventListener('change', sync); }catch(e){ try{ mql.addListener(sync); }catch(e2){} }
  if(o){ try{ o.addEventListener('geometrychange', sync); }catch(e){} }
})();
</script>`

func renderLiveDocumentStart(data liveDocumentData) string {
	locale, customLanguages, persisted := localeProvider()
	if !persisted {
		locale = "en"
	}
	theme := themeProvider()
	var b strings.Builder
	b.WriteString("<!DOCTYPE html>\n<html lang=\"")
	b.WriteString(htmlLang(locale))
	b.WriteString("\">\n<head>\n")
	b.WriteString("<meta charset=\"UTF-8\">\n")
	b.WriteString("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, maximum-scale=1, interactive-widget=resizes-content\">\n")
	b.WriteString("<title>")
	b.WriteString(template.HTMLEscapeString(data.Title))
	b.WriteString("</title>\n")
	if data.Preload != "" {
		b.WriteString(string(data.Preload))
		b.WriteByte('\n')
	}
	b.WriteString("<link rel=\"icon\" type=\"image/svg+xml\" href=\"/icon.svg\">\n")
	b.WriteString("<link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\">\n")
	// With credentials, so that the manifest can have the theme of whoever is signed in.
	b.WriteString("<link rel=\"manifest\" href=\"/manifest.webmanifest\" crossorigin=\"use-credentials\">\n")
	b.WriteString("<meta name=\"theme-color\" content=\"" + template.HTMLEscapeString(ThemeBackground(theme)) + "\">\n")
	b.WriteString("<meta name=\"mobile-web-app-capable\" content=\"yes\">\n")
	b.WriteString("<meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\">\n")
	b.WriteString("<meta name=\"apple-mobile-web-app-title\" content=\"" + appName + "\">\n")
	b.WriteString("<meta name=\"pi-web-theme\" content=\"")
	b.WriteString(template.HTMLEscapeString(theme))
	b.WriteString("\">\n")
	if len(data.Addresses) > 0 {
		b.WriteString("<meta name=\"pi-web-addresses\" content=\"")
		b.WriteString(template.HTMLEscapeString(strings.Join(data.Addresses, " ")))
		b.WriteString("\">\n")
	}
	if persisted {
		b.WriteString(settingsBootScript(locale, customLanguages))
		b.WriteByte('\n')
	}
	if data.Styles != "" {
		b.WriteString(string(data.Styles))
		b.WriteByte('\n')
	}
	b.WriteString(seasonalThemeLink(theme))
	b.WriteString("<link rel=\"stylesheet\" href=\"/custom-themes.css\">\n")
	b.WriteString(userThemeLinks())
	fontUI, fontInterface, fontContent, fontCode, fontUISize, fontContentSize := fontProvider()
	b.WriteString("<style id=\"pi-web-fonts\">:root{--font-sans:")
	b.WriteString(fontUI)
	b.WriteString(";--font-interface:")
	b.WriteString(fontInterface)
	b.WriteString(";--font-content:")
	b.WriteString(fontContent)
	b.WriteString(";--font-code:")
	b.WriteString(fontCode)
	b.WriteString(";--font-size-ui:")
	b.WriteString(fontUISize)
	b.WriteString("px;--font-content-size:")
	b.WriteString(fontContentSize)
	b.WriteString("px;}</style>\n")
	// After the stylesheets so the parser-blocking script can read the custom
	// theme's --body-bg from the now-loaded /custom-themes.css (see comment on
	// wcoBootScript). Still inside <head>, before <body>, so there is no flash.
	b.WriteString(wcoBootScript)
	b.WriteByte('\n')
	b.WriteString("</head>\n<body")
	if data.BodyAttrs != "" {
		b.WriteString(string(data.BodyAttrs))
	}
	b.WriteString(">\n")
	return b.String()
}

func liveDocumentStart(title string, preload, styles template.HTML) template.HTML {
	return template.HTML(renderLiveDocumentStart(liveDocumentData{
		Title:   title,
		Preload: preload,
		Styles:  styles,
	}))
}

func liveThemeBootScript() template.HTML {
	return themeBootScript("dark")
}

func themeBootScript(defaultTheme string) template.HTML {
	if defaultTheme == "" {
		defaultTheme = "dark"
	}
	return template.HTML(fmt.Sprintf(`<script>
(function(){`+chromeColorJS+`
  var STORAGE_KEY = 'pi-web-theme';
  // Built-ins, then the user's themes: one linked stylesheet each (a <style> in
  // exports). Read on every toggle because themes can be added without a reload.
  // A seasonal theme is offered only when its stylesheet is in the document: a
  // live page links the active one, an export embeds the chosen one.
  function themeList(){
    var themes = ['dark', 'light', 'nord', 'dracula'];
    ['christmas-2026', '2027-new-year'].forEach(function(name){
      if(document.querySelector('[data-builtin-theme="' + name + '"]')) themes.push(name);
    });
    themes.push('custom');
    document.querySelectorAll('[data-user-theme]').forEach(function(el){
      var name = el.getAttribute('data-user-theme');
      if(themes.indexOf(name) === -1) themes.push(name);
    });
    return themes;
  }
  function applyTheme(t){ document.documentElement.dataset.theme = t || 'dark'; }
  function currentTheme(){ return document.documentElement.dataset.theme || 'dark'; }
  // Lucide theme icons, inlined so the indicator is painted before the JS
  // bundle loads. Must match themeIcon() in web/src/shared/icons.js exactly.
  var themeIcons = {
    dark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" /></svg>',
    light: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></svg>',
    nord: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><path d="m10 20-1.25-2.5L6 18" /><path d="M10 4 8.75 6.5 6 6" /><path d="m14 20 1.25-2.5L18 18" /><path d="m14 4 1.25 2.5L18 6" /><path d="m17 21-3-6h-4" /><path d="m17 3-3 6 1.5 3" /><path d="M2 12h6.5L10 9" /><path d="m20 10-1.5 2 1.5 2" /><path d="M22 12h-6.5L14 15" /><path d="m4 10 1.5 2L4 14" /><path d="m7 21 3-6-1.5-3" /><path d="m7 3 3 6h4" /></svg>',
    dracula: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><path d="M9 10h.01" /><path d="M15 10h.01" /><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z" /></svg>',
    'christmas-2026': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z" /><path d="M12 22v-3" /></svg>',
    '2027-new-year': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><path d="M5.8 11.3 2 22l10.7-3.79" /><path d="M4 3h.01" /><path d="M22 8h.01" /><path d="M15 2h.01" /><path d="M22 20h.01" /><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" /><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17" /><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7" /><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z" /></svg>',
    custom: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14" aria-hidden="true"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" /></svg>'
  };
  function updateBtn(){
    var t = currentTheme();
    var iconSvg = themeIcons[t] || themeIcons.custom;
    document.querySelectorAll('[data-theme-icon]').forEach(function(el){ el.innerHTML = iconSvg; });
    document.querySelectorAll('[data-command-theme-icon]').forEach(function(el){ el.innerHTML = iconSvg; });
    var isWCO = (window.matchMedia && window.matchMedia('(display-mode: window-controls-overlay)').matches) || (navigator.windowControlsOverlay && navigator.windowControlsOverlay.visible);
    var chromeBg = '#0f0f14', bodyBg = '#111116';
    if(t === 'light')   { chromeBg = '#ddddda'; bodyBg = '#f6f5f2'; }
    else if(t === 'nord')    { chromeBg = '#292f3a'; bodyBg = '#2e3440'; }
    else if(t === 'dracula') { chromeBg = '#242631'; bodyBg = '#282a36'; }
    else if(t === 'christmas-2026') { chromeBg = '#0f1f1a'; bodyBg = '#0f1f1a'; }
    else if(t === '2027-new-year') { chromeBg = '#0b0e23'; bodyBg = '#0b0e23'; }
    else if(t !== 'dark') {
      // User-defined custom theme: read its colors from its loaded stylesheet
      // instead of the hardcoded built-ins.
      try{ var cb = getComputedStyle(document.documentElement).getPropertyValue('--body-bg').trim(); if(cb){ chromeBg = cb; bodyBg = cb; } }catch(e){}
      if(isWCO) chromeBg = chromeColor() || chromeBg;
    }
    var color = isWCO ? chromeBg : bodyBg;
    document.documentElement.style.backgroundColor = color;
    var meta = document.querySelector('meta[name="theme-color"]');
    // The app can have started already, and the logo be fading out.
    var logo = document.getElementById('start-logo');
    if(meta) { meta.content = logo && !/uncovered|leaving/.test(logo.className) ? bodyBg : color; }
  }
  function toggleTheme(){
    var themes = themeList();
    var idx = themes.indexOf(currentTheme());
    if(idx === -1) idx = 0;
    var next = themes[(idx + 1) %% themes.length];
    applyTheme(next);
    try{ localStorage.setItem(STORAGE_KEY, next); }catch(e){}
    try{ document.cookie = 'pi-web-theme=' + next + ';path=/;SameSite=Lax;max-age=31536000'; }catch(e){}
    updateBtn();
  }
  var defaultTheme = '%s';
  function serverTheme(){
    var m = document.querySelector('meta[name="pi-web-theme"]');
    return m && m.content ? m.content : '';
  }
  // The server-injected meta tag is the source of truth (shared across
  // browsers). Fall back to localStorage, then the build-time default. Sync the
  // resolved value back into localStorage so other modules stay consistent.
  var resolved = serverTheme();
  try{ if(!resolved) resolved = localStorage.getItem(STORAGE_KEY) || defaultTheme; }catch(e){ if(!resolved) resolved = defaultTheme; }
  applyTheme(resolved);
  try{ localStorage.setItem(STORAGE_KEY, resolved); }catch(e){}
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){
      updateBtn();
      var btn = document.getElementById('theme-toggle');
      if(btn) btn.addEventListener('click', toggleTheme);
    });
  } else {
    updateBtn();
    var btn = document.getElementById('theme-toggle');
    if(btn) btn.addEventListener('click', toggleTheme);
  }
  // Keep theme-color/html background in sync if WCO turns on/off after load.
  try{ window.matchMedia('(display-mode: window-controls-overlay)').addEventListener('change', updateBtn); }catch(e){}
})();
</script>`, defaultTheme))
}

func liveServiceWorkerScript() template.HTML {
	return template.HTML(`<script>if('serviceWorker' in navigator && window.isSecureContext){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(function(){});});}</script>`)
}

func liveDocumentEnd() template.HTML { return template.HTML("</body>\n</html>") }
