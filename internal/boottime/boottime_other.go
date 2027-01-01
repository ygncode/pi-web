//go:build !linux

package boottime

import "time"

var started = time.Now()

// Now: there is no keeper outside of Linux, only its tests.
func Now() time.Duration { return time.Since(started) }
