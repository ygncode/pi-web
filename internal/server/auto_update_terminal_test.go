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

// A terminal that outlives pi-web counts too: a command may be running in it.
func TestAutoUpdateWaitsForEveryOpenTerminal(t *testing.T) {
	t.Setenv("SHELL", "/bin/sh")
	for name, isKept := range map[string]bool{"of pi-web": false, "of the keeper": true} {
		for when, isLate := range map[string]bool{"open before": false, "opened during the download": true} {
			t.Run(name+", "+when, func(t *testing.T) {
				box := newAutoUpdateBox(t)
				manager := terminal.NewManager(func() {})
				box.terminals = manager
				if isKept {
					// Short: the path of a socket has a limit.
					dir, err := os.MkdirTemp("", "k")
					if err != nil {
						t.Fatal(err)
					}
					t.Cleanup(func() { os.RemoveAll(dir) })
					path := filepath.Join(dir, "s")
					listener, err := net.Listen("unix", path)
					if err != nil {
						t.Fatal(err)
					}
					ctx, cancel := context.WithCancel(t.Context())
					ended := make(chan struct{})
					go func() {
						defer close(ended)
						terminal.NewKeeper(func() bool { return false }).Serve(ctx, listener)
					}()
					t.Cleanup(func() { cancel(); <-ended })
					manager.UseKeeper(&terminal.KeeperClient{Socket: path})
				}
				manager.SetOn(true, 0)
				if isKept {
					if err := manager.TakeBack(); err != nil {
						t.Fatal(err)
					}
				}
				t.Cleanup(manager.Close)
				open := func() {
					if _, err := manager.Start(t.Context(), "", t.TempDir(), 80, 24); err != nil {
						t.Error(err)
					}
				}
				box.switchOn(t)
				if isLate {
					box.onInstall = open
				} else {
					open()
				}
				box.look(t)
				if isLate != (len(box.asked()) == 1) || box.isRestarting() {
					t.Errorf("installs %v, restarting %v", box.asked(), box.isRestarting())
				}
			})
		}
	}
}
