package remote

import (
	"errors"
	"runtime"
	"syscall"
	"time"
)

// How long a change of a file waits for whoever reads it.
const fileInUseWait = 2 * time.Second

// onceNotInUse removes or replaces a file. Windows refuses that while anybody has the file
// open, and a connected pi-web reads these files every two seconds, for a moment each time.
func onceNotInUse(change func() error) error {
	deadline := time.Now().Add(fileInUseWait)
	for {
		err := change()
		if !isFileInUse(err) || time.Now().After(deadline) {
			return err
		}
		time.Sleep(10 * time.Millisecond)
	}
}

func isFileInUse(err error) bool {
	const accessDenied, sharingViolation = syscall.Errno(5), syscall.Errno(32)
	// Replacing an open file is "access denied". The numbers mean other things elsewhere.
	return runtime.GOOS == "windows" && (errors.Is(err, sharingViolation) || errors.Is(err, accessDenied))
}
