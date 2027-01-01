//go:build !windows

package app

import (
	"bytes"
	"errors"
	"fmt"
	"maps"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"

	"pi-web/internal/server"
)

// newPackageBox is a computer with program v1.2.3. With a source it also has package
// 1.2.2 and that entry.
func newPackageBox(t *testing.T, source string) updateBox {
	t.Helper()
	box := newUpdateBox(t, source)
	box.write(t, "bin/pi-web", "#!/bin/sh\necho v1.2.3\n")
	box.publishes(t, "#!/bin/sh\necho v1.2.3\n")
	before := startedFrom
	startedFrom = box.program
	t.Cleanup(func() { startedFrom = before })
	t.Setenv("PI_WEB_INSTALL_DIR", "")
	return box
}

func (b updateBox) write(t *testing.T, name, content string) {
	t.Helper()
	path := filepath.Join(b.agent, name)
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(content), 0o755); err != nil {
		t.Fatal(err)
	}
}

func packageAdd(version string) (status int, stdout, stderr string) {
	var out, failure bytes.Buffer
	status = runPackageCommand([]string{"add"}, version, &out, &failure)
	return status, out.String(), failure.String()
}

func TestPackageAdd(t *testing.T) {
	for name, source := range map[string]string{
		"without the package":   "",
		"pinned to this one":    "npm:@ygncode/pi-web@1.2.3",
		"with an older package": "npm:@ygncode/pi-web@beta",
		"with pi-remote":        "npm:@ygncode/pi-remote@beta",
		"with a pinned one":     "npm:@ygncode/pi-remote@1.2.3",
	} {
		t.Run(name, func(t *testing.T) {
			box := newPackageBox(t, source)
			before := box.state(t)
			status, stdout, stderr := packageAdd("v1.2.3")
			if status != 0 || strings.Contains(stdout, "had the version 1.2.3") != strings.HasSuffix(source, "@1.2.3") {
				t.Fatalf("status %d: %s%s", status, stdout, stderr)
			}
			after := box.state(t)
			if after["bin/pi-web"] != before["bin/pi-web"] {
				t.Error("the program changed")
			}
			if !strings.Contains(after[box.packageJSON()], "1.2.3") || after["bin/pi-web-ctl"] != "ctl of the package\n" {
				t.Errorf("package %q, ctl %q", after[box.packageJSON()], after["bin/pi-web-ctl"])
			}
			if !strings.Contains(after["settings.json"], `"npm:`+box.name+`@beta"`) || strings.Contains(after["settings.json"], "1.2.3") {
				t.Errorf("settings are %s", after["settings.json"])
			}
			calls, _ := os.ReadFile(box.log)
			if !strings.Contains(string(calls), "npm install "+box.name+"@1.2.3 ") {
				t.Errorf("did not ask for the version that runs: %s", calls)
			}
			if strings.Contains(string(calls), "node ") {
				t.Errorf("ran the installer: %s", calls)
			}

			allowProvenance(t, errors.New("asked again"))
			status, stdout, _ = packageAdd("v1.2.3")
			if status != 0 || !strings.Contains(stdout, "there already") {
				t.Errorf("a second time: status %d, %s", status, stdout)
			}
			if !maps.Equal(box.state(t), after) {
				t.Error("a second time changed something")
			}
		})
	}
}

func TestPackageAddBringsTheMissingCtl(t *testing.T) {
	box := newPackageBox(t, "")
	packageAdd("v1.2.3")
	ctl := filepath.Join(box.agent, "bin", "pi-web-ctl")
	if err := os.Remove(ctl); err != nil {
		t.Fatal(err)
	}
	if status, _, stderr := packageAdd("v1.2.3"); status != 0 || !fileExists(ctl) {
		t.Errorf("status %d: %s", status, stderr)
	}
}

func TestPackageAddThatIsRefusedChangesNothing(t *testing.T) {
	const beta = "npm:@ygncode/pi-web@beta"
	for name, tc := range map[string]struct {
		source  string
		version string
		change  func(t *testing.T, box updateBox)
		status  int
		want    string
	}{
		"an own build":       {version: "v1.2.3-4-gabcdef-dirty", status: packageAddNotPossible, want: "not a published version"},
		"development":        {version: "dev", status: packageAddNotPossible, want: "not a published version"},
		"pinned to another":  {source: "npm:@ygncode/pi-web@1.2.2", status: packageAddNotPossible, want: "1.2.2; to follow new versions"},
		"from git":           {source: "git:github.com/ygncode/pi-web", status: packageAddNotPossible, want: "pi has pi-web from git:github.com/ygncode/pi-web"},
		"no npm":             {change: func(t *testing.T, _ updateBox) { t.Setenv("PATH", t.TempDir()) }, status: packageAddNotPossible, want: "npm was not found"},
		"no proof":           {change: func(t *testing.T, _ updateBox) { allowProvenance(t, errors.New("no proof")) }, status: packageAddFailed, want: "no proof"},
		"npm has another":    {change: func(t *testing.T, _ updateBox) { t.Setenv("VERSION", "1.2.4") }, status: packageAddFailed, want: "1.2.4 instead of 1.2.3"},
		"another npmCommand": {change: func(t *testing.T, b updateBox) { b.write(t, "settings.json", `{"npmCommand":["pnpm"]}`) }, status: packageAddNotPossible, want: "pi install " + beta},
		"installer denied": {change: func(t *testing.T, b updateBox) {
			b.write(t, "npm/package.json", `{"allowScripts":{"@ygncode/pi-web":false}}`)
		}, status: packageAddNotPossible, want: "denies its installer"},
		"a newer package": {source: beta, change: func(t *testing.T, b updateBox) { b.write(t, b.packageJSON(), `{"version":"1.3.0"}`) }, status: packageAddNotPossible, want: "1.3.0 is installed already"},
		"a changed program": {change: func(t *testing.T, b updateBox) {
			b.write(t, "bin/pi-web", "#!/bin/sh\n# mine\necho v1.2.3\n")
		}, status: packageAddNotPossible, want: "is not the published program of v1.2.3"},
		"a recovery folder without a record": {source: beta, change: func(t *testing.T, b updateBox) {
			b.write(t, "npm/"+recoveryPrefix+"1/program", "the only copy")
		}, status: packageAddNotPossible, want: "Somebody has to look at"},
	} {
		t.Run(name, func(t *testing.T) {
			box := newPackageBox(t, tc.source)
			if tc.change != nil {
				tc.change(t, box)
			}
			before := box.state(t)
			version := tc.version
			if version == "" {
				version = "v1.2.3"
			}
			status, stdout, stderr := packageAdd(version)
			if status != tc.status || stdout != "" || !strings.Contains(stderr, tc.want) || strings.Contains(stderr, errNotPossible.Error()) {
				t.Errorf("status %d, %q, %q", status, stdout, stderr)
			}
			box.isAsBefore(t, before)
		})
	}
}

func TestPackageAddDoesNotRunWithOtherArguments(t *testing.T) {
	for _, args := range [][]string{nil, {"remove"}, {"add", "1.2.3"}, {"--help"}} {
		var out, failure bytes.Buffer
		if status := runPackageCommand(args, "v1.2.3", &out, &failure); status != packageAddUsage || !strings.Contains(failure.String(), "Usage") {
			t.Errorf("%v: status %d", args, status)
		}
	}
}

// publishes makes program the one that the checksums of the package name.
func (b updateBox) publishes(t *testing.T, program string) {
	t.Helper()
	npm := filepath.Join(filepath.Dir(b.home), "path", "npm")
	script := fakeNpm + `
mkdir -p "$pkg/.pi/skills/pi-web/scripts"
echo "ctl of the package" > "$pkg/.pi/skills/pi-web/scripts/pi_web.py"
echo "` + contentSum([]byte(program)) + "  pi-web-" + runtime.GOOS + "-" + runtime.GOARCH + `" >> "$pkg/checksums.txt"
`
	if err := os.WriteFile(npm, []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
}

// The setup command puts the program into the folder that PI_CODING_AGENT_DIR names.
func TestPackageAddInAnotherAgentFolder(t *testing.T) {
	box := newPackageBox(t, "")
	usual := box.state(t)
	other := updateBox{home: box.home, log: box.log, agent: filepath.Join(t.TempDir(), "agent")}
	other.write(t, "bin/pi-web", "#!/bin/sh\necho v1.2.3\n")
	startedFrom = filepath.Join(other.agent, "bin", "pi-web")
	t.Setenv("PI_CODING_AGENT_DIR", other.agent)
	if status, _, stderr := packageAdd("v1.2.3"); status != 0 {
		t.Fatalf("status %d: %s", status, stderr)
	}
	after := other.state(t)
	if !strings.Contains(after[box.packageJSON()], "1.2.3") || after["bin/pi-web-ctl"] == "" || !strings.Contains(after["settings.json"], "@beta") {
		t.Errorf("not in the other folder: %v", after)
	}
	usual["pi-web-version"] = "v1.2.3\n"
	box.isAsBefore(t, usual)
}

// A killed command leaves its record without a claim. The next one puts that in order.
func TestPackageAddAfterOneThatWasKilled(t *testing.T) {
	for _, source := range []string{"", "npm:@ygncode/pi-web@beta", "npm:@ygncode/pi-web@1.2.3"} {
		for _, killedAt := range addSteps(source) {
			t.Run(killedAt+" "+source, func(t *testing.T) {
				box := newPackageBox(t, source)
				update, err := prepareUpdate(t.Context(), box.program, "1.2.3", server.SettledRelease{})
				if err != nil {
					t.Fatal(err)
				}
				if err := update.begin(); err != nil {
					t.Fatal(err)
				}
				if killedAt == "committed" {
					err = update.commit()
				} else {
					err = update.killAt(killedAt)
				}
				if err != nil {
					t.Fatal(err)
				}
				update.release()
				if len(box.recoveries(t)) != 1 {
					t.Fatal("nothing was left to put in order")
				}
				if status, _, stderr := packageAdd("v1.2.3"); status != 0 {
					t.Fatalf("status %d: %s", status, stderr)
				}
				after := box.state(t)
				if !strings.Contains(after[box.packageJSON()], "1.2.3") || !strings.Contains(after["settings.json"], "@beta") || len(box.recoveries(t)) != 0 {
					t.Errorf("after: %v", after)
				}
			})
		}
	}
}

// killAt leaves everything as a process that ends at this step.
func (u *preparedUpdate) killAt(name string) error {
	if err := u.record.setPhase(u.dir, phaseChanging); err != nil {
		return err
	}
	killed := errors.New("killed")
	u.atStep = func(step string) error {
		if step == name {
			return killed
		}
		return nil
	}
	if err := u.replaceAll(); !errors.Is(err, killed) {
		return fmt.Errorf("did not stop at %s: %v", name, err)
	}
	return nil
}

func TestPackageAddLeavesAnUpdateOfTheRunningPiWebAlone(t *testing.T) {
	for name, change := range map[string]func(t *testing.T, u *preparedUpdate){
		"that is being exchanged": func(*testing.T, *preparedUpdate) {},
		"that waits for its restart": func(t *testing.T, u *preparedUpdate) {
			if err := os.WriteFile(filepath.Join(u.dir, planName), nil, 0o600); err != nil {
				t.Fatal(err)
			}
			u.release()
		},
		"of the same version, watched": func(t *testing.T, u *preparedUpdate) {
			u.record.From = u.record.To
			if err := errors.Join(u.record.setPhase(u.dir, phaseCommitted), os.WriteFile(filepath.Join(u.dir, planName), nil, 0o600)); err != nil {
				t.Fatal(err)
			}
			u.release()
		},
	} {
		t.Run(name, func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
			update := box.prepare(t)
			if err := errors.Join(update.begin(), update.commit()); err != nil {
				t.Fatal(err)
			}
			defer update.release()
			change(t, update)
			before := startedFrom
			startedFrom = box.program
			defer func() { startedFrom = before }()
			files := box.state(t)
			if status, _, stderr := packageAdd("v1.2.3"); status != packageAddFailed || !strings.Contains(stderr, "is not finished") && !strings.Contains(stderr, "is still going on") {
				t.Errorf("status %d: %s", status, stderr)
			}
			if !maps.Equal(box.state(t), files) {
				t.Error("something changed")
			}
		})
	}
}

// Whoever is second notices it, whichever that is.
func TestPackageAddAndAnUpdateAtTheSameTime(t *testing.T) {
	for _, addFirst := range []bool{true, false} {
		t.Run(fmt.Sprintf("add first=%v", addFirst), func(t *testing.T) {
			box := newPackageBox(t, "npm:@ygncode/pi-web@beta")
			add, err := prepareUpdate(t.Context(), box.program, "1.2.3", server.SettledRelease{})
			if err != nil {
				t.Fatal(err)
			}
			first, second := add, box.prepare(t)
			if !addFirst {
				first, second = second, first
			}
			if err := first.exchange(); err != nil {
				t.Fatal(err)
			}
			after := box.state(t)
			if err := second.exchange(); err == nil || !strings.Contains(err.Error(), "changed during the update") {
				t.Errorf("err = %v", err)
			}
			for name, content := range box.state(t) {
				if after[name] != content {
					t.Errorf("%s changed", name)
				}
			}
		})
	}
}

// With an error the caller puts its old program back, which must not happen beside the
// new package.
func TestAnExchangeThatIsInPlaceIsNoFailure(t *testing.T) {
	for _, wanted := range []string{"1.2.3", ""} {
		t.Run("wanted "+wanted, func(t *testing.T) {
			box := newPackageBox(t, "npm:@ygncode/pi-web@beta")
			update, err := prepareUpdate(t.Context(), box.program, wanted, server.SettledRelease{})
			if err != nil {
				t.Fatal(err)
			}
			// In the way of the folder's name while it is deleted.
			inTheWay := update.dir
			update.atStep = func(step string) error {
				if step == "program" {
					return os.MkdirAll(filepath.Join(inTheWay, "x"), 0o700)
				}
				return nil
			}
			if err := update.exchange(); err != nil {
				t.Errorf("err = %v", err)
			}
			if got := packageVersion(filepath.Join(box.agent, "npm"), box.name); got != "1.2.3" || len(box.recoveries(t)) != 1 {
				t.Errorf("package %s, %d folders left", got, len(box.recoveries(t)))
			}
			if err := os.RemoveAll(inTheWay); err != nil {
				t.Fatal(err)
			}
			if status, _, stderr := packageAdd("v1.2.3"); status != 0 || len(box.recoveries(t)) != 0 {
				t.Errorf("the next run: status %d, %s", status, stderr)
			}
		})
	}
}

func TestPackageAddStatus(t *testing.T) {
	for want, err := range map[int]error{
		packageAddFailed:      errors.New("no network"),
		packageAddNotPossible: fmt.Errorf("an own build: %w", errNotPossible),
		packageAddMixed:       fmt.Errorf("disk full; %w: x", server.ErrGoingBackFailed),
	} {
		if got := packageAddStatus(err); got != want {
			t.Errorf("%v: status %d, want %d", err, got, want)
		}
	}
}

func addSteps(source string) []string {
	steps := []string{"begin", "package", "package-lock.json", "package.json"}
	if !strings.HasSuffix(source, "@beta") {
		steps = append(steps, "settings.json")
	}
	return append(steps, "program", "committed")
}

// pi-web is not restarted by "package add", so its next update is the first to find
// what a killed one left.
func TestAnUpdateAfterAKilledPackageAdd(t *testing.T) {
	for _, source := range []string{"", "npm:@ygncode/pi-web@beta"} {
		for _, killedAt := range addSteps(source) {
			for _, meanwhile := range []bool{false, true} {
				t.Run(fmt.Sprintf("%s %s prepared before=%v", killedAt, source, meanwhile), func(t *testing.T) {
					box := newPackageBox(t, source)
					add, err := prepareUpdate(t.Context(), box.program, "1.2.3", server.SettledRelease{})
					if err != nil {
						t.Fatal(err)
					}
					box.offers124(t)
					var update *preparedUpdate
					if meanwhile {
						update = box.prepare(t)
					}
					if err := add.begin(); err != nil {
						t.Fatal(err)
					}
					if killedAt == "committed" {
						err = add.commit()
					} else {
						err = add.killAt(killedAt)
					}
					if err != nil {
						t.Fatal(err)
					}
					add.release()
					if meanwhile {
						// It may notice the change and stop. The next one goes through.
						_ = update.exchange()
					}
					if err := installChecked(t.Context(), box.program); err != nil {
						t.Fatal(err)
					}
					if restart, err := recoverExchanges("v1.2.4", 0); restart || err != nil {
						t.Errorf("the start: restart=%v, %v", restart, err)
					}
					after := box.state(t)
					if programVersion(t.Context(), box.program) != "v1.2.4" || !strings.Contains(after[box.packageJSON()], "1.2.4") ||
						!strings.Contains(after["settings.json"], "@beta") || len(box.recoveries(t)) != 0 {
						t.Errorf("after: %v", after)
					}
				})
			}
		}
	}
}

func TestAnUpdateSaysThatAChangedPackageAddIsInTheWay(t *testing.T) {
	for _, killedAt := range []string{"committed", "program"} {
		t.Run(killedAt, func(t *testing.T) {
			box := newPackageBox(t, "npm:@ygncode/pi-web@beta")
			add, err := prepareUpdate(t.Context(), box.program, "1.2.3", server.SettledRelease{})
			if err != nil {
				t.Fatal(err)
			}
			if err := add.begin(); err != nil {
				t.Fatal(err)
			}
			if killedAt == "committed" {
				err = add.commit()
			} else {
				err = add.killAt(killedAt)
			}
			if err != nil {
				t.Fatal(err)
			}
			add.release()
			if err := os.WriteFile(box.program, []byte("somebody else's"), 0o755); err != nil {
				t.Fatal(err)
			}
			if err := settleUpdates(""); !errors.Is(err, server.ErrUpdateBlocked) {
				t.Errorf("got %v", err)
			}
			if len(box.recoveries(t)) != 1 {
				t.Error("the files from before are gone")
			}
		})
	}
}

func (b updateBox) offers124(t *testing.T) {
	t.Helper()
	t.Setenv("VERSION", "1.2.4")
	node := filepath.Join(filepath.Dir(b.home), "path", "node")
	if err := os.WriteFile(node, []byte(strings.ReplaceAll(fakeNode, "1.2.3", "1.2.4")), 0o755); err != nil {
		t.Fatal(err)
	}
}

// A folder that an older pi-web did not put in order before it updated itself.
func TestGoingBackLeavesTheEntryOfAnotherPackage(t *testing.T) {
	box := newPackageBox(t, "")
	add, err := prepareUpdate(t.Context(), box.program, "1.2.3", server.SettledRelease{})
	if err != nil {
		t.Fatal(err)
	}
	if err := errors.Join(add.begin(), add.killAt("program")); err != nil {
		t.Fatal(err)
	}
	add.release()
	live := packageFolder(add.npmRoot, add.name)
	if err := errors.Join(os.Rename(live, live+"-old"), os.Mkdir(live, 0o755)); err != nil {
		t.Fatal(err)
	}
	box.write(t, box.packageJSON(), `{"version":"1.2.4"}`)
	_, _ = recoverExchanges("v1.2.4", 0)
	if after := box.state(t); !strings.Contains(after["settings.json"], "@beta") || !strings.Contains(after[box.packageJSON()], "1.2.4") {
		t.Errorf("settings %s, package %s", after["settings.json"], after[box.packageJSON()])
	}
}

// Its record comes last, so for a while there is only the folder.
func TestAFolderThatIsBeingMadeCountsAsAnUpdate(t *testing.T) {
	box := newPackageBox(t, "")
	dir := filepath.Join(box.agent, "npm", recoveryPrefix+"new")
	if err := os.MkdirAll(dir, 0o700); err != nil {
		t.Fatal(err)
	}
	claim, err := claimFolder(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer claim.Close()
	if status, _, stderr := packageAdd("v1.2.3"); status != packageAddFailed || !strings.Contains(stderr, "is still going on") {
		t.Errorf("status %d: %s", status, stderr)
	}
}
