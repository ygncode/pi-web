//go:build !darwin

package app

// isOtherVolume is only asked on macOS, and in tests.
var isOtherVolume = func(string) bool { return false }
