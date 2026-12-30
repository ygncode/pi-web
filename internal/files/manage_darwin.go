package files

import (
	"errors"
	"os"

	"golang.org/x/sys/unix"
)

func renameProjectEntry(parent *os.File, from, to string, _ os.FileInfo) error {
	fd := int(parent.Fd())
	err := unix.RenameatxNp(fd, from, fd, to, unix.RENAME_EXCL)
	switch {
	case errors.Is(err, unix.EEXIST):
		return ErrEntryExists
	case errors.Is(err, unix.ENOTSUP), errors.Is(err, unix.EINVAL):
		return ErrActionUnsupported
	default:
		return err
	}
}
