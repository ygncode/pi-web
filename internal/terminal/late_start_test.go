//go:build !windows

package terminal

import (
	"context"
	"errors"
	"testing"
)

// Request handlers can still be running when another account gets the next line.
func TestAStartOfAnEarlierLineLeavesNoShell(t *testing.T) {
	keeper, _ := startKeeper(t, nil)
	m := piWeb(t, keeper)
	m.AllowWebsite(true)
	line, lineEnds := context.WithCancel(t.Context())
	lineEnds()
	m.AllowWebsite(false)
	m.AllowWebsite(true)

	dir := t.TempDir()
	if _, err := m.Start(line, "one", dir, 80, 24); !errors.Is(err, ErrOff) {
		t.Errorf("start from the earlier line: %v", err)
	}
	if list := m.List("somebody else"); len(list) != 0 {
		t.Errorf("somebody else sees %v", list)
	}

	// This computer's own page may leave during the start.
	if _, err := m.Start(line, "", dir, 80, 24); err != nil {
		t.Error(err)
	}
}
