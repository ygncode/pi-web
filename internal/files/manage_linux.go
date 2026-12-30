package files

import (
	"errors"
	"os"

	"golang.org/x/sys/unix"
)

func renameProjectEntry(parent *os.File, from, to string, _ os.FileInfo) error {
	fd := int(parent.Fd())
	err := unix.Renameat2(fd, from, fd, to, unix.RENAME_NOREPLACE)
	switch {
	case errors.Is(err, unix.EEXIST):
		return ErrEntryExists
	case errors.Is(err, unix.ENOSYS), errors.Is(err, unix.EINVAL), errors.Is(err, unix.EOPNOTSUPP):
		return ErrActionUnsupported
	default:
		return err
	}
}
