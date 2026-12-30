// Package ownerlock tells whether another pi-web, and every pi it has started, has ended.
// Each pi-web holds a lock on a file of its own, which the system releases when the last
// process that holds it ends: no process id that could be used again, no time limit.
package ownerlock

import (
	"crypto/rand"
	"errors"
	"os"
	"path/filepath"
)

type Owner struct {
	ID   string
	dir  string
	file *os.File
}

func New(dir string) (*Owner, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	for {
		id := rand.Text()
		file, err := os.OpenFile(filepath.Join(dir, id), os.O_CREATE|os.O_EXCL|os.O_RDWR, 0o644)
		if err != nil {
			return nil, err
		}
		locked, err := tryLock(file)
		if err != nil {
			file.Close()
			return nil, err
		}
		if locked && isAt(file, filepath.Join(dir, id)) {
			return &Owner{ID: id, dir: dir, file: file}, nil
		}
		file.Close() // RemoveEnded of another pi-web came between
	}
}

func isAt(file *os.File, path string) bool {
	own, err := file.Stat()
	if err != nil {
		return false
	}
	there, err := os.Stat(path)
	return err == nil && os.SameFile(own, there)
}

// File is for the pis this pi-web starts, see HeldByChildren.
func (o *Owner) File() *os.File { return o.file }

func (o *Owner) Close() error { return o.file.Close() }

// HasEnded reports whether that owner has ended. isCertain is false when its pis may
// still run.
func (o *Owner) HasEnded(id string) (hasEnded, isCertain bool) {
	file, err := os.OpenFile(filepath.Join(o.dir, filepath.Base(id)), os.O_RDWR, 0)
	if errors.Is(err, os.ErrNotExist) {
		return true, false
	}
	if err != nil {
		return false, false
	}
	defer file.Close()
	locked, err := tryLock(file)
	return err == nil && locked, HeldByChildren
}

// RemoveEnded deletes the files of ended owners, except those to keep.
func (o *Owner) RemoveEnded(keep func(id string) bool) {
	entries, _ := os.ReadDir(o.dir)
	for _, entry := range entries {
		if entry.Name() == o.ID || keep(entry.Name()) {
			continue
		}
		path := filepath.Join(o.dir, entry.Name())
		file, err := os.OpenFile(path, os.O_RDWR, 0)
		if err != nil {
			continue
		}
		locked, err := tryLock(file)
		if err == nil && locked {
			_ = os.Remove(path)
		}
		file.Close()
		if err == nil && locked {
			_ = os.Remove(path) // Windows deletes no open file
		}
	}
}
