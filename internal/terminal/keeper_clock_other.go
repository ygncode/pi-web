//go:build !linux

package terminal

import "time"

var started = time.Now()

// sinceBoot: there is no keeper outside of Linux, only its tests.
func sinceBoot() time.Duration { return time.Since(started) }
