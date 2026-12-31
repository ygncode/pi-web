//go:build !windows

package app

import (
	"fmt"
	"os"
	"syscall"
)

// isPrivateFolder fails unless path is a folder, not a link, that belongs to this user and
// that nobody else can open.
func isPrivateFolder(path string) error {
	info, err := os.Lstat(path)
	if err != nil {
		return err
	}
	owner, isKnown := info.Sys().(*syscall.Stat_t)
	if !info.IsDir() || info.Mode().Perm()&0o077 != 0 || !isKnown || int(owner.Uid) != os.Getuid() {
		return fmt.Errorf("%s is not a private folder of this user", path)
	}
	return nil
}
