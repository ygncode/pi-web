package remote

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"regexp"
)

// How the website looks: its display settings, and the themes that pi made there. What
// may be read and changed is decided by the website alone. See
// docs/architecture/remote-control.md.

// Display is a way to the website of this computer. With an Enrollment it is used only
// while this computer is still connected that way.
type Display struct {
	ConfigPath string
	Enrollment string
}

// WebsiteTheme is a theme that pi made there: names of CSS variables with a colour.
type WebsiteTheme struct {
	Name   string            `json:"name"`
	Colors map[string]string `json:"colors"`
}

// WebsiteThemes are the themes that pi can choose there. The user's own are not in it.
type WebsiteThemes struct {
	Builtin []string       `json:"builtin"`
	Themes  []WebsiteTheme `json:"themes"`
}

// ThemeChange saves or removes a theme.
type ThemeChange struct {
	Action string            `json:"action"`
	Name   string            `json:"name"`
	Colors map[string]string `json:"colors,omitempty"`
	Create bool              `json:"create,omitempty"`
}

var (
	// ErrNotConnected: there is no website.
	ErrNotConnected = errors.New("this computer is not connected to the piremotecontrol website")

	themeNamePattern  = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,31}$`)
	themeTokenPattern = regexp.MustCompile(`^--[A-Za-z0-9-]{1,40}$`)
	hexColorPattern   = regexp.MustCompile(`^#[0-9a-f]{3,8}$`)
)

func (d Display) Settings(ctx context.Context) (settings map[string]string, err error) {
	var answer struct {
		Settings map[string]string `json:"settings"`
	}
	if err := d.ask(ctx, http.MethodGet, "/line/ui/settings", nil, &answer); err != nil {
		return nil, err
	}
	settings = map[string]string{}
	for key, value := range answer.Settings {
		settings[printable(key)] = printable(value)
	}
	return settings, nil
}

func (d Display) SetSetting(ctx context.Context, key, value string) (changed bool, err error) {
	return d.change(ctx, "/line/ui/settings", map[string]string{"key": key, "value": value})
}

func (d Display) Themes(ctx context.Context) (themes WebsiteThemes, err error) {
	var answer WebsiteThemes
	if err := d.ask(ctx, http.MethodGet, "/line/ui/themes", nil, &answer); err != nil {
		return themes, err
	}
	themes = WebsiteThemes{Builtin: []string{}, Themes: []WebsiteTheme{}}
	for _, name := range answer.Builtin {
		if themeNamePattern.MatchString(name) {
			themes.Builtin = append(themes.Builtin, name)
		}
	}
	for _, theme := range answer.Themes {
		if !themeNamePattern.MatchString(theme.Name) {
			continue
		}
		colors := map[string]string{}
		for token, color := range theme.Colors {
			if themeTokenPattern.MatchString(token) && hexColorPattern.MatchString(color) {
				colors[token] = color
			}
		}
		themes.Themes = append(themes.Themes, WebsiteTheme{Name: theme.Name, Colors: colors})
	}
	return themes, nil
}

func (d Display) ChangeTheme(ctx context.Context, change ThemeChange) (changed bool, err error) {
	return d.change(ctx, "/line/ui/themes", change)
}

func (d Display) change(ctx context.Context, path string, send any) (changed bool, err error) {
	var answer struct {
		Changed bool `json:"changed"`
	}
	err = d.ask(ctx, http.MethodPost, path, send, &answer)
	if errors.Is(err, errNoAnswer) || errors.Is(err, errUnreadable) {
		return false, fmt.Errorf("%w; the change may have been made all the same, so look before you try again", err)
	}
	return answer.Changed, err
}

func (d Display) ask(ctx context.Context, method, path string, send, into any) error {
	address, status, body, err := askWebsite(ctx, d.ConfigPath, d.Enrollment, method, path, send)
	if err != nil {
		return err
	}
	if address == "" {
		return ErrNotConnected
	}
	if status != http.StatusOK {
		return displayRefusal(status, address, body)
	}
	if json.Unmarshal(body, into) != nil {
		return errUnreadable
	}
	return nil
}

// displayRefusal says it in words of pi-web; only the code comes from the website.
func displayRefusal(status int, address string, body []byte) error {
	var answer struct {
		Code string `json:"code"`
	}
	_ = json.Unmarshal(body, &answer)
	switch answer.Code {
	case "display_notice":
		return errors.New("the website first has to tell the user what pi on connected computers may change there: open " + address + " and confirm the notice")
	case "display_not_allowed":
		return errors.New("the user turned this off for this computer, in Settings → Machines on " + address)
	case "display_limit":
		return errors.New("the limit for changes from this computer is reached; the user can still change it in the browser. Try again later, at the latest tomorrow")
	case "display_invalid":
		return errors.New("this cannot be set on the website from a computer, or not to this value; the user can do it in the browser")
	case "display_theme_unknown":
		return errors.New("there is no built-in theme of this name, and none that pi made there. The user's own themes can only be chosen in the browser")
	case "display_theme_taken":
		return errors.New("there is a theme of this name already; one that the user made cannot be changed from here. Choose another name")
	case "display_theme_in_use":
		return errors.New("this theme is in use; choose another one first")
	case "display_themes_full":
		return errors.New("pi has as many themes there as it may have; remove one first")
	}
	if status == http.StatusNotFound {
		return errors.New("the website cannot be changed from a computer yet")
	}
	if err := websiteRefusal(status, address); err != nil && status != http.StatusConflict {
		return err
	}
	return errors.New("the website could not answer; try again later")
}
