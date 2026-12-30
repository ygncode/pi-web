// Package ownfiles knows the files in which pi and pi-web keep sign-in data. The
// Files tab and Diff do not show what is in them, whatever folder a session is in.
//
// It protects these files, not copies of them. A signed-in user can still read
// them through pi, a command or the terminal.
package ownfiles

import (
	"io/fs"
	"os"
	"path/filepath"
	"strings"

	"pi-web/internal/agentdir"
)

// What users write themselves and may want to see. Everything else in these
// folders is private, so that a new file need not be added to a list.
var (
	shownInAgentDir = map[string]bool{"settings.json": true, "keybindings.json": true, "trust.json": true, ".gitignore": true}
	shownInWebDir   = map[string]bool{"assets": true, "themes": true, "custom-themes.css": true}
)

// Private reports whether the content of path must not be shown or changed. path
// is absolute and need not exist. info is of the opened file, if there is one: the
// path can lead elsewhere since it was checked.
func Private(path string, info os.FileInfo) bool { return Find().Private(path, info) }

// ContainsPrivate reports whether path is private or has something private below it.
func ContainsPrivate(path string) bool { return Find().ContainsPrivate(path) }

// Places are the private places at one moment, for checking many paths.
type Places struct {
	folders []folder
	files   []found
}

type folder struct {
	path  string // without links
	info  os.FileInfo
	shown func(name string) bool // of a file or folder directly in it, in lower case
	// filesOnly: folders in it are not private.
	filesOnly bool
}

type found struct {
	path string // without links
	info os.FileInfo
}

func Find() *Places {
	places := &Places{}
	agentDirs := []string{agentdir.Path()}
	if home, err := os.UserHomeDir(); err == nil {
		// pi in a terminal may use the usual folder while pi-web has another one.
		agentDirs = append(agentDirs, filepath.Join(home, ".pi", "agent"))
		places.add(filepath.Join(home, ".config", "pi-web"), false, func(string) bool { return false })
	}
	for _, dir := range agentDirs {
		places.add(dir, true, func(name string) bool { return shownInAgentDir[name] || strings.HasSuffix(name, ".md") })
		places.add(agentdir.WebDir(dir), false, func(name string) bool { return shownInWebDir[name] })
	}
	return places
}

func (p *Places) add(dir string, filesOnly bool, shown func(name string) bool) {
	dir, err := filepath.Abs(dir)
	if err != nil {
		return
	}
	info, err := os.Stat(dir)
	if err != nil || !info.IsDir() {
		return
	}
	added := folder{resolve(dir), info, shown, filesOnly}
	p.folders = append(p.folders, added)
	entries, _ := os.ReadDir(added.path)
	for _, entry := range entries {
		if shown(strings.ToLower(entry.Name())) || (filesOnly && entry.IsDir()) {
			continue
		}
		// The files themselves too: they can have other names, by links to or from here.
		_ = filepath.WalkDir(filepath.Join(added.path, entry.Name()), func(path string, _ fs.DirEntry, err error) error {
			if err != nil {
				return nil
			}
			if info, err := os.Stat(path); err == nil && info.Mode().IsRegular() {
				p.files = append(p.files, found{resolve(path), info})
			}
			return nil
		})
	}
}

func (p *Places) Private(path string, info os.FileInfo) bool {
	if p.isBelow(path) {
		return true
	}
	if resolved := resolve(path); resolved != path && p.isBelow(resolved) {
		return true
	}
	if p.isFile(info) {
		return true
	}
	onDisk, err := os.Stat(path)
	return err == nil && p.isFile(onDisk)
}

func (p *Places) ContainsPrivate(path string) bool {
	if p.Private(path, nil) {
		return true
	}
	top, err := os.Lstat(path)
	if err != nil || !top.IsDir() {
		return false // moving or deleting a link leaves its target alone
	}
	for _, folder := range p.folders {
		if isAbove(top, folder.path) {
			return true
		}
	}
	for _, file := range p.files {
		if isAbove(top, file.path) {
			return true
		}
	}
	return false
}

// isBelow compares folders by identity: names can have several spellings.
func (p *Places) isBelow(path string) bool {
	for name, dir := path, filepath.Dir(path); dir != name; name, dir = dir, filepath.Dir(dir) {
		info, err := os.Stat(dir)
		if err != nil {
			continue
		}
		for _, folder := range p.folders {
			if !os.SameFile(info, folder.info) || folder.shown(strings.ToLower(filepath.Base(name))) {
				continue
			}
			if !folder.filesOnly {
				return true
			}
			if entry, err := os.Stat(name); name == path && (err != nil || !entry.IsDir()) {
				return true
			}
		}
	}
	return false
}

func (p *Places) isFile(info os.FileInfo) bool {
	if info == nil {
		return false
	}
	for _, file := range p.files {
		if os.SameFile(info, file.info) {
			return true
		}
	}
	return false
}

func isAbove(top os.FileInfo, path string) bool {
	for dir := path; ; dir = filepath.Dir(dir) {
		if info, err := os.Stat(dir); err == nil && os.SameFile(info, top) {
			return true
		}
		if dir == filepath.Dir(dir) {
			return false
		}
	}
}

// resolve follows the links in path, as far as it exists.
func resolve(path string) string {
	if resolved, err := filepath.EvalSymlinks(path); err == nil {
		return resolved
	}
	parent := filepath.Dir(path)
	if parent == path {
		return path
	}
	return filepath.Join(resolve(parent), filepath.Base(path))
}
