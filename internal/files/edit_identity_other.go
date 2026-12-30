//go:build !linux && !darwin && !windows

package files

import "os"

type editFileIdentity struct{}

func inspectEditFile(_ *os.File, _ os.FileInfo) (editFileIdentity, bool) {
	return editFileIdentity{}, false
}

func preserveEditFile(_ *os.File, _ editFileIdentity, _ os.FileMode) error {
	return ErrNotEditable
}
