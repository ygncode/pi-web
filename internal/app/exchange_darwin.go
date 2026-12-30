package app

import "golang.org/x/sys/unix"

// exchangePaths swaps two folders in one step: whoever looks sees one or the other.
func exchangePaths(a, b string) error { return unix.RenamexNp(a, b, unix.RENAME_SWAP) }
