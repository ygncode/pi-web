package git

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

const madeUpSecret = "made-up-secret"

// newHome is a repository in a home folder, with committed private files.
func newHome(t *testing.T) *project {
	t.Helper()
	p := newProject(t)
	t.Setenv("HOME", p.dir)
	t.Setenv("USERPROFILE", p.dir)
	t.Setenv("PI_CODING_AGENT_DIR", "")
	for _, name := range []string{".config/pi-web/env", ".pi/agent/auth.json", ".pi/agent/pi-web/machines.json"} {
		p.write(name, madeUpSecret+"\n")
	}
	p.write(".pi/agent/settings.json", "{}\n")
	p.git("add", "-A")
	p.git("commit", "-qm", "home")
	return p
}

func (p *project) move(from, to string) {
	p.t.Helper()
	if err := os.Rename(filepath.Join(p.dir, from), filepath.Join(p.dir, to)); err != nil {
		p.t.Fatal(err)
	}
}

func (p *project) remove(name string) {
	p.t.Helper()
	if err := os.RemoveAll(filepath.Join(p.dir, name)); err != nil {
		p.t.Fatal(err)
	}
}

func TestDiffShowsNoSignInData(t *testing.T) {
	for name, tc := range map[string]struct {
		change func(p *project)
		hidden int
	}{
		"pi-web folder deleted": {func(p *project) { p.remove(".pi/agent/pi-web") }, 1},
		"config folder deleted": {func(p *project) { p.remove(".config/pi-web") }, 1},
		"all deleted":           {func(p *project) { p.remove(".pi"); p.remove(".config") }, 3},
		"folder put aside":      {func(p *project) { p.move(".pi/agent/pi-web", ".pi/agent/pi-web-old") }, 2},
		"moved out in git":      {func(p *project) { p.git("mv", ".pi/agent/auth.json", "plain.txt") }, 1},
		"moved in by git": {func(p *project) {
			p.write("plain.json", "one\ntwo\nthree\nfour\nfive\nsix\n")
			p.git("add", "-A")
			p.git("commit", "-qm", "plain")
			p.git("mv", "-f", "plain.json", ".pi/agent/new-login.json")
			p.write(".pi/agent/new-login.json", "one\ntwo\nthree\nfour\nfive\nsix\n"+madeUpSecret+"\n")
			if out := p.git("diff", "HEAD"); !strings.Contains(out, "rename to .pi/agent/new-login.json") {
				p.t.Fatalf("git does not see a rename:\n%s", out)
			}
		}, 1},
		"a folder in its place": {func(p *project) {
			p.remove(".pi/agent/auth.json")
			p.write(".pi/agent/auth.json/other", madeUpSecret+"\n")
		}, 2},
		"kept elsewhere and deleted there": {func(p *project) {
			p.write("dotfiles/login.json", madeUpSecret+"\n")
			p.remove(".pi/agent/auth.json")
			if err := os.Symlink(filepath.Join(p.dir, "dotfiles/login.json"), filepath.Join(p.dir, ".pi/agent/auth.json")); err != nil {
				t.Skip(err)
			}
			p.git("add", "-A")
			p.git("commit", "-qm", "link")
			p.remove("dotfiles/login.json")
		}, 1},
	} {
		t.Run(name, func(t *testing.T) {
			p := newHome(t)
			tc.change(p)
			p.write("f.txt", "two\n")
			patch := p.diff()
			if strings.Contains(patch, madeUpSecret) {
				t.Errorf("shown:\n%s", patch)
			}
			if got := strings.Count(patch, notShown); got != tc.hidden {
				t.Errorf("%d files without content, want %d:\n%s", got, tc.hidden, patch)
			}
			if !strings.Contains(patch, "-one\n+two\n") {
				t.Errorf("another change is missing:\n%s", patch)
			}
		})
	}
}

// The names are read from the patch, whose look the user's settings can change.
func TestDiffHidesWithAnyUserSettings(t *testing.T) {
	for _, setting := range [][2]string{
		{"color.ui", "always"}, {"color.diff", "always"}, {"diff.noprefix", "true"}, {"diff.mnemonicPrefix", "true"},
		{"diff.srcPrefix", "x/"}, {"diff.renames", "copies"}, {"diff.renames", "false"}, {"core.quotepath", "true"},
		{"diff.submodule", "log"}, {"diff.wordRegex", "."},
	} {
		t.Run(setting[0]+"="+setting[1], func(t *testing.T) {
			p := newHome(t)
			p.git("config", "--global", setting[0], setting[1])
			p.write(".pi/agent/auth.json", madeUpSecret+" new\n")
			p.write("f.txt", "two\n")
			patch := p.diff()
			if strings.Contains(patch, madeUpSecret) || strings.Count(patch, notShown) != 1 || !strings.Contains(patch, "-one\n+two\n") {
				t.Errorf("patch:\n%s", patch)
			}
		})
	}
}

func TestOtherFilesKeepThePatchOfGit(t *testing.T) {
	p := newHome(t)
	names := []string{"with space.txt", "a b/x b/y.txt", "ümlaut.txt", "diff --git a/x b/x"}
	if os.PathSeparator == '/' {
		names = append(names, "quote\"d.txt", "new\nline.txt", "tab\t.txt", "back\\slash.txt")
		// APFS on macOS refuses such a name.
		if runtime.GOOS != "darwin" {
			names = append(names, "not-utf8-\xff.txt")
		}
	}
	for _, name := range names {
		p.write(name, "one\ndiff --git a/f.txt b/f.txt\nthree\nfour\nfive\nsix\n")
	}
	p.write("mode.sh", "x\n")
	p.git("add", "-A")
	p.git("commit", "-qm", "names")
	for _, name := range names {
		p.write(name, "two\ndiff --git a/f.txt b/f.txt\nthree\nfour\nfive\nsix\n")
	}
	p.git("mv", "with space.txt", "moved to.txt")
	p.git("update-index", "--chmod=-x", "mode.sh")
	p.remove("f.txt")
	p.write("big.bin", "a\x00b")
	want, err := diffRun(p.dir, "diff", "HEAD")
	if err != nil {
		t.Fatal(err)
	}
	if strings.Count(want, "\ndiff --git ") < len(names) || !strings.Contains(want, "rename from ") {
		t.Fatalf("the cases are not in the patch:\n%s", want)
	}
	if got := withoutPrivate(want, p.dir); got != want {
		t.Errorf("changed:\n%s\nwant:\n%s", got, want)
	}
}

func TestDiffDuringAConflict(t *testing.T) {
	p := newHome(t)
	p.git("checkout", "-qb", "other")
	p.write("f.txt", "theirs\n")
	p.write(".pi/agent/auth.json", madeUpSecret+" theirs\n")
	p.git("commit", "-qam", "theirs")
	p.git("checkout", "-q", "topic")
	p.write("f.txt", "ours\n")
	p.write(".pi/agent/auth.json", madeUpSecret+" ours\n")
	p.git("commit", "-qam", "ours")
	if _, err := run(p.dir, "merge", "other"); err == nil {
		t.Fatal("no conflict")
	}
	patch := p.diff()
	if strings.Contains(patch, madeUpSecret) || !strings.Contains(patch, "theirs") {
		t.Errorf("patch:\n%s", patch)
	}
}

// pi can write a new token at any moment. The user's own filter for f.txt does
// it here, while git compares the files.
func TestDiffHidesAFileThatChangesMeanwhile(t *testing.T) {
	p := newHome(t)
	login := filepath.ToSlash(filepath.Join(p.dir, ".pi/agent/auth.json"))
	p.git("config", "--global", "filter.own.clean", "echo "+madeUpSecret+" new >> '"+login+"'; cat")
	p.write(".gitattributes", "f.txt filter=own\n")
	p.write("f.txt", "two\n")
	for range 3 {
		if patch := p.diff(); strings.Contains(patch, madeUpSecret) || !strings.Contains(patch, "+two\n") {
			t.Fatalf("patch:\n%s", patch)
		}
	}
}

func TestPatchWithUnreadableNamesIsNotShown(t *testing.T) {
	for _, header := range []string{"a/x b/y", "x x", `"a/\q" "b/\q"`, ""} {
		got := withoutPrivate("diff --git "+header+"\n@@ -1 +1 @@\n-"+madeUpSecret+"\n+new\n", t.TempDir())
		if strings.Contains(got, madeUpSecret) || !strings.Contains(got, header) || !strings.Contains(got, notShown) {
			t.Errorf("%s: %q", header, got)
		}
	}
}

func TestDiffDoesNotReadAFileThatTookThePlaceOfTheCheckedOne(t *testing.T) {
	p := newHome(t)
	p.write("new.txt", "harmless\n")
	swapped := false
	beforeOpen = func() {
		if swapped {
			return
		}
		swapped = true
		p.remove("new.txt")
		if err := os.Symlink(filepath.Join(p.dir, ".pi/agent/auth.json"), filepath.Join(p.dir, "new.txt")); err != nil {
			t.Skip(err)
		}
	}
	t.Cleanup(func() { beforeOpen = func() {} })
	if patch := p.diff(); !swapped || strings.Contains(patch, madeUpSecret) {
		t.Errorf("swapped = %v, patch:\n%s", swapped, patch)
	}
}
