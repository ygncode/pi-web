package files

import (
	"bytes"
	"errors"
	"io"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"strings"
	"syscall"
	"unicode/utf8"
)

const MaxPreviewBytes = 1 << 20

var ErrProjectPath = errors.New("not a file path in the project")

type Preview struct {
	Path    string `json:"path"`
	Kind    string `json:"kind"`
	Size    int64  `json:"size"`
	Content string `json:"content,omitempty"`
}

// ProjectPath accepts only slash-separated paths that need no normalization.
// Git metadata stays out of the explorer, even when showing ignored files.
func ProjectPath(rel string) (string, error) {
	name, err := filepath.Localize(rel)
	if err != nil || strings.Contains(rel, "\\") {
		return "", ErrProjectPath
	}
	for _, part := range strings.Split(rel, "/") {
		if strings.EqualFold(part, ".git") {
			return "", ErrProjectPath
		}
	}
	return name, nil
}

func openProjectDir(root *os.Root, rel string) (*os.Root, error) {
	name, err := ProjectPath(rel)
	if err != nil {
		return nil, err
	}
	info, err := root.Lstat(name)
	if err != nil {
		return nil, err
	}
	if !info.IsDir() {
		return nil, ErrProjectPath
	}
	for parent := filepath.Dir(name); parent != "."; parent = filepath.Dir(parent) {
		info, err := root.Lstat(parent)
		if err != nil {
			return nil, err
		}
		if !info.IsDir() {
			return nil, ErrProjectPath
		}
	}
	dir, err := root.OpenRoot(name)
	if err != nil {
		return nil, err
	}
	opened, err := dir.Stat(".")
	if err != nil || !os.SameFile(info, opened) {
		dir.Close()
		return nil, ErrProjectPath
	}
	return dir, nil
}

func sensitivePath(rel string) bool {
	rel = strings.ToLower(rel)
	for _, part := range strings.Split(rel, "/") {
		if strings.HasPrefix(part, ".env") || part == ".ssh" || part == "secrets" {
			return true
		}
	}
	switch path.Base(rel) {
	case ".netrc", ".npmrc", ".pypirc", "id_rsa", "id_ed25519", "credentials", "credentials.json":
		return true
	}
	switch path.Ext(rel) {
	case ".key", ".pem", ".pfx", ".p12", ".kdbx":
		return true
	}
	return false
}

// PreviewFile reads an existing regular file from a project root. The explorer
// does not follow symlinks, even ones that remain within the root. os.Root also
// contains path resolution if the tree changes during the request.
func PreviewFile(cwd, rel string) (Preview, error) {
	_, err := ProjectPath(rel)
	if err != nil || rel == "." {
		return Preview{}, ErrProjectPath
	}
	root, err := os.OpenRoot(cwd)
	if err != nil {
		return Preview{}, err
	}
	defer root.Close()

	dir, err := openProjectDir(root, path.Dir(rel))
	if err != nil {
		return Preview{}, err
	}
	defer dir.Close()
	name, err := ProjectPath(path.Base(rel))
	if err != nil {
		return Preview{}, err
	}
	info, err := dir.Lstat(name)
	if err != nil {
		return Preview{}, err
	}
	if !info.Mode().IsRegular() {
		return Preview{}, ErrProjectPath
	}
	preview := Preview{Path: rel, Size: info.Size()}
	if sensitivePath(rel) {
		preview.Kind = "sensitive"
		return preview, nil
	}
	if info.Size() > MaxPreviewBytes {
		preview.Kind = "large"
		return preview, nil
	}
	// A file replaced by a FIFO between Lstat and Open must not block here.
	file, err := dir.OpenFile(name, os.O_RDONLY|syscall.O_NONBLOCK, 0)
	if err != nil {
		return Preview{}, err
	}
	defer file.Close()
	opened, err := file.Stat()
	if err != nil {
		return Preview{}, err
	}
	if !opened.Mode().IsRegular() || !os.SameFile(info, opened) {
		return Preview{}, fs.ErrInvalid
	}
	data, err := io.ReadAll(io.LimitReader(file, MaxPreviewBytes+1))
	if err != nil {
		return Preview{}, err
	}
	preview.Size = opened.Size()
	switch {
	case len(data) > MaxPreviewBytes:
		preview.Kind = "large"
	case !utf8.Valid(data) || bytes.IndexByte(data, 0) >= 0:
		preview.Kind = "binary"
	default:
		preview.Kind = "text"
		preview.Content = string(data)
	}
	return preview, nil
}
