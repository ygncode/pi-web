//go:build !windows

package app

import (
	"os"
	"path/filepath"
	"testing"
)

func TestWhatIsNotKeptOnMacOS(t *testing.T) {
	home := t.TempDir()
	t.Setenv("HOME", home)
	before := isOtherVolume
	t.Cleanup(func() { isOtherVolume = before })
	stick, err := filepath.EvalSymlinks(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	isOtherVolume = func(path string) bool { return path == stick }
	folder := func(name string) string {
		path := filepath.Join(home, name)
		if err := os.MkdirAll(path, 0o755); err != nil {
			t.Fatal(err)
		}
		return path
	}
	link := func(name, to string) string {
		path := filepath.Join(home, name)
		if err := os.Symlink(to, path); err != nil {
			t.Fatal(err)
		}
		return path
	}
	inside := folder("Documents/work/a")
	// The real folder can be elsewhere, and is protected under each of its names.
	link("Desktop", folder("moved"))
	for name, tc := range map[string]struct {
		path string
		want bool
	}{
		"a project":                  {folder("lab/project"), true},
		"the home folder":            {home, true},
		"a name that begins like it": {folder("Documents-old"), true},
		"Library itself":             {folder("Library/other"), true},
		"Documents":                  {folder("Documents"), false},
		"inside of it":               {inside, false},
		"Downloads":                  {folder("Downloads/x"), false},
		"iCloud Drive":               {folder("Library/Mobile Documents/com~apple~CloudDocs/x"), false},
		"another cloud":              {folder("Library/CloudStorage/Dropbox"), false},
		"a link into it":             {link("shortcut", inside), false},
		"Desktop by its other name":  {folder("moved/x"), false},
		"another volume":             {stick, false},
		"a link to another volume":   {link("stick", stick), false},
		"a folder that is gone":      {filepath.Join(home, "gone"), false},
		"not absolute":               {".", false},
	} {
		if got := mayKeepIn("darwin", tc.path); got != tc.want {
			t.Errorf("%s: %v", name, got)
		}
		if !mayKeepIn("linux", tc.path) {
			t.Errorf("%s: not kept on Linux", name)
		}
	}
	if mayKeepIn("darwin", folder("lab/project"), inside) {
		t.Error("one of two folders is protected")
	}
}
