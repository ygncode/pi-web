//go:build linux || darwin

package files

import (
	"errors"
	"os"

	"golang.org/x/sys/unix"
)

func removeProjectEntry(parent *os.File, name string, info os.FileInfo) error {
	flags := 0
	if info.IsDir() {
		flags = unix.AT_REMOVEDIR
	}
	err := unix.Unlinkat(int(parent.Fd()), name, flags)
	if info.IsDir() && (errors.Is(err, unix.ENOTEMPTY) || errors.Is(err, unix.EEXIST)) {
		return ErrDirectoryNotEmpty
	}
	return err
}
