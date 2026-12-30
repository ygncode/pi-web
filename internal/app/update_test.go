package app

import (
	"context"
	"os"
	"path/filepath"
	"slices"
	"testing"

	"pi-web/internal/provenance"
)

// The in-app updater must hand install.sh the in-place flag so it skips the
// service stop/restart (which would kill the npm process running it).
func TestInstallCmdSignalsInPlaceUpdate(t *testing.T) {
	cmd := installCmd(context.Background(), provenance.PiRemote)

	wantArgs := []string{"pi", "install", "npm:@ygncode/pi-remote@beta"}
	if !slices.Equal(cmd.Args, wantArgs) {
		t.Fatalf("args = %v, want %v", cmd.Args, wantArgs)
	}

	want := inPlaceUpdateEnv + "=1"
	if !slices.Contains(cmd.Env, want) {
		t.Errorf("env missing %q; got %v", want, cmd.Env)
	}
}

func TestCleanupStaleNPMTemps(t *testing.T) {
	t.Setenv("PI_CODING_AGENT_DIR", "")
	t.Setenv("HOME", t.TempDir())

	home, err := os.UserHomeDir()
	if err != nil {
		t.Fatal(err)
	}
	scopeDir := filepath.Join(home, ".pi", "agent", "npm", "node_modules", "@ygncode")
	staleDir := filepath.Join(scopeDir, ".pi-web-F7YwHA7A")
	keepDir := filepath.Join(scopeDir, "pi-web")
	if err := os.MkdirAll(filepath.Join(staleDir, "nested"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(keepDir, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(staleDir, "nested", "file"), []byte("x"), 0o644); err != nil {
		t.Fatal(err)
	}

	cleanupStaleNPMTemps()

	if _, err := os.Stat(staleDir); !os.IsNotExist(err) {
		t.Fatalf("stale temp dir still exists or stat failed: %v", err)
	}
	if _, err := os.Stat(keepDir); err != nil {
		t.Fatalf("real package dir should remain: %v", err)
	}
}

func TestTheInstalledPackageName(t *testing.T) {
	const web, remote = provenance.PiWeb, provenance.PiRemote
	for name, tc := range map[string]struct {
		settings string
		folders  []string
		want     string
	}{
		"only the program":              {want: web},
		"pi-web":                        {settings: `{"packages":["npm:@ygncode/pi-web@beta"]}`, want: web},
		"pi-remote":                     {settings: `{"packages":["npm:@ygncode/pi-remote@beta"]}`, want: remote},
		"pi-remote, pinned":             {settings: `{"packages":[{"source":"npm:@ygncode/pi-remote@1.2.3"}]}`, want: remote},
		"both":                          {settings: `{"packages":["npm:@ygncode/pi-remote","npm:@ygncode/pi-web"]}`, want: web},
		"a similar name":                {settings: `{"packages":["npm:@ygncode/pi-remote-x"]}`, want: web},
		"the entry goes before folders": {settings: `{"packages":["npm:@ygncode/pi-remote"]}`, folders: []string{web}, want: remote},
		"pi-remote without an entry":    {folders: []string{remote}, want: remote},
		"both without an entry":         {folders: []string{web, remote}, want: web},
		"settings that are not JSON":    {settings: `{`, folders: []string{remote}, want: remote},
	} {
		t.Run(name, func(t *testing.T) {
			npmRoot := t.TempDir()
			for _, folder := range tc.folders {
				if err := os.MkdirAll(packageFolder(npmRoot, folder), 0o755); err != nil {
					t.Fatal(err)
				}
			}
			if got := packageNameIn([]byte(tc.settings), npmRoot); got != tc.want {
				t.Errorf("got %s", got)
			}
		})
	}
}
