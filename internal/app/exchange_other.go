//go:build !linux && !darwin

package app

import "errors"

func exchangePaths(string, string) error { return errors.ErrUnsupported }
