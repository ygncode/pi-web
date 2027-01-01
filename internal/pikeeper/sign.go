package pikeeper

import (
	"encoding/json"
	"os"
	"path/filepath"
	"time"

	"pi-web/internal/agentdir"
)

// A sign is a file that says: this pi may still write to its session, and no pi-web has it
// that could be asked. The extension looks for it before a pi in a terminal writes to the
// same session (.pi/extensions/lib/kept-session.ts), and another pi-web does too. It counts
// only while the keeper writes it again and again, so one that is left behind holds nobody
// up. PID is for the pi itself, which must not stop for its own.
const (
	signFolder = "running"
	signEvery  = 3 * time.Second
	signCounts = 10 * time.Second
)

type sign struct {
	PID int `json:"pid"`
}

func signPath(webDir, session string) string {
	return filepath.Join(webDir, signFolder, filepath.Base(session))
}

func writeSign(webDir, session string, pid int) {
	path := signPath(webDir, session)
	text, _ := json.Marshal(sign{PID: pid})
	if os.MkdirAll(filepath.Dir(path), 0o700) != nil {
		return
	}
	// In one step: nobody may read half of it. If it fails, nobody is warned, as before.
	if os.WriteFile(path+".new", append(text, '\n'), 0o600) == nil {
		_ = os.Rename(path+".new", path)
	}
}

// RunsWithoutPiWeb reports whether a pi that no pi-web has may write to this session.
func RunsWithoutPiWeb(agentDir, sessionID string) bool {
	info, err := os.Stat(signPath(agentdir.WebDir(agentDir), sessionID))
	return err == nil && isFresh(info)
}

func isFresh(info os.FileInfo) bool { return time.Since(info.ModTime()).Abs() < signCounts }

// clearSigns deletes what a keeper that was killed has left.
func clearSigns(webDir string) {
	entries, _ := os.ReadDir(filepath.Join(webDir, signFolder))
	for _, entry := range entries {
		if info, err := entry.Info(); err == nil && !isFresh(info) {
			_ = os.Remove(filepath.Join(webDir, signFolder, entry.Name()))
		}
	}
}
