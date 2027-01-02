//go:build !windows

package app

import (
	"fmt"
	"os"
	"syscall"
)

// isPrivateFolder fails unless path is a folder, not a link, that belongs to this user and
// that nobody else can open.
func isPrivateFolder(path string) error { return isOwnFolder(path, 0o077) }

// isOwnFolder is the same where others may have every right but those in refused.
func isOwnFolder(path string, refused os.FileMode) error {
	info, err := os.Lstat(path)
	if err != nil {
		return err
	}
	owner, isKnown := info.Sys().(*syscall.Stat_t)
	if !info.IsDir() || info.Mode().Perm()&refused != 0 || !isKnown || int(owner.Uid) != os.Getuid() {
		return fmt.Errorf("%s is not a folder of this user that others keep out of", path)
	}
	return nil
}
