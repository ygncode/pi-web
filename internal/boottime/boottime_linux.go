// Package boottime is a clock that nobody can set, and that goes on while the computer
// sleeps. It has the same time in every process.
package boottime

import (
	"time"

	"golang.org/x/sys/unix"
)

func Now() time.Duration {
	var now unix.Timespec
	if unix.ClockGettime(unix.CLOCK_BOOTTIME, &now) != nil {
		return 1<<63 - 1 // everything has passed
	}
	return time.Duration(now.Nano())
}
