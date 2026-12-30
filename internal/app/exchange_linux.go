package app

import (
	"os"

	"golang.org/x/sys/unix"
)

// exchangePaths swaps two folders in one step: whoever looks sees one or the other.
func exchangePaths(a, b string) error {
	return unix.Renameat2(unix.AT_FDCWD, a, unix.AT_FDCWD, b, unix.RENAME_EXCHANGE)
}

// syncFileSystem waits until all that was written to the file system of a folder is
// on disk.
func syncFileSystem(folder string) error {
	file, err := os.Open(folder)
	if err != nil {
		return err
	}
	defer file.Close()
	return unix.Syncfs(int(file.Fd()))
}
