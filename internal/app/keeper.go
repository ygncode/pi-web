package app

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/server"
	"pi-web/internal/terminal"
)

// `pi-web keep SOCKET` is a keeper, see internal/terminal/keeper.go. systemd ends every
// process of a service with it, so the keeper is a unit of its own.

const (
	keepCommand      = "keep"
	keeperUnitPrefix = "pi-web-keeper-"
	keeperStartLimit = 5 * time.Second
	// maxSocketPath is what the systems allow, 104 on macOS.
	maxSocketPath = 100
)

func keeperSocket(agentDir string) string {
	return filepath.Join(agentdir.WebDir(agentDir), "keeper", fmt.Sprintf("%d.sock", terminal.KeeperProtocol))
}

// keepTerminals lets terminals survive a restart where a service runs pi-web. A problem
// here never keeps pi-web from starting: terminals then end with it, as without a keeper.
func keepTerminals(srv *server.Server, agentDir string) error {
	if runtime.GOOS != "linux" {
		return nil
	}
	if isService, err := runsAsService(); err != nil || !isService {
		return err
	}
	socket := keeperSocket(agentDir)
	if len(socket) > maxSocketPath {
		return fmt.Errorf("the path %s is too long for a socket", socket)
	}
	if err := os.MkdirAll(filepath.Dir(socket), 0o700); err != nil {
		return err
	}
	// Whoever reaches the socket has a shell. The folder can be older than this.
	if err := os.Chmod(filepath.Dir(socket), 0o700); err != nil {
		return err
	}
	return srv.UseTerminalKeeper(&terminal.KeeperClient{
		Socket: socket,
		Launch: func() error { return launchKeeper(startedFrom, socket) },
	})
}

// launchKeeper runs program under a name of its own: the installer ends every process
// that has the path of pi-web in its command.
func launchKeeper(program, socket string) error {
	own := filepath.Join(filepath.Dir(socket), "pi-web-keeper-"+rand.Text())
	if err := os.Link(program, own); err != nil {
		if err := copyProgram(program, own); err != nil {
			return err
		}
	}
	defer os.Remove(own) // the keeper has it open by then
	ctx, cancel := context.WithTimeout(context.Background(), keeperStartLimit)
	defer cancel()
	unit := keeperUnitPrefix + strings.ToLower(rand.Text()[:8])
	cmd := exec.CommandContext(ctx, "systemd-run", "--user", "--collect", "--quiet", "--unit="+unit,
		"--description=Terminals of pi-web that go on while it restarts", "--property=Type=exec", own, keepCommand, socket)
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("systemd-run: %w: %s", err, strings.TrimSpace(string(out)))
	}
	return waitUntil(ctx, keeperStartLimit, func() bool {
		conn, err := net.Dial("unix", socket)
		if err == nil {
			conn.Close()
		}
		return err == nil
	})
}

func copyProgram(from, to string) error {
	source, err := os.Open(from)
	if err != nil {
		return err
	}
	defer source.Close()
	target, err := os.OpenFile(to, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o700)
	if err != nil {
		return err
	}
	_, err = io.Copy(target, source)
	return errors.Join(err, target.Close())
}

func runKeeper(args []string) int {
	if len(args) != 1 || !filepath.IsAbs(args[0]) || filepath.Ext(args[0]) != ".sock" {
		fmt.Fprintln(os.Stderr, "keep is for pi-web itself")
		return 2
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	listener, release, err := listenAlone(args[0])
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	defer release()
	terminal.NewKeeper().Serve(ctx, listener)
	return 0
}

// listenAlone takes the socket if no other keeper has it. One that just ends may hold it
// for a moment. The lock tells, because the file stays after a crash.
func listenAlone(socket string) (listener net.Listener, release func(), err error) {
	lock, err := os.OpenFile(socket+".lock", os.O_CREATE|os.O_RDWR, 0o600)
	if err != nil {
		return nil, nil, err
	}
	for deadline := time.Now().Add(keeperStartLimit / 2); lockStateFile(lock) != nil; time.Sleep(20 * time.Millisecond) {
		if time.Now().After(deadline) {
			lock.Close()
			return nil, nil, fmt.Errorf("another keeper has %s", socket)
		}
	}
	if err := os.Remove(socket); err != nil && !errors.Is(err, os.ErrNotExist) {
		lock.Close()
		return nil, nil, err
	}
	listener, err = net.Listen("unix", socket)
	if err == nil {
		err = os.Chmod(socket, 0o600)
	}
	if err != nil {
		lock.Close()
		return nil, nil, err
	}
	return listener, func() { lock.Close() }, nil
}
