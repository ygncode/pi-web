//go:build !windows

package server

import (
	"context"
	"net"
	"os"
	"path/filepath"
	"testing"
	"time"

	"pi-web/internal/terminal"
)

func TestTerminalOffSurvivesRestartBeforeKeeperReconciliation(t *testing.T) {
	t.Setenv("SHELL", "/bin/sh")
	for _, toggledOff := range []bool{false, true} {
		name := "normal restart"
		if toggledOff {
			name = "off and on without reaching the keeper"
		}
		t.Run(name, func(t *testing.T) {
			dir, err := os.MkdirTemp("", "keeper")
			if err != nil {
				t.Fatal(err)
			}
			t.Cleanup(func() { os.RemoveAll(dir) })
			socket := filepath.Join(dir, "s")
			listener, err := net.Listen("unix", socket)
			if err != nil {
				t.Fatal(err)
			}
			ctx, cancel := context.WithCancel(t.Context())
			ended := make(chan struct{})
			go func() { defer close(ended); terminal.NewKeeper(func() bool { return false }).Serve(ctx, listener) }()
			t.Cleanup(func() { cancel(); <-ended })
			keeper := &terminal.KeeperClient{Socket: socket}
			db := newSettingsTestDB(t)
			server := &Server{db: db}
			save := func(value string) {
				t.Helper()
				if err := server.storeSetting(settingTerminalEnabled, value); err != nil {
					t.Fatal(err)
				}
			}
			open := func() *terminal.Manager {
				t.Helper()
				s := &Server{db: db, terminals: terminal.NewManager(func() {})}
				t.Cleanup(s.terminals.Close)
				if err := s.UseTerminalKeeper(keeper); err != nil {
					t.Fatal(err)
				}
				s.terminals.WebsiteConnects("here")
				return s.terminals
			}

			// Start at a nonzero revision, so the normal restart also checks that the
			// keeper preserves the revision of a shell started after a previous off.
			save("false")
			save("true")
			before := open()
			before.ConfirmWebsite(nil, true)
			before.AllowWebsite(true)
			before.NoteWebsiteSignIn("one", time.Now().Add(time.Hour))
			websiteShell, err := before.Start(t.Context(), "one", t.TempDir(), 80, 24)
			if err != nil {
				t.Fatal(err)
			}
			localShell, err := before.Start(t.Context(), "", t.TempDir(), 80, 24)
			if err != nil {
				t.Fatal(err)
			}
			before.Close()

			if toggledOff {
				// A second pi-web can save these settings without talking to the
				// keeper at all. The next manager sees only the final "on" and the
				// persisted revocation, never the old manager's in-memory state.
				save("false")
				save("true")
			}
			after := open()
			if named := after.Owners(); (len(named) != 0) != !toggledOff {
				t.Errorf("hello names %v", named)
			}
			after.ConfirmWebsite([]string{"one"}, true)
			after.AllowWebsite(true)
			list := after.List("one")
			localList := after.List("")
			if toggledOff {
				if len(localList) != 0 || len(list) != 0 {
					t.Fatalf("restored a terminal ended by off: local %v, website %v", localList, list)
				}
			} else if len(list) != 1 || list[0].ID != websiteShell.ID || len(localList) != 2 || localList[1].ID != localShell.ID {
				t.Fatalf("did not restore the untouched terminals: local %v, website %v", localList, list)
			}
		})
	}
}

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
		before.SetOn(true, 0)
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

		s.terminals.SetOn(true, 0)
		if got := len(s.terminals.List("")); (got == 1) != (value == "true") {
			t.Errorf("with the setting %s there are %d terminals", value, got)
		}
	}
}
