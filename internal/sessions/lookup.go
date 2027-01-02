package sessions

import (
	"errors"
	"os"
	"path/filepath"
	"slices"
	"strings"
)

type ResolvedSession struct {
	Session Session
	Path    string
}

var ErrSessionNotFound = errors.New("session not found")
var ErrInvalidSessionID = errors.New("invalid session id")

func ResolveByID(sessionsDir, id string) (ResolvedSession, error) {
	if id == "" || filepath.Base(id) != id || filepath.Ext(id) != ".jsonl" {
		return ResolvedSession{}, ErrInvalidSessionID
	}
	path, err := findPathByFilename(sessionsDir, id)
	if err != nil {
		return ResolvedSession{}, err
	}
	sess, err := ParseFile(path, filepath.Base(filepath.Dir(path)), id)
	if err != nil {
		return ResolvedSession{}, err
	}
	return ResolvedSession{Session: sess, Path: path}, nil
}

func findPathByFilename(sessionsDir, id string) (string, error) {
	entries, err := os.ReadDir(sessionsDir)
	if err != nil {
		return "", err
	}
	for _, e := range entries {
		if !e.IsDir() {
			continue
		}
		subDir := filepath.Join(sessionsDir, e.Name())
		subs, err := os.ReadDir(subDir)
		if err != nil {
			continue
		}
		for _, f := range subs {
			if !f.IsDir() && f.Name() == id && strings.HasSuffix(f.Name(), ".jsonl") {
				return filepath.Join(subDir, f.Name()), nil
			}
		}
	}
	return "", ErrSessionNotFound
}

// Exists is for who must not take a session for gone that only cannot be found now: an
// error says that a folder could not be read, and the session may be in it.
func Exists(sessionsDir, id string) (bool, error) {
	folders, err := os.ReadDir(sessionsDir)
	if errors.Is(err, os.ErrNotExist) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	var unread error
	for _, folder := range folders {
		if !folder.IsDir() {
			continue
		}
		files, err := os.ReadDir(filepath.Join(sessionsDir, folder.Name()))
		if err != nil && !errors.Is(err, os.ErrNotExist) {
			unread = err
		}
		if slices.ContainsFunc(files, func(file os.DirEntry) bool { return file.Name() == id }) {
			return true, nil
		}
	}
	return false, unread
}
