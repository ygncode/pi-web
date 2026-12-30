//go:build !windows

package app

import (
	"os"
	"syscall"
)

// inodeOf is 0 when there is nothing. It is that of a link itself.
func inodeOf(path string) uint64 {
	info, err := os.Lstat(path)
	if err != nil {
		return 0
	}
	stat, ok := info.Sys().(*syscall.Stat_t)
	if !ok {
		return 0
	}
	return uint64(stat.Ino)
}

// syncFolder waits until the names in a folder are on disk.
func syncFolder(path string) error {
	folder, err := os.Open(path)
	if err != nil {
		return err
	}
	defer folder.Close()
	return folder.Sync()
}

// startAgain replaces this process with the program that is installed now.
func startAgain(program string) error { return syscall.Exec(program, os.Args, os.Environ()) }
