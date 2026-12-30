package server

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"pi-web/internal/auth"
)

func TestTheWebsiteCannotSwitchTheTerminal(t *testing.T) {
	s, _ := startPiWeb(t, "", nil)
	save := func(body string, fromWebsite bool) int {
		r := httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body))
		if fromWebsite {
			r = r.WithContext(auth.WithRemoteLine(r.Context()))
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
