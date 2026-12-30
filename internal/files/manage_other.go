//go:build !linux && !darwin && !windows

package files

import "os"

func renameProjectEntry(_ *os.File, _, _ string, _ os.FileInfo) error {
	return ErrActionUnsupported
}

func removeProjectEntry(_ *os.File, _ string, _ os.FileInfo) error {
	return ErrActionUnsupported
}
