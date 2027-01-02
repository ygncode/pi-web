package remote

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
	"time"
)

// On Windows a file that somebody reads can be neither removed nor replaced, and a
// connected pi-web reads these every two seconds. Elsewhere this passes anyway.
func TestTheSwitchesCanBeChangedWhileTheyAreRead(t *testing.T) {
	path := filepath.Join(t.TempDir(), "remote.json")
	config := testConfig("https://example.com")
	for _, each := range []struct {
		name, file string
		change     func() error
	}{
		{"control off", controlOffPath(path), func() error { return allowControl(path, false) }},
		{"control on", controlOffPath(path), func() error { return allowControl(path, true) }},
		{"terminal off", terminalOffPath(path), func() error { return allowTerminal(path, false) }},
		{"terminal on", terminalOffPath(path), func() error { return allowTerminal(path, true) }},
		{"connect anew", path, func() error { return SaveConfig(path, config) }},
		{"disconnect", path, func() error { return RemoveConfig(path) }},
	} {
		t.Run(each.name, func(t *testing.T) {
			if err := os.WriteFile(each.file, []byte("x"), 0o600); err != nil {
				t.Fatal(err)
			}
			reader, err := os.Open(each.file)
			if err != nil {
				t.Fatal(err)
			}
			closed := make(chan struct{})
			time.AfterFunc(200*time.Millisecond, func() {
				reader.Close()
				close(closed)
			})
			err = each.change()
			<-closed
			if err != nil {
				t.Fatal(err)
			}
		})
	}
}

func TestAConnectionMadeMeanwhileIsNotRemoved(t *testing.T) {
	path := filepath.Join(t.TempDir(), "remote.json")
	if err := SaveConfig(path, testConfig("https://example.com")); err != nil {
		t.Fatal(err)
	}
	if err := removeConfigIf(path, func() bool { return false }); !errors.Is(err, errConfigChanged) {
		t.Fatalf("error = %v", err)
	}
	if _, err := LoadConfig(path); err != nil {
		t.Fatalf("the new connection is gone: %v", err)
	}
}
