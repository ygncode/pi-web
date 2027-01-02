package boottime

import (
	"time"

	"golang.org/x/sys/unix"
)

// Now: of the clocks of macOS that go on during sleep, this one is not adjusted either.
func Now() time.Duration {
	var now unix.Timespec
	if unix.ClockGettime(unix.CLOCK_MONOTONIC_RAW, &now) != nil {
		return 1<<63 - 1 // everything has passed
	}
	return time.Duration(now.Nano())
}
