//go:build !windows

package app

import (
	"context"
	"errors"
	"net"
	"os"
	"path/filepath"
	"runtime"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/pikeeper"
)

// A keeper that is there and says nothing may hold pis.
func TestSessionsWaitForAKeeperThatDoesNotAnswer(t *testing.T) {
	again, giveUp := listAgain, listGiveUp
	listAgain, listGiveUp = 10*time.Millisecond, 300*time.Millisecond
	t.Cleanup(func() { listAgain, listGiveUp = again, giveUp })
	for _, recovers := range []bool{false, true} {
		socket := filepath.Join(t.TempDir(), "k")
		listener, err := net.Listen("unix", socket)
		if err != nil {
			t.Skip(err) // the path is too long here
		}
		var asked atomic.Int32
		go func() {
			for {
				conn, err := listener.Accept()
				if err != nil {
					return
				}
				_, _ = conn.Read(make([]byte, 1024))
				if asked.Add(1) > 3 && recovers {
					_, _ = conn.Write([]byte(`{"Pis":[{"ID":"a"}]}` + "\n"))
				}
				conn.Close()
			}
		}()
		held, released, taken := make(chan struct{}), make(chan struct{}), make(chan int, 1)
		takeOverPis(&pikeeper.Client{Socket: socket, Launch: func() error { return errors.New("no") }},
			func() func() { close(held); return func() { close(released) } },
			func(running []pikeeper.Pi) { taken <- len(running) })
		<-held
		<-released
		select {
		case n := <-taken:
			if !recovers || n != 1 {
				t.Errorf("recovers %v: took %d", recovers, n)
			}
		default:
			if recovers {
				t.Error("released before they were taken over")
			}
		}
		listener.Close()
	}

	taken := false
	takeOverPis(&pikeeper.Client{Socket: filepath.Join(t.TempDir(), "none")}, func() func() { t.Error("held without a keeper"); return func() {} },
		func(running []pikeeper.Pi) { taken = len(running) == 0 })
	if !taken {
		t.Error("without a keeper")
	}
}

// Whether a service runs pi-web decides only about starting a keeper.
func TestAKeeperThatIsThereIsAskedWhateverTheServiceManagerSays(t *testing.T) {
	if runtime.GOOS != "linux" {
		t.Skip("its stand-in is of systemd")
	}
	short, err := os.MkdirTemp("", "run")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(short) })
	t.Setenv("XDG_RUNTIME_DIR", short)
	bin := t.TempDir()
	t.Setenv("PATH", bin)
	for name, tc := range map[string]struct {
		script string
		want   error
	}{
		"it fails":        {"exit 1", pikeeper.ErrNotWanted},
		"started by hand": {"echo 1", pikeeper.ErrNotWanted},
		"it is slow":      {"exec /bin/sleep 5", context.DeadlineExceeded},
	} {
		if err := os.WriteFile(filepath.Join(bin, "systemctl"), []byte("#!/bin/sh\n"+tc.script+"\n"), 0o755); err != nil {
			t.Fatal(err)
		}
		keeper, err := keepPis(t.TempDir())
		if err != nil || keeper == nil {
			t.Fatalf("%s: %v, %v", name, keeper, err)
		}
		if err := keeper.Launch(); !errors.Is(err, tc.want) {
			t.Errorf("%s: started one: %v", name, err)
		}
		socket, err := keeper.FindSocket()
		if err != nil {
			t.Fatal(err)
		}
		listener, err := net.Listen("unix", socket)
		if err != nil {
			t.Fatal(err)
		}
		go func() {
			for {
				conn, err := listener.Accept()
				if err != nil {
					return
				}
				_, _ = conn.Read(make([]byte, 1024))
				_, _ = conn.Write([]byte(`{"Pis":[{"ID":"a"}]}` + "\n"))
				conn.Close()
			}
		}()
		if running, err := keeper.List(); err != nil || len(running) != 1 {
			t.Errorf("%s: %v, %v", name, running, err)
		}
		listener.Close()
	}
}
