//go:build !windows

package app

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// npm is a child of pi and inherits its output, so it must end with the limit too.
func TestRunInstallEndsWithItsChildrenAtTheLimit(t *testing.T) {
	dir := t.TempDir()
	finished := filepath.Join(dir, "finished")
	script := "#!/bin/sh\n(sleep 3; touch " + finished + ") &\nwait\n"
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", dir+":"+os.Getenv("PATH"))
	t.Setenv("PI_CODING_AGENT_DIR", dir)
	ctx, cancel := context.WithTimeout(context.Background(), 300*time.Millisecond)
	defer cancel()
	started := time.Now()
	if err := installProgram(ctx, filepath.Join(dir, "pi-web")); err == nil {
		t.Error("an install that was stopped reported success")
	}
	if took := time.Since(started); took > 2500*time.Millisecond {
		t.Errorf("returned after %v", took)
	}
	time.Sleep(time.Until(started.Add(4 * time.Second)))
	if _, err := os.Stat(finished); err == nil {
		t.Error("the child went on after the limit")
	}
}

// fakeInstall stands in for pi, npm and the package. `pi install` puts package
// 1.2.3 in place, and the installer runs installerBody with $PROGRAM.
func fakeInstall(t *testing.T, npmProject, installerBody string) (program string) {
	t.Helper()
	dir := t.TempDir()
	program = filepath.Join(dir, "bin", "pi-web")
	npmRoot := filepath.Join(dir, "agent", "npm")
	packageRoot := filepath.Join(npmRoot, "node_modules", "@ygncode", "pi-web")
	for path, content := range map[string]string{
		program:                                "#!/bin/sh\necho v1.2.2\n",
		filepath.Join(npmRoot, "package.json"): npmProject,
		filepath.Join(dir, "path", "pi"):       "#!/bin/sh\nmkdir -p " + packageRoot + "\necho '{\"version\":\"1.2.3\"}' > " + packageRoot + "/package.json\n",
		filepath.Join(dir, "path", "node"): "#!/bin/sh\n[ \"$*\" = \"" + packageRoot + "/scripts/run-lifecycle.mjs install\" ] || exit 9\n" +
			"[ \"$PI_WEB_INPLACE_UPDATE\" = 1 ] || exit 8\nPROGRAM=" + program + "\n" + installerBody + "\n",
	} {
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(content), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	t.Setenv("PATH", filepath.Join(dir, "path")+":"+os.Getenv("PATH"))
	t.Setenv("PI_CODING_AGENT_DIR", filepath.Join(dir, "agent"))
	return program
}

const installs123 = `printf '#!/bin/sh\necho v1.2.3\n' > "$PROGRAM"`

// npm 12 blocks the package's install script, and `pi install` succeeds anyway.
func TestInstallProgramWhenNpmSkipsTheInstallScript(t *testing.T) {
	for name, tc := range map[string]struct{ npmProject, installer, wantErr string }{
		"runs the installer itself":     {`{}`, installs123, ""},
		"reports a failed installer":    {`{}`, `printf '\033[0;31mno\033[0m network'; exit 1`, "no network"},
		"reports a program that is old": {`{}`, "true", `still "v1.2.2"`},
		"approved for an older version": {`{"allowScripts":{"@ygncode/pi-web@1.2.2":true}}`, installs123, ""},
		"respects a denial":             {`{"allowScripts":{"@ygncode/pi-web":false}}`, installs123, "denies"},
		"respects one for this version": {`{"allowScripts":{"@ygncode/pi-web@1.2.3":false}}`, installs123, "denies"},
	} {
		t.Run(name, func(t *testing.T) {
			program := fakeInstall(t, tc.npmProject, tc.installer)
			err := installProgram(t.Context(), program)
			if tc.wantErr == "" {
				if got := programVersion(t.Context(), program); err != nil || got != "v1.2.3" {
					t.Fatalf("err = %v, program = %q", err, got)
				}
				return
			}
			if err == nil || !strings.Contains(err.Error(), tc.wantErr) {
				t.Fatalf("err = %v, want %q", err, tc.wantErr)
			}
		})
	}
}

func TestInstallProgramLeavesAnInstalledProgramAlone(t *testing.T) {
	program := fakeInstall(t, `{}`, "exit 7")
	if err := os.WriteFile(program, []byte("#!/bin/sh\necho v1.2.3\n"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := installProgram(t.Context(), program); err != nil {
		t.Fatal(err)
	}
}

// A standalone install or a source build is not what the update replaces.
func TestRunInstallRefusesForAProgramElsewhere(t *testing.T) {
	program := fakeInstall(t, `{}`, installs123)
	t.Setenv("PI_WEB_INSTALL_DIR", filepath.Dir(program))
	if err := runInstall(t.Context()); err == nil || !strings.Contains(err.Error(), "runs from") {
		t.Fatalf("err = %v", err)
	}
	if got := programVersion(t.Context(), program); got != "v1.2.2" {
		t.Fatalf("the other program was changed to %q", got)
	}
}
