package ui

import (
	"bytes"
	_ "embed"
	"encoding/json"
	"html/template"
	"io"
	"strings"
)

//go:embed embedded/signin.html
var signInTmplStr string

//go:embed embedded/styles/signin.css
var signInCSS string

//go:embed embedded/signin.js
var signInJS string

//go:embed embedded/signin-website.js
var signInWebsiteJS string

var signInTmpl = template.Must(template.New("signin").Parse(signInTmplStr))

// ServiceStepPlaceholder is the step the website starts with: "email" or "second".
const ServiceStepPlaceholder = "__PRC_STEP__"

// ServiceRegistrationPlaceholder is "open" while anyone may make an account there,
// else "closed".
const ServiceRegistrationPlaceholder = "__PRC_REGISTRATION__"

const tokenTexts = "signIn.token."

// signInTexts are the texts of the page by language, from the frontend build.
// Without them it is in English.
var signInTexts map[string]map[string]string

// SetSignInTexts installs signin-texts.json of the frontend build.
func SetSignInTexts(data []byte) error {
	return json.Unmarshal(data, &signInTexts)
}

type signInPage struct {
	Website      bool
	Failed       bool
	Step         string
	Registration string
	Nonce        string
	Head         template.HTML
	Style        template.CSS
	Texts        map[string]map[string]string
	Script       template.JS
}

func (p signInPage) render(w io.Writer) error {
	p.Style = template.CSS(signInCSS)
	p.Texts = map[string]map[string]string{}
	for language, texts := range signInTexts {
		p.Texts[language] = map[string]string{}
		for key, text := range texts {
			if strings.HasPrefix(key, tokenTexts) != p.Website {
				p.Texts[language][key] = text
			}
		}
	}
	var page bytes.Buffer
	if err := signInTmpl.Execute(&page, p); err != nil {
		return err
	}
	_, err := w.Write(page.Bytes())
	return err
}

// RenderTokenPage writes the page that asks for the access token. Its form works
// without JavaScript. nonce is that of the answer's Content-Security-Policy, and
// failed says that a wrong token was sent.
//
// It has the user's theme, also one of their own: /custom-themes.css and
// /themes/<name>.css are public for this page. cookieTheme is the request's
// pi-web-theme cookie; without it the page has the theme saved on the server.
func RenderTokenPage(w io.Writer, cookieTheme string, failed bool, nonce string) error {
	theme := cookieTheme
	if theme == "" {
		theme = themeProvider()
	}
	withNonce := `<script nonce="` + template.HTMLEscapeString(nonce) + `">`
	return signInPage{
		Failed: failed,
		Nonce:  nonce,
		Head: template.HTML(`<meta name="pi-web-theme" content="` + template.HTMLEscapeString(theme) + `">` + "\n" +
			signInThemeCSS(nonce) +
			seasonalThemeLink(theme) +
			`<link rel="stylesheet" href="/custom-themes.css">` + "\n" +
			userThemeLinks() +
			strings.Replace(string(liveThemeBootScript()), "<script>", withNonce, 1)),
		Script: template.JS(signInJS),
	}.render(w)
}

// RenderServiceSignIn writes the sign-in page of the piremotecontrol website, with
// placeholders for the nonce, the first step and registration. Nobody is signed in there yet, so
// it knows no account: the built-in theme last used in this browser, if it needs no
// file, else light or dark as the device. Never a theme of the user's own.
func RenderServiceSignIn(w io.Writer) error {
	return signInPage{
		Website:      true,
		Step:         ServiceStepPlaceholder,
		Registration: ServiceRegistrationPlaceholder,
		Nonce:        ServiceNoncePlaceholder,
		Head: template.HTML(`<meta name="theme-color" content="` + ThemeBackground("light") + `">` + "\n" +
			signInThemeCSS(ServiceNoncePlaceholder) +
			`<script nonce="` + ServiceNoncePlaceholder + `">` + websiteThemeJS + `</script>`),
		Script: template.JS(signInJS + signInWebsiteJS),
	}.render(w)
}

func signInThemeCSS(nonce string) string {
	return `<style nonce="` + template.HTMLEscapeString(nonce) + `">` + "\n" + liveThemeCss + "\n</style>\n"
}

const websiteThemeJS = `(function () {
  var saved = '';
  try { saved = localStorage.getItem('pi-web-theme'); } catch {}
  var theme = ['dark', 'light', 'nord', 'dracula'].find(function (name) { return name === saved; }) ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(document.documentElement).getPropertyValue('--body-bg').trim();
})();`
