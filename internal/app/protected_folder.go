package app

import (
	"os"
	"path/filepath"
)

// protectedFolders, in the home folder, need the user's consent on macOS, and so do other
// volumes. Consent is for pi-web: once the pi-web that started a keeper is gone, macOS takes
// the keeper for a program of its own. So nothing is kept there.
var protectedFolders = []string{
	"Desktop", "Documents", "Downloads",
	"Library/Mobile Documents", // iCloud Drive
	"Library/CloudStorage",     // others, such as Dropbox
}

// mayKeepIn is whether what runs in all of these folders can go on without pi-web. In doubt
// it cannot, as before there was a keeper.
func mayKeepIn(goos string, folders ...string) bool {
	if goos != "darwin" {
		return true
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return false
	}
	var protected []os.FileInfo
	for _, name := range protectedFolders {
		if info, err := os.Stat(filepath.Join(home, name)); err == nil {
			protected = append(protected, info)
		} else if !os.IsNotExist(err) {
			return false
		}
	}
	for _, folder := range folders {
		if !isOutside(folder, protected) {
			return false
		}
	}
	return true
}

// isOutside compares the folders themselves, not their names: on a Mac ~/documents is
// ~/Documents too.
func isOutside(folder string, protected []os.FileInfo) bool {
	path, err := filepath.EvalSymlinks(folder)
	if err != nil || !filepath.IsAbs(path) || isOtherVolume(path) {
		return false
	}
	for {
		info, err := os.Stat(path)
		if err != nil {
			return false
		}
		for _, each := range protected {
			if os.SameFile(info, each) {
				return false
			}
		}
		if path == filepath.Dir(path) {
			return true
		}
		path = filepath.Dir(path)
	}
}
