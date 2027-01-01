//go:build !windows

package server

import "os"

func createPrivateFile(dir string) (*os.File, error) {
	return os.CreateTemp(dir, ".private-*") // mode 0600
}
