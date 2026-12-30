//go:build !windows

package app

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// fakeNpm plans and installs package 1.2.3, and writes each call to $LOG. A file
// "fail-install" beside it makes the install in pi's folder break half way.
const fakeNpm = `#!/bin/sh
echo "npm $*" >> "$LOG"
for a; do [ "$p" = --prefix ] && root=$a; p=$a; done
case " $* " in *" --ignore-scripts "*) ;; *) exit 9 ;; esac
sum=$(printf '%064d' 0 | base64 | tr -d '\n')
case "$*" in
*--package-lock-only*)
  echo '{"dependencies":{"@ygncode/pi-web":"^1.2.3"}}' > "$root/package.json"
  echo "{\"packages\":{\"node_modules/@ygncode/pi-web\":{\"version\":\"$VERSION\",\"integrity\":\"$SUM\"}}}" > "$root/package-lock.json"
  exit ;;
esac
pkg="$root/node_modules/@ygncode/pi-web"
if [ "$1" = install ] && [ -f "$FAIL" ]; then rm -rf "$pkg"; echo broken >&2; exit 1; fi
rm -rf "$pkg"; mkdir -p "$pkg/scripts"
echo "{\"version\":\"$VERSION\"}" > "$pkg/package.json"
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

type updateBox struct{ home, agent, program, log string }

// newUpdateBox is a computer with program v1.2.2. With a source it also has the
// package, as pi installs it.
func newUpdateBox(t *testing.T, source string) updateBox {
	t.Helper()
	dir := t.TempDir()
	box := updateBox{home: filepath.Join(dir, "home"), log: filepath.Join(dir, "log")}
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
		files[filepath.Join(box.agent, "npm", "package.json")] = `{"dependencies":{"@ygncode/pi-web":"^1.2.2"}}`
		files[filepath.Join(box.agent, "npm", "package-lock.json")] = `{"old":true}`
		files[filepath.Join(box.agent, "npm", "node_modules", "@ygncode", "pi-web", "package.json")] = `{"version":"1.2.2"}`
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
		"HOME": box.home, "REAL_HOME": box.home, "XDG_DATA_HOME": "", "PI_CODING_AGENT_DIR": box.agent, "LOG": box.log,
		"PATH": filepath.Join(dir, "path") + ":" + os.Getenv("PATH"), "FAIL": filepath.Join(dir, "fail-install"),
		"VERSION": "1.2.3", "SUM": "sha512-" + strings.Repeat("A", 86) + "==", "NO_SUMS": "",
	} {
		t.Setenv(name, value)
	}
	allowProvenance(t, nil)
	return box
}

func allowProvenance(t *testing.T, err error) {
	before := checkProvenance
	checkProvenance = func(_ context.Context, version string, sha512 []byte) error {
		if version != os.Getenv("VERSION") || len(sha512) != 64 {
			t.Errorf("asked about %s with %d bytes", version, len(sha512))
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

const packageJSON = "npm/node_modules/@ygncode/pi-web/package.json"

func TestCheckedUpdate(t *testing.T) {
	for name, source := range map[string]string{
		"of the pi package":                   "npm:@ygncode/pi-web@beta",
		"of a pinned pi package":              "npm:@ygncode/pi-web@1.2.2",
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
			if !strings.Contains(after[packageJSON], "1.2.3") {
				t.Errorf("package is %q", after[packageJSON])
			}
			if !strings.Contains(after["settings.json"], `"npm:@ygncode/pi-web@beta"`) || strings.Contains(after["settings.json"], "1.2.2") {
				t.Errorf("settings are %s", after["settings.json"])
			}
			if after["pi-web-version"] != "v1.2.3\n" || after["bin/pi-web-ctl"] != "new-ctl\n" {
				t.Errorf("version file %q, ctl %q", after["pi-web-version"], after["bin/pi-web-ctl"])
			}
			for file := range after {
				if strings.HasPrefix(file, "pi-web/update/") || strings.HasSuffix(file, ".new") {
					t.Errorf("%s is left over", file)
				}
			}
			calls, _ := os.ReadFile(box.log)
			if !strings.Contains(string(calls), "inplace=1") {
				t.Errorf("the installer could restart pi-web: %s", calls)
			}
		})
	}
}

func TestCheckedUpdateThatFailsChangesNothing(t *testing.T) {
	const fails = "FAIL"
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
		"npm fails in pi's folder":          {env: map[string]string{fails: "now"}, wantErr: "broken"},
		"the user denied its installer":     {denied: true, wantErr: "denies"},
	} {
		for _, source := range []string{"npm:@ygncode/pi-web@1.2.2", ""} {
			t.Run(name+" "+source, func(t *testing.T) {
				box := newUpdateBox(t, source)
				for key, value := range tc.env {
					if key == fails {
						if err := os.WriteFile(os.Getenv(fails), nil, 0o644); err != nil {
							t.Fatal(err)
						}
						continue
					}
					t.Setenv(key, value)
				}
				allowProvenance(t, tc.proof)
				if tc.denied {
					folder := filepath.Join(box.agent, "npm")
					_ = os.MkdirAll(folder, 0o755)
					if err := os.WriteFile(filepath.Join(folder, "package.json"), []byte(`{"allowScripts":{"@ygncode/pi-web":false}}`), 0o644); err != nil {
						t.Fatal(err)
					}
				}
				before := box.state(t)
				err := installChecked(t.Context(), box.program)
				if err == nil || !strings.Contains(err.Error(), tc.wantErr) {
					t.Fatalf("err = %v, want %q", err, tc.wantErr)
				}
				after := box.state(t)
				delete(after, "npm/.gitignore")
				for file, content := range before {
					if file == "settings.json" {
						// Written again, so only its spaces differ.
						if strings.Join(strings.Fields(after[file]), "") != content {
							t.Errorf("settings are %s", after[file])
						}
					} else if after[file] != content {
						t.Errorf("%s is %q, was %q", file, after[file], content)
					}
					delete(after, file)
				}
				if len(after) > 0 {
					t.Errorf("new files: %v", after)
				}
			})
		}
	}
}

func TestCheckedUpdateRefusesWhenPiChangedItsPackagesMeanwhile(t *testing.T) {
	box := newUpdateBox(t, "npm:@ygncode/pi-web@beta")
	update, err := prepareUpdate(t.Context(), box.program)
	if err != nil {
		t.Fatal(err)
	}
	lock := filepath.Join(box.agent, "npm", "package-lock.json")
	if err := os.WriteFile(lock, []byte(`{"other":true}`), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := update.exchange(t.Context()); err == nil || !strings.Contains(err.Error(), "changed during the update") {
		t.Fatalf("err = %v", err)
	}
	if got, _ := os.ReadFile(lock); string(got) != `{"other":true}` {
		t.Errorf("pi's change is lost: %s", got)
	}
	if got := programVersion(t.Context(), box.program); got != "v1.2.2" {
		t.Errorf("program is %q", got)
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
