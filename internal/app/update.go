package app

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/process"
	"pi-web/internal/provenance"
	"pi-web/internal/server"
)

// packageChannel is the dist-tag that the packages are published under and the
// updater asks for (see internal/updater).
const packageChannel = "@beta"

// packageSource is the entry of the package in pi's settings.
func packageSource(name string) string { return "npm:" + name + packageChannel }

// installedPackageName is the npm package that pi has this pi-web from, so that an
// update keeps it. With both it is pi-web, as in the extension (isReplacedByPiWeb), and
// also with none.
func installedPackageName() string {
	settings, _ := readIfThere(piSettingsPath())
	return packageNameIn(settings, filepath.Join(agentdir.Path(), "npm"))
}

func packageNameIn(settings []byte, npmRoot string) string {
	switch {
	case server.HasPiPackage(settings, provenance.PiWeb):
		return provenance.PiWeb
	case server.HasPiPackage(settings, provenance.PiRemote):
		return provenance.PiRemote
	case !fileExists(packageFolder(npmRoot, provenance.PiWeb)) && fileExists(packageFolder(npmRoot, provenance.PiRemote)):
		return provenance.PiRemote
	}
	return provenance.PiWeb
}

// inPlaceUpdateEnv signals install.sh (the package postinstall) that pi-web is
// updating itself in place. install.sh then skips the service stop/restart:
// this script runs inside the process tree that restart would kill, aborting
// the in-flight npm install. pi-web restarts itself afterward via runRestart.
const inPlaceUpdateEnv = "PI_WEB_INPLACE_UPDATE"

// startedFrom is read at the start: an update moves the running file on Windows.
var startedFrom, _ = os.Executable()

// installCmd builds the `pi install` invocation used by the in-app updater.
func installCmd(ctx context.Context, name string) *exec.Cmd {
	return inPlace(exec.CommandContext(ctx, "pi", "install", packageSource(name)))
}

func inPlace(cmd *exec.Cmd) *exec.Cmd {
	cmd.Env = append(os.Environ(), inPlaceUpdateEnv+"=1")
	// npm runs below pi and holds its output open, so ending pi alone would
	// neither stop the install nor let runCaptured return.
	process.KillWithChildren(cmd)
	cmd.WaitDelay = 5 * time.Second
	return cmd
}

// cleanupStaleNPMTemps removes npm's hidden backup directories for pi-web.
// Interrupted installs can leave these behind, and later npm installs may fail
// before package scripts run with ENOTEMPTY while trying to rename the package
// directory into one of these stale paths.
func cleanupStaleNPMTemps() {
	agentRoot := os.Getenv("PI_CODING_AGENT_DIR")
	if agentRoot == "" {
		home, err := os.UserHomeDir()
		if err != nil || home == "" {
			return
		}
		agentRoot = filepath.Join(home, ".pi", "agent")
	}

	for _, name := range []string{".pi-web-*", ".pi-remote-*"} {
		matches, _ := filepath.Glob(filepath.Join(agentRoot, "npm", "node_modules", "@ygncode", name))
		for _, path := range matches {
			_ = os.RemoveAll(path)
		}
	}
}

// runInstall installs the latest pi-web package and the program of the same
// version. It succeeds only if the program is there: npm 12 blocks the package's
// install script by default, and `pi install` still succeeds.
func runInstall(ctx context.Context) error {
	program, err := programPath()
	if err != nil {
		return err
	}
	if !sameFile(startedFrom, program) {
		return fmt.Errorf("this pi-web runs from %s, but an update installs to %s; update it the way it was installed", startedFrom, program)
	}
	checked, err := canCheckUpdates()
	if err != nil {
		return err
	}
	if checked {
		return installChecked(ctx, program)
	}
	return installProgram(ctx, program)
}

// installProgram is the update without the checks of installChecked, for where
// canCheckUpdates is false.
func installProgram(ctx context.Context, program string) (err error) {
	defer func() { err = nameTimeLimit(ctx, err) }()
	if err := settleUpdates(""); err != nil {
		return err
	}
	cleanupStaleNPMTemps()
	name := installedPackageName()
	if err := runCaptured(installCmd(ctx, name)); err != nil {
		return err
	}
	npmRoot := filepath.Join(agentdir.Path(), "npm")
	packageRoot := packageFolder(npmRoot, name)
	var pkg struct {
		Version string `json:"version"`
	}
	if err := readJSON(filepath.Join(packageRoot, "package.json"), &pkg); err != nil {
		return fmt.Errorf("pi installed no pi-web package: %w", err)
	}
	want := "v" + pkg.Version
	if programVersion(ctx, program) == want {
		return nil
	}
	if installScriptDenied(npmRoot, name, pkg.Version) {
		return fmt.Errorf("the pi package is %s, but the program was not updated: allowScripts in %s denies its installer", want, filepath.Join(npmRoot, "package.json"))
	}
	// npm did not run the installer. The user asked pi-web for this update, so
	// run it here and leave npm's settings alone.
	installer := exec.CommandContext(ctx, "node", filepath.Join(packageRoot, "scripts", "run-lifecycle.mjs"))
	if err := runCaptured(inPlace(installer)); err != nil {
		return fmt.Errorf("the pi package is %s, but installing its program failed: %w", want, err)
	}
	if got := programVersion(ctx, program); got != want {
		return fmt.Errorf("the pi package is %s, but the program %s is still %q", want, program, got)
	}
	return nil
}

// nameTimeLimit replaces what a program says that was ended at pi-web's own time limit,
// such as "signal: killed". That goes to the log.
func nameTimeLimit(ctx context.Context, err error) error {
	if err == nil || !errors.Is(context.Cause(ctx), server.ErrUpdateTooSlow) {
		return err
	}
	fmt.Fprintf(os.Stderr, "update: stopped at the time limit: %v\n", err)
	return server.ErrUpdateTooSlow
}

var terminalColors = regexp.MustCompile(`\x1b\[[0-9;]*m`)

// runCaptured keeps the output, so that a failure surfaces a useful message in
// the UI.
func runCaptured(cmd *exec.Cmd) error {
	out, err := cmd.CombinedOutput()
	if err == nil {
		return nil
	}
	msg := terminalColors.ReplaceAllString(string(out), "")
	if len(msg) > 500 {
		msg = msg[len(msg)-500:]
	}
	return fmt.Errorf("%v: %s", err, msg)
}

// programPath is where the pi package's installer puts the program.
func programPath() (string, error) {
	dir := os.Getenv("PI_WEB_INSTALL_DIR")
	if dir == "" {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", err
		}
		dir = filepath.Join(home, ".pi", "agent", "bin")
	}
	name := "pi-web"
	if runtime.GOOS == "windows" {
		name = "pi-web.exe"
	}
	return filepath.Join(dir, name), nil
}

func sameFile(a, b string) bool {
	infoA, errA := os.Stat(a)
	infoB, errB := os.Stat(b)
	return errA == nil && errB == nil && os.SameFile(infoA, infoB)
}

func programVersion(ctx context.Context, program string) string {
	out, _ := exec.CommandContext(ctx, program, "-version").Output()
	return strings.TrimSpace(string(out))
}

// installScriptDenied is whether the user told npm never to run pi-web's install
// script (`npm install-scripts deny`), as opposed to not having decided.
func installScriptDenied(npmRoot, name, version string) bool {
	var project struct {
		AllowScripts map[string]bool `json:"allowScripts"`
	}
	_ = readJSON(filepath.Join(npmRoot, "package.json"), &project)
	for _, key := range []string{name, name + "@*", name + "@" + version} {
		if allowed, decided := project.AllowScripts[key]; decided && !allowed {
			return true
		}
	}
	return false
}

func readJSON(path string, into any) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	return json.Unmarshal(data, into)
}

// runRestart restarts the pi-web service so the freshly installed binary takes
// over. The restart command is detached into its own session so it survives
// this process being torn down by the service manager. A fallback timer exits
// the process if the service manager does not replace us promptly. On Windows
// there is no service manager: the detached helper waits for this process to
// exit (the fallback timer guarantees that) and then starts the new binary.
func runRestart() error {
	cmd, err := restartCommand(runtime.GOOS, os.Getpid())
	if err != nil {
		return err
	}
	detachSession(cmd)
	cmd.Stdout = os.Stderr
	cmd.Stderr = os.Stderr
	if err := cmd.Start(); err != nil {
		return fmt.Errorf("failed to start restart command: %w", err)
	}
	// If the service manager doesn't kill us (e.g. it already booted a fresh
	// instance), exit so the old process doesn't linger holding the port.
	time.AfterFunc(5*time.Second, func() { os.Exit(0) })
	return nil
}

// restartCommand restarts the service that runs pid. When none does it is pi-web's
// own, unless that runs another pi-web.
func restartCommand(goos string, pid int) (*exec.Cmd, error) {
	service, err := serviceOf(goos, pid)
	if service == "" && len(serviceNames[goos]) > 0 {
		service = serviceNames[goos][0]
		ctx, cancel := context.WithTimeout(context.Background(), serviceQueryTimeout)
		defer cancel()
		if err == nil && servicePID(ctx, goos, service) != 0 {
			return nil, fmt.Errorf("%s runs another pi-web; restart this one the way it was started", service)
		}
	}
	if goos == "windows" {
		return exec.Command("powershell.exe", "-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", windowsRestartScript()), nil
	}
	if cmd := serviceRestartCommand(goos, service); cmd != nil {
		return cmd, nil
	}
	return nil, fmt.Errorf("restart is not supported on %s", goos)
}

func serviceRestartCommand(goos, service string) *exec.Cmd {
	switch goos {
	case "darwin":
		return exec.Command("sh", "-lc", "label="+service+"\n"+darwinRestartScript)
	case "linux":
		return exec.Command("systemctl", "--user", "restart", service)
	}
	return nil
}

// windowsRestartScript builds the PowerShell body of the detached restart
// helper: wait for this process to release the port, then relaunch through the
// hidden startup launcher written by install.ps1, falling back to the bare
// executable for manual installs.
func windowsRestartScript() string {
	psQuote := func(s string) string { return "'" + strings.ReplaceAll(s, "'", "''") + "'" }
	exe, _ := os.Executable()
	home, _ := os.UserHomeDir()
	launcher := filepath.Join(home, ".config", "pi-web", "pi-web-start.vbs")
	return fmt.Sprintf(
		"Wait-Process -Id %d -Timeout 30 -ErrorAction SilentlyContinue; "+
			"if (Test-Path %s) { Start-Process wscript.exe -ArgumentList %s } else { Start-Process %s }",
		os.Getpid(), psQuote(launcher), psQuote(`"`+launcher+`"`), psQuote(exe))
}

// darwinRestartScript is the same as in the extension's `/pi-web restart`: load
// the launchd job again and start it. pi-web reads ~/.config/pi-web/env itself
// (see loadEnvFile), so the script only removes copies that older versions made.
// $label is the service.
const darwinRestartScript = `plist="$HOME/Library/LaunchAgents/$label.plist"
if [ ! -f "$plist" ]; then exit 127; fi
/usr/libexec/PlistBuddy -c "Delete :EnvironmentVariables:PI_WEB_HEADLESS" "$plist" 2>/dev/null || true
if grep -q '^PI_WEB_TOKEN=.' "$HOME/.config/pi-web/env" 2>/dev/null; then
  /usr/libexec/PlistBuddy -c "Delete :EnvironmentVariables:PI_WEB_TOKEN" "$plist" 2>/dev/null || true
  launchctl unsetenv PI_WEB_TOKEN 2>/dev/null || true
fi
launchctl bootout "gui/$(id -u)" "$plist" 2>/dev/null || launchctl unload "$plist" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$plist" 2>/dev/null || launchctl load "$plist"
launchctl kickstart -k "gui/$(id -u)/$label" 2>/dev/null || launchctl start "$label"`
