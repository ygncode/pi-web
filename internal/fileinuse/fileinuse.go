// Package fileinuse changes files that somebody may be reading. Windows refuses to remove,
// move or replace a file while it is open, unless the reader allows that, and Go does not.
package fileinuse

import (
	"errors"
	"runtime"
	"syscall"
	"time"
)

// How long a change waits for the reader.
const wait = 2 * time.Second

// Retry makes a change of a file, on Windows again until the file is free.
func Retry(change func() error) error {
	deadline := time.Now().Add(wait)
	for {
		err := change()
		if !isInUse(err) || time.Now().After(deadline) {
			return err
		}
		time.Sleep(10 * time.Millisecond)
	}
}

func isInUse(err error) bool {
	const accessDenied, sharingViolation = syscall.Errno(5), syscall.Errno(32)
	// Replacing an open file is "access denied". The numbers mean other things elsewhere.
	return runtime.GOOS == "windows" && (errors.Is(err, sharingViolation) || errors.Is(err, accessDenied))
}
