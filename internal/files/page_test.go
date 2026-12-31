package files

import (
	"errors"
	"io"
	"os"
	"path/filepath"
	"testing"
)

func TestOpenPageFile(t *testing.T) {
	t.Setenv("HOME", t.TempDir())
	folder := t.TempDir()
	site := filepath.Join(folder, "site")
	page := writeShown(t, filepath.Join(site, "index.html"), "page")
	writeShown(t, filepath.Join(site, "js", "app.js"), "app")
	writeShown(t, filepath.Join(site, ".git", "config"), "SECRET")
	writeShown(t, filepath.Join(site, ".bash_history"), "SECRET")
	writeShown(t, filepath.Join(site, "secrets", "a.json"), "SECRET")
	writeShown(t, filepath.Join(site, "data.json"), "data")
	writeShown(t, filepath.Join(site, "data.sqlite"), "SECRET")
	writeShown(t, filepath.Join(site, "token.json"), "SECRET")
	writeShown(t, filepath.Join(site, "service-account-1.json"), "SECRET")
	outside := writeShown(t, filepath.Join(folder, "outside.json"), "SECRET")
	for link, target := range map[string]string{
		"app.json": filepath.Join(site, "data.sqlite"), "out.json": outside, "history.txt": filepath.Join(site, ".bash_history"), "up": folder,
	} {
		if err := os.Symlink(target, filepath.Join(site, link)); err != nil {
			t.Skipf("symlink unavailable: %v", err)
		}
	}
	for rel, want := range map[string]string{
		"": "page", "index.html": "page", "js/app.js": "app", "js/../js/app.js": "app",
		"../outside.json": "", "js/../../outside.json": "", outside: "", "out.json": "", "up/outside.json": "",
		".git/config": "", ".bash_history": "", "history.txt": "", "secrets/a.json": "", "js": "", "gone.js": "",
		"data.json": "data", "data.sqlite": "", "app.json": "", "token.json": "", "service-account-1.json": "",
	} {
		t.Run(rel, func(t *testing.T) {
			file, _, err := OpenPageFile("", page, rel)
			if err != nil {
				if want != "" {
					t.Fatal(err)
				}
				return
			}
			defer file.Close()
			if got, _ := io.ReadAll(file); string(got) != want || want == "" {
				t.Fatalf("got %q, want %q", got, want)
			}
		})
	}
	if _, _, err := OpenPageFile("", filepath.Join(site, "js", "app.js"), "app.js"); !errors.Is(err, ErrNotShown) {
		t.Fatalf("a script is no page: %v", err)
	}
}

// A page in a home folder still works, but its scripts cannot read what other programs
// keep there.
func TestPageAmongOtherData(t *testing.T) {
	home := t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	// As on Windows.
	temp := filepath.Join(home, "AppData", "Local", "Temp")
	for _, name := range []string{"TMPDIR", "TMP", "TEMP"} {
		t.Setenv(name, temp)
	}
	if err := os.MkdirAll(temp, 0o755); err != nil {
		t.Fatal(err)
	}
	for folder, isHome := range map[string]bool{
		home: true, filepath.Dir(home): true, filepath.Join(home, ".config"): true, filepath.Join(home, "Library", "Reports"): true,
		filepath.Join(home, "AppData", "Local"): true, temp: false, filepath.Join(temp, "out"): false, filepath.Join(temp, ".cache"): true, filepath.Join(home, "work", ".hidden", "out"): true,
		filepath.Join(home, "work"): false, filepath.Join(home, "work", "library"): false,
	} {
		page := writeShown(t, filepath.Join(folder, "report.html"), "page")
		for rel, isData := range map[string]bool{
			"style.css": false, "js/app.js": false, "shot.png": false, "font.woff2": false,
			"data.json": true, "notes.txt": true, "table.csv": true, "other.html": true,
		} {
			writeShown(t, filepath.Join(folder, filepath.FromSlash(rel)), "x")
			file, _, err := OpenPageFile("", page, rel)
			if err == nil {
				file.Close()
			}
			if closed := isHome && isData; (err != nil) != closed {
				t.Errorf("%s in %s: %v", rel, folder, err)
			}
		}
		if file, _, err := OpenPageFile("", page, ""); err != nil {
			t.Errorf("the page in %s: %v", folder, err)
		} else {
			file.Close()
		}
		for _, rel := range []string{
			"Library/Application Support/Google/Chrome/Default/Cookies", "Library/Application Support/Firefox/Profiles/a.default/key4.db",
			"Library/Application Support/Firefox/Profiles/a.default/logins.json", "Library/Keychains/login.keychain-db",
			"AppData/Local/Google/Chrome/User Data/Local State", "AppData/Roaming/GitHub CLI/hosts.yml",
			"snap/chromium/common/chromium/Default/Cookies", "prod.env", "service-account.json", "token.json", "wallet.dat",
			"id_ed25519", "id_ed25519_work", "id_rsa.bak", "key.pem", "gh/hosts.yml", "rclone/rclone.conf", "client_secret_1.json",
		} {
			writeShown(t, filepath.Join(folder, filepath.FromSlash(rel)), "SECRET")
			if file, _, err := OpenPageFile("", page, rel); err == nil {
				file.Close()
				t.Errorf("%s in %s opened", rel, folder)
			}
		}
	}
}
