//go:build !linux && !darwin && !windows

package files

import "os"

func entryIdentity(*os.Root, string, os.FileInfo) string { return "" }
