package app

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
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
	name    string // of the npm package
	version string
	from    string // the version that is installed
	program string // the installed program, which is replaced
	wanted  string // see prepareUpdate
	npmRoot string // where pi has its packages
	// dir holds everything below. It is in npmRoot, because folders can be
	// exchanged only on one file system. Neither pi nor npm looks into it.
	dir    string
	before installedPackage
	record exchangeRecord
	// claim is held from begin on, see claimFolder.
	claim    *os.File
	settings []byte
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
	update, err := prepareUpdate(ctx, program, "", server.SettledRelease{})
	if err != nil || update == nil {
		return err
	}
	return update.exchange()
}

// exchange puts the prepared update in place, or everything back as it was. An error
// means that the update is not in place.
func (u *preparedUpdate) exchange() error {
	if err := u.begin(); err != nil {
		return err
	}
	defer u.release()
	if err := u.commit(); err != nil {
		return err
	}
	// Only the old files are left to delete. The next start of pi-web, or the next
	// "package add", does it too.
	if err := u.record.finish(u.dir); err != nil {
		fmt.Fprintf(os.Stderr, "update: %s is in place, but the files from before could not be deleted: %v\n", u.version, err)
	}
	return nil
}

// prepareUpdate downloads and checks the version wanted, or the newest release for
// "". A version that is wanted is that of the installed program, which must be the
// published one and stays. It returns nil when everything is installed already.
//
// only is for "": the newest release has to be this one, or nothing is downloaded.
func prepareUpdate(ctx context.Context, program, wanted string, only server.SettledRelease) (update *preparedUpdate, err error) {
	if err := settleUpdates(""); err != nil {
		return nil, err
	}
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
	u := &preparedUpdate{program: program, npmRoot: npmRoot, dir: dir, wanted: wanted}
	defer func() {
		if update == nil {
			_ = os.RemoveAll(dir)
		}
		err = nameTimeLimit(ctx, err)
	}()
	settings, err := readIfThere(piSettingsPath())
	if err != nil {
		return nil, err
	}
	u.name = packageNameIn(settings, npmRoot)
	if u.before, err = u.installed(); err != nil {
		return nil, err
	}
	if u.before.folder != nil && !u.before.folder.IsDir() {
		return nil, fmt.Errorf("%s is a link, not an installed package; update it the way it was made", packageFolder(npmRoot, u.name))
	}
	// Now, and again when it counts: no download for what is refused in the end.
	newSettings, err := server.WithPiPackage(settings, u.name, packageSource(u.name), wanted)
	if err != nil {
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
	spec := u.name + packageChannel
	if wanted != "" {
		spec = u.name + "@" + wanted
	}
	plan := []string{"install", spec, "--package-lock-only"}
	if !only.Before.IsZero() {
		plan = append(plan, "--before="+only.Before.UTC().Format(time.RFC3339))
	}
	if err := u.npm(ctx, plan...); err != nil {
		return nil, err
	}
	version, sha512, err := plannedPackage(u.staged(), u.name)
	if err != nil {
		return nil, err
	}
	if wanted != "" && version != wanted {
		return nil, fmt.Errorf("npm offers %s instead of %s", version, wanted)
	}
	if only.Version != "" && version != strings.TrimPrefix(only.Version, "v") {
		return nil, fmt.Errorf("%w: npm offers %s instead of %s", server.ErrOtherRelease, version, only.Version)
	}
	u.version = "v" + version
	installed := programVersion(ctx, program)
	u.from = installed
	if updater.Newer(installed, u.version) {
		return nil, fmt.Errorf("npm offers %s, which is older than %s", u.version, installed)
	}
	isComplete := wanted == "" ||
		sameContent(settings, newSettings) && fileExists(filepath.Join(filepath.Dir(program), "pi-web-ctl"))
	if installed == u.version && packageVersion(npmRoot, u.name) == version && isComplete {
		return nil, nil
	}
	if installScriptDenied(npmRoot, u.name, version) {
		return nil, fmt.Errorf("%s was not installed: allowScripts in %s denies its installer", u.version, filepath.Join(npmRoot, "package.json"))
	}
	if err := checkProvenance(ctx, u.name, version, sha512); err != nil {
		return nil, err
	}

	// npm refuses a package that does not have the SHA-512 of the plan.
	if err := u.npm(ctx, "ci"); err != nil {
		return nil, err
	}
	packageRoot := packageFolder(u.staged(), u.name)
	if got := packageVersion(u.staged(), u.name); got != version {
		return nil, fmt.Errorf("npm installed %q instead of %s", got, version)
	}
	if _, err := os.Stat(filepath.Join(packageRoot, "checksums.txt")); err != nil {
		// Its installer would ask GitHub instead, which only notices a bad download.
		return nil, fmt.Errorf("%s has no checksums for its program", u.version)
	}
	if wanted != "" {
		if err := u.takeInstalledProgram(packageRoot); err != nil {
			return nil, err
		}
		return u, nil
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
	found.folder, err = os.Lstat(packageFolder(u.npmRoot, u.name))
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
	inode := inodeOf(a)
	if err := exchangePaths(a, b); err != nil {
		return fmt.Errorf("the file system of %s cannot exchange two files in one step (%w); update with /pi-web update in pi", folder, err)
	}
	if inode == 0 || inodeOf(b) != inode {
		return fmt.Errorf("the file system of %s does not keep the numbers of its files; update with /pi-web update in pi", folder)
	}
	return nil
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
	return hex.EncodeToString(sum.Sum(nil)), err
}

// writeWhole never leaves half a file, also when the computer goes off. It writes
// through a link and keeps the mode of a file that is there.
func writeWhole(path string, content []byte, mode os.FileMode) error {
	path, mode = targetOf(path, mode)
	staged, err := writeBeside(content, path, mode)
	if err != nil {
		return err
	}
	defer os.Remove(staged)
	if err := os.Rename(staged, path); err != nil {
		return err
	}
	return syncFolder(filepath.Dir(path))
}

// targetOf returns where a link leads, and the mode of a file that is there.
func targetOf(path string, mode os.FileMode) (string, os.FileMode) {
	target, err := filepath.EvalSymlinks(path)
	if err != nil {
		return path, mode
	}
	if info, err := os.Stat(target); err == nil {
		mode = info.Mode().Perm()
	}
	return target, mode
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

func plannedPackage(folder, name string) (version string, sha512 []byte, err error) {
	var lock struct {
		Packages map[string]struct {
			Version   string `json:"version"`
			Integrity string `json:"integrity"`
		} `json:"packages"`
	}
	if err := readJSON(filepath.Join(folder, "package-lock.json"), &lock); err != nil {
		return "", nil, fmt.Errorf("npm made no plan: %w", err)
	}
	planned := lock.Packages["node_modules/"+name]
	// Exactly one: with several, npm accepts a package that has any of them.
	encoded, ok := strings.CutPrefix(planned.Integrity, "sha512-")
	sha512, err = base64.StdEncoding.DecodeString(encoded)
	if planned.Version == "" || !ok || err != nil || len(sha512) != 64 {
		return "", nil, fmt.Errorf("npm gives no SHA-512 for %s", name)
	}
	return planned.Version, sha512, nil
}

func packageFolder(npmRoot, name string) string {
	return filepath.Join(npmRoot, "node_modules", filepath.FromSlash(name))
}

// packageVersion is "" when the package is not installed.
func packageVersion(npmRoot, name string) string {
	var pkg struct {
		Version string `json:"version"`
	}
	_ = readJSON(filepath.Join(packageFolder(npmRoot, name), "package.json"), &pkg)
	return pkg.Version
}

func fileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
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
	if err = errors.Join(err, file.Chmod(mode), file.Sync(), file.Close()); err != nil {
		return "", errors.Join(err, os.Remove(file.Name()))
	}
	return file.Name(), nil
}
