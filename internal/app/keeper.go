package app

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"syscall"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/pikeeper"
	"pi-web/internal/server"
	"pi-web/internal/terminal"
)

// `pi-web keep SOCKET AGENT-FOLDER` is a keeper: of terminals, see
// internal/terminal/keeper.go, or of pis, see internal/pikeeper. The name of the socket says
// which. They are two, so that a fault in one does not end what the other holds. systemd
// ends every process of a service with it, so the keeper is a unit of its own. launchd ends
// only the process group of a service, so there it is a process with a session of its own.
// The folder is there for whoever has to find it: /pi-web stop and uninstall.sh.

const (
	keepCommand      = "keep"
	keeperUnitPrefix = "pi-web-keeper-"
	keeperStartLimit = 5 * time.Second
	// maxSocketPath is what the systems allow, 104 on macOS.
	maxSocketPath = 100
	// pisSocketMark is in the name of the socket of the keeper that holds pis.
	pisSocketMark = "-pi-"
)

// keeperSocket is in the folder that the system makes for this user's running programs.
// Whoever reaches the socket has a shell, so it must not be in the agent folder: people
// share that with containers, and a shared folder brings its sockets along, also a
// read-only one. There is no other place to fall back to.
func keeperSocket(goos, agentDir, name string) (string, error) {
	runtimeDir, err := runtimeFolder(goos)
	if err != nil {
		return "", err
	}
	for folder, inside := range map[string]string{agentDir: runtimeDir, runtimeDir: agentDir} {
		if rel, err := filepath.Rel(folder, inside); err == nil && !strings.HasPrefix(rel, "..") {
			return "", fmt.Errorf("%s and %s are not apart", agentDir, runtimeDir)
		}
	}
	folder := filepath.Join(runtimeDir, "pi-web-keeper")
	if err := os.Mkdir(folder, 0o700); err != nil && !errors.Is(err, fs.ErrExist) {
		return "", err
	}
	if err := isPrivateFolder(folder); err != nil {
		return "", err
	}
	sum := sha256.Sum256([]byte(agentDir))
	socket := filepath.Join(folder, fmt.Sprintf("%x%s.sock", sum[:8], name))
	if len(socket) > maxSocketPath {
		return "", fmt.Errorf("the path %s is too long for a socket", socket)
	}
	return socket, nil
}

// errFolderUnknown: the system did not say where the sockets are. A keeper may run there.
var errFolderUnknown = errors.New("the folder of the keepers is not known")

// socketFinder asks again until the folder is known. Until then its error is none of a
// keeper that is not there, so that nobody starts a second pi for a session. A folder that
// is refused has no keeper: that looks like a failed dial. err is of one refused at once.
func socketFinder(goos, agentDir, name string) (find func() (string, error), err error) {
	socket, err := keeperSocket(goos, agentDir, name)
	if err != nil && !errors.Is(err, errFolderUnknown) {
		return nil, err
	}
	var mu sync.Mutex
	return func() (string, error) {
		mu.Lock()
		defer mu.Unlock()
		if socket != "" {
			return socket, nil
		}
		found, err := keeperSocket(goos, agentDir, name)
		if err != nil && !errors.Is(err, errFolderUnknown) {
			err = &net.OpError{Op: "dial", Net: "unix", Err: err}
		}
		socket = found
		return found, err
	}, nil
}

// getconf is replaced in tests. Its full path: the env file can have any PATH.
var getconf = "/usr/bin/getconf"

func runtimeFolder(goos string) (string, error) {
	if goos == "darwin" {
		// Not $TMPDIR: macOS deletes there what is older than 3 days. This one is asked for,
		// because every pi-web has to find the same. Others can look into it, but not write.
		ctx, cancel := context.WithTimeout(context.Background(), serviceQueryTimeout)
		defer cancel()
		out, err := exec.CommandContext(ctx, getconf, "DARWIN_USER_DIR").Output()
		if err != nil {
			return "", fmt.Errorf("%w: getconf DARWIN_USER_DIR: %w", errFolderUnknown, errors.Join(err, ctx.Err()))
		}
		folder := filepath.Clean(strings.TrimSpace(string(out)))
		if !filepath.IsAbs(folder) {
			return "", fmt.Errorf("macOS names no folder for this user (DARWIN_USER_DIR): %q", folder)
		}
		return folder, isOwnFolder(folder, 0o022)
	}
	folder := os.Getenv("XDG_RUNTIME_DIR")
	if !filepath.IsAbs(folder) {
		return "", errors.New("this system has no folder for a user's running programs (XDG_RUNTIME_DIR)")
	}
	return folder, isPrivateFolder(folder)
}

func canKeep(goos string) bool { return goos == "linux" || goos == "darwin" }

// keepTerminals lets terminals survive a restart where a service runs pi-web. A problem
// here never keeps pi-web from starting: terminals then end with it, as without a keeper.
func keepTerminals(srv *server.Server, agentDir string) error {
	if !canKeep(runtime.GOOS) {
		return nil
	}
	if isService, err := runsAsService(); err != nil || !isService {
		return err
	}
	find, err := socketFinder(runtime.GOOS, agentDir, fmt.Sprintf("-%d", terminal.KeeperProtocol))
	if err != nil {
		return err
	}
	return srv.UseTerminalKeeper(&terminal.KeeperClient{
		FindSocket: find,
		Launch:     func() error { return launchKeeper(startedFrom, find, agentDir, "Terminals") },
		MayKeep:    func(dir string) bool { return mayKeepIn(runtime.GOOS, dir) },
	})
}

// keepPis is the same for the sessions that run. It returns nil where no keeper can be.
// Whether a service runs pi-web counts only for starting one: a keeper that is there has
// pis of an earlier pi-web, also when this one was started by hand or the service manager
// does not answer now.
func keepPis(agentDir string) (*pikeeper.Client, error) {
	if !canKeep(runtime.GOOS) {
		return nil, nil
	}
	find, err := socketFinder(runtime.GOOS, agentDir, fmt.Sprintf("%s%d", pisSocketMark, pikeeper.Protocol))
	if err != nil {
		return nil, err
	}
	return &pikeeper.Client{
		FindSocket: find,
		Launch: func() error {
			isService, err := runsAsService()
			if err != nil {
				return fmt.Errorf("the service manager does not answer: %w", err)
			}
			if !isService {
				return pikeeper.ErrNotWanted
			}
			return launchKeeper(startedFrom, find, agentDir, "Running sessions")
		},
		// pi also works in the agent folder, which can be a link.
		MayKeep: func(dir string) bool { return mayKeepIn(runtime.GOOS, dir, agentDir) },
		Stays:   true,
	}, nil
}

// launchKeeper runs program under a name of its own: the installer ends every process
// that has the path of pi-web in its command.
func launchKeeper(program string, find func() (string, error), agentDir, what string) error {
	socket, err := find()
	if err != nil {
		return err
	}
	own := filepath.Join(agentdir.WebDir(agentDir), "pi-web-keeper-"+rand.Text())
	if err := os.Link(program, own); err != nil {
		if err := copyProgram(program, own); err != nil {
			return err
		}
	}
	defer os.Remove(own) // the keeper has it open by then
	ctx, cancel := context.WithTimeout(context.Background(), keeperStartLimit)
	defer cancel()
	if runtime.GOOS == "darwin" {
		if err := startDetached(own, socket, agentDir); err != nil {
			return err
		}
		return waitForKeeper(ctx, socket)
	}
	unit := keeperUnitPrefix + strings.ToLower(rand.Text()[:8])
	cmd := exec.CommandContext(ctx, "systemd-run", "--user", "--collect", "--quiet", "--unit="+unit,
		"--description="+what+" of pi-web that go on while it restarts", "--property=Type=exec",
		// One program that takes all memory must not end the other terminals.
		"--property=OOMPolicy=continue", own, keepCommand, socket, agentDir)
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("systemd-run: %w: %s", err, strings.TrimSpace(string(out)))
	}
	return waitForKeeper(ctx, socket)
}

// startDetached: the keeper gets none of pi-web's own variables, such as its token.
// What a shell or pi needs comes with the request for it.
func startDetached(program, socket, agentDir string) error {
	cmd := exec.Command(program, keepCommand, socket, agentDir)
	cmd.Dir, cmd.Stderr, cmd.Env = "/", os.Stderr, []string{}
	for _, name := range []string{"HOME", "USER", "LOGNAME", "SHELL", "PATH", "TMPDIR"} {
		if value, isSet := os.LookupEnv(name); isSet {
			cmd.Env = append(cmd.Env, name+"="+value)
		}
	}
	detachSession(cmd)
	if err := cmd.Start(); err != nil {
		return err
	}
	go func() { _ = cmd.Wait() }() // else it stays as a zombie when it ends
	return nil
}

func waitForKeeper(ctx context.Context, socket string) error {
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
	if len(args) != 2 || !filepath.IsAbs(args[0]) || filepath.Ext(args[0]) != ".sock" {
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
	hasJobs := func() bool { return false }
	if runtime.GOOS == "linux" {
		hasJobs = func() bool { return hasOthersInUnit("/proc/self/cgroup", "/sys/fs/cgroup") }
	}
	if strings.Contains(filepath.Base(args[0]), pisSocketMark) {
		servePis(ctx, listener, args[1], hasJobs)
	} else {
		terminal.NewKeeper(hasJobs).Serve(ctx, listener)
	}
	return 0
}

// hasOthersInUnit is whether the systemd unit of this process has other ones, such as a
// job that a shell started with nohup. They end with the unit. If it cannot be told, they
// may be there.
func hasOthersInUnit(cgroupFile, root string) bool {
	own, err := os.ReadFile(cgroupFile)
	if err != nil {
		return true
	}
	for line := range strings.Lines(string(own)) {
		if path, isUnified := strings.CutPrefix(strings.TrimSpace(line), "0::"); isUnified {
			processes, err := os.ReadFile(filepath.Join(root, path, "cgroup.procs"))
			return err != nil || len(strings.Fields(string(processes))) > 1
		}
	}
	return true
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
