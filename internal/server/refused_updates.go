package server

import (
	"encoding/json"
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"time"

	"pi-web/internal/agentdir"
)

// RefusedUpdatesPath is the list of versions that did not start here. It is a file
// of its own, because the record of an update is replaced by the next one, and the
// watcher writes it while no pi-web runs.
func RefusedUpdatesPath(agentDir string) string {
	return filepath.Join(agentdir.WebDir(agentDir), "update-refused.json")
}

// RefuseUpdate adds a version that did not start. npm names versions without the
// "v" that programs have, so it does not count.
func RefuseUpdate(path, version string, at time.Time) error {
	refused, err := refusedUpdates(path)
	if err != nil {
		return err
	}
	refused[strings.TrimPrefix(version, "v")] = at.UTC()
	data, err := json.MarshalIndent(refused, "", "  ")
	if err != nil {
		return err
	}
	staged := path + ".new"
	if err := os.WriteFile(staged, data, 0o600); err != nil {
		return err
	}
	return os.Rename(staged, path)
}

func refusedUpdates(path string) (map[string]time.Time, error) {
	refused := map[string]time.Time{}
	data, err := os.ReadFile(path)
	if errors.Is(err, fs.ErrNotExist) {
		return refused, nil
	}
	if err != nil {
		return nil, err
	}
	return refused, json.Unmarshal(data, &refused)
}

// wasRefusedSince is whether version did not start here at or after since.
func (s *Server) wasRefusedSince(version string, since time.Time) bool {
	refused, err := refusedUpdates(RefusedUpdatesPath(s.agentDir))
	at, found := refused[strings.TrimPrefix(version, "v")]
	return err == nil && found && !at.Before(since)
}
