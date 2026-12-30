package app

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/server"
)

// The watcher restarts pi-web into a new version and goes back to the old one when
// the new one does not answer. It is the old program, as a process of its own, and
// runs before anything is exchanged. pi-web talks to it with files in the recovery
// folder.

const (
	watchCommand = "update-watch"
	// watchUnit is one fixed name, so that only one watcher runs.
	watchUnit    = "pi-web-update-watch"
	watchingName = "watching" // locked by the watcher while it runs
	planName     = "watch.json"
	restartName  = "restart" // pi-web asks for the restart
	cancelName   = "cancel"  // pi-web went back by itself

	watcherStartLimit = 10 * time.Second
	watcherLockWait   = 2 * time.Second
	prepareLimit      = 5 * time.Minute
)

type watchPlan struct {
	GOOS      string
	Service   string
	PID       int // of the pi-web that is replaced
	StatePath string
	Refused   string // where versions that failed are noted
}

// installWatched installs an update and restarts into it, watched. agreed is asked
// when the new version is in place, right before the restart; an error from it goes
// back. It returns nil only when this process is about to end.
func installWatched(ctx context.Context, agreed func() error) error {
	program, err := programPath()
	if err != nil {
		return err
	}
	if !sameFile(startedFrom, program) {
		return fmt.Errorf("this pi-web runs from %s, but an update installs to %s; update it the way it was installed", startedFrom, program)
	}
	service, err := serviceOf(runtime.GOOS, os.Getpid())
	if err != nil {
		return err
	}
	if service == "" {
		return errors.New("no service runs this pi-web, so nothing would start it again")
	}
	prepareCtx, cancel := context.WithTimeout(ctx, prepareLimit)
	defer cancel()
	update, err := prepareUpdate(prepareCtx, program)
	if err != nil {
		return err
	}
	if update == nil {
		return errors.New("this version is installed already; restart pi-web to use it")
	}
	webDir := agentdir.WebDir(agentdir.Path())
	return update.exchangeWatched(ctx, watchPlan{
		GOOS: runtime.GOOS, Service: service, PID: os.Getpid(),
		StatePath: filepath.Join(webDir, stateFileName(false)), Refused: server.RefusedUpdatesPath(agentdir.Path()),
	}, startWatcher, agreed)
}

func canInstallWatched() bool {
	if runtime.GOOS != "linux" && runtime.GOOS != "darwin" {
		return false
	}
	checked, err := canCheckUpdates()
	return err == nil && checked
}

func (u *preparedUpdate) exchangeWatched(ctx context.Context, plan watchPlan, start func(program, dir string) error, agreed func() error) error {
	if err := u.begin(); err != nil {
		return err
	}
	stop := func(err error) error {
		// Before the folder goes, which the watcher takes as the same.
		_ = os.WriteFile(filepath.Join(u.dir, cancelName), nil, 0o600)
		return err
	}
	data, err := json.Marshal(plan)
	if err == nil {
		err = os.WriteFile(filepath.Join(u.dir, planName), data, 0o600)
	}
	if err == nil {
		err = start(filepath.Join(u.dir, "program"), u.dir)
	}
	if err == nil {
		err = waitUntil(ctx, watcherStartLimit, func() bool { return isWatched(u.dir) })
	}
	if err != nil {
		_ = stop(nil)
		u.discard()
		return fmt.Errorf("nothing was changed, because the update could not be watched: %w", err)
	}
	if err := u.commit(); err != nil {
		return stop(err)
	}
	if err := agreed(); err != nil {
		if undoErr := u.record.goBack(u.dir, err); undoErr != nil {
			return stop(undoErr)
		}
		return stop(err)
	}
	if err := os.WriteFile(filepath.Join(u.dir, restartName), nil, 0o600); err != nil {
		return stop(errors.Join(err, u.record.goBack(u.dir, err)))
	}
	// The service ends this process now, which ends ctx. If the watcher is done
	// before that, there was no restart.
	for isWatched(u.dir) {
		select {
		case <-ctx.Done():
			return nil
		case <-time.After(200 * time.Millisecond):
		}
	}
	if ctx.Err() != nil {
		return nil
	}
	return errors.New("the service did not restart pi-web; the old version is back in place")
}

func waitUntil(ctx context.Context, limit time.Duration, done func() bool) error {
	ctx, cancel := context.WithTimeout(ctx, limit)
	defer cancel()
	for !done() {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(50 * time.Millisecond):
		}
	}
	return nil
}

// startWatcher: systemd ends every process of a service with it, also a detached
// one, so the watcher gets a unit of its own.
func startWatcher(program, dir string) error {
	if runtime.GOOS == "linux" {
		cmd := exec.Command("systemd-run", "--user", "--collect", "--quiet", "--unit="+watchUnit, program, watchCommand, dir)
		if out, err := cmd.CombinedOutput(); err != nil {
			return fmt.Errorf("systemd-run: %w: %s", err, strings.TrimSpace(string(out)))
		}
		return nil
	}
	cmd := exec.Command(program, watchCommand, dir)
	detachSession(cmd)
	cmd.Stdout, cmd.Stderr = os.Stderr, os.Stderr
	return cmd.Start()
}

// isWatched is whether a watcher holds the lock of a recovery folder.
func isWatched(dir string) bool {
	file, err := os.OpenFile(filepath.Join(dir, watchingName), os.O_RDWR, 0)
	if err != nil {
		return false
	}
	defer file.Close()
	return lockStateFile(file) != nil
}

// watcher has what tests replace.
type watcher struct {
	watchPlan
	dir     string
	restart func(goos, service string) error
	mainPID func() int
	alive   func(pid int) bool
	answers func(host, port string) bool
	limit   time.Duration
	poll    time.Duration
}

// watchUpdate is `pi-web update-watch FOLDER`.
func watchUpdate(args []string) int {
	if len(args) != 1 || !strings.HasPrefix(filepath.Base(args[0]), recoveryPrefix) {
		fmt.Fprintln(os.Stderr, "update-watch is for pi-web itself")
		return 2
	}
	w := watcher{dir: args[0], restart: restartService, alive: processAlive, answers: portAnswers, limit: 2 * time.Minute, poll: 500 * time.Millisecond}
	if err := readJSON(filepath.Join(w.dir, planName), &w.watchPlan); err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	w.mainPID = func() int {
		ctx, cancel := context.WithTimeout(context.Background(), serviceQueryTimeout)
		defer cancel()
		return servicePID(ctx, w.GOOS, w.Service)
	}
	if err := w.run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	return 0
}

func (w watcher) run() error {
	lock, err := os.OpenFile(filepath.Join(w.dir, watchingName), os.O_CREATE|os.O_RDWR, 0o600)
	if err != nil {
		return err
	}
	defer lock.Close()
	// isWatched takes the lock for a moment to find out, so one refusal is no other
	// watcher.
	err = lockStateFile(lock)
	for deadline := time.Now().Add(watcherLockWait); err != nil && time.Now().Before(deadline); {
		time.Sleep(10 * time.Millisecond)
		err = lockStateFile(lock)
	}
	if err != nil {
		return fmt.Errorf("another watcher runs: %w", err)
	}
	for !fileExists(filepath.Join(w.dir, restartName)) {
		if !fileExists(w.dir) || fileExists(filepath.Join(w.dir, cancelName)) {
			return nil
		}
		// Looked at first: pi-web can ask and end between the two.
		if !w.alive(w.PID) && !fileExists(filepath.Join(w.dir, restartName)) {
			return w.afterCrash()
		}
		time.Sleep(w.poll)
	}
	record, err := readRecord(w.dir)
	if err != nil {
		return err
	}
	restartErr := w.restart(w.GOOS, w.Service)
	for deadline := time.Now().Add(w.limit); restartErr == nil && time.Now().Before(deadline); time.Sleep(w.poll) {
		if w.isNew(record.To) {
			return record.finish(w.dir)
		}
	}

	why := fmt.Errorf("%s did not answer after the restart", record.To)
	if restartErr != nil {
		why = fmt.Errorf("the restart failed: %w", restartErr)
	}
	if w.mainPID() == w.PID {
		// The old one still runs. That says nothing about the new version.
		return record.goBack(w.dir, why)
	}
	// Before the old version starts, which reads it.
	noteErr := server.RefuseUpdate(w.Refused, record.To, time.Now())
	backErr := record.goBack(w.dir, why)
	return errors.Join(noteErr, backErr, w.restart(w.GOOS, w.Service))
}

// afterCrash: pi-web ended before it asked for the restart.
func (w watcher) afterCrash() error {
	record, err := readRecord(w.dir)
	if errors.Is(err, os.ErrNotExist) {
		return nil // nothing was changed; the next start deletes the folder
	}
	if err != nil {
		return err
	}
	return errors.Join(record.goBack(w.dir, errors.New("pi-web ended during the update")), w.restart(w.GOOS, w.Service))
}

// isNew: another program could answer on the port while pi-web is down. So the
// process counts that the service runs, that holds the state file, which pi-web
// writes once the port is its own, and that says it is this version.
func (w watcher) isNew(version string) bool {
	var state struct {
		PID     int    `json:"pid"`
		Host    string `json:"host"`
		Port    string `json:"port"`
		Version string `json:"version"`
	}
	if readJSON(w.StatePath, &state) != nil || state.Version != version || state.PID == w.PID {
		return false
	}
	return state.PID != 0 && state.PID == w.mainPID() && w.answers(state.Host, state.Port)
}

// portAnswers needs no token: that pi-web answers at all is enough.
func portAnswers(host, port string) bool {
	if ip := net.ParseIP(host); host == "" || ip != nil && ip.IsUnspecified() {
		host = "127.0.0.1"
	}
	client := http.Client{Timeout: 5 * time.Second}
	res, err := client.Get("http://" + net.JoinHostPort(host, port) + "/api/version")
	if err != nil {
		return false
	}
	res.Body.Close()
	return res.StatusCode < http.StatusInternalServerError
}

func restartService(goos, service string) error {
	if goos == "linux" {
		// systemd does not start a service again that ended too often.
		_ = exec.Command("systemctl", "--user", "reset-failed", service).Run()
	}
	out, err := serviceRestartCommand(goos, service).CombinedOutput()
	if err != nil {
		return fmt.Errorf("%w: %s", err, strings.TrimSpace(string(out)))
	}
	return nil
}
