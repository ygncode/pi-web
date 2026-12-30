package app

import "golang.org/x/sys/unix"

// exchangePaths swaps two folders in one step: whoever looks sees one or the other.
func exchangePaths(a, b string) error {
	return unix.Renameat2(unix.AT_FDCWD, a, unix.AT_FDCWD, b, unix.RENAME_EXCHANGE)
}
