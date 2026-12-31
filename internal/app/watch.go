package app

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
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
// the new one does not say that it runs. It is the old program, as a process of its
// own, and runs before anything is exchanged.
//
// pi-web has the claim of the recovery folder while it exchanges. It writes
// restartName and gives the claim back; from then on the watcher has it. If the
// watcher gets the claim without that file, pi-web has ended.

const (
	watchCommand = "update-watch"
	// watchUnit is one fixed name, so that only one watcher runs.
	watchUnit      = "pi-web-update-watch"
	watchingName   = "watching" // locked by the watcher while it runs
	planName       = "watch.json"
	restartName    = "restart"    // pi-web asks for the restart
	restartingName = "restarting" // the watcher began with it

	watcherStartLimit = 10 * time.Second
	watcherLockWait   = 2 * time.Second
	// readyLimit is for all of it: the end of the old version, the restart, and the
	// start of the new one.
	readyLimit = 2 * time.Minute
	// systemd kills a service that does not stop after 90 seconds.
	stopLimit  = 100 * time.Second
	startLimit = time.Minute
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
// back. It returns nil only when this process is about to end. only is as in
// prepareUpdate.
func installWatched(ctx context.Context, only server.SettledRelease, agreed func(version string) error) error {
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
	prepareCtx, cancel := server.WithDownloadLimit(ctx)
	defer cancel()
	update, err := prepareUpdate(prepareCtx, program, "", only)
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

// watchedUpdateProblem says before anything is downloaded why installWatched would
// refuse, as a code for the website. It has no paths and no error texts.
func watchedUpdateProblem() string {
	if runtime.GOOS != "linux" && runtime.GOOS != "darwin" {
		return "platform"
	}
	checked, err := canCheckUpdates()
	if err != nil {
		return "pi_settings"
	}
	if !checked {
		return "npm_command"
	}
	program, err := programPath()
	if err != nil || !sameFile(startedFrom, program) {
		return "installed_elsewhere"
	}
	service, err := serviceOf(runtime.GOOS, os.Getpid())
	if err != nil {
		return "service_unknown"
	}
	if service == "" {
		return "no_service"
	}
	settings, err := readIfThere(piSettingsPath())
	if err != nil {
		return "pi_settings"
	}
	npmRoot := filepath.Join(agentdir.Path(), "npm")
	name := packageNameIn(settings, npmRoot)
	if _, err := server.WithPiPackage(settings, name, packageSource(name), ""); errors.Is(err, server.ErrPinned) {
		return "pinned"
	} else if err != nil {
		return "pi_settings"
	}
	if installScriptDenied(npmRoot, name, "") {
		return "installer_denied"
	}
	return ""
}

func (u *preparedUpdate) exchangeWatched(ctx context.Context, plan watchPlan, start func(program, dir string) error, agreed func(version string) error) error {
	if err := u.begin(); err != nil {
		return err
	}
	defer u.release()
	err := writeJSONWhole(filepath.Join(u.dir, planName), plan)
	if err == nil {
		err = start(filepath.Join(u.dir, "program"), u.dir)
	}
	if err == nil {
		err = waitUntil(ctx, watcherStartLimit, func() bool { return isWatched(u.dir) })
	}
	if err != nil {
		u.discard()
		return fmt.Errorf("nothing was changed, because the update could not be watched: %w", err)
	}
	if err := u.commit(); err != nil {
		return err
	}
	if err := agreed(u.version); err != nil {
		_, err = u.record.goBack(u.dir, err)
		return err
	}
	if err := writeWhole(filepath.Join(u.dir, restartName), nil, 0o600); err != nil {
		_, err = u.record.goBack(u.dir, err)
		return err
	}
	u.release()
	// The service ends this process now, which ends ctx. If the watcher is gone
	// before that, there was no restart.
	for {
		select {
		case <-ctx.Done():
			return nil
		case <-time.After(200 * time.Millisecond):
		}
		if isWatched(u.dir) {
			continue
		}
		if done, err := u.afterWatcher(); done {
			return err
		}
	}
}

// afterWatcher says what became of an update whose watcher has ended while this
// process still runs, and goes back if the watcher did not begin.
func (u *preparedUpdate) afterWatcher() (done bool, err error) {
	claim, err := claimFolder(u.dir)
	if err == nil && claim == nil {
		return false, nil
	}
	if err == nil {
		defer claim.Close()
	}
	record, readErr := readRecord(u.dir)
	switch {
	case errors.Is(readErr, fs.ErrNotExist) && u.record.restored(u.dir):
		return true, errors.New("the service did not restart pi-web; the old version is back in place")
	case err != nil || readErr != nil || record.Phase == phaseFinal:
		return true, fmt.Errorf("%w: %v", server.ErrUpdatePending, errors.Join(err, readErr))
	case fileExists(filepath.Join(u.dir, keptName)):
		return true, fmt.Errorf("the service did not restart pi-web, and going back failed. What was installed before is kept in %s", u.dir)
	case record.Phase == phaseCommitted && fileExists(filepath.Join(u.dir, restartingName)):
		// The restart can still come: nothing may change under it.
		return true, fmt.Errorf("%w: the restart was asked for, but nobody watches it any more. The version from before is kept in %s until the new one runs", server.ErrUpdatePending, u.dir)
	}
	_, err = record.goBack(u.dir, errors.New("the watcher of the update ended"))
	return true, err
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
		ctx, cancel := context.WithTimeout(context.Background(), watcherStartLimit)
		defer cancel()
		cmd := exec.CommandContext(ctx, "systemd-run", "--user", "--collect", "--quiet", "--unit="+watchUnit, program, watchCommand, dir)
		if out, err := cmd.CombinedOutput(); err != nil {
			return fmt.Errorf("systemd-run: %w: %s", err, strings.TrimSpace(string(out)))
		}
		return nil
	}
	cmd := exec.Command(program, watchCommand, dir)
	detachSession(cmd)
	cmd.Stdout, cmd.Stderr = os.Stderr, os.Stderr
	if err := cmd.Start(); err != nil {
		return err
	}
	// Else a watcher that ends stays as a zombie.
	go func() { _ = cmd.Wait() }()
	return nil
}

// isWatched is whether a watcher runs for a recovery folder.
func isWatched(dir string) bool { return isLocked(filepath.Join(dir, watchingName)) }

func isLocked(path string) bool {
	file, err := os.OpenFile(path, os.O_RDWR, 0)
	if err != nil {
		return false
	}
	defer file.Close()
	return lockStateFile(file) != nil
}

// watcher has what tests replace.
type watcher struct {
	watchPlan
	dir string
	// restart, stop and start end with their context.
	restart, stop, start func(ctx context.Context) error
	mainPID              func() (int, error)
	limit, stopLimit     time.Duration
	poll                 time.Duration
}

// watchUpdate is `pi-web update-watch FOLDER`.
func watchUpdate(args []string) int {
	if len(args) != 1 || !strings.HasPrefix(filepath.Base(args[0]), recoveryPrefix) {
		fmt.Fprintln(os.Stderr, "update-watch is for pi-web itself")
		return 2
	}
	w := watcher{dir: args[0], limit: readyLimit, stopLimit: stopLimit, poll: 500 * time.Millisecond}
	if err := readJSON(filepath.Join(w.dir, planName), &w.watchPlan); err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	service := managedService{w.GOOS, w.Service}
	w.restart, w.start, w.stop, w.mainPID = service.restart, service.restart, service.stop, service.mainPID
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

	for {
		claim, err := claimFolder(w.dir)
		if errors.Is(err, fs.ErrNotExist) {
			return nil // pi-web went back and deleted it
		}
		if err != nil {
			return err
		}
		if claim != nil {
			defer claim.Close()
			break
		}
		time.Sleep(w.poll)
	}
	record, err := readRecord(w.dir)
	if errors.Is(err, fs.ErrNotExist) || fileExists(filepath.Join(w.dir, keptName)) {
		return nil
	}
	if err != nil {
		return err
	}
	if !fileExists(filepath.Join(w.dir, restartName)) {
		if record.Phase == phasePrepared {
			return nil // nothing was changed; the next start deletes the folder
		}
		return w.replaceWithOld(record, errors.New("pi-web ended during the update"), false)
	}
	return w.restartIntoNew(record)
}

func (w watcher) restartIntoNew(record exchangeRecord) error {
	if err := writeWhole(filepath.Join(w.dir, restartingName), nil, 0o600); err != nil {
		_, err = record.goBack(w.dir, err)
		return err
	}
	ctx, cancel := context.WithTimeout(context.Background(), w.limit)
	defer cancel()
	restartErr := w.restart(ctx)
	isLate := ctx.Err() != nil
	for restartErr == nil && ctx.Err() == nil {
		if w.isReady(record.To) && ctx.Err() == nil {
			if !record.isComplete(w.dir) {
				return keep(w.dir, fmt.Errorf("%s runs, but something else changed its files since. The version from before is kept in %s", record.To, w.dir))
			}
			return record.finish(w.dir)
		}
		select {
		case <-ctx.Done():
		case <-time.After(w.poll):
		}
	}

	why := fmt.Errorf("%s did not start within %v", record.To, w.limit)
	if restartErr != nil {
		why = fmt.Errorf("the restart failed: %w", restartErr)
	}
	pid, err := w.mainPID()
	// The old one still runs: that says nothing about the new version.
	stillOld := err == nil && pid == w.PID
	if stillOld && !isLate {
		_, err = record.goBack(w.dir, why)
		return err
	}
	// When it is late, a restart can still be on its way. Stopping takes it back.
	return w.replaceWithOld(record, why, !stillOld)
}

// replaceWithOld ends whatever runs, goes back, and starts the old version. It
// starts nothing when program and package are not both the old ones.
func (w watcher) replaceWithOld(record exchangeRecord, why error, refuse bool) error {
	if err := w.quiesce(); err != nil {
		// Nothing may change under a pi-web that runs. If the new one still comes up,
		// it makes the update final.
		return fmt.Errorf("%w. It could not be stopped either, so nothing was changed: %v", why, err)
	}
	restored, err := record.goBack(w.dir, why)
	if !restored {
		return fmt.Errorf("%w. pi-web was not started, because its files do not belong together", err)
	}
	if refuse {
		// Without this note the update only says that the old version runs.
		err = errors.Join(err, server.RefuseUpdate(w.Refused, record.To, time.Now()))
	}
	ctx, cancel := context.WithTimeout(context.Background(), startLimit)
	defer cancel()
	return errors.Join(err, w.start(ctx))
}

// quiesce stops the service, which also takes back a restart that still waits. An
// error of the stop alone says little: launchctl can report one while the service
// still ends, so what counts is whether it is gone in the end.
func (w watcher) quiesce() error {
	ctx, cancel := context.WithTimeout(context.Background(), w.stopLimit)
	defer cancel()
	stopErr := w.stop(ctx)
	for {
		pid, err := w.mainPID()
		if err == nil && pid == 0 {
			return nil
		}
		select {
		case <-ctx.Done():
			if err == nil {
				err = fmt.Errorf("process %d still runs", pid)
			}
			return errors.Join(stopErr, err)
		case <-time.After(w.poll):
		}
	}
}

// isReady: the new version has said so, in a file that only this user can write; it
// is the process that the service runs; and it has the lock of the state file. The
// service is asked again at the end, because it can have ended meanwhile.
func (w watcher) isReady(version string) bool {
	var ready readyNote
	if readJSON(filepath.Join(w.dir, readyName), &ready) != nil || ready.Version != version || ready.PID == w.PID || ready.PID == 0 {
		return false
	}
	var state readyNote
	if readJSON(w.StatePath, &state) != nil || state != ready || !isLocked(w.StatePath) {
		return false
	}
	pid, err := w.mainPID()
	return err == nil && pid == ready.PID
}

// managedService is a service of launchd or systemd.
type managedService struct{ goos, name string }

func (s managedService) restart(ctx context.Context) error {
	if s.goos == "linux" {
		// systemd does not start a service again that ended too often.
		_ = exec.CommandContext(ctx, "systemctl", "--user", "reset-failed", s.name).Run()
	}
	command := serviceRestartCommand(s.goos, s.name)
	return runService(ctx, command.Args[0], command.Args[1:]...)
}

func (s managedService) stop(ctx context.Context) error {
	if s.goos == "darwin" {
		return runService(ctx, "launchctl", "bootout", fmt.Sprintf("gui/%d/%s", os.Getuid(), s.name))
	}
	return runService(ctx, "systemctl", "--user", "stop", s.name)
}

func runService(ctx context.Context, name string, args ...string) error {
	cmd := exec.CommandContext(ctx, name, args...)
	cmd.WaitDelay = time.Second
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("%s: %w: %s", name, err, strings.TrimSpace(string(out)))
	}
	return nil
}

// mainPID tells "nothing runs" (0) from "cannot be told".
func (s managedService) mainPID() (int, error) {
	ctx, cancel := context.WithTimeout(context.Background(), serviceQueryTimeout)
	defer cancel()
	return queryServicePID(ctx, s.goos, s.name)
}

func writeJSONWhole(path string, value any) error {
	data, err := json.Marshal(value)
	if err != nil {
		return err
	}
	return writeWhole(path, data, 0o600)
}
