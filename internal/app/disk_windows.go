package app

import "errors"

// Checked updates do not run on Windows, see canCheckUpdates.

func inodeOf(string) uint64 { return 0 }

func syncFolder(string) error { return nil }

func startAgain(string) error { return errors.ErrUnsupported }
