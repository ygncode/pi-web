package server

import (
	"errors"
	"net/http"
	"os"
	"strings"

	"pi-web/internal/auth"
	"pi-web/internal/remote"
)

// Which pages pi-web-ctl changes with `theme` and `settings`: those the user is using.
const (
	uiThis    = "this"
	uiWebsite = "website"
)

var (
	errUIUnknown = errors.New("it is not known in which pages the user is: choose with --ui this (pi-web on this computer) or --ui website (piremotecontrol)")
	errUIHub     = errors.New("the user is in the pi-web of another computer, whose pages cannot be changed from here yet. With --ui this the pi-web on this computer is changed")
)

// chosenUI decides where a change goes. ?ui= is what the user chose, "" or "auto" is
// the UI that the current run's messages came from. enrollment is set for the website,
// and what a change is bound to.
func (s *Server) chosenUI(r *http.Request) (ui, enrollment string, err error) {
	config, configErr := remote.LoadConfig(remote.ConfigPath(s.agentDir))
	switch r.URL.Query().Get("ui") {
	case uiThis:
		return uiThis, "", nil
	case uiWebsite:
		if configErr != nil {
			return "", "", remote.ErrNotConnected
		}
		return uiWebsite, config.Enrollment(), nil
	case "", "auto":
	default:
		return "", "", errors.New("ui must be auto, this or website")
	}
	source := s.callerSource(r)
	switch {
	case source == sourceThisPage:
		return uiThis, "", nil
	case source == sourceHub:
		return "", "", errUIHub
	case configErr == nil && source == config.Enrollment():
		return uiWebsite, source, nil
	case configErr != nil && (source == "" || strings.HasPrefix(source, sourceTelegram)):
		return uiThis, "", nil // there are no other pages, as before
	}
	return "", "", errUIUnknown
}

// forLocalCLI also answers the error of chosenUI.
func (s *Server) forLocalCLI(w http.ResponseWriter, r *http.Request) (ui, enrollment string, ok bool) {
	w.Header().Set("Cache-Control", "no-store")
	if !s.fromLocalCLI(r) {
		writeJSONError(w, http.StatusForbidden, "pi-web-ctl could not show that it runs on this computer as the user of pi-web; with --ui this it changes the pi-web here")
		return "", "", false
	}
	ui, enrollment, err := s.chosenUI(r)
	if err != nil {
		writeJSONError(w, http.StatusConflict, err.Error())
		return "", "", false
	}
	return ui, enrollment, true
}

// handleChosenUI tells pi-web-ctl which pages are meant. Those of this pi-web it
// changes as ever, those of the website through the two handlers below.
func (s *Server) handleChosenUI(w http.ResponseWriter, r *http.Request) {
	// A pi-web without the private key, as in development, has its own pages all the same.
	if _, err := os.Stat(remote.ConfigPath(s.agentDir)); errors.Is(err, os.ErrNotExist) && r.URL.Query().Get("ui") != uiWebsite && !auth.FromRemoteLine(r.Context()) {
		writeJSON(w, http.StatusOK, map[string]string{"ui": uiThis})
		return
	}
	if ui, _, ok := s.forLocalCLI(w, r); ok {
		writeJSON(w, http.StatusOK, map[string]string{"ui": ui})
	}
}

// websiteDisplay decides again where it goes: a run can have got a message from
// elsewhere since pi-web-ctl asked.
func (s *Server) websiteDisplay(w http.ResponseWriter, r *http.Request) (display remote.Display, ok bool) {
	ui, enrollment, ok := s.forLocalCLI(w, r)
	if !ok {
		return display, false
	}
	if ui != uiWebsite {
		writeJSONError(w, http.StatusConflict, errUIUnknown.Error())
		return display, false
	}
	if r.Method != http.MethodGet && r.Method != http.MethodPost {
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return display, false
	}
	return remote.Display{ConfigPath: remote.ConfigPath(s.agentDir), Enrollment: enrollment}, true
}

func (s *Server) handleWebsiteSettings(w http.ResponseWriter, r *http.Request) {
	display, ok := s.websiteDisplay(w, r)
	if !ok {
		return
	}
	if r.Method == http.MethodGet {
		settings, err := display.Settings(r.Context())
		writeWebsiteAnswer(w, map[string]any{"settings": settings}, err)
		return
	}
	var body struct{ Key, Value string }
	if !decodeJSONBody(w, r, &body) {
		return
	}
	changed, err := display.SetSetting(r.Context(), body.Key, body.Value)
	writeWebsiteAnswer(w, map[string]any{"ok": true, "changed": changed}, err)
}

func (s *Server) handleWebsiteThemes(w http.ResponseWriter, r *http.Request) {
	display, ok := s.websiteDisplay(w, r)
	if !ok {
		return
	}
	if r.Method == http.MethodGet {
		themes, err := display.Themes(r.Context())
		writeWebsiteAnswer(w, themes, err)
		return
	}
	var change remote.ThemeChange
	if !decodeJSONBody(w, r, &change) {
		return
	}
	changed, err := display.ChangeTheme(r.Context(), change)
	writeWebsiteAnswer(w, map[string]any{"ok": true, "changed": changed}, err)
}

func writeWebsiteAnswer(w http.ResponseWriter, answer any, err error) {
	if err != nil {
		writeJSONError(w, http.StatusConflict, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, answer)
}
