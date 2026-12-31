package ui

import (
	"bytes"
	"strings"
	"testing"
)

func withSignInTexts(t *testing.T, texts string) {
	t.Helper()
	before := signInTexts
	t.Cleanup(func() { signInTexts = before })
	signInTexts = nil
	if err := SetSignInTexts([]byte(texts)); err != nil {
		t.Fatal(err)
	}
}

func TestSignInPagesHaveOnlyTheirOwnSteps(t *testing.T) {
	withSignInTexts(t, `{"en":{"signIn.token.title":"T-text","signIn.email.title":"</script><b>"}}`)
	withUserThemes(t, map[string]string{"ghosty": "x"})
	withTheme(t, "2027-new-year")
	var website bytes.Buffer
	if err := RenderServiceSignIn(&website); err != nil {
		t.Fatal(err)
	}
	var own bytes.Buffer
	if err := RenderTokenPage(&own, "", false, "NONCE"); err != nil {
		t.Fatal(err)
	}
	for _, test := range []struct {
		page      string
		html      string
		has, lack []string
	}{
		{"website", website.String(),
			[]string{`id="email-step"`, `id="code-step"`, `id="second-step"`, `data-step="` + ServiceStepPlaceholder + `"`, `data-registration="` + ServiceRegistrationPlaceholder + `"`, "by invitation", `\u003c/script\u003e\u003cb\u003e`},
			// Nor anything of this computer's user.
			[]string{`name="token"`, "Access token", "T-text", "ghosty", "custom-themes", "2027-new-year.css", `[data-theme="2027-new-year"]`}},
		{"token page", own.String(),
			[]string{`name="token"`, "T-text", "ghosty", "custom-themes.css", "/themes/2027-new-year.css"},
			[]string{`id="email"`, "signIn.email", "create your account", "by invitation", "<main data-", "/auth/", "Invalid access token", "__PRC_", "Pi Remote Control"}},
	} {
		for _, want := range test.has {
			if !strings.Contains(test.html, want) {
				t.Errorf("%s: missing %s", test.page, want)
			}
		}
		for _, wrong := range test.lack {
			if strings.Contains(test.html, wrong) {
				t.Errorf("%s: has %s", test.page, wrong)
			}
		}
		// The Content-Security-Policy refuses the rest. A comment in the boot script
		// names the element, too.
		html := strings.Replace(test.html, "(a <style> in", "", 1)
		if strings.Contains(html, " style=") || strings.Contains(html, "<script>") || strings.Contains(html, "<style>") {
			t.Errorf("%s: a script or style without a nonce", test.page)
		}
		if got := strings.Count(test.html, "<form") - strings.Count(test.html, `method="post"`); got != 0 {
			t.Errorf("%s: %d forms would put what is typed into the address", test.page, got)
		}
	}
}

func TestTokenPageSaysWithoutJavaScriptThatTheTokenWasWrong(t *testing.T) {
	var page bytes.Buffer
	if err := RenderTokenPage(&page, `"><script>alert(1)</script>`, true, "n"); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(page.String(), "Invalid access token.") {
		t.Error("the reason is missing")
	}
	if strings.Contains(page.String(), "<script>alert") {
		t.Error("the theme cookie is not escaped")
	}
}
