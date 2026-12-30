//go:build linux || darwin

package files

import (
	"errors"
	"os"
	"path/filepath"
	"syscall"
	"testing"

	"golang.org/x/sys/unix"
)

func TestSaveProjectFilePreservesGroup(t *testing.T) {
	groups, err := os.Getgroups()
	if err != nil {
		t.Fatal(err)
	}
	gid := os.Getegid()
	for _, group := range groups {
		if group != os.Getegid() {
			gid = group
			break
		}
	}
	if gid == os.Getegid() {
		if os.Geteuid() != 0 {
			t.Skip("needs a second group")
		}
		gid = 4
	}
	cwd := seedTree(t, "group.txt")
	full := filepath.Join(cwd, "group.txt")
	if err := os.Chown(full, -1, gid); err != nil {
		t.Fatal(err)
	}
	base, err := PreviewFile(cwd, "group.txt")
	if err != nil || base.Revision == "" {
		t.Fatalf("preview = %+v, %v", base, err)
	}
	if _, err := SaveProjectFile(t.Context(), cwd, "group.txt", base.Revision, []byte("draft")); err != nil {
		t.Fatal(err)
	}
	info, err := os.Stat(full)
	if err != nil {
		t.Fatal(err)
	}
	if stat := info.Sys().(*syscall.Stat_t); int(stat.Gid) != gid || int(stat.Uid) != os.Geteuid() {
		t.Fatalf("owner/group = %d/%d, want %d/%d", stat.Uid, stat.Gid, os.Geteuid(), gid)
	}
}

func TestSaveProjectFileKeepsExtendedAttributes(t *testing.T) {
	cwd := seedTree(t, "notes.txt")
	full := filepath.Join(cwd, "notes.txt")
	if err := unix.Setxattr(full, "user.note", []byte("keep"), 0); errors.Is(err, unix.ENOTSUP) {
		t.Skip("extended attributes unavailable")
	} else if err != nil {
		t.Fatal(err)
	}
	base, err := PreviewFile(cwd, "notes.txt")
	if err != nil || base.Revision == "" {
		t.Fatalf("preview = %+v, %v", base, err)
	}
	if _, err := SaveProjectFile(t.Context(), cwd, "notes.txt", base.Revision, []byte("draft")); err != nil {
		t.Fatal(err)
	}
	buf := make([]byte, 8)
	if n, err := unix.Getxattr(full, "user.note", buf); err != nil || string(buf[:n]) != "keep" {
		t.Fatalf("attribute after the save: %q, %v", buf, err)
	}
	if text, err := os.ReadFile(full); err != nil || string(text) != "draft" {
		t.Fatalf("file = %q, %v", text, err)
	}
}
