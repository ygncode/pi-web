package app

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/provenance"
	"pi-web/internal/server"
)

// The exchange of the installed pi-web with a prepared update. Before anything
// changes, a record of it is on disk in the recovery folder. So this process, the
// watcher (watch.go) and the next start of pi-web all go back in the same way.

const (
	recordName = "exchange.json"
	// begunName tells a folder that has no record yet, and so nothing worth keeping,
	// from one of a pi-web that wrote no records. It has the path of the staged program.
	begunName = "begun"
	// keptName is a file in a recovery folder that a person has to look at.
	keptName = "kept"
	// markName is a file in the new package while it is not final. It tells the
	// folder that was put in place from one that somebody else put there.
	markName = ".pi-web-update"

	goBackLockWait = 15 * time.Second
)

type exchangeRecord struct {
	From, To string
	NpmRoot  string
	Settings string
	// Program is swapped with StagedProgram, which is beside it.
	Program, StagedProgram string
	ProgramSum             string // of the new one
	HadPackage             bool
	PackageSum             string // of the new one, see treeSum
	Files                  []exchangedFile
}

type exchangedFile struct {
	Path string
	// Kept is the name of the old file in the recovery folder, "" if there was none.
	Kept   string
	NewSum string
	Mode   os.FileMode
}

func contentSum(content []byte) string {
	sum := sha256.Sum256(content)
	return hex.EncodeToString(sum[:])
}

func (u *preparedUpdate) step(name string) error {
	if u.atStep == nil {
		return nil
	}
	return u.atStep(name)
}

// begin does everything slow, because pi waits only 200 ms for its settings, which
// commit locks. A full disk or a folder without write access is noticed here.
func (u *preparedUpdate) begin() (err error) {
	recovery := strings.Replace(u.dir, preparingPrefix, recoveryPrefix, 1)
	if err := os.Rename(u.dir, recovery); err != nil {
		return err
	}
	u.dir = recovery
	u.record = exchangeRecord{
		From: u.from, To: u.version, NpmRoot: u.npmRoot, Settings: piSettingsPath(),
		Program: u.program, HadPackage: u.before.folder != nil,
	}
	defer func() {
		if err != nil {
			u.discard()
		}
	}()
	program, err := os.ReadFile(u.newProgram())
	if err != nil {
		return err
	}
	u.record.ProgramSum = contentSum(program)
	if u.record.StagedProgram, err = writeBeside(program, u.program, 0o755); err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(u.dir, begunName), []byte(u.record.StagedProgram), 0o600); err != nil {
		return err
	}
	// Else the file system may do it at the rename, which then takes seconds.
	if err := syncFile(u.record.StagedProgram); err != nil {
		return err
	}
	if err := copyFile(u.program, filepath.Join(u.dir, "program"), 0o755); err != nil {
		return err
	}
	ignore := filepath.Join(u.npmRoot, ".gitignore")
	if _, err := os.Lstat(ignore); errors.Is(err, fs.ErrNotExist) {
		if err := os.WriteFile(ignore, []byte("*\n!.gitignore\n"), 0o644); err != nil {
			return err
		}
	}
	folder := packageFolder(u.staged())
	if err := os.WriteFile(filepath.Join(folder, markName), []byte(filepath.Base(u.dir)), 0o644); err != nil {
		return err
	}
	u.record.PackageSum, err = treeSum(folder)
	return err
}

// discard is for an exchange that has not begun, or that went back.
func (u *preparedUpdate) discard() {
	if u.record.StagedProgram != "" {
		_ = os.Remove(u.record.StagedProgram)
	}
	_ = os.RemoveAll(u.dir)
}

// commit is the exchange itself. pi's settings are locked meanwhile: pi never sees
// the new package with the entry of the old one, or the other way round. pi reads
// its packages at any time, so its package is never missing, and npm does not run
// in pi's folder: the checked folder itself is put there.
func (u *preparedUpdate) commit() error {
	unlock, err := server.LockPiSettings(u.record.Settings)
	if err != nil {
		u.discard()
		return err
	}
	contents, err := u.recordFiles()
	if err != nil {
		unlock()
		u.discard()
		return err
	}
	err = u.replaceAll(contents)
	if err == nil {
		unlock()
		return nil
	}
	undoErr := u.record.goBackLocked(u.dir)
	unlock()
	return u.record.afterGoingBack(u.dir, err, undoErr)
}

// recordFiles decides what every file becomes, keeps the old ones and writes the
// record.
func (u *preparedUpdate) recordFiles() (contents [][]byte, err error) {
	if err := u.step("begin"); err != nil {
		return nil, err
	}
	now, err := u.installed()
	if err != nil {
		return nil, err
	}
	if !now.equal(u.before) {
		return nil, errors.New("pi's packages were changed during the update; try again")
	}
	settings, err := readIfThere(u.record.Settings)
	if err != nil {
		return nil, err
	}
	newSettings, err := server.WithPiPackage(settings, provenance.Package, installPackage)
	if err != nil {
		return nil, err
	}
	plan, err := os.ReadFile(filepath.Join(u.staged(), "package-lock.json"))
	if err != nil {
		return nil, err
	}
	manifest, lock := now.manifest, now.lock
	if manifest == nil {
		// As pi and npm make them for the first package.
		manifest = []byte(`{"name":"pi-extensions","private":true}`)
		if lock == nil {
			lock = []byte(`{"name":"pi-extensions","lockfileVersion":3,"requires":true,"packages":{"":{"name":"pi-extensions"}}}`)
		}
	}
	newManifest, newLock, err := server.WithNpmPackage(manifest, lock, plan, provenance.Package)
	if err != nil {
		return nil, err
	}

	add := func(path string, before, after []byte, mode os.FileMode) error {
		if sameContent(before, after) {
			return nil
		}
		file := exchangedFile{Path: path, NewSum: contentSum(after), Mode: mode}
		if before != nil {
			file.Kept = filepath.Base(path)
			if err := os.WriteFile(filepath.Join(u.dir, file.Kept), before, 0o600); err != nil {
				return err
			}
		}
		u.record.Files = append(u.record.Files, file)
		contents = append(contents, after)
		return nil
	}
	if err := errors.Join(
		add(filepath.Join(u.npmRoot, "package-lock.json"), now.lock, newLock, 0o644),
		add(filepath.Join(u.npmRoot, "package.json"), now.manifest, newManifest, 0o644),
		add(u.record.Settings, settings, newSettings, 0o600),
	); err != nil {
		return nil, err
	}
	// Both are for people and scripts. A computer without their folder has none.
	home, _ := os.UserHomeDir()
	ctl, _ := readIfThere(filepath.Join(filepath.Dir(u.newProgram()), "pi-web-ctl"))
	for _, file := range []struct {
		path string
		new  []byte
		mode os.FileMode
	}{
		{filepath.Join(filepath.Dir(u.program), "pi-web-ctl"), ctl, 0o755},
		{filepath.Join(home, ".pi", "agent", "pi-web-version"), []byte(u.version + "\n"), 0o644},
	} {
		if file.new == nil || !fileExists(filepath.Dir(file.path)) {
			continue
		}
		before, err := readIfThere(file.path)
		if err != nil {
			return nil, err
		}
		if err := add(file.path, before, file.new, file.mode); err != nil {
			return nil, err
		}
	}
	data, err := json.Marshal(u.record)
	if err != nil {
		return nil, err
	}
	return contents, writeWhole(filepath.Join(u.dir, recordName), data, 0o600)
}

func (u *preparedUpdate) replaceAll(contents [][]byte) error {
	if err := os.MkdirAll(filepath.Dir(packageFolder(u.npmRoot)), 0o755); err != nil {
		return err
	}
	if err := u.record.movePackage(u.dir); err != nil {
		return err
	}
	if err := u.step("package"); err != nil {
		return err
	}
	if !u.record.isNew(packageFolder(u.npmRoot), u.dir) {
		return changedMeanwhile(packageFolder(u.npmRoot))
	}
	for i, file := range u.record.Files {
		if err := writeWhole(file.Path, contents[i], file.Mode); err != nil {
			return err
		}
		if err := u.step(filepath.Base(file.Path)); err != nil {
			return err
		}
	}
	u.record.forgetNpmNote()
	// Swapped too, so that going back also brings back a link. Last: a computer that
	// goes off before this starts the old program, which then goes back.
	if err := exchangePaths(u.record.StagedProgram, u.program); err != nil {
		return err
	}
	return u.step("program")
}

// movePackage puts the package folder of the recovery folder in place. The other
// direction is the same swap; only a first package has nothing to swap with.
func (r exchangeRecord) movePackage(dir string) error {
	live, held := packageFolder(r.NpmRoot), packageFolder(filepath.Join(dir, "packages"))
	if r.HadPackage {
		return exchangePaths(held, live)
	}
	if fileExists(held) {
		return os.Rename(held, live) // fails if there is one by now
	}
	return os.Rename(live, held)
}

// forgetNpmNote deletes npm's note of what is in the folder. Without it npm looks
// for itself.
func (r exchangeRecord) forgetNpmNote() {
	_ = os.Remove(filepath.Join(r.NpmRoot, "node_modules", ".package-lock.json"))
}

// isNew is whether a package folder is the one of this update.
func (r exchangeRecord) isNew(folder, dir string) bool {
	mark, err := os.ReadFile(filepath.Join(folder, markName))
	return err == nil && string(mark) == filepath.Base(dir)
}

// goBackLocked puts back what the exchange has changed so far. It looks at what is
// there, so it does not matter where the exchange stopped, and leaves alone what
// somebody else changed since. pi's settings must be locked.
func (r exchangeRecord) goBackLocked(dir string) error {
	// Each by itself: one that fails must not keep the others from it.
	failed := []error{r.programBack(dir)}
	for _, file := range slices.Backward(r.Files) {
		failed = append(failed, file.back(dir))
	}
	failed = append(failed, r.packageBack(dir))
	r.forgetNpmNote()
	return errors.Join(failed...)
}

func (r exchangeRecord) programBack(dir string) error {
	current, err := os.ReadFile(r.Program)
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	if contentSum(current) != r.ProgramSum {
		if staged, err := os.ReadFile(r.StagedProgram); err == nil && contentSum(staged) == r.ProgramSum {
			return nil // not swapped yet
		}
		return changedMeanwhile(r.Program)
	}
	if _, err := os.Lstat(r.StagedProgram); err != nil {
		return replaceFile(filepath.Join(dir, "program"), r.Program, 0o755)
	}
	return exchangePaths(r.StagedProgram, r.Program)
}

func (f exchangedFile) back(dir string) error {
	var before []byte
	if f.Kept != "" {
		content, err := os.ReadFile(filepath.Join(dir, f.Kept))
		if err != nil {
			return err
		}
		before = append([]byte{}, content...)
	}
	current, err := readIfThere(f.Path)
	switch {
	case err != nil:
		return err
	case sameContent(current, before):
		return nil
	case current == nil || contentSum(current) != f.NewSum:
		return changedMeanwhile(f.Path)
	case before == nil:
		return os.Remove(f.Path)
	}
	return writeWhole(f.Path, before, f.Mode)
}

func (r exchangeRecord) packageBack(dir string) error {
	live, held := packageFolder(r.NpmRoot), packageFolder(filepath.Join(dir, "packages"))
	if r.isNew(held, dir) {
		return nil // not moved yet
	}
	if !r.isNew(live, dir) {
		return changedMeanwhile(live)
	}
	return r.movePackage(dir)
}

func changedMeanwhile(path string) error {
	return fmt.Errorf("%s was changed by something else and is left as it is", path)
}

// afterGoingBack deletes the recovery folder when nothing in it can be missed, and
// says in the error what is kept otherwise.
func (r exchangeRecord) afterGoingBack(dir string, err, undoErr error) error {
	if undoErr != nil {
		err = fmt.Errorf("%w. Going back failed too: %v. What was installed before is kept in %s", err, undoErr, dir)
		// It can be a link, of which the recovery folder has only what it leads to.
		if staged, readErr := os.ReadFile(r.StagedProgram); readErr == nil && contentSum(staged) != r.ProgramSum {
			err = fmt.Errorf("%w. The program from before is %s", err, r.StagedProgram)
		} else {
			_ = os.Remove(r.StagedProgram)
		}
		return errors.Join(err, keep(dir, err))
	}
	_ = os.Remove(r.StagedProgram)
	// The new package was in place for a while. If somebody wrote into it, that is
	// the only copy.
	if sum, sumErr := treeSum(packageFolder(filepath.Join(dir, "packages"))); sumErr != nil || sum != r.PackageSum {
		err = fmt.Errorf("%w. Everything is as before, but something wrote into the new package meanwhile; it is kept in %s", err, dir)
		return errors.Join(err, keep(dir, err))
	}
	_ = os.RemoveAll(dir)
	return err
}

// keep makes later starts and updates leave the folder alone.
func keep(dir string, why error) error {
	return os.WriteFile(filepath.Join(dir, keptName), []byte(why.Error()+"\n"), 0o600)
}

// finish makes the new version final.
func (r exchangeRecord) finish(dir string) error {
	_ = os.Remove(r.StagedProgram)
	if live := packageFolder(r.NpmRoot); r.isNew(live, dir) {
		_ = os.Remove(filepath.Join(live, markName))
	}
	return os.RemoveAll(dir)
}

// isComplete is whether the last step of the exchange was done.
func (r exchangeRecord) isComplete() bool {
	program, err := os.ReadFile(r.Program)
	return err == nil && contentSum(program) == r.ProgramSum
}

func (r exchangeRecord) goBack(dir string, why error) error {
	// A pi-web that was killed during the exchange left its lock, which counts as
	// left behind only after 10 seconds.
	unlock, err := server.LockPiSettings(r.Settings)
	for deadline := time.Now().Add(goBackLockWait); err != nil && time.Now().Before(deadline); {
		unlock, err = server.LockPiSettings(r.Settings)
	}
	if err != nil {
		return fmt.Errorf("%w. Going back failed too: %v", why, err)
	}
	undoErr := r.goBackLocked(dir)
	unlock()
	if err := r.afterGoingBack(dir, why, undoErr); fileExists(dir) {
		return err // it names what is kept
	}
	return nil
}

func readRecord(dir string) (record exchangeRecord, err error) {
	return record, readJSON(filepath.Join(dir, recordName), &record)
}

// finishInterruptedExchange is for the start of pi-web, after it has made sure that
// it is the only one: the computer or pi-web may have stopped during an exchange. A
// complete one is made final, because this process is the new version and runs.
// Another one goes back; this process is the old program then.
func finishInterruptedExchange() {
	npmRoot, err := filepath.EvalSymlinks(filepath.Join(agentdir.Path(), "npm"))
	if err != nil {
		return
	}
	folders, _ := filepath.Glob(filepath.Join(npmRoot, recoveryPrefix+"*"))
	for _, dir := range folders {
		if fileExists(filepath.Join(dir, keptName)) || isWatched(dir) {
			continue
		}
		record, err := readRecord(dir)
		if errors.Is(err, fs.ErrNotExist) {
			// It stopped before anything changed.
			if staged, err := os.ReadFile(filepath.Join(dir, begunName)); err == nil {
				_ = os.Remove(string(staged))
				_ = os.RemoveAll(dir)
			}
			continue
		}
		if err == nil && record.isComplete() {
			err = record.finish(dir)
		} else if err == nil {
			err = record.goBack(dir, errors.New("an update was interrupted"))
		}
		if err != nil {
			fmt.Fprintf(os.Stderr, "update: %v\n", err)
		}
	}
}
