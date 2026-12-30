package files

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"os"
	"path"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"unicode/utf8"
)

const editTempPrefix = ".pi-web-edit-"

var (
	ErrFileChanged  = errors.New("file changed on disk")
	ErrNotEditable  = errors.New("file is not editable")
	ErrEditTooLarge = errors.New("edited file is too large")
	projectSaveMu   sync.Mutex
)

func editablePath(rel string) bool {
	if SensitivePath(rel) {
		return false
	}
	if runtime.GOOS == "windows" {
		// The Windows API and os.Root can normalize trailing dots or spaces
		// differently. Short names, including a short Temp directory, are
		// checked against the real names by editableLocation instead.
		for part := range strings.SplitSeq(rel, "/") {
			if part != "." && strings.TrimRight(part, ". ") != part {
				return false
			}
		}
	}
	return true
}

func editableLocation(cwd, rel string, root *os.Root) bool {
	if !filepath.IsAbs(cwd) || !editablePath(filepath.ToSlash(cwd)) {
		return false
	}
	resolved, err := filepath.EvalSymlinks(cwd)
	if err != nil || !editablePath(filepath.ToSlash(resolved)) {
		return false
	}
	live, err := os.Stat(resolved)
	if err != nil {
		return false
	}
	opened, err := root.Stat(".")
	if err != nil || !os.SameFile(live, opened) {
		return false
	}
	if runtime.GOOS == "windows" {
		// EvalSymlinks also returns the real entry names on Windows. Check
		// them as well as the request spelling on case-insensitive volumes.
		actual, err := filepath.EvalSymlinks(filepath.Join(resolved, filepath.FromSlash(rel)))
		if err != nil {
			return false
		}
		actualRel, err := filepath.Rel(resolved, actual)
		if err != nil {
			return false
		}
		actualRel = filepath.ToSlash(actualRel)
		_, err = ProjectPath(actualRel)
		return err == nil && (actualRel != "." || rel == ".") && editablePath(actualRel)
	}
	return true
}

func editableText(text string) bool {
	if !utf8.ValidString(text) || strings.ContainsRune(text, 0) {
		return false
	}
	// Textareas normalize line endings. Accept LF and uniform CRLF, not
	// mixed endings or lone CRs that a save would silently change.
	if strings.ContainsRune(text, '\r') {
		withoutCRLF := strings.ReplaceAll(text, "\r\n", "")
		return !strings.ContainsAny(withoutCRLF, "\r\n")
	}
	return true
}

func sameFileVersion(a, b os.FileInfo) bool {
	return os.SameFile(a, b) && a.Mode() == b.Mode() && a.Size() == b.Size() && a.ModTime().Equal(b.ModTime())
}

func fileRevision(data []byte, info os.FileInfo) string {
	hash := sha256.New()
	fmt.Fprintf(hash, "%d:%d:", info.Mode(), info.ModTime().UnixNano())
	hash.Write(data)
	return hex.EncodeToString(hash.Sum(nil))
}

// SaveProjectFile replaces existing text only. Stage and sync the new contents
// next to the original, then check the revision again immediately before rename.
func SaveProjectFile(ctx context.Context, cwd, rel, revision string, data []byte) (Preview, error) {
	if _, err := ProjectPath(rel); err != nil || rel == "." || !editablePath(rel) {
		return Preview{}, ErrProjectPath
	}
	if len(data) > MaxPreviewBytes {
		return Preview{}, ErrEditTooLarge
	}
	if !editableText(string(data)) {
		return Preview{}, ErrNotEditable
	}

	// Serialize saves even when two sessions name the same file. Outside
	// writers don't take this lock; their changes are checked before rename.
	projectSaveMu.Lock()
	defer projectSaveMu.Unlock()
	if err := ctx.Err(); err != nil {
		return Preview{}, err
	}
	root, err := os.OpenRoot(cwd)
	if err != nil {
		return Preview{}, err
	}
	defer root.Close()
	parent := path.Dir(rel)
	dir, err := openProjectDir(root, parent)
	if err != nil {
		return Preview{}, err
	}
	defer dir.Close()
	dirInfo, err := dir.Stat(".")
	if err != nil {
		return Preview{}, err
	}
	current, err := readProjectFile(dir, cwd, rel)
	if err != nil {
		return Preview{}, err
	}
	if !editableLocation(cwd, rel, root) {
		return Preview{}, ErrProjectPath
	}
	if current.Revision == "" {
		return Preview{}, ErrNotEditable
	}
	if current.Revision != revision {
		return Preview{}, ErrFileChanged
	}
	if current.Content == string(data) {
		return current.Preview, nil
	}
	info := current.info

	temp := editTempPrefix + rand.Text()
	out, err := dir.OpenFile(temp, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if err != nil {
		return Preview{}, err
	}
	committed := false
	defer func() {
		if !committed {
			_ = dir.Remove(temp)
		}
	}()
	_, err = out.Write(data)
	if err == nil {
		err = preserveEditFile(out, current.identity, info.Mode().Perm())
	}
	if err == nil {
		err = out.Sync()
	}
	staged, statErr := out.Stat()
	if err = errors.Join(err, statErr, out.Close()); err != nil {
		return Preview{}, err
	}

	// Reopen through the session root: don't save into a parent that moved
	// or became a symlink after staging. A rename doesn't follow the final
	// file if it is replaced with a symlink between the check and the rename.
	checkedDir, err := openProjectDir(root, parent)
	if err != nil {
		return Preview{}, ErrFileChanged
	}
	defer checkedDir.Close()
	checkedInfo, err := checkedDir.Stat(".")
	if err != nil || !os.SameFile(dirInfo, checkedInfo) {
		return Preview{}, ErrFileChanged
	}
	latest, err := readProjectFile(checkedDir, cwd, rel)
	if err != nil || latest.Revision != revision || latest.identity != current.identity || !sameFileVersion(info, latest.info) {
		return Preview{}, ErrFileChanged
	}
	stagedOnDisk, err := checkedDir.Lstat(temp)
	if err != nil || !os.SameFile(staged, stagedOnDisk) || !stagedOnDisk.Mode().IsRegular() || !editableLocation(cwd, rel, root) {
		return Preview{}, ErrFileChanged
	}
	name := path.Base(rel)
	lastInfo, err := checkedDir.Lstat(name)
	if err != nil || !sameFileVersion(info, lastInfo) {
		return Preview{}, ErrFileChanged
	}
	if err := ctx.Err(); err != nil {
		return Preview{}, err
	}
	if err := checkedDir.Rename(temp, name); err != nil {
		return Preview{}, err
	}
	committed = true
	// Sync the directory entry where supported. The file is already committed,
	// so a directory sync error must not be reported as an uncommitted save.
	if parentFile, err := checkedDir.Open("."); err == nil {
		_ = parentFile.Sync()
		_ = parentFile.Close()
	}
	return Preview{Path: rel, Kind: "text", Size: int64(len(data)), Content: string(data), Revision: fileRevision(data, stagedOnDisk)}, nil
}
