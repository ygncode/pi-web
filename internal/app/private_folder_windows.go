package app

import "errors"

// isPrivateFolder is for the keeper, which there is none of on Windows.
func isPrivateFolder(string) error { return errors.New("not on Windows") }
