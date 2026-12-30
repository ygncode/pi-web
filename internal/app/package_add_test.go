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
		"with an older package": "npm:@ygncode/pi-web@beta",
	} {
		t.Run(name, func(t *testing.T) {
			box := newPackageBox(t, source)
			before := box.state(t)
			if status, _, stderr := packageAdd("v1.2.3"); status != 0 {
				t.Fatalf("status %d: %s", status, stderr)
			}
			after := box.state(t)
			if after["bin/pi-web"] != before["bin/pi-web"] {
				t.Error("the program changed")
			}
			if !strings.Contains(after[packageJSON], "1.2.3") || after["bin/pi-web-ctl"] != "ctl of the package\n" {
				t.Errorf("package %q, ctl %q", after[packageJSON], after["bin/pi-web-ctl"])
			}
			if !strings.Contains(after["settings.json"], `"npm:@ygncode/pi-web@beta"`) || strings.Contains(after["settings.json"], "1.2.3") {
				t.Errorf("settings are %s", after["settings.json"])
			}
			calls, _ := os.ReadFile(box.log)
			if !strings.Contains(string(calls), "npm install @ygncode/pi-web@1.2.3 ") {
				t.Errorf("did not ask for the version that runs: %s", calls)
			}
			if strings.Contains(string(calls), "node ") {
				t.Errorf("ran the installer: %s", calls)
			}

			allowProvenance(t, errors.New("asked again"))
			status, stdout, _ := packageAdd("v1.2.3")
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
		"pinned to this one": {source: "npm:@ygncode/pi-web@1.2.3", status: packageAddNotPossible, want: "1.2.3; to follow new versions"},
		"no npm":             {change: func(t *testing.T, _ updateBox) { t.Setenv("PATH", t.TempDir()) }, status: packageAddNotPossible, want: "npm was not found"},
		"no proof":           {change: func(t *testing.T, _ updateBox) { allowProvenance(t, errors.New("no proof")) }, status: packageAddFailed, want: "no proof"},
		"npm has another":    {change: func(t *testing.T, _ updateBox) { t.Setenv("VERSION", "1.2.4") }, status: packageAddFailed, want: "1.2.4 instead of 1.2.3"},
		"another npmCommand": {change: func(t *testing.T, b updateBox) { b.write(t, "settings.json", `{"npmCommand":["pnpm"]}`) }, status: packageAddNotPossible, want: "pi install " + beta},
		"installer denied": {change: func(t *testing.T, b updateBox) {
			b.write(t, "npm/package.json", `{"allowScripts":{"@ygncode/pi-web":false}}`)
		}, status: packageAddNotPossible, want: "denies its installer"},
		"a newer package": {source: beta, change: func(t *testing.T, b updateBox) { b.write(t, packageJSON, `{"version":"1.3.0"}`) }, status: packageAddNotPossible, want: "1.3.0 is installed already"},
		"a changed program": {change: func(t *testing.T, b updateBox) {
			b.write(t, "bin/pi-web", "#!/bin/sh\n# mine\necho v1.2.3\n")
		}, status: packageAddNotPossible, want: "is not the published program of v1.2.3"},
		"a recovery folder without a record": {source: beta, change: func(t *testing.T, b updateBox) {
			b.write(t, "npm/"+recoveryPrefix+"1/program", "the only copy")
		}, status: packageAddFailed, want: "is not finished"},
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
	if !strings.Contains(after[packageJSON], "1.2.3") || after["bin/pi-web-ctl"] == "" || !strings.Contains(after["settings.json"], "@beta") {
		t.Errorf("not in the other folder: %v", after)
	}
	usual["pi-web-version"] = "v1.2.3\n"
	box.isAsBefore(t, usual)
}

// A killed command leaves its record without a claim. The next one puts that in order.
func TestPackageAddAfterOneThatWasKilled(t *testing.T) {
	for _, source := range []string{"", "npm:@ygncode/pi-web@beta"} {
		for _, killedAt := range append(exchangeSteps(source), "committed") {
			t.Run(killedAt+" "+source, func(t *testing.T) {
				box := newPackageBox(t, source)
				update, err := prepareUpdate(t.Context(), box.program, "1.2.3")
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
				if !strings.Contains(after[packageJSON], "1.2.3") || !strings.Contains(after["settings.json"], "@beta") || len(box.recoveries(t)) != 0 {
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
		"that is being exchanged":    func(*testing.T, *preparedUpdate) {},
		"that waits for its restart": func(t *testing.T, u *preparedUpdate) { u.release() },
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
			if status, _, stderr := packageAdd("v1.2.3"); status != packageAddFailed || !strings.Contains(stderr, "is not finished") {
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
			add, err := prepareUpdate(t.Context(), box.program, "1.2.3")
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
			update, err := prepareUpdate(t.Context(), box.program, wanted)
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
			if got := packageVersion(filepath.Join(box.agent, "npm")); got != "1.2.3" || len(box.recoveries(t)) != 1 {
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
