//go:build !windows

package ownerlock

import (
	"errors"
	"os"
	"syscall"
)

// HeldByChildren: a child that inherits the file holds the lock too.
const HeldByChildren = true

func tryLock(file *os.File) (bool, error) {
	err := syscall.Flock(int(file.Fd()), syscall.LOCK_EX|syscall.LOCK_NB)
	if errors.Is(err, syscall.EWOULDBLOCK) {
		return false, nil
	}
	return err == nil, err
}
