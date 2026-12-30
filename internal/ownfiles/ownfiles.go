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
// is absolute and need not exist. It is taken for a file, also when a folder has
// that name now: the content can be an older one from git. info is of the opened
// file, if there is one: the path can lead elsewhere since it was checked.
func Private(path string, info os.FileInfo) bool { return Find().Private(path, info) }

// ContainsPrivate reports whether path is private or has something private below it.
func ContainsPrivate(path string) bool { return Find().ContainsPrivate(path) }

// Places are the private places at one moment, for checking many paths.
type Places struct {
	folders []folder
	files   []found
}

// A folder counts by its names too, because git still has the files of one that
// was deleted or moved.
type folder struct {
	names []string    // as given, and without links
	info  os.FileInfo // nil when there is none
	// private gets a path below the folder in lower case, with "/".
	private func(rel string, isDir bool) bool
}

type found struct {
	path string      // without links
	info os.FileInfo // nil when there is none
}

func Find() *Places {
	places := &Places{}
	agentDirs := []string{agentdir.Path()}
	if home, err := os.UserHomeDir(); err == nil {
		// pi in a terminal may use the usual folder while pi-web has another one.
		agentDirs = append(agentDirs, filepath.Join(home, ".pi", "agent"))
		places.add(filepath.Join(home, ".config", "pi-web"), func(string, bool) bool { return true })
	}
	for _, dir := range agentDirs {
		places.add(dir, privateInAgentDir)
		places.add(agentdir.WebDir(dir), privateInWebDir)
	}
	return places
}

func privateInAgentDir(rel string, isDir bool) bool {
	first, rest, isBelow := strings.Cut(rel, "/")
	if isBelow {
		// Also a pi-web folder that was put aside, such as pi-web.bak, and a folder
		// in the place of a file.
		return strings.HasPrefix(first, "pi-web") && privateInWebDir(rest, isDir) || strings.HasSuffix(first, ".json")
	}
	return !isDir && !shownInAgentDir[first] && !strings.HasSuffix(first, ".md")
}

func privateInWebDir(rel string, _ bool) bool {
	first, _, _ := strings.Cut(rel, "/")
	return !shownInWebDir[first]
}

func (p *Places) add(dir string, private func(rel string, isDir bool) bool) {
	dir, err := filepath.Abs(dir)
	if err != nil {
		return
	}
	info, _ := os.Stat(dir)
	resolved := resolve(dir)
	p.folders = append(p.folders, folder{[]string{dir, resolved}, info, private})
	// The files themselves too: they can have other names, by links to or from here.
	_ = filepath.WalkDir(resolved, func(path string, entry fs.DirEntry, err error) error {
		if err != nil || path == resolved {
			return nil
		}
		rel, _ := filepath.Rel(resolved, path)
		rel = strings.ToLower(filepath.ToSlash(rel))
		if entry.IsDir() {
			// Not into sessions, extensions and the like, which can be large.
			if !private(rel+"/any", false) {
				return filepath.SkipDir
			}
			return nil
		}
		if info, err := os.Stat(path); private(rel, false) && (err != nil || !info.IsDir()) {
			p.files = append(p.files, found{resolve(path), info})
		}
		return nil
	})
}

func (p *Places) Private(path string, info os.FileInfo) bool {
	resolved := resolve(path)
	if p.isBelow(path, false) || (resolved != path && p.isBelow(resolved, false)) {
		return true
	}
	onDisk, _ := os.Stat(path)
	for _, file := range p.files {
		if strings.EqualFold(file.path, resolved) || sameFile(file.info, info) || sameFile(file.info, onDisk) {
			return true
		}
	}
	return false
}

func (p *Places) ContainsPrivate(path string) bool {
	if info, err := os.Stat(path); err != nil || !info.IsDir() {
		return p.Private(path, nil)
	}
	if p.isBelow(path, true) || p.isBelow(resolve(path), true) {
		return true
	}
	top, err := os.Lstat(path)
	if err != nil || !top.IsDir() {
		return false // moving or deleting a link leaves its target alone
	}
	for _, folder := range p.folders {
		if folder.info != nil && isAbove(top, folder.names[1]) {
			return true
		}
	}
	for _, file := range p.files {
		if file.info != nil && isAbove(top, file.path) {
			return true
		}
	}
	return false
}

func (p *Places) isBelow(path string, isDir bool) bool {
	rel := ""
	for name, dir := path, filepath.Dir(path); dir != name; name, dir = dir, filepath.Dir(dir) {
		rel = strings.TrimSuffix(strings.ToLower(filepath.Base(name))+"/"+rel, "/")
		info, _ := os.Stat(dir)
		for _, folder := range p.folders {
			if folder.is(dir, info) && folder.private(rel, isDir) {
				return true
			}
		}
	}
	return false
}

// is compares by identity where it can: names can have several spellings.
func (f folder) is(dir string, info os.FileInfo) bool {
	return sameFile(f.info, info) || strings.EqualFold(dir, f.names[0]) || strings.EqualFold(dir, f.names[1])
}

func sameFile(a, b os.FileInfo) bool { return a != nil && b != nil && os.SameFile(a, b) }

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

// resolve follows the links in path, also one to something that is gone.
func resolve(path string) string { return resolveLinks(path, 20) }

func resolveLinks(path string, limit int) string {
	if resolved, err := filepath.EvalSymlinks(path); err == nil {
		return resolved
	}
	if target, err := os.Readlink(path); err == nil && limit > 0 {
		if !filepath.IsAbs(target) {
			target = filepath.Join(filepath.Dir(path), target)
		}
		return resolveLinks(target, limit-1)
	}
	parent := filepath.Dir(path)
	if parent == path {
		return path
	}
	return filepath.Join(resolveLinks(parent, limit), filepath.Base(path))
}
