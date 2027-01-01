package app

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"slices"
	"strings"
	"syscall"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/server"
	"pi-web/internal/updater"
)

const (
	packageCommand = "package"
	// packageProtocol is printed by -package-protocol. Scripts ask for it first: a
	// pi-web without this command would start a server for "pi-web package".
	packageProtocol = 1
	packageAddLimit = 10 * time.Minute

	packageAddFailed      = 1 // trying again can help
	packageAddUsage       = 2
	packageAddNotPossible = 3 // trying again changes nothing
	packageAddMixed       = 4 // not everything is as before
)

const packageUsage = `Usage:
  pi-web package add   add the pi package of this pi-web to pi: its skill, pi-web-ctl and extension

It adds exactly the version of this program, after checking where the package was
built. pi-web is not restarted. Exit status 1: failed, nothing changed. 3: not
possible on this computer. 4: failed, and not everything could be put back.
`

// errNotPossible marks what trying again does not change.
var errNotPossible = errors.New("not possible here")

var releaseVersion = regexp.MustCompile(`^v\d+\.\d+\.\d+(-beta\.\d+)?$`)

func runPackageCommand(args []string, version string, stdout, stderr io.Writer) int {
	if len(args) != 1 || args[0] != "add" {
		fmt.Fprint(stderr, packageUsage)
		return packageAddUsage
	}
	// A signal ends the download. The exchange after it is not interrupted.
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM, syscall.SIGHUP)
	defer stop()
	ctx, cancel := context.WithTimeout(ctx, packageAddLimit)
	defer cancel()

	before, _ := readIfThere(piSettingsPath())
	source := packageSource(installedPackageName())
	_, pinned := server.WithPiPackage(before, installedPackageName(), source, "")
	added, err := addPackage(ctx, version)
	if err != nil {
		fmt.Fprintf(stderr, "Adding the pi package failed: %s\n", strings.TrimSuffix(err.Error(), ": "+errNotPossible.Error()))
		return packageAddStatus(err)
	}
	if !added {
		fmt.Fprintf(stdout, "The pi package of pi-web %s is there already. Nothing was changed.\n", version)
		return 0
	}
	fmt.Fprintf(stdout, "Added the pi package of pi-web %s to %s. It follows new versions.\n"+
		"pi now has the pi-web skill, pi-web-ctl and pi-web's extension. Running sessions get them with /reload.\n",
		version, agentdir.Path())
	if errors.Is(pinned, server.ErrPinned) {
		fmt.Fprintf(stdout, "Its entry in pi's settings had the version %s and is now %s.\n", strings.TrimPrefix(version, "v"), source)
	}
	if _, err := exec.LookPath("python3"); err != nil {
		fmt.Fprintln(stdout, "pi-web-ctl needs python3, which was not found.")
	}
	return 0
}

func packageAddStatus(err error) int {
	switch {
	case errors.Is(err, server.ErrGoingBackFailed):
		return packageAddMixed
	case errors.Is(err, errNotPossible):
		return packageAddNotPossible
	}
	return packageAddFailed
}

// addPackage installs the pi package of the version that runs, with the checks and
// the exchange of an update. The program keeps its bytes.
func addPackage(ctx context.Context, version string) (added bool, err error) {
	notPossible := func(format string, args ...any) error {
		return fmt.Errorf(format+": %w", append(args, errNotPossible)...)
	}
	if !releaseVersion.MatchString(version) {
		return false, notPossible("this pi-web is %s, not a published version", version)
	}
	name := installedPackageName()
	checked, err := canCheckUpdates()
	if err != nil {
		return false, err
	}
	if !checked {
		return false, notPossible("it can be checked only on Linux and macOS, and with npm as pi's package manager. To add it without: pi install %s", packageSource(name))
	}
	wanted := strings.TrimPrefix(version, "v")
	npmRoot := filepath.Join(agentdir.Path(), "npm")
	if there := packageVersion(npmRoot, name); there != "" && updater.Newer("v"+there, version) {
		return false, notPossible("%s is installed already, newer than this program. Run /pi-web update in pi", there)
	}
	if installScriptDenied(npmRoot, name, wanted) {
		return false, notPossible("allowScripts in %s denies its installer", filepath.Join(npmRoot, "package.json"))
	}
	if npm, _ := nodeTool("npm"); npm != "" {
		if _, err := exec.LookPath(npm); err != nil {
			return false, notPossible("npm was not found")
		}
	}
	settings, err := readIfThere(piSettingsPath())
	if err != nil {
		return false, err
	}
	if other := server.OtherPiWeb(settings, agentdir.Path()); other != "" {
		return false, notPossible("pi has pi-web from %s, and does not start with both", other)
	}
	if _, err := server.WithPiPackage(settings, name, packageSource(name), wanted); errors.Is(err, server.ErrPinned) {
		return false, notPossible("%v", err)
	}
	for _, dir := range recoveryFolders() {
		if needsPerson(dir) {
			return false, notPossible("an earlier update could not be put in order. Somebody has to look at %s, which has the files from before, and delete it", dir)
		}
	}
	update, err := prepareUpdate(ctx, startedFrom, wanted, server.SettledRelease{})
	if errors.Is(err, errOtherProgram) {
		return false, notPossible("%v", err)
	}
	if err != nil || update == nil {
		return false, err
	}
	if err := ctx.Err(); err != nil {
		_ = os.RemoveAll(update.dir)
		return false, err
	}
	return true, update.exchange()
}

var errOtherProgram = errors.New("is not the published program")

// takeInstalledProgram makes the installed program the one that is put in place, if
// the checked package names its checksum. Nothing is downloaded or run for it.
func (u *preparedUpdate) takeInstalledProgram(packageRoot string) error {
	program, err := os.ReadFile(u.program)
	if err != nil {
		return err
	}
	sums, err := os.ReadFile(filepath.Join(packageRoot, "checksums.txt"))
	if err != nil {
		return err
	}
	line := contentSum(program) + "  pi-web-" + runtime.GOOS + "-" + runtime.GOARCH
	if !slices.Contains(strings.Split(string(sums), "\n"), line) {
		return fmt.Errorf("%s %w of %s", u.program, errOtherProgram, u.version)
	}
	ctl, err := os.ReadFile(filepath.Join(packageRoot, ".pi", "skills", "pi-web", "scripts", "pi_web.py"))
	if err != nil {
		return err
	}
	bin := filepath.Dir(u.newProgram())
	return errors.Join(os.Mkdir(bin, 0o700),
		os.WriteFile(u.newProgram(), program, 0o755), os.WriteFile(filepath.Join(bin, "pi-web-ctl"), ctl, 0o755))
}
