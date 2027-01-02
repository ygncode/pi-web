package server

import (
	"net/http"
	"os"
	"path/filepath"
	"testing"
	"time"
)

// Windows refuses to move, remove or replace a file that is open, and pi-web itself and pi
// read these at any time. Elsewhere this passes anyway.
func TestFilesCanBeChangedWhileTheyAreRead(t *testing.T) {
	archive := newArchiveTestServer(t)
	session := filepath.Join("--proj-a--", "a1.jsonl")
	archives := filepath.Join(archive.agentDir, "archives")
	themes, mux := themesMux(t, "")
	theme := filepath.Join(themes.agentDir, "pi-web", "themes", "ghosty.css")
	settings := newOrderedJSON()
	settings.setValue("defaultModel", "a")
	settingsPath := filepath.Join(t.TempDir(), "settings.json")
	for path, content := range map[string]string{theme: ghostyCSS, settingsPath: "{}"} {
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	sendArchive := func(body string) func(*testing.T) {
		return func(t *testing.T) {
			if w := postArchive(t, archive, body); w.Code != http.StatusOK {
				t.Fatalf("%d %s", w.Code, w.Body)
			}
		}
	}
	sendTheme := func(body string) func(*testing.T) {
		return func(t *testing.T) {
			if w := themesRequest(mux, http.MethodPost, "/api/themes", body); w.Code != http.StatusOK {
				t.Fatalf("%d %s", w.Code, w.Body)
			}
		}
	}
	for _, each := range []struct {
		name, file string
		change     func(*testing.T)
	}{
		{"archive", filepath.Join(archive.sessionsDir, session), sendArchive(`{"action":"archive","id":"a1.jsonl"}`)},
		{"restore", filepath.Join(archives, session), sendArchive(`{"action":"unarchive","id":"a1.jsonl"}`)},
		{"delete", filepath.Join(archive.sessionsDir, session), sendArchive(`{"action":"delete","id":"a1.jsonl"}`)},
		{"save a theme", theme, sendTheme(saveThemeBody("ghosty", ghostyCSS, false))},
		{"remove a theme", theme, sendTheme(`{"action":"remove","name":"ghosty"}`)},
		{"pi's settings", settingsPath, func(t *testing.T) {
			if err := settings.writeFile(settingsPath); err != nil {
				t.Fatal(err)
			}
		}},
	} {
		t.Run(each.name, func(t *testing.T) {
			reader, err := os.Open(each.file)
			if err != nil {
				t.Fatal(err)
			}
			closed := make(chan struct{})
			time.AfterFunc(200*time.Millisecond, func() {
				reader.Close()
				close(closed)
			})
			defer func() { <-closed }()
			each.change(t)
		})
	}
}
