//go:build linux || darwin

package files

import (
	"fmt"
	"os"
	"syscall"
)

// entryIdentity stays the same when the entry is renamed, and differs for
// another file in its place.
func entryIdentity(_ *os.Root, _ string, info os.FileInfo) string {
	stat, ok := info.Sys().(*syscall.Stat_t)
	if !ok {
		return ""
	}
	return fmt.Sprintf("%d:%d", stat.Dev, stat.Ino)
}
