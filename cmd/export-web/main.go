// export-web writes what the piremotecontrol website serves of pi-web: the
// built frontend, the shell and the sign-in page with placeholders, the static files of the pages,
// and contract.json with the proxy's rules. Run it after `make build`:
//
//	go run ./cmd/export-web OUT_DIR
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"slices"

	"pi-web/internal/frontend"
	"pi-web/internal/machines"
	"pi-web/internal/server"
	"pi-web/internal/ui"
	"pi-web/web"
)

func main() {
	if len(os.Args) != 2 {
		fmt.Fprintln(os.Stderr, "usage: export-web OUT_DIR")
		os.Exit(2)
	}
	if err := export(os.Args[1]); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func export(out string) error {
	dist := web.DistFS()
	scripts, err := frontend.LoadScripts(dist, frontend.AppEntry)
	if err != nil {
		return fmt.Errorf("the frontend is not built; run make build first: %w", err)
	}
	for _, script := range scripts {
		if script.Entry == frontend.AppEntry {
			ui.SetAppScriptPath(script.Path)
		}
	}
	public := filepath.Join(out, "public")
	if err := os.MkdirAll(filepath.Join(public, "static", "assets"), 0o755); err != nil {
		return err
	}
	err = fs.WalkDir(dist, "assets", func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return err
		}
		data, err := fs.ReadFile(dist, path)
		if err != nil {
			return err
		}
		return os.WriteFile(filepath.Join(public, "static", path), data, 0o644)
	})
	if err != nil {
		return err
	}
	for name, data := range ui.StaticFiles() {
		if err := os.MkdirAll(filepath.Dir(filepath.Join(public, name)), 0o755); err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(public, name), data, 0o644); err != nil {
			return err
		}
	}
	for name, css := range ui.SeasonalThemes() {
		if err := os.MkdirAll(filepath.Join(public, "themes"), 0o755); err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(public, "themes", name+".css"), []byte(css), 0o644); err != nil {
			return err
		}
	}
	texts, err := fs.ReadFile(dist, frontend.SignInTexts)
	if err != nil {
		return err
	}
	if err := ui.SetSignInTexts(texts); err != nil {
		return err
	}
	var signIn bytes.Buffer
	if err := ui.RenderServiceSignIn(&signIn); err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(out, "signin.html"), signIn.Bytes(), 0o644); err != nil {
		return err
	}
	var shell bytes.Buffer
	if err := ui.RenderServiceShell(&shell); err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(out, "shell.html"), shell.Bytes(), 0o644); err != nil {
		return err
	}
	contract := struct {
		machines.Contract
		BuiltinThemes    []string          `json:"builtinThemes"`
		ThemeBackgrounds map[string]string `json:"themeBackgrounds"`
		AppScript        string            `json:"appScript"`
		ArtifactPreview  string            `json:"artifactPreview"`
		ArtifactPolicy   string            `json:"artifactPolicy"`
		PagePolicy       string            `json:"pagePolicy"`
		PageTypes        map[string]string `json:"pageTypes"`
		HubSettings      map[string]string `json:"hubSettings"`
		FontKeywords     map[string]string `json:"fontKeywords"`
		ThemeTokens      []string          `json:"themeTokens"`
	}{Contract: machines.ProxyContract(), BuiltinThemes: slices.Clone(ui.BuiltinThemes), ThemeBackgrounds: map[string]string{}, ThemeTokens: slices.Clone(ui.ThemeTokens)}
	contract.ArtifactPreview, contract.ArtifactPolicy = server.ArtifactPreview()
	contract.PagePolicy, contract.PageTypes = server.PagePreview()
	contract.HubSettings = server.HubSettingDefaults()
	// The stacks of the named fonts; a raw family name is checked by the website
	// with the same rule as sanitizeFontFamily (ASCII letters, digits, space, -).
	contract.FontKeywords = map[string]string{}
	for _, name := range []string{"mono", "sans", "serif", "system"} {
		contract.FontKeywords[name] = server.FontStack(name)
	}
	for _, theme := range ui.BuiltinThemes {
		contract.ThemeBackgrounds[theme] = ui.ThemeBackground(theme)
	}
	data, err := json.MarshalIndent(contract, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(out, "contract.json"), append(data, '\n'), 0o644)
}
