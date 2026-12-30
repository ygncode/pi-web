package app

import (
	"bytes"
	"context"
	"encoding/base64"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"slices"
	"strings"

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

var npmFiles = []string{"package.json", "package-lock.json"}

type preparedUpdate struct {
	version string
	program string // the installed program, which is replaced
	dir     string // holds everything below
	planned string // package.json and package-lock.json, and the packages
	npmRoot string // where pi has its packages
	before  map[string][]byte
}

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
	if update != nil {
		defer os.RemoveAll(update.dir)
	}
	if err != nil || update == nil {
		return err
	}
	return update.exchange(ctx)
}

// prepareUpdate downloads and checks the newest release. It returns nil when that
// is installed already.
func prepareUpdate(ctx context.Context, program string) (update *preparedUpdate, err error) {
	npmRoot := filepath.Join(agentdir.Path(), "npm")
	// npm writes wrong paths into package-lock.json when it is given a link.
	if resolved, err := filepath.EvalSymlinks(npmRoot); err == nil {
		npmRoot = resolved
	}
	dir := filepath.Join(agentdir.WebDir(agentdir.Path()), "update")
	if err := os.RemoveAll(dir); err != nil {
		return nil, err
	}
	u := &preparedUpdate{program: program, dir: dir, planned: filepath.Join(dir, "packages"), npmRoot: npmRoot}
	defer func() {
		if update == nil {
			_ = os.RemoveAll(dir)
		}
	}()
	if err := os.MkdirAll(filepath.Dir(dir), 0o755); err != nil {
		return nil, err
	}
	for _, folder := range []string{dir, u.planned, filepath.Join(dir, "home")} {
		if err := os.Mkdir(folder, 0o700); err != nil {
			return nil, err
		}
	}

	if u.before, err = readNpmFiles(npmRoot); err != nil {
		return nil, err
	}
	if len(u.before) == 0 {
		// As pi makes it for its first package.
		u.before = map[string][]byte{"package.json": []byte("{\n  \"name\": \"pi-extensions\",\n  \"private\": true\n}")}
	}
	if err := writeNpmFiles(u.planned, u.before); err != nil {
		return nil, err
	}

	// The plan names the version and the SHA-512 of every package. Nothing of
	// them is downloaded or run yet.
	spec := strings.TrimPrefix(installPackage, "npm:")
	if err := u.npm(ctx, u.planned, "install", spec, "--package-lock-only"); err != nil {
		return nil, err
	}
	version, sha512, err := plannedPackage(u.planned)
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
	if err := u.npm(ctx, u.planned, "ci"); err != nil {
		return nil, err
	}
	packageRoot := packageFolder(u.planned)
	if _, err := os.Stat(filepath.Join(packageRoot, "checksums.txt")); err != nil {
		// Its installer would ask GitHub instead, which only notices a bad download.
		return nil, fmt.Errorf("%s has no checksums for its program", u.version)
	}
	node, env := nodeTool("node")
	installer := exec.CommandContext(ctx, node, filepath.Join(packageRoot, "scripts", "run-lifecycle.mjs"))
	inPlace(installer)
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

func (u *preparedUpdate) newProgram() string {
	return filepath.Join(u.dir, "bin", filepath.Base(u.program))
}

// exchange puts the prepared update in place, or leaves everything as it was.
func (u *preparedUpdate) exchange(ctx context.Context) (err error) {
	now, err := readNpmFiles(u.npmRoot)
	if err != nil {
		return err
	}
	if len(now) > 0 && !equalFiles(now, u.before) {
		return errors.New("pi's packages were changed during the update; try again")
	}
	var undo []func() error
	defer func() {
		if err == nil {
			return
		}
		for _, step := range slices.Backward(undo) {
			if undoErr := step(); undoErr != nil {
				err = fmt.Errorf("%w; going back failed too: %v", err, undoErr)
			}
		}
	}()

	// Beside the old program first: a full disk or a folder without write access
	// is noticed before anything changes.
	staged := u.program + ".new"
	defer os.Remove(staged)
	if err := copyFile(u.newProgram(), staged, 0o755); err != nil {
		return err
	}
	kept := filepath.Join(u.dir, "before")
	if err := os.Mkdir(kept, 0o700); err != nil {
		return err
	}
	if err := copyFile(u.program, filepath.Join(kept, "program"), 0o755); err != nil {
		return err
	}
	hadPackage := packageVersion(u.npmRoot) != ""
	if hadPackage {
		if err := os.CopyFS(filepath.Join(kept, "package"), os.DirFS(packageFolder(u.npmRoot))); err != nil {
			return err
		}
	}

	// An entry with an old version would make pi install that again at its next
	// start, so it changes first. A new one comes last: pi would install the
	// package for it, unchecked.
	settings := piSettingsPath()
	entry, err := server.PiPackageSource(settings, provenance.Package)
	if err != nil {
		return err
	}
	undo = append(undo, func() error { return server.SetPiPackageSource(settings, provenance.Package, entry) })
	if entry != "" {
		if err := server.SetPiPackageSource(settings, provenance.Package, installPackage); err != nil {
			return err
		}
	}

	if err := os.MkdirAll(u.npmRoot, 0o755); err != nil {
		return err
	}
	ignore := filepath.Join(u.npmRoot, ".gitignore")
	if _, err := os.Stat(ignore); errors.Is(err, fs.ErrNotExist) {
		if err := os.WriteFile(ignore, []byte("*\n!.gitignore\n"), 0o644); err != nil {
			return err
		}
	}
	undo = append(undo, func() error { return u.restorePackage(now, hadPackage, filepath.Join(kept, "package")) })
	cleanupStaleNPMTemps()
	planned, err := readNpmFiles(u.planned)
	if err != nil {
		return err
	}
	if err := writeNpmFiles(u.npmRoot, planned); err != nil {
		return err
	}
	if err := u.npm(ctx, u.npmRoot, "install", "--prefer-offline"); err != nil {
		return err
	}
	if got := "v" + packageVersion(u.npmRoot); got != u.version {
		return fmt.Errorf("npm installed %s instead of %s", got, u.version)
	}
	if entry == "" {
		if err := server.SetPiPackageSource(settings, provenance.Package, installPackage); err != nil {
			return err
		}
	}

	undo = append(undo, func() error { return replaceFile(filepath.Join(kept, "program"), u.program, 0o755) })
	if err := os.Rename(staged, u.program); err != nil {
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

// restorePackage does not leave it to npm, which can lose the old package when
// it fails.
func (u *preparedUpdate) restorePackage(files map[string][]byte, hadPackage bool, kept string) error {
	for _, name := range npmFiles {
		if _, existed := files[name]; !existed {
			if err := os.Remove(filepath.Join(u.npmRoot, name)); err != nil && !errors.Is(err, fs.ErrNotExist) {
				return err
			}
		}
	}
	if err := writeNpmFiles(u.npmRoot, files); err != nil {
		return err
	}
	folder := packageFolder(u.npmRoot)
	if err := os.RemoveAll(folder); err != nil {
		return err
	}
	cleanupStaleNPMTemps()
	// npm's note of what is installed. Without it npm looks for itself.
	_ = os.Remove(filepath.Join(u.npmRoot, "node_modules", ".package-lock.json"))
	if !hadPackage {
		return nil
	}
	return os.CopyFS(folder, os.DirFS(kept))
}

// npm runs npm as pi does, but never a script of a package.
func (u *preparedUpdate) npm(ctx context.Context, folder string, args ...string) error {
	npm, env := nodeTool("npm")
	args = append(args, "--prefix", folder, "--package-lock", "--ignore-scripts", "--legacy-peer-deps", "--no-audit", "--no-fund")
	cmd := inPlace(exec.CommandContext(ctx, npm, args...))
	cmd.Dir = folder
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

func readNpmFiles(folder string) (map[string][]byte, error) {
	files := map[string][]byte{}
	for _, name := range npmFiles {
		content, err := os.ReadFile(filepath.Join(folder, name))
		if errors.Is(err, fs.ErrNotExist) {
			continue
		}
		if err != nil {
			return nil, err
		}
		files[name] = content
	}
	return files, nil
}

func writeNpmFiles(folder string, files map[string][]byte) error {
	for name, content := range files {
		if err := os.WriteFile(filepath.Join(folder, name), content, 0o644); err != nil {
			return err
		}
	}
	return nil
}

func equalFiles(a, b map[string][]byte) bool {
	return len(a) == len(b) && !slices.ContainsFunc(npmFiles, func(name string) bool { return !bytes.Equal(a[name], b[name]) })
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

// replaceFile also works while the old file is a program that runs.
func replaceFile(from, to string, mode os.FileMode) error {
	staged := to + ".new"
	defer os.Remove(staged)
	if err := copyFile(from, staged, mode); err != nil {
		return err
	}
	return os.Rename(staged, to)
}
