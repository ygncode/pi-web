//go:build !windows

package pikeeper

import (
	"fmt"
	"os"
	"syscall"
)

// fileID tells one file from another that has its path later. It is empty when there is
// none.
func fileID(path string) string {
	info, err := os.Stat(path)
	if err != nil {
		return ""
	}
	system, _ := info.Sys().(*syscall.Stat_t)
	return fmt.Sprintf("%d-%d", system.Dev, system.Ino)
}

// hasNoName: NFS keeps the text of a deleted file under another name while it is open.
func hasNoName(file *os.File) bool {
	info, err := file.Stat()
	if err != nil {
		return false
	}
	system, isKnown := info.Sys().(*syscall.Stat_t)
	return isKnown && system.Nlink == 0
}
