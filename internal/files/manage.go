package files

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"path"
	"path/filepath"
	"strings"
	"unicode"

	"pi-web/internal/ownfiles"
)

var (
	ErrEntryExists       = errors.New("a file or folder already has that name")
	ErrDirectoryNotEmpty = errors.New("the folder is not empty")
	ErrProtectedTree     = errors.New("the folder contains protected entries or exceeds the check limit")
	ErrActionUnsupported = errors.New("the filesystem does not support this action safely")
)

type ProjectEntry struct {
	Path     string `json:"path"`
	IsDir    bool   `json:"isDir"`
	Revision string `json:"revision"`
}

type ProjectAction struct {
	Action   string `json:"action"`
	Path     string `json:"path"`
	Name     string `json:"name"`
	Revision string `json:"revision"`
}

func ProjectEntryInfo(cwd, rel string) (ProjectEntry, error) {
	if _, err := ProjectPath(rel); err != nil || !editablePath(rel) {
		return ProjectEntry{}, ErrProjectPath
	}
	root, err := os.OpenRoot(cwd)
	if err != nil {
		return ProjectEntry{}, err
	}
	defer root.Close()
	parent, err := openProjectDir(root, path.Dir(rel))
	if err != nil {
		return ProjectEntry{}, err
	}
	defer parent.Close()
	if !editableLocation(cwd, rel, root) {
		return ProjectEntry{}, ErrProjectPath
	}
	entry, info, err := projectEntry(parent, rel)
	// A folder stays manageable: ChangeProjectEntry checks what is done in it.
	if err == nil && !entry.IsDir && ownfiles.Private(absolutePath(cwd, rel), info) {
		return ProjectEntry{}, ErrProjectPath
	}
	return entry, err
}

func absolutePath(cwd, rel string) string { return filepath.Join(cwd, filepath.FromSlash(rel)) }

func projectEntry(parent *os.Root, rel string) (ProjectEntry, os.FileInfo, error) {
	info, err := parent.Lstat(path.Base(rel))
	if err != nil {
		return ProjectEntry{}, nil, err
	}
	if !info.IsDir() && !info.Mode().IsRegular() {
		return ProjectEntry{}, nil, ErrProjectPath
	}
	return ProjectEntry{Path: rel, IsDir: info.IsDir(), Revision: entryRevision(parent, path.Base(rel), info)}, info, nil
}

// entryRevision tells whether an entry is still the one the user looked at. The
// content is not read, so size and identity count too: a copy can bring its old
// time with it.
func entryRevision(parent *os.Root, name string, info os.FileInfo) string {
	return fileRevision(fmt.Appendf(nil, "%d:%s", info.Size(), entryIdentity(parent, name, info)), info)
}

// ChangeProjectEntry operates on one entry under the session root. Renames
// stay in the same directory, and deletion never descends into a directory.
func ChangeProjectEntry(ctx context.Context, cwd string, action ProjectAction) (ProjectEntry, error) {
	rel := action.Path
	if _, err := ProjectPath(rel); err != nil || !editablePath(rel) {
		return ProjectEntry{}, ErrProjectPath
	}
	creating := action.Action == "create-file" || action.Action == "create-folder"
	if !creating && (rel == "." || action.Revision == "") {
		return ProjectEntry{}, ErrProjectPath
	}
	parentPath := path.Dir(rel)
	if creating {
		parentPath = rel
	}
	var target string
	if creating || action.Action == "rename" {
		name := action.Name
		target = path.Join(parentPath, name)
		if _, err := ProjectPath(name); err != nil || name == "." || strings.ContainsRune(name, '/') ||
			strings.TrimSpace(name) == "" || strings.ContainsFunc(name, unicode.IsControl) || !editablePath(target) {
			return ProjectEntry{}, ErrProjectPath
		}
	}

	projectSaveMu.Lock()
	defer projectSaveMu.Unlock()
	if err := ctx.Err(); err != nil {
		return ProjectEntry{}, err
	}
	root, err := os.OpenRoot(cwd)
	if err != nil {
		return ProjectEntry{}, err
	}
	defer root.Close()
	parent, err := openProjectDir(root, parentPath)
	if err != nil {
		return ProjectEntry{}, err
	}
	defer parent.Close()
	if !editableLocation(cwd, parentPath, root) {
		return ProjectEntry{}, ErrProjectPath
	}
	parentInfo, err := parent.Stat(".")
	if err != nil {
		return ProjectEntry{}, err
	}

	if creating {
		if err := checkProjectParent(ctx, root, cwd, parentPath, parentInfo); err != nil {
			return ProjectEntry{}, err
		}
		if ownfiles.Private(absolutePath(cwd, target), nil) {
			return ProjectEntry{}, ErrProjectPath
		}
		if action.Action == "create-folder" {
			err = parent.Mkdir(action.Name, 0777)
		} else {
			var file *os.File
			file, err = parent.OpenFile(action.Name, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0666)
			if err == nil {
				err = file.Close()
			}
		}
		if errors.Is(err, os.ErrExist) {
			return ProjectEntry{}, ErrEntryExists
		}
		if err != nil {
			return ProjectEntry{}, err
		}
		entry, _, err := projectEntry(parent, target)
		return entry, err
	}

	entry, info, err := projectEntry(parent, rel)
	if err != nil {
		return ProjectEntry{}, err
	}
	if !editableLocation(cwd, rel, root) {
		return ProjectEntry{}, ErrProjectPath
	}
	if entry.Revision != action.Revision {
		return ProjectEntry{}, ErrFileChanged
	}
	if action.Action == "rename" {
		if action.Name == path.Base(rel) {
			return entry, nil
		}
		if entry.IsDir {
			remaining, folders := maxProjectScanned, maxProjectFolders
			if err := checkMovableDirectory(ctx, parent, path.Base(rel), &remaining, &folders, 0); err != nil {
				return ProjectEntry{}, err
			}
		}
	} else if action.Action != "delete" {
		return ProjectEntry{}, ErrProjectPath
	}

	parentFile, err := parent.Open(".")
	if err != nil {
		return ProjectEntry{}, err
	}
	defer parentFile.Close()
	if err := checkProjectParent(ctx, root, cwd, parentPath, parentInfo); err != nil {
		return ProjectEntry{}, err
	}
	if ownfiles.ContainsPrivate(absolutePath(cwd, rel)) {
		if entry.IsDir {
			return ProjectEntry{}, ErrProtectedTree
		}
		return ProjectEntry{}, ErrProjectPath
	}
	if target != "" && ownfiles.Private(absolutePath(cwd, target), nil) {
		return ProjectEntry{}, ErrProjectPath
	}
	latest, err := parent.Lstat(path.Base(rel))
	if err != nil || !sameFileVersion(info, latest) {
		return ProjectEntry{}, ErrFileChanged
	}
	if action.Action == "delete" {
		return entry, removeProjectEntry(parentFile, path.Base(rel), latest)
	}
	if err := renameProjectEntry(parentFile, path.Base(rel), action.Name, latest); err != nil {
		return ProjectEntry{}, err
	}
	entry.Path = target
	return entry, nil
}

func checkProjectParent(ctx context.Context, root *os.Root, cwd, rel string, previous os.FileInfo) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if !editableLocation(cwd, rel, root) {
		return ErrFileChanged
	}
	current, err := openProjectDir(root, rel)
	if err != nil {
		return ErrFileChanged
	}
	defer current.Close()
	live, err := current.Stat(".")
	if err != nil || !os.SameFile(previous, live) {
		return ErrFileChanged
	}
	return nil
}

// A directory rename also moves its descendants. Refuse if we can't verify
// the whole tree or if it contains links, credentials, or Git metadata.
func checkMovableDirectory(ctx context.Context, parent *os.Root, name string, remaining, folders *int, depth int) error {
	if depth >= defaultMaxDepth || *folders <= 0 || *remaining <= 0 {
		return ErrProtectedTree
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	(*folders)--
	dir, err := openProjectDir(parent, name)
	if err != nil {
		return ErrProtectedTree
	}
	defer dir.Close()
	file, err := dir.Open(".")
	if err != nil {
		return ErrProtectedTree
	}
	entries, err := file.ReadDir(*remaining + 1)
	file.Close()
	if err != nil && !errors.Is(err, io.EOF) || len(entries) > *remaining {
		return ErrProtectedTree
	}
	*remaining -= len(entries)
	for _, entry := range entries {
		name := entry.Name()
		if _, err := ProjectPath(name); err != nil || !editablePath(name) || (!entry.IsDir() && !entry.Type().IsRegular()) {
			return ErrProtectedTree
		}
		if entry.IsDir() {
			if err := checkMovableDirectory(ctx, dir, name, remaining, folders, depth+1); err != nil {
				return err
			}
		}
	}
	return nil
}
