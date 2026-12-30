package server

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"slices"
	"strings"
)

// PiPackageSource returns the entry of an npm package in pi's settings, such as
// "npm:@ygncode/pi-web@beta", or "" when pi does not have the package.
func PiPackageSource(settingsPath, name string) (string, error) {
	return changePiPackage(settingsPath, name, nil)
}

// SetPiPackageSource changes that entry as `pi install` does, and keeps what
// else the user set for the package. It adds a missing one; "" removes it.
func SetPiPackageSource(settingsPath, name, source string) error {
	_, err := changePiPackage(settingsPath, name, &source)
	return err
}

func changePiPackage(path, name string, source *string) (previous string, err error) {
	unlock, err := lockPiFile(path)
	if err != nil {
		return "", err
	}
	defer unlock()

	settings := newOrderedJSON()
	data, err := os.ReadFile(path)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return "", err
	}
	if len(data) > 0 {
		if settings, err = parseOrderedJSON(bytes.TrimPrefix(data, []byte("\xef\xbb\xbf"))); err != nil {
			return "", fmt.Errorf("%s is %w: %v", path, errPiSettingsInvalid, err)
		}
	}
	var entries []json.RawMessage
	if raw, ok := settings.values["packages"]; ok {
		if err := json.Unmarshal(raw, &entries); err != nil {
			return "", fmt.Errorf("packages in %s is not a list: %w", path, err)
		}
	}
	at := slices.IndexFunc(entries, func(entry json.RawMessage) bool {
		previous = piPackageEntrySource(entry)
		return previous == "npm:"+name || strings.HasPrefix(previous, "npm:"+name+"@")
	})
	if at < 0 {
		previous = ""
	}
	if source == nil || *source == previous {
		return previous, nil
	}
	switch {
	case *source == "":
		entries = slices.Delete(entries, at, at+1)
	case at < 0:
		entries = append(entries, marshalJSONNoEscape(*source))
	default:
		if entry, err := parseOrderedJSON(entries[at]); err == nil {
			entry.setValue("source", *source)
			entries[at] = entry.encode()
		} else {
			entries[at] = marshalJSONNoEscape(*source)
		}
	}
	settings.setValue("packages", entries)
	return previous, settings.writeFile(path)
}

// piPackageEntrySource: an entry is a source, or an object that has one.
func piPackageEntrySource(entry json.RawMessage) string {
	var source string
	if json.Unmarshal(entry, &source) == nil {
		return source
	}
	var object struct {
		Source string `json:"source"`
	}
	_ = json.Unmarshal(entry, &object)
	return object.Source
}
