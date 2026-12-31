package server

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/terminal"
)

func TestTheWebsiteCannotSwitchTheTerminal(t *testing.T) {
	s, _ := startPiWeb(t, "", nil)
	save := func(body string, fromWebsite bool) int {
		r := httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body))
		if fromWebsite {
			r = r.WithContext(auth.WithRemoteLine(r.Context(), "website:test"))
		}
		w := httptest.NewRecorder()
		s.handleSaveSettings(w, r)
		return w.Code
	}
	off := `{"settings":{"` + settingTerminalEnabled + `":"false","` + settingAutoTitleEnabled + `":"false"}}`
	if got := save(off, true); got != http.StatusForbidden {
		t.Fatalf("from the website: %d", got)
	}
	if s.getSetting(settingTerminalEnabled, "") == "false" || s.getSetting(settingAutoTitleEnabled, "") == "false" {
		t.Fatal("a refused request changed a setting")
	}
	if got := save(`{"settings":{"`+settingAutoTitleEnabled+`":"false"}}`, true); got != http.StatusOK {
		t.Fatalf("another setting from the website: %d", got)
	}
	if got := save(off, false); got != http.StatusOK {
		t.Fatalf("on this computer: %d", got)
	}
}

func TestTheWebsiteReachesOnlyTerminalsStartedThroughIt(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", true)
	own := startShell(t, srv)
	call := func(owner, method, path, body string) (int, string) {
		r := httptest.NewRequest(method, path, strings.NewReader(body))
		ctx := auth.WithRemoteLine(r.Context(), "website:test")
		if owner != "" {
			ctx = auth.WithWebsiteTerminal(ctx, owner)
		}
		w := httptest.NewRecorder()
		s.terminalHandler(s.handleTerminals)(w, r.WithContext(ctx))
		return w.Code, w.Body.String()
	}
	start := `{"sessionId":"` + terminalSession + `","cols":80,"rows":24}`
	if code, body := call("", "GET", "/api/terminals", ""); code != http.StatusForbidden {
		t.Fatalf("without a browser: %d %s", code, body)
	}
	if code, body := call("one", "POST", "/api/terminals", start); code != http.StatusForbidden {
		t.Fatalf("while the user allows none: %d %s", code, body)
	}
	s.AllowWebsiteTerminals(true)
	if code, body := call("one", "GET", "/api/terminals", ""); code != http.StatusOK || strings.Contains(body, own.ID) {
		t.Fatalf("the list: %d %s", code, body)
	}
	if code, _ := call("one", "DELETE", "/api/terminals?id="+own.ID, ""); code != http.StatusNotFound {
		t.Fatalf("ending this computer's terminal: %d", code)
	}
	if err := s.ServeWebsiteTerminal(t.Context(), "one", map[string][]string{"id": {own.ID}}, nil); err == nil {
		t.Fatal("showed this computer's terminal")
	}
	for i := range terminal.WebsiteLimit {
		if code, body := call("one", "POST", "/api/terminals", start); code != http.StatusCreated {
			t.Fatalf("%d: %d %s", i, code, body)
		}
	}
	if code, _ := call("two", "POST", "/api/terminals", start); code != http.StatusConflict {
		t.Fatalf("more than its share: %d", code)
	}
	s.EndWebsiteTerminals("one", true)
	if code, _ := call("one", "POST", "/api/terminals", start); code != http.StatusForbidden {
		t.Fatalf("after signing out: %d", code)
	}
	if got := s.terminals.List(""); len(got) != 1 || got[0].ID != own.ID {
		t.Fatalf("left over: %+v", got)
	}
	turnTerminal(t, s, "false")
	if s.TerminalsOn() {
		t.Fatal("on although the setting is off")
	}
}
