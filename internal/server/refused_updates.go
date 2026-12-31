package server

import (
	"context"
	"encoding/json"
	"errors"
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

// ErrUpdatePending: the new version is in place, but was not started.
var ErrUpdatePending = errors.New("the update waits for a restart")

// ErrUpdateBlocked: an earlier update is not finished, or left files that somebody has
// to look at. Nothing was changed.
var ErrUpdateBlocked = errors.New("an earlier update is in the way")

// SettledRelease is the one release that an automatic update may install. The zero value
// means the newest one.
type SettledRelease struct {
	Version string
	// Before: what the package needs must be on npm since then too. Those packages have
	// no proof of ours, and npm takes the newest that fit.
	Before time.Time
}

// ErrOtherRelease: npm offers another release by now than the one that may be installed.
// Nothing was changed.
var ErrOtherRelease = errors.New("npm has another release now")

// ErrUpdateTooSlow: downloading and checking the update reached downloadLimit.
var ErrUpdateTooSlow = errors.New("the download took longer than 5 minutes and was stopped. The version from before keeps running. Try again")

// downloadLimit is a variable for tests. The texts name it.
var downloadLimit = 5 * time.Minute

// WithDownloadLimit gives ctx a limit whose cause is ErrUpdateTooSlow, so that it can be
// told from an npm that something else ended.
func WithDownloadLimit(ctx context.Context) (context.Context, context.CancelFunc) {
	return context.WithTimeoutCause(ctx, downloadLimit, ErrUpdateTooSlow)
}

// ErrGoingBackFailed: an update failed, and not everything is as it was before.
var ErrGoingBackFailed = errors.New("going back failed too")

// RefuseUpdate adds a version that did not start. npm names versions without the
// "v" that programs have, so it does not count. A damaged list is begun anew.
func RefuseUpdate(path, version string, at time.Time) error {
	refused := refusedUpdates(path)
	refused[strings.TrimPrefix(version, "v")] = at.UTC()
	data, err := json.MarshalIndent(refused, "", "  ")
	if err != nil {
		return err
	}
	return writeFileWhole(path, data)
}

// writeFileWhole never leaves half a file. Only this user can read it.
func writeFileWhole(path string, data []byte) error {
	staged, err := os.CreateTemp(filepath.Dir(path), "."+filepath.Base(path)+"-*")
	if err != nil {
		return err
	}
	defer os.Remove(staged.Name())
	_, err = staged.Write(data)
	if err := errors.Join(err, staged.Sync(), staged.Close()); err != nil {
		return err
	}
	return os.Rename(staged.Name(), path)
}

func refusedUpdates(path string) map[string]time.Time {
	refused := map[string]time.Time{}
	data, err := os.ReadFile(path)
	// "null" is valid and leaves no map.
	if err != nil || json.Unmarshal(data, &refused) != nil || refused == nil {
		return map[string]time.Time{}
	}
	return refused
}

// wasRefusedSince is whether version did not start here at or after since.
func (s *Server) wasRefusedSince(version string, since time.Time) bool {
	at, found := refusedUpdates(RefusedUpdatesPath(s.agentDir))[strings.TrimPrefix(version, "v")]
	return found && !at.Before(since)
}
