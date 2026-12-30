//go:build !windows

package server

import "os"

func createLocalCLIKeyFile(dir string) (*os.File, error) {
	return os.CreateTemp(dir, ".local-cli-*") // mode 0600
}
