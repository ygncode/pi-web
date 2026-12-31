//go:build !windows

package server

import (
	"context"
	"net"
	"os"
	"path/filepath"
	"testing"

	"pi-web/internal/terminal"
)

func TestKeptTerminalsFollowTheSettingAtTheStart(t *testing.T) {
	t.Setenv("SHELL", "/bin/sh")
	for _, value := range []string{"true", "false"} {
		dir, err := os.MkdirTemp("", "keeper") // t.TempDir can be too long for a socket
		if err != nil {
			t.Fatal(err)
		}
		socket := filepath.Join(dir, "s")
		listener, err := net.Listen("unix", socket)
		if err != nil {
			t.Fatal(err)
		}
		ctx, cancel := context.WithCancel(context.Background())
		ended := make(chan struct{})
		go func() { defer close(ended); terminal.NewKeeper(func() bool { return false }).Serve(ctx, listener) }()
		t.Cleanup(func() { cancel(); <-ended; os.RemoveAll(dir) })
		keeper := &terminal.KeeperClient{Socket: socket}

		before := terminal.NewManager(func() {})
		before.UseKeeper(keeper)
		before.SetOn(true)
		if err := before.TakeBack(); err != nil {
			t.Fatal(err)
		}
		if _, err := before.Start(t.Context(), "", t.TempDir(), 80, 24); err != nil {
			t.Fatal(err)
		}
		before.Close()

		s, _ := startPiWeb(t, "", nil)
		s.terminals = terminal.NewManager(func() {})
		if err := s.storeSetting(settingTerminalEnabled, value); err != nil {
			t.Fatal(err)
		}
		if err := s.UseTerminalKeeper(keeper); err != nil {
			t.Fatal(err)
		}

		s.terminals.SetOn(true)
		if got := len(s.terminals.List("")); (got == 1) != (value == "true") {
			t.Errorf("with the setting %s there are %d terminals", value, got)
		}
	}
}
