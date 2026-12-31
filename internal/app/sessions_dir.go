package app

import (
	"fmt"
	"os"
	"path/filepath"
)

// prepareSessionsDir returns the folder with pi's sessions. pi makes it with the first
// message, so it can be missing on a new computer: then it is made here, with the rights
// that pi gives it.
//
// setting is PI_CODING_AGENT_DIR, or empty. A folder that the user named has to be there:
// making it would hide a typing error behind an empty list of sessions.
func prepareSessionsDir(agentDir, setting string) (string, error) {
	sessionsDir := filepath.Join(agentDir, "sessions")
	if setting != "" {
		if info, err := os.Stat(agentDir); err != nil || !info.IsDir() {
			return "", fmt.Errorf("PI_CODING_AGENT_DIR is %s, which is not a folder that pi-web can use. "+
				"If the setting is right, start pi once with it, or make the folder. Otherwise correct the setting", setting)
		}
	} else {
		home := filepath.Dir(filepath.Dir(agentDir))
		if info, err := os.Stat(home); err != nil || !info.IsDir() || !filepath.IsAbs(home) {
			return "", fmt.Errorf("the home folder of this user was not found, so there is no place for %s", sessionsDir)
		}
		if err := os.MkdirAll(agentDir, 0o700); err != nil {
			return "", cannotMake(sessionsDir, err)
		}
	}
	if err := os.MkdirAll(sessionsDir, 0o777); err != nil { // less the umask, as in pi
		return "", cannotMake(sessionsDir, err)
	}
	return sessionsDir, nil
}

func cannotMake(sessionsDir string, err error) error {
	return fmt.Errorf("the folder for pi's sessions, %s, is missing and cannot be made: %w", sessionsDir, err)
}
