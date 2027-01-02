package app

import "golang.org/x/sys/unix"

// isOtherVolume is replaced in tests. macOS has two volumes of its own.
var isOtherVolume = func(path string) bool {
	var system unix.Statfs_t
	if unix.Statfs(path, &system) != nil {
		return true
	}
	mounted := unix.ByteSliceToString(system.Mntonname[:])
	return mounted != "/" && mounted != "/System/Volumes/Data"
}
