//go:build !windows

package pikeeper

import (
	"os"
	"syscall"
)

// hasNoName: NFS keeps the text of a deleted file under another name while it is open.
func hasNoName(file *os.File) bool {
	info, err := file.Stat()
	if err != nil {
		return false
	}
	system, isKnown := info.Sys().(*syscall.Stat_t)
	return isKnown && system.Nlink == 0
}
