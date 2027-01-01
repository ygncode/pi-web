package app

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/server"
)

// What a pi-web that starts does with updates that did not come to an end.

const (
	// readyName is a file in the recovery folder in which a new version says that it
	// runs. Only this user can write there, unlike the port, which another program
	// could have. Later releases must go on writing it, see docs/dev/releasing.md.
	readyName        = "ready.json"
	recoverClaimWait = 40 * time.Second
	selfCheckLimit   = 30 * time.Second
	selfCheckPath    = "/.pi-web-self-check/"
)

type readyNote struct {
	PID     int    `json:"pid"`
	Version string `json:"version"`
}

func recoveryFolders() []string {
	npmRoot, err := filepath.EvalSymlinks(filepath.Join(agentdir.Path(), "npm"))
	if err != nil {
		return nil
	}
	folders, _ := filepath.Glob(filepath.Join(npmRoot, recoveryPrefix+"*"))
	return folders
}

// recoverExchanges finishes or undoes what was cut off. It runs once this process is
// the only pi-web, and before it does any work. restart means that the program went
// back while this process still is the new one. An error means that program and
// package may not belong together.
func recoverExchanges(version string, claimWait time.Duration) (restart bool, err error) {
	var unresolved []string
	for _, dir := range recoveryFolders() {
		wentBack, resolved, err := recoverExchange(dir, version, claimWait)
		if err != nil {
			fmt.Fprintf(os.Stderr, "update: %v\n", err)
		}
		restart = restart || wentBack
		if !resolved {
			unresolved = append(unresolved, dir)
		}
	}
	if restart {
		return true, nil
	}
	npmRoot := filepath.Join(agentdir.Path(), "npm")
	for _, dir := range unresolved {
		name := installedPackageName()
		if record, err := readRecord(dir); err == nil {
			name = record.Package // pi's settings can have changed since
		}
		installed := packageVersion(npmRoot, name)
		if installed == "" || "v"+installed == version {
			continue
		}
		return false, fmt.Errorf("an update did not come to an end: this is pi-web %s, but its pi package is v%s. "+
			"Run /pi-web update in pi, then delete the folders %s* in %s", version, installed, recoveryPrefix, npmRoot)
	}
	return false, nil
}

// settleUpdates puts in order what an update or "package add" left that nobody works on
// any more, before another one begins. Else a later start would take it for unfinished
// and go back behind the newer one. It fails while something is still going on. own is
// the folder of the caller.
func settleUpdates(own string) error {
	for _, dir := range recoveryFolders() {
		if dir == own || fileExists(filepath.Join(dir, keptName)) {
			continue // no start touches the latter either
		}
		if err := settleUpdate(dir); err != nil {
			return err
		}
		if fileExists(dir) && !needsPerson(dir) {
			return fmt.Errorf("%w: it could not be put in order; see %s", server.ErrUpdateBlocked, dir)
		}
	}
	return nil
}

func settleUpdate(dir string) error {
	claim, err := claimFolder(dir)
	if errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	if claim == nil {
		return fmt.Errorf("%w: it is still going on, see %s; try again in some minutes", server.ErrUpdateBlocked, dir)
	}
	record, err := readRecord(dir)
	if err != nil || fileExists(filepath.Join(dir, keptName)) {
		claim.Close()
		return nil // see needsPerson
	}
	isWatched := fileExists(filepath.Join(dir, planName))
	switch {
	case record.Phase == phaseFinal, record.Phase == phaseCommitted && !isWatched && record.isComplete(dir):
		err = record.finish(dir)
	case record.Phase == phaseCommitted && !isWatched:
		err = keep(dir, fmt.Errorf("%w: something else changed pi-web since the update to %s. The version from before is kept in %s", server.ErrUpdateBlocked, record.To, dir))
	case isWatched || record.From != record.To:
		// The running pi-web can belong to either version.
		err = fmt.Errorf("%w: the update to %s is not finished; restart pi-web first. Its files are in %s", server.ErrUpdateBlocked, record.To, dir)
	default:
		claim.Close()
		// Always an error, of what was interrupted. The folder tells whether that is over.
		if _, _, err := recoverExchange(dir, record.To, 0); err != nil && fileExists(dir) {
			return fmt.Errorf("%w: %w", server.ErrUpdateBlocked, err)
		}
		return nil
	}
	claim.Close()
	return err
}

// needsPerson is whether pi-web leaves a recovery folder alone for good.
func needsPerson(dir string) bool {
	if fileExists(filepath.Join(dir, keptName)) {
		return true
	}
	if isLocked(filepath.Join(dir, claimName)) {
		return false // somebody works on it, and may have no record yet
	}
	// Of a pi-web without records, or damaged. It can have the only old copy.
	_, err := readRecord(dir)
	return err != nil && fileExists(dir)
}

func recoverExchange(dir, version string, claimWait time.Duration) (wentBack, resolved bool, err error) {
	if needsPerson(dir) {
		return false, false, nil
	}
	record, err := readRecord(dir)
	if err != nil {
		return false, errors.Is(err, fs.ErrNotExist), nil
	}
	if record.Phase == phaseCommitted {
		// finishCommitted does the rest, once this version serves.
		return false, record.To == version, nil
	}
	claim, err := claimFolder(dir)
	for deadline := time.Now().Add(claimWait); err == nil && claim == nil && time.Now().Before(deadline); {
		time.Sleep(100 * time.Millisecond)
		claim, err = claimFolder(dir)
	}
	if errors.Is(err, fs.ErrNotExist) {
		return false, true, nil // the watcher was faster
	}
	if err != nil || claim == nil {
		return false, false, errors.Join(err, fmt.Errorf("something else still uses %s", dir))
	}
	defer claim.Close()
	// Again: it can have changed before the claim.
	if fileExists(filepath.Join(dir, keptName)) {
		return false, false, nil
	}
	if record, err = readRecord(dir); err != nil {
		return false, errors.Is(err, fs.ErrNotExist), nil
	}

	interrupted := errors.New("an update was interrupted")
	switch record.Phase {
	case phaseFinal:
		return false, true, record.finish(dir)
	case phasePrepared, phaseUndone:
		if !record.restored(dir) {
			return false, false, keep(dir, fmt.Errorf("%w, and something else changed pi-web since. The files of the update are in %s", interrupted, dir))
		}
		err := record.cleanUpUndone(dir, interrupted)
		if !fileExists(dir) {
			err = nil
		}
		return false, true, err
	case phaseChanging, phaseUndoing:
		// This process was started from the program that is there now.
		isNew := record.programSide() == sideNew
		restored, err := record.goBack(dir, interrupted)
		return restored && isNew, restored, err
	}
	return false, true, nil
}

// selfCheck proves that this process answers on its own port: only it knows the
// path. It wraps the handler of the server.
type selfCheck struct {
	path    string
	handler http.Handler
}

func newSelfCheck(handler http.Handler) selfCheck {
	return selfCheck{path: selfCheckPath + rand.Text(), handler: handler}
}

func (c selfCheck) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path == c.path {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	c.handler.ServeHTTP(w, r)
}

func (c selfCheck) answers(addr net.Addr) bool {
	host, port, err := net.SplitHostPort(addr.String())
	if err != nil {
		return false
	}
	if ip := net.ParseIP(host); ip != nil && ip.IsUnspecified() {
		host = "127.0.0.1"
	}
	client := http.Client{
		Timeout:       5 * time.Second,
		Transport:     &http.Transport{DisableKeepAlives: true}, // and no proxy
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}
	res, err := client.Get("http://" + net.JoinHostPort(host, port) + c.path)
	if err != nil {
		return false
	}
	res.Body.Close()
	return res.StatusCode == http.StatusNoContent
}

func committedUpdates(version string) (folders []string) {
	for _, dir := range recoveryFolders() {
		if record, err := readRecord(dir); err == nil && record.Phase == phaseCommitted && record.To == version {
			folders = append(folders, dir)
		}
	}
	return folders
}

// holdUntilFinal lets no pi start while the watcher may still go back. The version before
// may not know the keeper of pis, and would start a second pi for the session. Call final
// when finishCommitted has returned.
func holdUntilFinal(version string, holdStarts func() (release func())) (final func(isReady bool)) {
	if len(committedUpdates(version)) == 0 {
		return func(bool) {}
	}
	release := holdStarts()
	return func(isReady bool) {
		if isReady {
			release()
		} else {
			time.AfterFunc(readyLimit, release) // the watcher has gone back by then, or there is none
		}
	}
}

// waitUntilFinal returns once the watcher has taken version for good, which it does by
// deleting the old files. After readyLimit it has gone back, or there is none.
func waitUntilFinal(ctx context.Context, version string) {
	_ = waitUntil(ctx, readyLimit, func() bool {
		return !slices.ContainsFunc(committedUpdates(version), func(dir string) bool {
			return !fileExists(filepath.Join(dir, keptName))
		})
	})
}

// finishCommitted runs when the server serves. It tells a watcher that this version
// runs. Without a watcher it makes the update final itself. isReady is false when this
// version does not answer.
func finishCommitted(check selfCheck, addr net.Addr, version string) (isReady bool) {
	folders := committedUpdates(version)
	if len(folders) == 0 {
		return true
	}
	for deadline := time.Now().Add(selfCheckLimit); !check.answers(addr); time.Sleep(200 * time.Millisecond) {
		if time.Now().After(deadline) {
			return false
		}
	}
	isReady = true
	for _, dir := range folders {
		if err := finishOne(dir, version); err != nil {
			fmt.Fprintf(os.Stderr, "update: %v\n", err)
			isReady = false
		}
	}
	return isReady
}

func finishOne(dir, version string) error {
	if err := writeJSONWhole(filepath.Join(dir, readyName), readyNote{PID: os.Getpid(), Version: version}); err != nil {
		if !fileExists(dir) {
			return nil
		}
		return err
	}
	claim, err := claimFolder(dir)
	if err != nil || claim == nil {
		return nil // the watcher has it, and finishes
	}
	defer claim.Close()
	record, err := readRecord(dir)
	if err != nil || record.Phase != phaseCommitted {
		return nil
	}
	if !record.isComplete(dir) {
		return keep(dir, fmt.Errorf("something else changed pi-web since the update to %s. The version from before is kept in %s", record.To, dir))
	}
	return record.finish(dir)
}
