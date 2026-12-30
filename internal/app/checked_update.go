package app

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/provenance"
	"pi-web/internal/server"
	"pi-web/internal/updater"
)

// An update is prepared in a folder of its own, where nothing that pi or pi-web
// uses changes, and checked there. Only then is it exchanged with what is
// installed. See docs/sequence-flows/server-startup.md, "Install and update".

// checkProvenance is replaced in tests.
var checkProvenance = provenance.Check

const (
	preparingPrefix = ".pi-web-update-"
	// recoveryPrefix names the folder from the moment that the exchange begins. It
	// then holds what was installed before, and is deleted only after a success.
	recoveryPrefix = ".pi-web-recovery-"
)

type preparedUpdate struct {
	version string
	program string // the installed program, which is replaced
	npmRoot string // where pi has its packages
	// dir holds everything below. It is in npmRoot, because folders can be
	// exchanged only on one file system. Neither pi nor npm looks into it.
	dir    string
	before installedPackage
	// checked is what the checked package folder holds, see treeSum.
	checked string
	// atStep is for tests, which make a step fail or change something there.
	atStep func(step string) error
}

// installedPackage is what an update found. A file that is not there is nil.
type installedPackage struct {
	manifest, lock []byte
	folder         os.FileInfo
}

func (a installedPackage) equal(b installedPackage) bool {
	return sameContent(a.manifest, b.manifest) && sameContent(a.lock, b.lock) &&
		(a.folder == nil) == (b.folder == nil) && (a.folder == nil || untouched(a.folder, b.folder))
}

// untouched also compares the time: a new file or folder can get the number of a
// deleted one, which is all that os.SameFile looks at.
func untouched(a, b os.FileInfo) bool {
	return os.SameFile(a, b) && a.ModTime().Equal(b.ModTime()) && a.Size() == b.Size()
}

// sameContent tells a missing file from an empty one.
func sameContent(a, b []byte) bool { return (a == nil) == (b == nil) && bytes.Equal(a, b) }

// canCheckUpdates is false where the update still goes through `pi install`:
// on Windows, and when the user set another package manager for pi.
func canCheckUpdates() (bool, error) {
	if runtime.GOOS == "windows" {
		return false, nil
	}
	var settings struct {
		NpmCommand []string `json:"npmCommand"`
	}
	err := readJSON(piSettingsPath(), &settings)
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		return false, fmt.Errorf("pi's settings cannot be read: %w", err)
	}
	return len(settings.NpmCommand) == 0 || slices.Equal(settings.NpmCommand, []string{"npm"}), nil
}

func piSettingsPath() string { return filepath.Join(agentdir.Path(), "settings.json") }

func installChecked(ctx context.Context, program string) error {
	update, err := prepareUpdate(ctx, program)
	if err != nil || update == nil {
		return err
	}
	return update.exchange()
}

// prepareUpdate downloads and checks the newest release. It returns nil when that
// is installed already.
func prepareUpdate(ctx context.Context, program string) (update *preparedUpdate, err error) {
	npmRoot := filepath.Join(agentdir.Path(), "npm")
	if err := os.MkdirAll(npmRoot, 0o755); err != nil {
		return nil, err
	}
	// npm writes wrong paths into package-lock.json when it is given a link.
	if npmRoot, err = filepath.EvalSymlinks(npmRoot); err != nil {
		return nil, err
	}
	removeOldPreparations(npmRoot)
	dir, err := os.MkdirTemp(npmRoot, preparingPrefix)
	if err != nil {
		return nil, err
	}
	u := &preparedUpdate{program: program, npmRoot: npmRoot, dir: dir}
	defer func() {
		if update == nil {
			_ = os.RemoveAll(dir)
		}
	}()
	if u.before, err = u.installed(); err != nil {
		return nil, err
	}
	if u.before.folder != nil && !u.before.folder.IsDir() {
		return nil, fmt.Errorf("%s is a link, not an installed package; update it the way it was made", packageFolder(npmRoot))
	}
	// Now, and again when it counts: no download for what is refused in the end.
	settings, err := readIfThere(piSettingsPath())
	if err != nil {
		return nil, err
	}
	if _, err := server.WithPiPackage(settings, provenance.Package, installPackage); err != nil {
		return nil, err
	}
	if err := errors.Join(canExchange(npmRoot), canExchange(filepath.Dir(program))); err != nil {
		return nil, err
	}
	for _, folder := range []string{u.staged(), filepath.Join(dir, "home")} {
		if err := os.Mkdir(folder, 0o700); err != nil {
			return nil, err
		}
	}
	if err := os.WriteFile(filepath.Join(u.staged(), "package.json"), []byte(`{"private":true}`), 0o600); err != nil {
		return nil, err
	}

	// The plan names the version and the SHA-512 of the package and of all it
	// needs. Nothing of them is downloaded or run yet.
	spec := strings.TrimPrefix(installPackage, "npm:")
	if err := u.npm(ctx, "install", spec, "--package-lock-only"); err != nil {
		return nil, err
	}
	version, sha512, err := plannedPackage(u.staged())
	if err != nil {
		return nil, err
	}
	u.version = "v" + version
	installed := programVersion(ctx, program)
	if updater.Newer(installed, u.version) {
		return nil, fmt.Errorf("npm offers %s, which is older than %s", u.version, installed)
	}
	if installed == u.version && packageVersion(npmRoot) == version {
		return nil, nil
	}
	if installScriptDenied(npmRoot, version) {
		return nil, fmt.Errorf("%s was not installed: allowScripts in %s denies its installer", u.version, filepath.Join(npmRoot, "package.json"))
	}
	if err := checkProvenance(ctx, version, sha512); err != nil {
		return nil, err
	}

	// npm refuses a package that does not have the SHA-512 of the plan.
	if err := u.npm(ctx, "ci"); err != nil {
		return nil, err
	}
	packageRoot := packageFolder(u.staged())
	if got := packageVersion(u.staged()); got != version {
		return nil, fmt.Errorf("npm installed %q instead of %s", got, version)
	}
	if _, err := os.Stat(filepath.Join(packageRoot, "checksums.txt")); err != nil {
		// Its installer would ask GitHub instead, which only notices a bad download.
		return nil, fmt.Errorf("%s has no checksums for its program", u.version)
	}
	node, env := nodeTool("node")
	installer := inPlace(exec.CommandContext(ctx, node, filepath.Join(packageRoot, "scripts", "run-lifecycle.mjs")))
	home, _ := os.UserHomeDir()
	installer.Env = append(installer.Env, env...)
	// A home of its own: the installer notes the version there, which is only true
	// after the exchange. curl still finds the user's settings, such as a proxy.
	installer.Env = append(installer.Env,
		"PI_WEB_INSTALL_DIR="+filepath.Join(dir, "bin"), "HOME="+filepath.Join(dir, "home"), "CURL_HOME="+home)
	if err := runCaptured(installer); err != nil {
		return nil, fmt.Errorf("installing the program of %s failed: %w", u.version, err)
	}
	if got := programVersion(ctx, u.newProgram()); got != u.version {
		return nil, fmt.Errorf("the program of %s reports %q", u.version, got)
	}
	return u, nil
}

// removeOldPreparations deletes what a pi-web that was killed left. Recovery
// folders stay.
func removeOldPreparations(npmRoot string) {
	left, _ := filepath.Glob(filepath.Join(npmRoot, preparingPrefix+"*"))
	for _, dir := range left {
		if info, err := os.Lstat(dir); err == nil && time.Since(info.ModTime()) > time.Hour {
			_ = os.RemoveAll(dir)
		}
	}
}

func (u *preparedUpdate) staged() string { return filepath.Join(u.dir, "packages") }

func (u *preparedUpdate) newProgram() string {
	return filepath.Join(u.dir, "bin", filepath.Base(u.program))
}

func (u *preparedUpdate) installed() (found installedPackage, err error) {
	if found.manifest, err = readIfThere(filepath.Join(u.npmRoot, "package.json")); err != nil {
		return found, err
	}
	if found.lock, err = readIfThere(filepath.Join(u.npmRoot, "package-lock.json")); err != nil {
		return found, err
	}
	// The folder counts, not whether its package.json can be read.
	found.folder, err = os.Lstat(packageFolder(u.npmRoot))
	if errors.Is(err, fs.ErrNotExist) {
		return found, nil
	}
	return found, err
}

// canExchange tries it before anything is downloaded.
func canExchange(folder string) error {
	dir, err := os.MkdirTemp(folder, preparingPrefix+"try-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(dir)
	a, b := filepath.Join(dir, "a"), filepath.Join(dir, "b")
	if err := errors.Join(os.Mkdir(a, 0o700), os.Mkdir(b, 0o700)); err != nil {
		return err
	}
	if err := exchangePaths(a, b); err != nil {
		return fmt.Errorf("the file system of %s cannot exchange two files in one step (%w); update with /pi-web update in pi", folder, err)
	}
	return nil
}

// exchange puts the prepared update in place, or everything back as it was. pi
// reads its settings and packages at any time, so pi's package is never missing,
// and npm does not run in pi's folder: the checked folder itself is put there.
func (u *preparedUpdate) exchange() (err error) {
	recovery := strings.Replace(u.dir, preparingPrefix, recoveryPrefix, 1)
	if err := os.Rename(u.dir, recovery); err != nil {
		return err
	}
	u.dir = recovery
	goneBack := true
	defer func() {
		if goneBack {
			_ = os.RemoveAll(recovery)
		}
	}()

	// Everything slow comes before pi's settings are locked, because pi waits only
	// 200 ms for them. A full disk or a folder without write access is noticed here.
	staged, err := copyBeside(u.newProgram(), u.program, 0o755)
	if err != nil {
		return err
	}
	newProgram, err := os.Lstat(staged)
	if err != nil {
		return errors.Join(err, os.Remove(staged))
	}
	defer func() {
		// The commit swaps this path with the program. If going back failed, the old
		// program is here, and it can be a link, which the recovery folder has not.
		if there, statErr := os.Lstat(staged); !goneBack && statErr == nil && !os.SameFile(there, newProgram) {
			err = fmt.Errorf("%w. The program from before is %s", err, staged)
			return
		}
		_ = os.Remove(staged)
	}()
	// Else the file system may do it at the rename, which then takes seconds.
	if err := syncFile(staged); err != nil {
		return err
	}
	if err := copyFile(u.program, u.oldProgram(), 0o755); err != nil {
		return err
	}
	ignore := filepath.Join(u.npmRoot, ".gitignore")
	if _, err := os.Lstat(ignore); errors.Is(err, fs.ErrNotExist) {
		if err := os.WriteFile(ignore, []byte("*\n!.gitignore\n"), 0o644); err != nil {
			return err
		}
	}
	if u.checked, err = treeSum(packageFolder(u.staged())); err != nil {
		return err
	}
	if goneBack, err = u.commit(staged); err != nil {
		// The new package was in place for a moment. If somebody wrote into it, that
		// is the only copy.
		if sum, sumErr := treeSum(packageFolder(u.staged())); goneBack && (sumErr != nil || sum != u.checked) {
			goneBack = false
			err = fmt.Errorf("%w. Everything is as before, but something wrote into the new package meanwhile; it is kept in %s", err, u.dir)
		}
		return err
	}

	// Both are for people and scripts; the update is right without them.
	if ctl := filepath.Join(filepath.Dir(u.newProgram()), "pi-web-ctl"); fileExists(ctl) {
		if err := replaceFile(ctl, filepath.Join(filepath.Dir(u.program), "pi-web-ctl"), 0o755); err != nil {
			fmt.Fprintf(os.Stderr, "update: pi-web-ctl: %v\n", err)
		}
	}
	if home, err := os.UserHomeDir(); err == nil {
		if err := os.WriteFile(filepath.Join(home, ".pi", "agent", "pi-web-version"), []byte(u.version+"\n"), 0o644); err != nil {
			fmt.Fprintf(os.Stderr, "update: %v\n", err)
		}
	}
	return nil
}

func (u *preparedUpdate) oldProgram() string { return filepath.Join(u.dir, "program") }

// commit is the exchange itself, while pi's settings are locked: pi never sees
// the new package with the entry of the old one, or the other way round. If it
// fails, goneBack tells whether everything is as it was.
func (u *preparedUpdate) commit(staged string) (goneBack bool, err error) {
	settingsPath := piSettingsPath()
	unlock, err := server.LockPiSettings(settingsPath)
	if err != nil {
		return true, err
	}
	defer unlock()
	goneBack = true
	var undo []func() error
	defer func() {
		if err != nil {
			// Each by itself: one that fails must not keep the others from it.
			var failed []error
			for _, step := range slices.Backward(undo) {
				failed = append(failed, step())
			}
			if undoErr := errors.Join(failed...); undoErr != nil {
				err = fmt.Errorf("%w. Going back failed too: %v. What was installed before is kept in %s", err, undoErr, u.dir)
				goneBack = false
			}
		}
	}()
	step := func(name string) error {
		if u.atStep == nil {
			return nil
		}
		return u.atStep(name)
	}

	if err := step("begin"); err != nil {
		return true, err
	}
	now, err := u.installed()
	if err != nil {
		return true, err
	}
	if !now.equal(u.before) {
		return true, errors.New("pi's packages were changed during the update; try again")
	}
	settings, err := readIfThere(settingsPath)
	if err != nil {
		return true, err
	}
	newSettings, err := server.WithPiPackage(settings, provenance.Package, installPackage)
	if err != nil {
		return true, err
	}
	plan, err := os.ReadFile(filepath.Join(u.staged(), "package-lock.json"))
	if err != nil {
		return true, err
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
		return true, err
	}
	for name, content := range map[string][]byte{"settings.json": settings, "package.json": now.manifest, "package-lock.json": now.lock} {
		if content != nil {
			if err := os.WriteFile(filepath.Join(u.dir, name), content, 0o600); err != nil {
				return true, err
			}
		}
	}

	live, checkedFolder := packageFolder(u.npmRoot), packageFolder(u.staged())
	move := exchangePaths
	if now.folder == nil {
		// Fails if there is one by now.
		move = os.Rename
		if err := os.MkdirAll(filepath.Dir(live), 0o755); err != nil {
			return true, err
		}
	}
	if err := move(checkedFolder, live); err != nil {
		return true, err
	}
	// Before anything else can fail: the old package is in the recovery folder now.
	var placed os.FileInfo
	undo = append(undo, func() error {
		if placed != nil {
			if current, err := os.Lstat(live); err != nil || !untouched(current, placed) {
				return changedMeanwhile(live)
			}
		}
		return move(live, checkedFolder)
	})
	if err := step("moved"); err != nil {
		return true, err
	}
	// After the move, which can change the time of a folder.
	if placed, err = os.Lstat(live); err != nil {
		return true, err
	}
	if err := step("package"); err != nil {
		return true, err
	}
	for _, file := range []struct {
		path        string
		before, new []byte
		mode        os.FileMode
	}{
		{filepath.Join(u.npmRoot, "package-lock.json"), now.lock, newLock, 0o644},
		{filepath.Join(u.npmRoot, "package.json"), now.manifest, newManifest, 0o644},
		{settingsPath, settings, newSettings, 0o600},
	} {
		if sameContent(file.before, file.new) {
			continue
		}
		if err := writeWhole(file.path, file.new, file.mode); err != nil {
			return true, err
		}
		undo = append(undo, func() error { return putBack(file.path, file.before, file.new, file.mode) })
		if err := step(filepath.Base(file.path)); err != nil {
			return true, err
		}
	}
	// npm's note of what is in the folder. Without it npm looks for itself.
	_ = os.Remove(filepath.Join(u.npmRoot, "node_modules", ".package-lock.json"))

	// Exchanged too, so that going back also brings back a link.
	if err := exchangePaths(staged, u.program); err != nil {
		return true, err
	}
	undo = append(undo, func() error {
		if same, err := sameFiles(u.program, u.newProgram()); err != nil || !same {
			return changedMeanwhile(u.program)
		}
		return exchangePaths(staged, u.program)
	})
	if err := step("program"); err != nil {
		return true, err
	}

	return true, nil
}

// treeSum changes with every name, mode and content in a folder.
func treeSum(folder string) (string, error) {
	sum := sha256.New()
	err := filepath.WalkDir(folder, func(path string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		info, err := entry.Info()
		if err != nil {
			return err
		}
		name, err := filepath.Rel(folder, path)
		if err != nil {
			return err
		}
		size := int64(0)
		if info.Mode().IsRegular() {
			size = info.Size()
		}
		fmt.Fprintf(sum, "%q %v %d\n", name, info.Mode(), size)
		switch {
		case info.Mode().IsRegular():
			file, err := os.Open(path)
			if err != nil {
				return err
			}
			defer file.Close()
			_, err = io.Copy(sum, file)
			return err
		case info.Mode()&fs.ModeSymlink != 0:
			target, err := os.Readlink(path)
			fmt.Fprintf(sum, "%q", target)
			return err
		}
		return nil
	})
	return string(sum.Sum(nil)), err
}

func sameFiles(a, b string) (bool, error) {
	contentA, errA := os.ReadFile(a)
	contentB, errB := os.ReadFile(b)
	return bytes.Equal(contentA, contentB), errors.Join(errA, errB)
}

func changedMeanwhile(path string) error {
	return fmt.Errorf("%s was changed by something else and is left as it is", path)
}

// putBack undoes writeWhole, unless somebody else wrote the file since.
func putBack(path string, before, written []byte, mode os.FileMode) error {
	current, err := readIfThere(path)
	if err != nil {
		return err
	}
	if !sameContent(current, written) {
		return changedMeanwhile(path)
	}
	if before == nil {
		return os.Remove(path)
	}
	return writeWhole(path, before, mode)
}

// writeWhole never leaves half a file. It writes through a link and keeps the
// mode of a file that is there.
func writeWhole(path string, content []byte, mode os.FileMode) error {
	if target, err := filepath.EvalSymlinks(path); err == nil {
		path = target
		if info, err := os.Stat(path); err == nil {
			mode = info.Mode().Perm()
		}
	}
	staged, err := writeBeside(content, path, mode)
	if err != nil {
		return err
	}
	defer os.Remove(staged)
	return os.Rename(staged, path)
}

// readIfThere returns nil for a file that is not there. A link to nothing is an
// error: writing would replace the link, and going back would remove it.
func readIfThere(path string) ([]byte, error) {
	content, err := os.ReadFile(path)
	if errors.Is(err, fs.ErrNotExist) {
		if _, err := os.Lstat(path); err == nil {
			return nil, fmt.Errorf("%s is a link to a file that does not exist", path)
		}
		return nil, nil
	}
	if content == nil && err == nil {
		content = []byte{}
	}
	return content, err
}

// npm works only in the staged folder, and never runs a script of a package.
// "nested" keeps all that pi-web needs inside its own folder.
func (u *preparedUpdate) npm(ctx context.Context, args ...string) error {
	npm, env := nodeTool("npm")
	args = append(args, "--prefix", u.staged(), "--install-strategy=nested", "--package-lock",
		"--ignore-scripts", "--legacy-peer-deps", "--no-audit", "--no-fund")
	cmd := inPlace(exec.CommandContext(ctx, npm, args...))
	cmd.Dir = u.staged()
	cmd.Env = append(cmd.Env, env...)
	if err := runCaptured(cmd); err != nil {
		return fmt.Errorf("npm failed: %w", err)
	}
	return nil
}

// nodeTool finds node or npm. pi's installer can put them where only pi's own
// launcher looks.
func nodeTool(name string) (path string, env []string) {
	data := os.Getenv("XDG_DATA_HOME")
	if data == "" {
		home, _ := os.UserHomeDir()
		data = filepath.Join(home, ".local", "share")
	}
	bin := filepath.Join(data, "pi-node", "current", "bin")
	if !fileExists(filepath.Join(bin, "node")) {
		return name, nil
	}
	return filepath.Join(bin, name), []string{"PATH=" + bin + string(os.PathListSeparator) + os.Getenv("PATH")}
}

func plannedPackage(folder string) (version string, sha512 []byte, err error) {
	var lock struct {
		Packages map[string]struct {
			Version   string `json:"version"`
			Integrity string `json:"integrity"`
		} `json:"packages"`
	}
	if err := readJSON(filepath.Join(folder, "package-lock.json"), &lock); err != nil {
		return "", nil, fmt.Errorf("npm made no plan: %w", err)
	}
	planned := lock.Packages["node_modules/"+provenance.Package]
	// Exactly one: with several, npm accepts a package that has any of them.
	encoded, ok := strings.CutPrefix(planned.Integrity, "sha512-")
	sha512, err = base64.StdEncoding.DecodeString(encoded)
	if planned.Version == "" || !ok || err != nil || len(sha512) != 64 {
		return "", nil, fmt.Errorf("npm gives no SHA-512 for %s", provenance.Package)
	}
	return planned.Version, sha512, nil
}

func packageFolder(npmRoot string) string {
	return filepath.Join(npmRoot, "node_modules", filepath.FromSlash(provenance.Package))
}

// packageVersion is "" when the package is not installed.
func packageVersion(npmRoot string) string {
	var pkg struct {
		Version string `json:"version"`
	}
	_ = readJSON(filepath.Join(packageFolder(npmRoot), "package.json"), &pkg)
	return pkg.Version
}

func fileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

func copyFile(from, to string, mode os.FileMode) error {
	content, err := os.ReadFile(from)
	if err != nil {
		return err
	}
	if err := os.WriteFile(to, content, mode); err != nil {
		return err
	}
	// Not what the umask left, nor the mode of a file that was there.
	return os.Chmod(to, mode)
}

func syncFile(path string) error {
	file, err := os.OpenFile(path, os.O_RDWR, 0)
	if err != nil {
		return err
	}
	return errors.Join(file.Sync(), file.Close())
}

// replaceFile also works while the old file is a program that runs.
func replaceFile(from, to string, mode os.FileMode) error {
	staged, err := copyBeside(from, to, mode)
	if err != nil {
		return err
	}
	defer os.Remove(staged)
	return os.Rename(staged, to)
}

func copyBeside(from, path string, mode os.FileMode) (staged string, err error) {
	content, err := os.ReadFile(from)
	if err != nil {
		return "", err
	}
	return writeBeside(content, path, mode)
}

// writeBeside writes a new file next to path. Its name is not used yet: what an
// interrupted update left, such as a link, is never written through.
func writeBeside(content []byte, path string, mode os.FileMode) (staged string, err error) {
	file, err := os.CreateTemp(filepath.Dir(path), "."+filepath.Base(path)+".pi-web-*")
	if err != nil {
		return "", err
	}
	_, err = file.Write(content)
	if err = errors.Join(err, file.Chmod(mode), file.Close()); err != nil {
		return "", errors.Join(err, os.Remove(file.Name()))
	}
	return file.Name(), nil
}
