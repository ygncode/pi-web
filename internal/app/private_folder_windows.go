package app

import (
	"errors"
	"os"
)

// isPrivateFolder is for the keeper, which there is none of on Windows.
func isPrivateFolder(string) error { return errors.New("not on Windows") }

func isOwnFolder(string, os.FileMode) error { return errors.New("not on Windows") }
