//go:build !windows

package app

import (
	"cmp"
	"context"
	"errors"
	"fmt"
	"maps"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/provenance"
	"pi-web/internal/server"
)

// fakeNpm plans and installs package 1.2.3 with one dependency inside its folder,
// and writes each call to $LOG.
const fakeNpm = `#!/bin/sh
echo "npm $*" >> "$LOG"
for a; do [ "$p" = --prefix ] && root=$a; p=$a; done
case " $* " in *" --ignore-scripts "*) ;; *) exit 9 ;; esac
case " $* " in *" --install-strategy=nested "*) ;; *) exit 9 ;; esac
name=node_modules/$PACKAGE
case "$*" in
*--package-lock-only*)
  echo "{\"packages\":{\"\":{},\"$name\":{\"version\":\"$VERSION\",\"integrity\":\"$SUM\"},\"$name/node_modules/dep\":{\"version\":\"9.0.0\"}}}" > "$root/package-lock.json"
  exit ;;
esac
pkg="$root/$name"
mkdir -p "$pkg/scripts" "$pkg/node_modules/dep"
echo "{\"version\":\"$VERSION\"}" > "$pkg/package.json"
echo "checked bytes" > "$pkg/index.js"
[ -n "$NO_SUMS" ] || echo sums > "$pkg/checksums.txt"
`

const fakeNode = `#!/bin/sh
echo "node home=$HOME inplace=$PI_WEB_INPLACE_UPDATE" >> "$LOG"
[ "$HOME" != "$REAL_HOME" ] || exit 8
mkdir -p "$PI_WEB_INSTALL_DIR"
printf '#!/bin/sh\necho v1.2.3\n' > "$PI_WEB_INSTALL_DIR/pi-web"
chmod 755 "$PI_WEB_INSTALL_DIR/pi-web"
echo new-ctl > "$PI_WEB_INSTALL_DIR/pi-web-ctl"
`

type updateBox struct{ home, agent, program, log, name string }

// newUpdateBox is a computer with program v1.2.2. With a source it also has the
// package, as pi installs it.
func newUpdateBox(t *testing.T, source string) updateBox {
	t.Helper()
	dir := t.TempDir()
	box := updateBox{home: filepath.Join(dir, "home"), log: filepath.Join(dir, "log"), name: provenance.PiWeb}
	if strings.Contains(source, provenance.PiRemote) {
		box.name = provenance.PiRemote
	}
	box.agent = filepath.Join(box.home, ".pi", "agent")
	box.program = filepath.Join(box.agent, "bin", "pi-web")
	files := map[string]string{
		box.program: "#!/bin/sh\necho v1.2.2\n",
		filepath.Join(box.agent, "pi-web-version"): "v1.2.2\n",
		filepath.Join(box.agent, "settings.json"):  `{"theme":"x"}`,
		filepath.Join(dir, "path", "npm"):          fakeNpm,
		filepath.Join(dir, "path", "node"):         fakeNode,
	}
	if source != "" {
		files[filepath.Join(box.agent, "settings.json")] = `{"packages":["` + source + `"]}`
		files[filepath.Join(box.agent, "npm", "package.json")] = `{"dependencies":{"` + box.name + `":"^1.2.2"}}`
		files[filepath.Join(box.agent, "npm", "package-lock.json")] = `{"lockfileVersion":3,"packages":{"":{"dependencies":{"` + box.name + `":"^1.2.2"}},"node_modules/` + box.name + `":{"version":"1.2.2"}}}`
		files[filepath.Join(box.agent, "npm", "node_modules", box.name, "package.json")] = `{"version":"1.2.2"}`
	}
	for path, content := range files {
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(content), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	for name, value := range map[string]string{
		"HOME": box.home, "REAL_HOME": box.home, "XDG_DATA_HOME": "", "PI_CODING_AGENT_DIR": box.agent, "PACKAGE": box.name, "LOG": box.log,
		"PATH":    filepath.Join(dir, "path") + ":" + os.Getenv("PATH"),
		"VERSION": "1.2.3", "SUM": "sha512-" + strings.Repeat("A", 86) + "==", "NO_SUMS": "",
	} {
		t.Setenv(name, value)
	}
	allowProvenance(t, nil)
	return box
}

func allowProvenance(t *testing.T, err error) {
	before := checkProvenance
	checkProvenance = func(_ context.Context, name, version string, sha512 []byte) error {
		if name != os.Getenv("PACKAGE") || version != os.Getenv("VERSION") || len(sha512) != 64 {
			t.Errorf("asked about %s %s with %d bytes", name, version, len(sha512))
		}
		return err
	}
	t.Cleanup(func() { checkProvenance = before })
}

// state is every file of the agent folder and its content.
func (b updateBox) state(t *testing.T) map[string]string {
	t.Helper()
	files := map[string]string{}
	err := filepath.WalkDir(b.agent, func(path string, d os.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return err
		}
		content, err := os.ReadFile(path)
		name, _ := filepath.Rel(b.agent, path)
		files[name] = string(content)
		return err
	})
	if err != nil {
		t.Fatal(err)
	}
	return files
}

func (b updateBox) packageJSON() string { return "npm/node_modules/" + b.name + "/package.json" }

func TestCheckedUpdate(t *testing.T) {
	for name, source := range map[string]string{
		"of the pi package":                   "npm:@ygncode/pi-web@beta",
		"of the pi-remote package":            "npm:@ygncode/pi-remote@beta",
		"that follows latest":                 "npm:@ygncode/pi-web",
		"of a program without the pi package": "",
	} {
		t.Run(name, func(t *testing.T) {
			box := newUpdateBox(t, source)
			if err := installChecked(t.Context(), box.program); err != nil {
				t.Fatal(err)
			}
			if got := programVersion(t.Context(), box.program); got != "v1.2.3" {
				t.Errorf("program is %q", got)
			}
			after := box.state(t)
			if !strings.Contains(after[box.packageJSON()], "1.2.3") {
				t.Errorf("package is %q", after[box.packageJSON()])
			}
			if !strings.Contains(after["settings.json"], cmp.Or(source, "npm:@ygncode/pi-web@beta")+`"`) {
				t.Errorf("settings are %s", after["settings.json"])
			}
			if after["pi-web-version"] != "v1.2.3\n" || after["bin/pi-web-ctl"] != "new-ctl\n" {
				t.Errorf("version file %q, ctl %q", after["pi-web-version"], after["bin/pi-web-ctl"])
			}
			if after["npm/node_modules/"+box.name+"/index.js"] != "checked bytes\n" {
				t.Error("the checked files are not the installed ones")
			}
			for _, file := range []string{"npm/package.json", "npm/package-lock.json"} {
				if !strings.Contains(after[file], `"`+box.name+`": "^1.2.3"`) {
					t.Errorf("%s is %s", file, after[file])
				}
			}
			if !strings.Contains(after["npm/package-lock.json"], box.name+"/node_modules/dep") {
				t.Error("the lock file does not name the dependency")
			}
			for file := range after {
				if strings.Contains(file, ".pi-web-") {
					t.Errorf("%s is left over", file)
				}
			}
			calls, _ := os.ReadFile(box.log)
			if !strings.Contains(string(calls), "inplace=1") {
				t.Errorf("the installer could restart pi-web: %s", calls)
			}
			for call := range strings.Lines(string(calls)) {
				if strings.HasPrefix(call, "npm ") && !strings.Contains(call, preparingPrefix) {
					t.Errorf("npm ran in pi's folder: %s", call)
				}
			}
		})
	}
}

func TestCheckedUpdateThatFailsChangesNothing(t *testing.T) {
	for name, tc := range map[string]struct {
		env     map[string]string
		proof   error
		denied  bool
		wantErr string
	}{
		"not built by the release workflow": {proof: errors.New("no proof"), wantErr: "no proof"},
		"an older version":                  {env: map[string]string{"VERSION": "1.2.1"}, wantErr: "older than"},
		"no SHA-512":                        {env: map[string]string{"SUM": "sha1-AAAA"}, wantErr: "no SHA-512"},
		"two sums":                          {env: map[string]string{"SUM": "sha512-" + strings.Repeat("A", 86) + "== sha512-" + strings.Repeat("B", 86) + "=="}, wantErr: "no SHA-512"},
		"no checksums of the program":       {env: map[string]string{"NO_SUMS": "1"}, wantErr: "no checksums"},
		"another program than the package":  {env: map[string]string{"VERSION": "1.2.4"}, wantErr: `reports "v1.2.3"`},
		"the user denied its installer":     {denied: true, wantErr: "denies"},
	} {
		for _, source := range []string{"npm:@ygncode/pi-web@beta", "npm:@ygncode/pi-remote@beta", ""} {
			t.Run(name+" "+source, func(t *testing.T) {
				box := newUpdateBox(t, source)
				for key, value := range tc.env {
					t.Setenv(key, value)
				}
				allowProvenance(t, tc.proof)
				if tc.denied {
					folder := filepath.Join(box.agent, "npm")
					_ = os.MkdirAll(folder, 0o755)
					if err := os.WriteFile(filepath.Join(folder, "package.json"), []byte(`{"allowScripts":{"`+box.name+`":false}}`), 0o644); err != nil {
						t.Fatal(err)
					}
				}
				before := box.state(t)
				err := installChecked(t.Context(), box.program)
				if err == nil || !strings.Contains(err.Error(), tc.wantErr) {
					t.Fatalf("err = %v, want %q", err, tc.wantErr)
				}
				box.isAsBefore(t, before)
			})
		}
	}
}

func TestAnUpdateNamesOnlyItsOwnTimeLimit(t *testing.T) {
	hang := "#!/bin/sh\ntouch \"$LOG.runs\"\nsleep 60\n"
	for name, tc := range map[string]struct {
		npm   string
		limit func(context.Context, updateBox) (context.Context, context.CancelFunc)
		want  bool
	}{
		"its limit": {hang, func(ctx context.Context, _ updateBox) (context.Context, context.CancelFunc) {
			return context.WithTimeoutCause(ctx, 300*time.Millisecond, server.ErrUpdateTooSlow)
		}, true},
		"something else ends npm": {"#!/bin/sh\nkill -9 $$\n", func(ctx context.Context, _ updateBox) (context.Context, context.CancelFunc) {
			return server.WithDownloadLimit(ctx)
		}, false},
		"pi-web stops": {hang, func(ctx context.Context, box updateBox) (context.Context, context.CancelFunc) {
			stopping, stop := context.WithCancel(ctx)
			go func() {
				for !fileExists(box.log+".runs") && ctx.Err() == nil {
					time.Sleep(5 * time.Millisecond)
				}
				stop()
			}()
			return server.WithDownloadLimit(stopping)
		}, false},
	} {
		for way, install := range map[string]func(context.Context, string) error{"checked": installChecked, "through pi": installProgram} {
			t.Run(name+" "+way, func(t *testing.T) {
				box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
				for _, tool := range []string{"npm", "pi"} {
					if err := os.WriteFile(filepath.Join(filepath.Dir(box.home), "path", tool), []byte(tc.npm), 0o755); err != nil {
						t.Fatal(err)
					}
				}
				before := box.state(t)
				ctx, cancel := tc.limit(t.Context(), box)
				defer cancel()
				err := install(ctx, box.program)
				if err == nil || errors.Is(err, server.ErrUpdateTooSlow) != tc.want || tc.want == strings.Contains(err.Error(), "killed") {
					t.Errorf("got %v", err)
				}
				box.isAsBefore(t, before)
			})
		}
	}
}

// A release of which pi-remote is missing: npm still offers the version that is here.
func TestAnUpdateWithoutANewVersionOfItsPackageChangesNothing(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-remote@beta")
	t.Setenv("VERSION", "1.2.2")
	before := box.state(t)
	if err := installChecked(t.Context(), box.program); err != nil {
		t.Fatal(err)
	}
	box.isAsBefore(t, before)
	if calls, _ := os.ReadFile(box.log); strings.Contains(string(calls), "npm ci") || strings.Contains(string(calls), "pi-web@") {
		t.Errorf("calls: %s", calls)
	}
}

// An automatic update names the release that it looked at.
func TestAnUpdateToOneReleaseTakesNoOther(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-remote@beta") // npm has 1.2.3
	before := box.state(t)
	for _, only := range []string{"1.2.4", "1.2.2", "v1.2"} {
		if update, err := prepareUpdate(t.Context(), box.program, "", server.SettledRelease{Version: only}); update != nil || !errors.Is(err, server.ErrOtherRelease) {
			t.Errorf("%s: %v", only, err)
		}
	}
	box.isAsBefore(t, before)
	if calls, _ := os.ReadFile(box.log); strings.Contains(string(calls), "npm ci") {
		t.Errorf("calls: %s", calls)
	}
	before12 := time.Date(2027, 1, 5, 3, 0, 0, 0, time.FixedZone("here", 8*3600))
	update, err := prepareUpdate(t.Context(), box.program, "", server.SettledRelease{Version: "1.2.3", Before: before12})
	if err != nil || update == nil || update.version != "v1.2.3" || update.name != box.name {
		t.Fatalf("%+v, %v", update, err)
	}
	// What the package needs has no proof of ours, so it has to be out for a while too.
	calls, _ := os.ReadFile(box.log)
	if !strings.Contains(string(calls), "--package-lock-only --before=2027-01-04T19:00:00Z") {
		t.Errorf("calls: %s", calls)
	}
}

func (b updateBox) isAsBefore(t *testing.T, before map[string]string) {
	t.Helper()
	after := b.state(t)
	delete(after, "npm/.gitignore")
	for _, file := range slices.Sorted(maps.Keys(before)) {
		if content, there := after[file]; !there || content != before[file] {
			t.Errorf("%s is %.200q (there: %v), was %.200q", file, content, there, before[file])
		}
		delete(after, file)
	}
	for _, file := range slices.Sorted(maps.Keys(after)) {
		t.Errorf("%s is new", file)
	}
}

func (b updateBox) prepare(t *testing.T) *preparedUpdate {
	t.Helper()
	update, err := prepareUpdate(t.Context(), b.program, "", server.SettledRelease{})
	if err != nil {
		t.Fatal(err)
	}
	return update
}

func (b updateBox) recoveries(t *testing.T) []string {
	t.Helper()
	found, err := filepath.Glob(filepath.Join(b.agent, "npm", recoveryPrefix+"*"))
	if err != nil {
		t.Fatal(err)
	}
	return found
}

// The settings change only for a computer that gets the package for the first time.
func exchangeSteps(source string) []string {
	steps := []string{"begin", "package", "package-lock.json", "package.json"}
	if source == "" {
		steps = append(steps, "settings.json")
	}
	return append(steps, "pi-web-ctl", "pi-web-version", "program")
}

func TestAnExchangeThatFailsGoesBack(t *testing.T) {
	for _, source := range []string{"npm:@ygncode/pi-web@beta", "npm:@ygncode/pi-remote@beta", ""} {
		for _, failing := range exchangeSteps(source) {
			t.Run(failing+" "+source, func(t *testing.T) {
				box := newUpdateBox(t, source)
				before := box.state(t)
				update := box.prepare(t)
				update.atStep = func(step string) error {
					if step == failing {
						return errors.New("broken here")
					}
					return nil
				}
				if err := update.exchange(); err == nil || err.Error() != "broken here" {
					t.Fatalf("err = %v", err)
				}
				box.isAsBefore(t, before)
			})
		}
	}
}

// pi can have read its settings just before they are locked, and then looks for
// the packages in them. Whoever reads them later waits for the end.
func TestPiNeverFindsItsPackageMissing(t *testing.T) {
	for _, fails := range []bool{false, true} {
		t.Run(fmt.Sprintf("fails=%v", fails), func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
			update := box.prepare(t)
			var looked atomic.Int64
			stop, stopped := make(chan struct{}), make(chan struct{})
			go func() {
				defer close(stopped)
				for {
					select {
					case <-stop:
						return
					default:
						looked.Add(1)
						if got := packageVersion(filepath.Join(box.agent, "npm"), box.name); got != "1.2.2" && got != "1.2.3" {
							t.Errorf("the package is %q", got)
							return
						}
					}
				}
			}()
			update.atStep = func(step string) error {
				for before := looked.Load(); looked.Load() < before+3; {
					select {
					case <-stopped:
						return errors.New("stopped looking")
					default:
						runtime.Gosched()
					}
				}
				if fails && step == "program" {
					return errors.New("broken here")
				}
				return nil
			}
			err := update.exchange()
			close(stop)
			<-stopped
			if (err != nil) != fails {
				t.Fatal(err)
			}
		})
	}
}

func TestPiWaitsForItsSettingsDuringAnExchange(t *testing.T) {
	for _, fails := range []bool{false, true} {
		for _, source := range []string{"npm:@ygncode/pi-web@beta", ""} {
			box := newUpdateBox(t, source)
			lock := filepath.Join(box.agent, "settings.json.lock")
			update := box.prepare(t)
			steps := []string{}
			update.atStep = func(step string) error {
				steps = append(steps, step)
				if _, err := os.Stat(lock); err != nil {
					t.Errorf("at %s pi can read its settings: %v", step, err)
				}
				if fails && step == "program" {
					// Going back needs the lock too: it goes on being held here.
					return errors.New("broken here")
				}
				return nil
			}
			if err := update.exchange(); (err != nil) != fails {
				t.Fatal(err)
			}
			if !slices.Equal(steps, exchangeSteps(source)) {
				t.Errorf("steps are %v", steps)
			}
			if _, err := os.Stat(lock); err == nil {
				t.Error("pi's settings stay locked")
			}
		}
	}
}

func TestWhenGoingBackFailsTheOldFilesAreKept(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	lock := filepath.Join(box.agent, "npm", "package-lock.json")
	update.atStep = func(step string) error {
		if step != "program" {
			return nil
		}
		// A user's npm writes the file now: going back must not undo that.
		if err := os.WriteFile(lock, []byte("of the user"), 0o644); err != nil {
			t.Fatal(err)
		}
		return errors.New("broken here")
	}
	err := update.exchange()
	kept := box.recoveries(t)
	if err == nil || len(kept) != 1 || !strings.Contains(err.Error(), kept[0]) || !strings.Contains(err.Error(), "broken here") {
		t.Fatalf("err = %v, kept %v", err, kept)
	}
	if got, _ := os.ReadFile(lock); string(got) != "of the user" {
		t.Errorf("the user's change is lost: %s", got)
	}
	// The other steps went back all the same.
	after := box.state(t)
	if got := programVersion(t.Context(), box.program); got != "v1.2.2" || !strings.Contains(after[box.packageJSON()], "1.2.2") {
		t.Errorf("program %s, package %s, settings %s", got, after[box.packageJSON()], after["settings.json"])
	}
	for _, name := range []string{"package-lock.json", "package.json", "program"} {
		if content, err := os.ReadFile(filepath.Join(kept[0], name)); err != nil || !strings.Contains(string(content), "1.2.2") {
			t.Errorf("kept %s is %q, %v", name, content, err)
		}
	}

	// The next update leaves them alone. It works, because it starts anew.
	if err := os.WriteFile(lock, update.before.lock, 0o644); err != nil {
		t.Fatal(err)
	}
	if err := installChecked(t.Context(), box.program); err != nil {
		t.Fatal(err)
	}
	if again := box.recoveries(t); !slices.Equal(again, kept) {
		t.Errorf("kept are %v, were %v", again, kept)
	}
}

func TestAPackageThatWasExchangedMeanwhileIsNotTouched(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	folder := packageFolder(filepath.Join(box.agent, "npm"), box.name)
	update.atStep = func(step string) error {
		if step != "program" {
			return nil
		}
		if err := errors.Join(os.RemoveAll(folder), os.Mkdir(folder, 0o755), os.WriteFile(filepath.Join(folder, "package.json"), []byte(`{"version":"3.0.0"}`), 0o644)); err != nil {
			t.Fatal(err)
		}
		return errors.New("broken here")
	}
	if err := update.exchange(); err == nil || !strings.Contains(err.Error(), "is left as it is") {
		t.Fatalf("err = %v", err)
	}
	if got := packageVersion(filepath.Join(box.agent, "npm"), box.name); got != "3.0.0" {
		t.Errorf("package is %s", got)
	}
	kept := box.recoveries(t)
	if len(kept) != 1 || packageVersion(filepath.Join(kept[0], "packages"), box.name) != "1.2.2" {
		t.Errorf("the old package is not in %v", kept)
	}
}

func TestAnExchangeRefusesWhatChangedMeanwhile(t *testing.T) {
	inNpm := func(b updateBox, name string) string { return filepath.Join(b.agent, "npm", name) }
	for name, change := range map[string]func(updateBox) error{
		"another lock": func(b updateBox) error { return os.WriteFile(inNpm(b, "package-lock.json"), []byte(`{}`), 0o644) },
		"no lock":      func(b updateBox) error { return os.Remove(inNpm(b, "package-lock.json")) },
		"both are gone": func(b updateBox) error {
			return errors.Join(os.Remove(inNpm(b, "package-lock.json")), os.Remove(inNpm(b, "package.json")))
		},
		"no package": func(b updateBox) error { return os.RemoveAll(packageFolder(filepath.Join(b.agent, "npm"), b.name)) },
		"another package": func(b updateBox) error {
			folder := packageFolder(filepath.Join(b.agent, "npm"), b.name)
			return errors.Join(os.Rename(folder, folder+"-old"), os.Mkdir(folder, 0o755))
		},
	} {
		t.Run(name, func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
			update := box.prepare(t)
			if err := change(box); err != nil {
				t.Fatal(err)
			}
			_ = os.RemoveAll(filepath.Join(box.agent, "npm", ".gitignore"))
			before := box.state(t)
			for file := range before {
				if strings.Contains(file, preparingPrefix) {
					delete(before, file)
				}
			}
			if err := update.exchange(); err == nil || !strings.Contains(err.Error(), "changed during the update") {
				t.Fatalf("err = %v", err)
			}
			box.isAsBefore(t, before)
		})
	}
	for _, meanwhile := range []string{`["npm:@ygncode/pi-web@beta"]`, `["npm:@ygncode/pi-remote@beta","npm:@ygncode/pi-web@beta"]`, `["npm:@ygncode/pi-remote@1.2.2"]`} {
		t.Run("from pi-remote to "+meanwhile, func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-remote@beta")
			update := box.prepare(t)
			settings := `{"packages":` + meanwhile + `}`
			box.write(t, "settings.json", settings)
			if err := update.exchange(); err == nil {
				t.Fatal("exchanged")
			}
			after := box.state(t)
			if after["settings.json"] != settings || !strings.Contains(after[box.packageJSON()], "1.2.2") || len(box.recoveries(t)) != 0 {
				t.Errorf("settings %s, package %s, %v", after["settings.json"], after[box.packageJSON()], box.recoveries(t))
			}
		})
	}
	t.Run("the first package came meanwhile", func(t *testing.T) {
		box := newUpdateBox(t, "")
		update := box.prepare(t)
		if err := os.WriteFile(inNpm(box, "package.json"), []byte(`{"mine":1}`), 0o644); err != nil {
			t.Fatal(err)
		}
		if err := update.exchange(); err == nil || !strings.Contains(err.Error(), "changed during the update") {
			t.Fatalf("err = %v", err)
		}
	})
}

// A package without a readable package.json is still a package.
func TestABrokenPackageIsReplacedAndComesBack(t *testing.T) {
	for _, fails := range []bool{false, true} {
		box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
		folder := packageFolder(filepath.Join(box.agent, "npm"), box.name)
		if err := errors.Join(os.Remove(filepath.Join(folder, "package.json")), os.WriteFile(filepath.Join(folder, "notes"), []byte("mine"), 0o644)); err != nil {
			t.Fatal(err)
		}
		before := box.state(t)
		update := box.prepare(t)
		update.atStep = func(step string) error {
			if fails && step == "program" {
				return errors.New("broken here")
			}
			return nil
		}
		err := update.exchange()
		if (err != nil) != fails {
			t.Fatal(err)
		}
		if fails {
			box.isAsBefore(t, before)
		} else if got := packageVersion(filepath.Join(box.agent, "npm"), box.name); got != "1.2.3" {
			t.Errorf("package is %q", got)
		}
	}
}

func TestAPinnedPackageIsRefused(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@1.2.2")
	before := box.state(t)
	if err := installChecked(t.Context(), box.program); err == nil || !strings.Contains(err.Error(), "/pi-web update") {
		t.Fatalf("err = %v", err)
	}
	box.isAsBefore(t, before)
	if calls, _ := os.ReadFile(box.log); len(calls) > 0 {
		t.Errorf("asked npm all the same: %s", calls)
	}

	// Pinned while the update was prepared.
	box = newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	settings := filepath.Join(box.agent, "settings.json")
	if err := os.WriteFile(settings, []byte(`{"packages":["npm:@ygncode/pi-web@1.2.2"]}`), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := update.exchange(); err == nil || !strings.Contains(err.Error(), "/pi-web update") {
		t.Fatalf("err = %v", err)
	}
	if got := packageVersion(filepath.Join(box.agent, "npm"), box.name); got != "1.2.2" {
		t.Errorf("package is %s", got)
	}
}

func TestALinkToNothingIsRefusedAndStays(t *testing.T) {
	for _, name := range []string{"npm/package.json", "npm/package-lock.json", "settings.json"} {
		for _, during := range []bool{false, true} {
			t.Run(fmt.Sprintf("%s during=%v", name, during), func(t *testing.T) {
				box := newUpdateBox(t, "")
				path := filepath.Join(box.agent, filepath.FromSlash(name))
				link := func() {
					_ = os.MkdirAll(filepath.Dir(path), 0o755)
					_ = os.Remove(path)
					if err := os.Symlink("nowhere", path); err != nil {
						t.Fatal(err)
					}
				}
				var err error
				if during {
					update := box.prepare(t)
					link()
					err = update.exchange()
				} else {
					link()
					err = installChecked(t.Context(), box.program)
				}
				if err == nil || !strings.Contains(err.Error(), "does not exist") {
					t.Fatalf("err = %v", err)
				}
				if target, err := os.Readlink(path); err != nil || target != "nowhere" {
					t.Errorf("the link is %q, %v", target, err)
				}
				if packageVersion(filepath.Join(box.agent, "npm"), box.name) != "" || programVersion(t.Context(), box.program) != "v1.2.2" {
					t.Error("something was installed")
				}
			})
		}
	}
}

func TestALinkedProgramComesBackAsALink(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	target := box.program + "-real"
	if err := errors.Join(os.Rename(box.program, target), os.Symlink(target, box.program)); err != nil {
		t.Fatal(err)
	}
	update := box.prepare(t)
	update.atStep = func(step string) error {
		if step == "program" {
			return errors.New("broken here")
		}
		return nil
	}
	if err := update.exchange(); err == nil {
		t.Fatal("no error")
	}
	if got, err := os.Readlink(box.program); err != nil || got != target || programVersion(t.Context(), box.program) != "v1.2.2" {
		t.Errorf("the program is a link to %q, %v", got, err)
	}
}

// The recovery folder has only a copy of what a link leads to.
func TestALinkedProgramIsKeptWhenGoingBackFails(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	if err := errors.Join(os.Rename(box.program, box.program+"-real"), os.Symlink("pi-web-real", box.program)); err != nil {
		t.Fatal(err)
	}
	update := box.prepare(t)
	update.atStep = func(step string) error {
		if step != "program" {
			return nil
		}
		if err := os.WriteFile(box.program, []byte("an edit"), 0o755); err != nil {
			t.Fatal(err)
		}
		return errors.New("broken here")
	}
	err := update.exchange()
	kept, _ := filepath.Glob(filepath.Join(filepath.Dir(box.program), ".pi-web.pi-web-*"))
	if err == nil || len(kept) != 1 || !strings.Contains(err.Error(), kept[0]) {
		t.Fatalf("err = %v, kept %v", err, kept)
	}
	if target, err := os.Readlink(kept[0]); err != nil || target != "pi-web-real" || programVersion(t.Context(), kept[0]) != "v1.2.2" {
		t.Errorf("the kept program is a link to %q, %v", target, err)
	}
	if got, _ := os.ReadFile(box.program); string(got) != "an edit" {
		t.Errorf("the edit is %q", got)
	}

	// The next update neither uses nor removes it.
	if err := installChecked(t.Context(), box.program); err != nil {
		t.Fatal(err)
	}
	if target, err := os.Readlink(kept[0]); err != nil || target != "pi-web-real" {
		t.Errorf("after the next update: %q, %v", target, err)
	}
	if got := programVersion(t.Context(), box.program+"-real"); got != "v1.2.2" {
		t.Errorf("it wrote through the link: %q", got)
	}
}

// An update that was interrupted long ago can have left links with any name.
func TestLeftoverLinksAreNotWrittenThrough(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	victim := filepath.Join(box.home, "victim")
	if err := os.WriteFile(victim, []byte("mine"), 0o644); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{box.program + ".new", box.program + "-ctl.new", filepath.Join(box.agent, "npm", "package.json.pi-web-new")} {
		if err := os.Symlink(victim, path); err != nil {
			t.Fatal(err)
		}
	}
	if err := installChecked(t.Context(), box.program); err != nil {
		t.Fatal(err)
	}
	if got, _ := os.ReadFile(victim); string(got) != "mine" {
		t.Errorf("wrote through a link: %q", got)
	}
}

func TestAnEditOfTheNewFilesIsNotLost(t *testing.T) {
	for name, tc := range map[string]struct{ file, kept string }{
		"in the package":      {"npm/node_modules/@ygncode/pi-web/package.json", "packages/node_modules/@ygncode/pi-web/package.json"},
		"deep in the package": {"npm/node_modules/@ygncode/pi-web/scripts/mine", "packages/node_modules/@ygncode/pi-web/scripts/mine"},
		"of the program":      {"bin/pi-web", ""},
	} {
		t.Run(name, func(t *testing.T) {
			box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
			update := box.prepare(t)
			file := filepath.Join(box.agent, filepath.FromSlash(tc.file))
			update.atStep = func(step string) error {
				if step != "program" {
					return nil
				}
				if err := os.WriteFile(file, []byte("an edit"), 0o644); err != nil {
					t.Fatal(err)
				}
				return errors.New("broken here")
			}
			err := update.exchange()
			kept := box.recoveries(t)
			if err == nil || len(kept) != 1 || !strings.Contains(err.Error(), kept[0]) {
				t.Fatalf("err = %v, kept %v", err, kept)
			}
			at := file // a changed program is left in place
			if tc.kept != "" {
				at = filepath.Join(kept[0], filepath.FromSlash(tc.kept))
			}
			if got, err := os.ReadFile(at); err != nil || string(got) != "an edit" {
				t.Errorf("the edit is %q, %v", got, err)
			}
			if got := packageVersion(filepath.Join(box.agent, "npm"), box.name); got != "1.2.2" {
				t.Errorf("package is %q", got)
			}
			if got := programVersion(t.Context(), filepath.Join(kept[0], "program")); got != "v1.2.2" {
				t.Errorf("the kept program is %q", got)
			}
		})
	}
}

// Right after the move, before anything about the new folder is known.
func TestWhenTheMovedPackageVanishesTheOldOneIsKept(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update := box.prepare(t)
	update.atStep = func(step string) error {
		if step == "package" {
			return os.RemoveAll(packageFolder(filepath.Join(box.agent, "npm"), box.name))
		}
		return nil
	}
	err := update.exchange()
	kept := box.recoveries(t)
	if err == nil || len(kept) != 1 || !strings.Contains(err.Error(), kept[0]) {
		t.Fatalf("err = %v, kept %v", err, kept)
	}
	if got := packageVersion(filepath.Join(kept[0], "packages"), box.name); got != "1.2.2" {
		t.Errorf("the kept package is %q", got)
	}
	// The next start does not touch what a person has to look at.
	_, _ = recoverExchanges("v1.2.2", 0)
	if again := box.recoveries(t); !slices.Equal(again, kept) {
		t.Errorf("kept are %v", again)
	}
}

func TestALinkedPackageIsRefused(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	folder := packageFolder(filepath.Join(box.agent, "npm"), box.name)
	if err := errors.Join(os.Rename(folder, folder+"-source"), os.Symlink(folder+"-source", folder)); err != nil {
		t.Fatal(err)
	}
	if err := installChecked(t.Context(), box.program); err == nil || !strings.Contains(err.Error(), "is a link") {
		t.Fatalf("err = %v", err)
	}
}

func TestAnUpdateOfTheInstalledVersionDoesNothing(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	if err := installChecked(t.Context(), box.program); err != nil {
		t.Fatal(err)
	}
	before := box.state(t)
	allowProvenance(t, errors.New("asked again"))
	if err := installChecked(t.Context(), box.program); err != nil {
		t.Fatal(err)
	}
	for file, content := range box.state(t) {
		if before[file] != content {
			t.Errorf("%s changed", file)
		}
	}
}

func TestOnlyNpmCanBeChecked(t *testing.T) {
	box := newUpdateBox(t, "")
	path := filepath.Join(box.agent, "settings.json")
	for content, want := range map[string]bool{
		`{}`: true, `{"npmCommand":[]}`: true, `{"npmCommand":["npm"]}`: true,
		`{"npmCommand":["pnpm"]}`: false, `{"npmCommand":["mise","exec","--","npm"]}`: false,
	} {
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
		if got, err := canCheckUpdates(); err != nil || got != want {
			t.Errorf("%s: %v, %v", content, got, err)
		}
	}
	if err := os.WriteFile(path, []byte(`{"npm`), 0o644); err != nil {
		t.Fatal(err)
	}
	if _, err := canCheckUpdates(); err == nil {
		t.Error("settings that cannot be read are no reason to skip the checks")
	}
}
