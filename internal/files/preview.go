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

	"pi-web/internal/ownfiles"
)

const MaxPreviewBytes = 1 << 20

var ErrProjectPath = errors.New("not a file path in the project")

type Preview struct {
	Path     string `json:"path"`
	Kind     string `json:"kind"`
	Size     int64  `json:"size"`
	Content  string `json:"content,omitempty"`
	Revision string `json:"revision,omitempty"`
	// NotEditable says why there is no Revision, when only the line endings are in the way.
	NotEditable string `json:"notEditable,omitempty"`
}

// ProjectPath accepts only slash-separated paths that need no normalization.
// Git metadata stays out of the explorer, even when showing ignored files.
func ProjectPath(rel string) (string, error) {
	name, err := filepath.Localize(rel)
	if err != nil || strings.Contains(rel, "\\") {
		return "", ErrProjectPath
	}
	for _, part := range strings.Split(rel, "/") {
		if strings.EqualFold(part, ".git") || strings.HasPrefix(strings.ToLower(part), editTempPrefix) {
			return "", ErrProjectPath
		}
	}
	return name, nil
}

// beforeOpen runs between the check of a path and its opening. Tests swap the
// file there.
var beforeOpen = func() {}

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
	beforeOpen()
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

// SensitivePath reports whether a file with this name usually holds credentials.
// The Files tab does not show such a file, and Explain does not send it.
func SensitivePath(rel string) bool {
	rel = strings.ToLower(rel)
	for _, part := range strings.Split(rel, "/") {
		switch part {
		case ".git", ".ssh", ".aws", ".kube", ".docker", ".gnupg", ".azure", "gcloud", "secrets":
			return true
		}
		if strings.HasPrefix(part, ".env") {
			return true
		}
	}
	base := path.Base(rel)
	switch base {
	case "id_rsa", "id_ed25519", "id_dsa", "id_ecdsa", ".netrc", "_netrc", ".npmrc", ".pypirc", ".pgpass", "pgpass.conf",
		".git-credentials", ".htpasswd", "auth.json", "credentials", "credentials.json", "kubeconfig":
		return true
	}
	if strings.HasSuffix(base, ".tfvars.json") || strings.HasSuffix(base, ".tfstate.backup") {
		return true
	}
	switch path.Ext(base) {
	case ".pem", ".key", ".p12", ".pfx", ".kdbx", ".jks", ".keystore", ".ppk", ".tfvars", ".tfstate":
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
	read, err := readProjectFile(dir, cwd, rel)
	if (read.Revision != "" || read.NotEditable != "") && !editableLocation(cwd, rel, root) {
		read.Revision, read.NotEditable = "", ""
	}
	return read.Preview, err
}

type projectFileRead struct {
	Preview
	info     os.FileInfo
	identity editFileIdentity
}

func readProjectFile(dir *os.Root, cwd, rel string) (projectFileRead, error) {
	name := path.Base(rel)
	info, err := dir.Lstat(name)
	if err != nil {
		return projectFileRead{}, err
	}
	if !info.Mode().IsRegular() {
		return projectFileRead{}, ErrProjectPath
	}
	read := projectFileRead{Preview: Preview{Path: rel, Size: info.Size()}, info: info}
	// info is what is opened below, see the check there.
	if SensitivePath(rel) || ownfiles.Private(filepath.Join(cwd, filepath.FromSlash(rel)), info) {
		read.Kind = "sensitive"
		return read, nil
	}
	if info.Size() > MaxPreviewBytes {
		read.Kind = "large"
		return read, nil
	}
	beforeOpen()
	// A file replaced by a FIFO between Lstat and Open must not block here.
	file, err := dir.OpenFile(name, os.O_RDONLY|syscall.O_NONBLOCK, 0)
	if err != nil {
		return projectFileRead{}, err
	}
	defer file.Close()
	opened, err := file.Stat()
	if err != nil {
		return projectFileRead{}, err
	}
	if !opened.Mode().IsRegular() || !os.SameFile(info, opened) {
		return projectFileRead{}, fs.ErrInvalid
	}
	data, err := io.ReadAll(io.LimitReader(file, MaxPreviewBytes+1))
	if err != nil {
		return projectFileRead{}, err
	}
	after, err := file.Stat()
	if err != nil {
		return projectFileRead{}, err
	}
	if !sameFileVersion(opened, after) {
		return projectFileRead{}, ErrFileChanged
	}
	read.Size, read.info = after.Size(), after
	switch {
	case len(data) > MaxPreviewBytes:
		read.Kind = "large"
	case !utf8.Valid(data) || bytes.IndexByte(data, 0) >= 0:
		read.Kind = "binary"
	default:
		read.Kind = "text"
		read.Content = string(data)
		if editablePath(rel) && after.Mode().Perm()&0200 != 0 &&
			after.Mode()&(os.ModeSetuid|os.ModeSetgid|os.ModeSticky) == 0 {
			identity, ok := inspectEditFile(file, after)
			switch {
			case ok && editableText(read.Content):
				read.identity = identity
				read.Revision = fileRevision(data, after)
			case ok:
				// It is text, see above, so only the line endings are left as the reason.
				read.NotEditable = "line_endings"
			}
		}
	}
	return read, nil
}
