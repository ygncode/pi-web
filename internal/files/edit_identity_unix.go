//go:build linux || darwin

package files

import (
	"encoding/json"
	"errors"
	"os"
	"slices"
	"strings"
	"syscall"

	"golang.org/x/sys/unix"
)

// editFileIdentity is what a save must carry over to the file that replaces
// the old one.
type editFileIdentity struct {
	uid, gid   int
	attributes string // extended attributes as JSON, so that identities compare
}

func inspectEditFile(file *os.File, info os.FileInfo) (editFileIdentity, bool) {
	stat, ok := info.Sys().(*syscall.Stat_t)
	if !ok || stat.Nlink != 1 {
		return editFileIdentity{}, false
	}
	attributes, err := readAttributes(file)
	if err != nil {
		return editFileIdentity{}, false
	}
	encoded, err := json.Marshal(attributes)
	if err != nil {
		return editFileIdentity{}, false
	}
	identity := editFileIdentity{int(stat.Uid), int(stat.Gid), string(encoded)}
	uid := os.Geteuid()
	if uid == 0 {
		return identity, true
	}
	if uid != identity.uid {
		return editFileIdentity{}, false
	}
	if os.Getegid() == identity.gid {
		return identity, true
	}
	groups, err := os.Getgroups()
	return identity, err == nil && slices.Contains(groups, identity.gid)
}

// preserveEditFile gives out the owner, group, permissions and extended
// attributes of the original, or fails.
func preserveEditFile(out *os.File, original editFileIdentity, mode os.FileMode) error {
	info, err := out.Stat()
	if err != nil {
		return err
	}
	stat, ok := info.Sys().(*syscall.Stat_t)
	if !ok {
		return ErrNotEditable
	}
	if int(stat.Uid) != original.uid || int(stat.Gid) != original.gid {
		if err := out.Chown(original.uid, original.gid); err != nil {
			return ErrNotEditable
		}
	}
	// An access list among the attributes also sets the permissions, so it comes last.
	if err := out.Chmod(mode); err != nil {
		return err
	}
	var want map[string][]byte
	if err := json.Unmarshal([]byte(original.attributes), &want); err != nil {
		return err
	}
	have, err := readAttributes(out)
	if err != nil {
		return ErrNotEditable
	}
	fd := int(out.Fd())
	for name := range have {
		if _, ok := want[name]; !ok && unix.Fremovexattr(fd, name) != nil {
			return ErrNotEditable
		}
	}
	for name, value := range want {
		if current, ok := have[name]; ok && string(current) == string(value) {
			continue
		}
		if unix.Fsetxattr(fd, name, value, 0) != nil {
			return ErrNotEditable
		}
	}
	return nil
}

func readAttributes(file *os.File) (map[string][]byte, error) {
	fd := int(file.Fd())
	names, err := readSized(func(buf []byte) (int, error) { return unix.Flistxattr(fd, buf) })
	if errors.Is(err, unix.ENOTSUP) {
		return map[string][]byte{}, nil
	}
	if err != nil {
		return nil, err
	}
	attributes := map[string][]byte{}
	for name := range strings.SplitSeq(string(names), "\x00") {
		// macOS writes this one itself, on nearly every file, and lets nobody set it.
		if name == "" || name == "com.apple.provenance" {
			continue
		}
		value, err := readSized(func(buf []byte) (int, error) { return unix.Fgetxattr(fd, name, buf) })
		if err != nil {
			return nil, err
		}
		attributes[name] = value
	}
	return attributes, nil
}

func readSized(read func([]byte) (int, error)) ([]byte, error) {
	size, err := read(nil)
	if err != nil || size == 0 {
		return []byte{}, err
	}
	buf := make([]byte, size)
	size, err = read(buf)
	if err != nil {
		return nil, err
	}
	return buf[:size], nil
}
