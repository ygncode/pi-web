//go:build windows

package ownerlock

import (
	"errors"
	"os"

	"golang.org/x/sys/windows"
)

// HeldByChildren: on Windows a lock belongs to one process.
const HeldByChildren = false

func tryLock(file *os.File) (bool, error) {
	err := windows.LockFileEx(windows.Handle(file.Fd()),
		windows.LOCKFILE_EXCLUSIVE_LOCK|windows.LOCKFILE_FAIL_IMMEDIATELY,
		0, 1, 0, new(windows.Overlapped))
	if errors.Is(err, windows.ERROR_LOCK_VIOLATION) {
		return false, nil
	}
	return err == nil, err
}
