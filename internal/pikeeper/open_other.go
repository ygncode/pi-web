//go:build !linux

package pikeeper

import "os"

func openWithoutName(string) *os.File { return nil }
