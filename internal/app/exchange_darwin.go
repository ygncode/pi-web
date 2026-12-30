package app

import "golang.org/x/sys/unix"

// exchangePaths swaps two folders in one step: whoever looks sees one or the other.
func exchangePaths(a, b string) error { return unix.RenamexNp(a, b, unix.RENAME_SWAP) }

// syncFileSystem writes everything to disk. macOS has nothing for one file system.
func syncFileSystem(string) error { return unix.Sync() }
