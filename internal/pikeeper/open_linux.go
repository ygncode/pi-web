package pikeeper

import (
	"os"

	"golang.org/x/sys/unix"
)

// openWithoutName makes a file that never has a name, and that cannot get one. Not every
// file system can: then it is nil.
func openWithoutName(dir string) *os.File {
	fd, err := unix.Open(dir, unix.O_TMPFILE|unix.O_EXCL|unix.O_RDWR|unix.O_CLOEXEC, 0o600)
	if err != nil {
		return nil
	}
	return os.NewFile(uintptr(fd), "lines")
}
