package server

import (
	"bytes"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

// The default model lives in <agentDir>/settings.json, which belongs to pi and
// to the user. pi guards it with the proper-lockfile npm package: whoever
// creates the directory "settings.json.lock" holds the lock, and one older than
// piLockStale was left behind by a crash.
const (
	piLockStale = 10 * time.Second
	piLockWait  = 2 * time.Second
	piLockRetry = 20 * time.Millisecond
)

var (
	errPiSettingsInvalid = errors.New("not valid JSON")
	errPiSettingsBusy    = errors.New("pi is using its settings file; try again")
)

var thinkingLevels = map[string]bool{
	"off": true, "minimal": true, "low": true, "medium": true, "high": true, "xhigh": true, "max": true,
}

type defaultModel struct {
	Provider      string `json:"provider"`
	ModelID       string `json:"modelId"`
	ThinkingLevel string `json:"thinkingLevel"`
}

// defaultModelInput has nil for what the request leaves unchanged.
type defaultModelInput struct {
	Provider      *string `json:"provider"`
	ModelID       *string `json:"modelId"`
	ThinkingLevel *string `json:"thinkingLevel"`
}

func (in defaultModelInput) validate() error {
	for _, value := range []*string{in.Provider, in.ModelID, in.ThinkingLevel} {
		if value != nil {
			*value = strings.TrimSpace(*value)
		}
	}
	if (in.Provider == nil) != (in.ModelID == nil) ||
		in.Provider != nil && (*in.Provider == "") != (*in.ModelID == "") {
		return errors.New("provider and modelId must be set together")
	}
	if in.ThinkingLevel != nil && *in.ThinkingLevel != "" && !thinkingLevels[*in.ThinkingLevel] {
		return errors.New("thinkingLevel must be one of off, minimal, low, medium, high, xhigh, max")
	}
	return nil
}

func (in defaultModelInput) apply(settings *orderedJSON) (changed bool) {
	for _, field := range []struct {
		key   string
		value *string
	}{
		{"defaultProvider", in.Provider},
		{"defaultModel", in.ModelID},
		{"defaultThinkingLevel", in.ThinkingLevel},
	} {
		if field.value != nil {
			setOrDelete(settings, field.key, *field.value, *field.value != "")
			changed = true
		}
	}
	return changed
}

func (s *Server) handleGetDefaultModel(w http.ResponseWriter, _ *http.Request) {
	s.respondDefaultModel(w, defaultModelInput{})
}

func (s *Server) handleSaveDefaultModel(w http.ResponseWriter, r *http.Request) {
	var input defaultModelInput
	if !decodeJSONBody(w, r, &input) {
		return
	}
	if err := input.validate(); err != nil {
		writeJSONError(w, http.StatusBadRequest, err.Error())
		return
	}
	s.respondDefaultModel(w, input)
}

func (s *Server) respondDefaultModel(w http.ResponseWriter, input defaultModelInput) {
	saved, err := updateDefaultModel(filepath.Join(s.agentDir, "settings.json"), input)
	switch {
	case errors.Is(err, errPiSettingsInvalid):
		writeJSONError(w, http.StatusConflict, err.Error())
	case errors.Is(err, errPiSettingsBusy):
		writeJSONError(w, http.StatusServiceUnavailable, err.Error())
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, err.Error())
	default:
		writeJSON(w, 0, saved)
	}
}

// updateDefaultModel applies input, if it changes anything, and returns what
// the file then holds. Reading takes the lock too, because pi rewrites the file
// in place and a reader could see half of it.
func updateDefaultModel(path string, input defaultModelInput) (defaultModel, error) {
	unlock, err := lockPiFile(path)
	if err != nil {
		return defaultModel{}, err
	}
	defer unlock()

	settings := newOrderedJSON()
	data, err := os.ReadFile(path)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return defaultModel{}, err
	}
	// Like pi, treat an empty file as one without settings.
	if len(data) > 0 {
		settings, err = parseOrderedJSON(bytes.TrimPrefix(data, []byte("\xef\xbb\xbf")))
		if err != nil {
			return defaultModel{}, fmt.Errorf("%s is %w: %v", path, errPiSettingsInvalid, err)
		}
	}
	if input.apply(settings) {
		if err := settings.writeFile(path); err != nil {
			return defaultModel{}, err
		}
	}
	return defaultModel{
		Provider:      settings.str("defaultProvider"),
		ModelID:       settings.str("defaultModel"),
		ThinkingLevel: settings.str("defaultThinkingLevel"),
	}, nil
}

func lockPiFile(path string) (unlock func(), err error) {
	lock := path + ".lock"
	for deadline := time.Now().Add(piLockWait); ; time.Sleep(piLockRetry) {
		err := os.Mkdir(lock, 0755)
		if err == nil {
			return func() { removePiLock(lock) }, nil
		}
		// Windows denies access to a directory that is still being deleted.
		deleting := runtime.GOOS == "windows" && errors.Is(err, os.ErrPermission)
		if !deleting && !errors.Is(err, os.ErrExist) {
			return nil, err
		}
		if info, err := os.Stat(lock); err == nil && time.Since(info.ModTime()) > piLockStale {
			_ = os.Remove(lock)
		}
		if time.Now().After(deadline) {
			return nil, errPiSettingsBusy
		}
	}
}

// removePiLock tries again when the delete fails: on Windows another program,
// such as a virus scanner, can hold the directory open for a moment. A lock left
// behind would block pi and pi-web until it is stale.
func removePiLock(lock string) {
	for deadline := time.Now().Add(piLockWait); ; time.Sleep(piLockRetry) {
		err := os.Remove(lock)
		if err == nil || errors.Is(err, os.ErrNotExist) {
			return
		}
		if time.Now().After(deadline) {
			fmt.Fprintf(os.Stderr, "could not release pi's settings lock: %v\n", err)
			return
		}
	}
}
