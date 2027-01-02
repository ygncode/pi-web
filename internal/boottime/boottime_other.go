//go:build !linux && !darwin

package boottime

import "time"

var started = time.Now()

// Now: there is no keeper on this system.
func Now() time.Duration { return time.Since(started) }
