package app

import (
	"cmp"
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

	"pi-web/internal/provenance"
	"pi-web/internal/server"
)

// The exchange of the installed pi-web with a prepared update. A record of it is on
// disk before anything changes, so this process, the watcher (watch.go) and the
// next start of pi-web (recover.go) all go back in the same way. Whoever changes
// something holds the claim of the recovery folder.

const (
	recordName = "exchange.json"
	claimName  = "claim" // locked by the one that may change something
	// keptName is a file in a recovery folder that a person has to look at.
	keptName = "kept"
	// markName is a file in the new package while the update is not final. With the
	// inode it tells that folder from one that somebody else put there.
	markName = ".pi-web-update"

	goBackLockWait = 15 * time.Second
)

// The phases of an exchange. Each is on disk before what it allows begins.
const (
	phasePrepared  = "prepared"  // nothing has changed
	phaseChanging  = "changing"  // any part may have changed
	phaseCommitted = "committed" // all has changed, and that is on disk
	phaseUndoing   = "undoing"   // any part may have gone back
	phaseUndone    = "undone"    // all is as before, and that is on disk
	phaseFinal     = "final"     // the new version stays
)

type exchangeRecord struct {
	Phase    string
	From, To string
	// Package is the npm package. A record of a version that knew only one has none.
	Package  string
	NpmRoot  string
	Settings string
	// Program is swapped with StagedProgram, which is beside it. A swap keeps the
	// inodes, so they tell which side is where, also when both have the same bytes.
	Program, StagedProgram       string
	OldProgram, NewProgram       uint64
	OldProgramSum, NewProgramSum string
	// OldPackage is 0 for a computer that had none.
	OldPackage, NewPackage uint64
	NewPackageSum          string // see treeSum
	Files                  []exchangedFile

	// atStep is for tests, which stop a way back there.
	atStep func(step string)
}

type exchangedFile struct {
	Name   string // Path can be where a link of this name leads
	Path   string
	Staged string // the new file, beside Path until it is renamed to it
	// Kept is the name of the old file in the recovery folder, "" if there was none.
	Kept   string
	NewSum string
	Mode   os.FileMode
}

// side is what is in the place of the program or the package.
type side int

const (
	sideOther side = iota // something that neither the old nor the new version put there
	sideOld
	sideNew
)

func contentSum(content []byte) string {
	sum := sha256.Sum256(content)
	return hex.EncodeToString(sum[:])
}

func (r *exchangeRecord) setPhase(dir, phase string) error {
	r.Phase = phase
	data, err := json.Marshal(r)
	if err != nil {
		return err
	}
	return writeWhole(filepath.Join(dir, recordName), data, 0o600)
}

func readRecord(dir string) (record exchangeRecord, err error) {
	if err := readJSON(filepath.Join(dir, recordName), &record); err != nil {
		return record, err
	}
	if record.Phase == "" || record.Program == "" || record.NpmRoot == "" || record.NewProgram == 0 {
		return record, fmt.Errorf("%s has no usable record", dir)
	}
	record.Package = cmp.Or(record.Package, provenance.PiWeb)
	if record.Package != provenance.PiWeb && record.Package != provenance.PiRemote {
		return record, fmt.Errorf("%s has the record of an unknown package", dir)
	}
	return record, nil
}

// claimFolder returns nil when somebody else has the claim. Closing it, or the end
// of the process, gives it back.
func claimFolder(dir string) (claim *os.File, err error) {
	file, err := os.OpenFile(filepath.Join(dir, claimName), os.O_CREATE|os.O_RDWR, 0o600)
	if err != nil {
		return nil, err
	}
	if lockStateFile(file) != nil {
		return nil, file.Close()
	}
	return file, nil
}

func (u *preparedUpdate) step(name string) error {
	if u.atStep == nil {
		return nil
	}
	return u.atStep(name)
}

// begin does everything slow and changes nothing. pi waits only 200 ms for its
// settings, which commit locks. A full disk or a folder without write access is
// noticed here. The claim stays with this process until u.claim is closed.
func (u *preparedUpdate) begin() (err error) {
	recovery := strings.Replace(u.dir, preparingPrefix, recoveryPrefix, 1)
	if err := os.Rename(u.dir, recovery); err != nil {
		return err
	}
	u.dir = recovery
	r := &u.record
	*r = exchangeRecord{Package: u.name, From: u.from, To: u.version, NpmRoot: u.npmRoot, Settings: piSettingsPath(), Program: u.program}
	defer func() {
		if err != nil {
			u.discard()
		}
	}()
	if u.claim, err = claimFolder(u.dir); err != nil {
		return err
	}
	if u.claim == nil {
		return errors.New("something else uses the folder of the update")
	}
	// Whoever is second sees the folder of the first. What is there now was left since
	// this update was prepared.
	if err := settleUpdates(u.dir); err != nil {
		return err
	}

	program, err := os.ReadFile(u.newProgram())
	if err != nil {
		return err
	}
	if r.StagedProgram, err = writeBeside(program, u.program, 0o755); err != nil {
		return err
	}
	oldProgram, err := os.ReadFile(u.program)
	if err != nil {
		return err
	}
	if err := writeWhole(filepath.Join(u.dir, "program"), oldProgram, 0o755); err != nil {
		return err
	}
	r.OldProgramSum, r.NewProgramSum = contentSum(oldProgram), contentSum(program)
	r.OldProgram, r.NewProgram = inodeOf(u.program), inodeOf(r.StagedProgram)
	if r.OldProgram == 0 || r.NewProgram == 0 {
		return errors.New("the program cannot be told from the new one")
	}

	ignore := filepath.Join(u.npmRoot, ".gitignore")
	if _, err := os.Lstat(ignore); errors.Is(err, fs.ErrNotExist) {
		if err := os.WriteFile(ignore, []byte("*\n!.gitignore\n"), 0o644); err != nil {
			return err
		}
	}
	folder := packageFolder(u.staged(), u.name)
	if err := os.WriteFile(filepath.Join(folder, markName), []byte(filepath.Base(u.dir)), 0o644); err != nil {
		return err
	}
	if r.NewPackageSum, err = treeSum(folder); err != nil {
		return err
	}
	r.NewPackage = inodeOf(folder)
	if u.before.folder != nil {
		r.OldPackage = inodeOf(packageFolder(u.npmRoot, u.name))
	}
	if err := os.MkdirAll(filepath.Dir(packageFolder(u.npmRoot, u.name)), 0o755); err != nil {
		return err
	}
	if err := u.planFiles(); err != nil {
		return err
	}
	// npm wrote the new package, and does not wait for the disk.
	if err := syncFileSystem(u.dir); err != nil {
		return err
	}
	return r.setPhase(u.dir, phasePrepared)
}

// planFiles decides what every file becomes, keeps the old ones, and writes the new
// ones beside them.
func (u *preparedUpdate) planFiles() error {
	now, err := u.installed()
	if err != nil {
		return err
	}
	if !now.equal(u.before) {
		return errors.New("pi's packages were changed during the update; try again")
	}
	if u.settings, err = readIfThere(u.record.Settings); err != nil {
		return err
	}
	if packageNameIn(u.settings, u.npmRoot) != u.name {
		return errors.New("pi's packages were changed during the update; try again")
	}
	newSettings, err := server.WithPiPackage(u.settings, u.name, packageSource(u.name), u.wanted)
	if err != nil {
		return err
	}
	plan, err := os.ReadFile(filepath.Join(u.staged(), "package-lock.json"))
	if err != nil {
		return err
	}
	manifest, lock := now.manifest, now.lock
	if manifest == nil {
		// As pi and npm make them for the first package.
		manifest = []byte(`{"name":"pi-extensions","private":true}`)
		if lock == nil {
			lock = []byte(`{"name":"pi-extensions","lockfileVersion":3,"requires":true,"packages":{"":{"name":"pi-extensions"}}}`)
		}
	}
	newManifest, newLock, err := server.WithNpmPackage(manifest, lock, plan, u.name)
	if err != nil {
		return err
	}
	type change struct {
		path          string
		before, after []byte
		mode          os.FileMode
	}
	changes := []change{
		{filepath.Join(u.npmRoot, "package-lock.json"), now.lock, newLock, 0o644},
		{filepath.Join(u.npmRoot, "package.json"), now.manifest, newManifest, 0o644},
		{u.record.Settings, u.settings, newSettings, 0o600},
	}
	// Both are for people and scripts. A computer without their folder has none.
	home, _ := os.UserHomeDir()
	ctl, _ := readIfThere(filepath.Join(filepath.Dir(u.newProgram()), "pi-web-ctl"))
	for _, extra := range []change{
		{path: filepath.Join(filepath.Dir(u.program), "pi-web-ctl"), after: ctl, mode: 0o755},
		{path: filepath.Join(home, ".pi", "agent", "pi-web-version"), after: []byte(u.version + "\n"), mode: 0o644},
	} {
		if extra.after == nil || !fileExists(filepath.Dir(extra.path)) {
			continue
		}
		if extra.before, err = readIfThere(extra.path); err != nil {
			return err
		}
		changes = append(changes, extra)
	}

	for _, change := range changes {
		if sameContent(change.before, change.after) {
			continue
		}
		file := exchangedFile{Name: filepath.Base(change.path), NewSum: contentSum(change.after)}
		file.Path, file.Mode = targetOf(change.path, change.mode)
		if change.before != nil {
			file.Kept = file.Name
			if err := writeWhole(filepath.Join(u.dir, file.Kept), change.before, 0o600); err != nil {
				return err
			}
		}
		if file.Staged, err = writeBeside(change.after, file.Path, file.Mode); err != nil {
			return err
		}
		u.record.Files = append(u.record.Files, file)
	}
	return nil
}

// commit is the exchange itself: only renames, while pi's settings are locked, so pi
// never sees the new package with the entry of the old one, or the other way round.
// pi reads its packages at any time, so its package is never missing, and npm does
// not run in pi's folder: the checked folder itself is put there.
func (u *preparedUpdate) commit() error {
	r := &u.record
	if err := r.setPhase(u.dir, phaseChanging); err != nil {
		u.discard()
		return err
	}
	unlock, err := server.LockPiSettings(r.Settings)
	if err != nil {
		u.discard()
		return err
	}
	err = u.replaceAll()
	unlock()
	if err == nil {
		err = r.sync(u.dir)
	}
	if err == nil {
		err = r.setPhase(u.dir, phaseCommitted)
	}
	if err != nil {
		_, err = r.goBack(u.dir, err)
	}
	return err
}

func (u *preparedUpdate) replaceAll() error {
	r := &u.record
	if err := u.step("begin"); err != nil {
		return err
	}
	now, err := u.installed()
	if err != nil {
		return err
	}
	settings, err := readIfThere(r.Settings)
	if err != nil {
		return err
	}
	if !now.equal(u.before) || !sameContent(settings, u.settings) || inodeOf(r.Program) != r.OldProgram {
		return errors.New("pi's packages were changed during the update; try again")
	}
	if err := r.movePackage(u.dir); err != nil {
		return err
	}
	if err := u.step("package"); err != nil {
		return err
	}
	for _, file := range r.Files {
		if err := os.Rename(file.Staged, file.Path); err != nil {
			return err
		}
		if err := u.step(filepath.Base(file.Path)); err != nil {
			return err
		}
	}
	r.forgetNpmNote()
	// Swapped too, so that going back also brings back a link.
	if err := exchangePaths(r.StagedProgram, r.Program); err != nil {
		return err
	}
	if err := u.step("program"); err != nil {
		return err
	}
	if r.packageSide(u.dir) != sideNew {
		return changedMeanwhile(packageFolder(r.NpmRoot, r.Package))
	}
	return nil
}

// discard is for an update that has changed nothing.
func (u *preparedUpdate) discard() {
	u.record.removeStaged()
	_ = trash(u.dir)
	u.release()
}

// release gives the claim to whoever asks next.
func (u *preparedUpdate) release() {
	if u.claim != nil {
		u.claim.Close()
		u.claim = nil
	}
}

// movePackage swaps the package folders. A first package has nothing to swap with.
func (r *exchangeRecord) movePackage(dir string) error {
	live, held := packageFolder(r.NpmRoot, r.Package), r.heldPackage(dir)
	if r.OldPackage != 0 {
		return exchangePaths(held, live)
	}
	if fileExists(held) {
		return os.Rename(held, live) // fails if there is one by now
	}
	return os.Rename(live, held)
}

// heldPackage is the package folder in the recovery folder.
func (r *exchangeRecord) heldPackage(dir string) string {
	return packageFolder(filepath.Join(dir, "packages"), r.Package)
}

// forgetNpmNote deletes npm's note of what is in the folder. Without it npm looks
// for itself.
func (r *exchangeRecord) forgetNpmNote() {
	_ = os.Remove(filepath.Join(r.NpmRoot, "node_modules", ".package-lock.json"))
}

func (r *exchangeRecord) programSide() side {
	inode := inodeOf(r.Program)
	if inode == r.OldProgram && inode != 0 {
		return sideOld
	}
	content, err := os.ReadFile(r.Program)
	switch {
	case err != nil:
		return sideOther
	case inode == r.NewProgram && contentSum(content) == r.NewProgramSum:
		return sideNew
	case inode != r.NewProgram && contentSum(content) == r.OldProgramSum:
		return sideOld // put back from the copy
	}
	return sideOther
}

func (r *exchangeRecord) packageSide(dir string) side {
	live := packageFolder(r.NpmRoot, r.Package)
	inode := inodeOf(live)
	if inode == r.OldPackage {
		return sideOld // both 0: there was none and is none
	}
	mark, err := os.ReadFile(filepath.Join(live, markName))
	if inode == r.NewPackage && err == nil && string(mark) == filepath.Base(dir) {
		return sideNew
	}
	return sideOther
}

// restored is whether program and package are those from before.
func (r *exchangeRecord) restored(dir string) bool {
	return r.programSide() == sideOld && r.packageSide(dir) == sideOld
}

// isComplete is whether what is installed is this update. The phase alone does not
// tell: somebody can have changed something since.
func (r *exchangeRecord) isComplete(dir string) bool {
	if r.Phase != phaseCommitted || r.programSide() != sideNew || r.packageSide(dir) != sideNew {
		return false
	}
	version, _, err := plannedPackage(r.NpmRoot, r.Package)
	return errors.Is(err, fs.ErrNotExist) || "v"+version == r.To
}

// goBack puts back what the exchange has changed so far. It looks at what is there,
// so it does not matter where the exchange or an earlier way back stopped, and
// leaves alone what somebody else changed since. The caller has the claim. The error
// has why in it. restored tells whether the old version can start.
func (r *exchangeRecord) goBack(dir string, why error) (restored bool, err error) {
	if err := r.setPhase(dir, phaseUndoing); err != nil {
		return false, fmt.Errorf("%w; %w: %v. What was installed before is in %s", why, server.ErrGoingBackFailed, err, dir)
	}
	// A pi-web that was killed during the exchange left its lock, which counts as
	// left behind only after 10 seconds.
	unlock, err := server.LockPiSettings(r.Settings)
	for deadline := time.Now().Add(goBackLockWait); err != nil && time.Now().Before(deadline); {
		unlock, err = server.LockPiSettings(r.Settings)
	}
	if err != nil {
		// Not kept: the next start tries again.
		return false, fmt.Errorf("%w; %w: %v. What was installed before is in %s", why, server.ErrGoingBackFailed, err, dir)
	}
	// Each by itself: one that fails must not keep the others from it.
	failed := []error{r.programBack(dir)}
	r.undoStep("program")
	for _, file := range slices.Backward(r.Files) {
		failed = append(failed, r.fileBack(dir, file))
		r.undoStep(filepath.Base(file.Path))
	}
	failed = append(failed, r.packageBack(dir))
	r.undoStep("package")
	r.forgetNpmNote()
	unlock()
	failed = append(failed, r.sync(dir))

	restored = r.restored(dir)
	undoErr := errors.Join(failed...)
	if undoErr == nil && !restored {
		undoErr = changedMeanwhile("pi-web")
	}
	if undoErr != nil {
		why = fmt.Errorf("%w; %w: %v. What was installed before is kept in %s", why, server.ErrGoingBackFailed, undoErr, dir)
		// It can be a link, of which the recovery folder has only what it led to.
		if inodeOf(r.StagedProgram) == r.OldProgram {
			why = fmt.Errorf("%w. The program from before is %s", why, r.StagedProgram)
		}
		return restored, keep(dir, why)
	}
	if err := r.setPhase(dir, phaseUndone); err != nil {
		return true, errors.Join(why, err)
	}
	return true, r.cleanUpUndone(dir, why)
}

func (r *exchangeRecord) undoStep(name string) {
	if r.atStep != nil {
		r.atStep(name)
	}
}

func (r *exchangeRecord) programBack(dir string) error {
	switch r.programSide() {
	case sideOld:
		return nil
	case sideOther:
		return changedMeanwhile(r.Program)
	}
	if inodeOf(r.StagedProgram) == r.OldProgram {
		return exchangePaths(r.StagedProgram, r.Program)
	}
	return replaceFile(filepath.Join(dir, "program"), r.Program, 0o755)
}

func (r *exchangeRecord) fileBack(dir string, f exchangedFile) error {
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
	case r.isOfPackage(f) && r.packageSide(dir) == sideOther && fileExists(packageFolder(r.NpmRoot, r.Package)):
		return changedMeanwhile(f.Path) // it now describes the package of somebody else
	case current == nil:
		return changedMeanwhile(f.Path)
	case contentSum(current) != f.NewSum:
		// Somebody else wrote it since. An entry for a package that is gone would make
		// pi install the newest one, unchecked, so what the update added goes alone.
		rest, err := r.withoutUpdate(f, current, before)
		if err != nil {
			return fmt.Errorf("%w: %v", changedMeanwhile(f.Path), err)
		}
		if sameContent(rest, current) {
			return nil
		}
		return writeWhole(f.Path, rest, f.Mode)
	case before == nil:
		return os.Remove(f.Path)
	}
	return writeWhole(f.Path, before, f.Mode)
}

// isOfPackage is whether the file says which package pi and npm have.
func (r *exchangeRecord) isOfPackage(f exchangedFile) bool {
	return slices.Contains([]string{"settings.json", "package.json", "package-lock.json"}, f.Name)
}

func (r *exchangeRecord) withoutUpdate(f exchangedFile, current, before []byte) ([]byte, error) {
	switch f.Name {
	case "settings.json":
		return server.WithoutPiPackage(current, before, r.Package, packageSource(r.Package))
	case "package.json":
		return server.WithOldDependency(current, before, r.Package, "^"+strings.TrimPrefix(r.To, "v"))
	}
	return nil, errors.New("it cannot be told apart from the update")
}

func (r *exchangeRecord) packageBack(dir string) error {
	switch r.packageSide(dir) {
	case sideOld:
		return nil
	case sideOther:
		return changedMeanwhile(packageFolder(r.NpmRoot, r.Package))
	}
	if r.OldPackage != 0 && inodeOf(r.heldPackage(dir)) != r.OldPackage {
		return fmt.Errorf("the old package is not in %s any more", dir)
	}
	return r.movePackage(dir)
}

func changedMeanwhile(path string) error {
	return fmt.Errorf("%s was changed by something else and is left as it is", path)
}

// sync waits until the renames are on disk.
func (r *exchangeRecord) sync(dir string) error {
	folders := []string{r.NpmRoot, filepath.Dir(packageFolder(r.NpmRoot, r.Package)), filepath.Dir(r.heldPackage(dir)), filepath.Dir(r.Program)}
	for _, file := range r.Files {
		folders = append(folders, filepath.Dir(file.Path))
	}
	slices.Sort(folders)
	var failed []error
	for _, folder := range slices.Compact(folders) {
		failed = append(failed, syncFolder(folder))
	}
	return errors.Join(failed...)
}

// removeStaged deletes the new files that are not in place. What has another inode
// than the new program is not ours to delete.
func (r *exchangeRecord) removeStaged() {
	if r.StagedProgram != "" && (r.NewProgram == 0 || inodeOf(r.StagedProgram) == r.NewProgram) {
		_ = os.Remove(r.StagedProgram)
	}
	for _, file := range r.Files {
		_ = os.Remove(file.Staged)
	}
}

func (r *exchangeRecord) cleanUpUndone(dir string, why error) error {
	r.removeStaged()
	// The new package was in place for a while. If somebody wrote into it, that is
	// the only copy.
	if sum, err := treeSum(r.heldPackage(dir)); err != nil || sum != r.NewPackageSum {
		return keep(dir, fmt.Errorf("%w. Everything is as before, but something wrote into the new package meanwhile; it is kept in %s", why, dir))
	}
	_ = trash(dir)
	return why
}

// finish makes the new version final and deletes the old one. The caller has the
// claim.
func (r *exchangeRecord) finish(dir string) error {
	if r.Phase != phaseFinal {
		if err := r.setPhase(dir, phaseFinal); err != nil {
			return err
		}
	}
	mark := filepath.Join(packageFolder(r.NpmRoot, r.Package), markName)
	if content, err := os.ReadFile(mark); err == nil && string(content) == filepath.Base(dir) {
		_ = os.Remove(mark)
	}
	if inodeOf(r.StagedProgram) == r.OldProgram {
		_ = os.Remove(r.StagedProgram)
	}
	return trash(dir)
}

// keep makes later starts and updates leave the folder alone. It returns why.
func keep(dir string, why error) error {
	return errors.Join(why, writeWhole(filepath.Join(dir, keptName), []byte(why.Error()+"\n"), 0o600))
}

// trash deletes a recovery folder. It gets the name of a preparation first, so that
// one that is deleted half way is not taken for a recovery.
func trash(dir string) error {
	unused := strings.Replace(dir, recoveryPrefix, preparingPrefix, 1)
	if err := os.Rename(dir, unused); err != nil {
		return err
	}
	_ = syncFolder(filepath.Dir(dir))
	return os.RemoveAll(unused)
}
