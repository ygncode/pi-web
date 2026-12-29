package git

import (
	"cmp"
	"context"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"testing"
	"time"
)

type project struct {
	t    *testing.T
	dir  string
	runs string // programs of settings leave a file here
	// files is where write puts them, when not in dir.
	files string
}

// newProject has the committed files f.txt and big.bin, and settings of the user
// that are not the developer's.
func newProject(t *testing.T) *project {
	t.Helper()
	if _, err := exec.LookPath("git"); err != nil {
		t.Skip("git not available")
	}
	t.Setenv("GIT_CONFIG_GLOBAL", filepath.Join(t.TempDir(), "gitconfig"))
	t.Setenv("GIT_CONFIG_NOSYSTEM", "1")
	p := &project{t: t, dir: t.TempDir(), runs: t.TempDir()}
	p.git("config", "--global", "user.email", "test@example.com")
	p.git("config", "--global", "user.name", "Test")
	p.git("config", "--global", "protocol.file.allow", "always")
	p.git("init", "-q", "-b", "topic")
	p.write("f.txt", "one\n")
	p.write("big.bin", "content\n")
	p.git("add", ".")
	p.git("commit", "-qm", "first")
	return p
}

func (p *project) git(args ...string) string {
	p.t.Helper()
	cmd := exec.Command("git", args...)
	cmd.Dir = p.dir
	out, err := cmd.CombinedOutput()
	if err != nil {
		p.t.Fatalf("git %v: %v (%s)", args, err, out)
	}
	return string(out)
}

// write gives the file another time, so that git has to read it.
func (p *project) write(name, content string) {
	p.t.Helper()
	path := filepath.Join(cmp.Or(p.files, p.dir), name)
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		p.t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(content), 0o755); err != nil {
		p.t.Fatal(err)
	}
	later := time.Now().Add(5 * time.Second)
	if err := os.Chtimes(path, later, later); err != nil {
		p.t.Fatal(err)
	}
}

// program notes that it ran, and passes on what it reads.
func (p *project) program(name string) string {
	return "touch '" + filepath.ToSlash(filepath.Join(p.runs, name)) + "'; cat"
}

func (p *project) ran() []string {
	p.t.Helper()
	entries, err := os.ReadDir(p.runs)
	if err != nil {
		p.t.Fatal(err)
	}
	var names []string
	for _, entry := range entries {
		names = append(names, entry.Name())
		_ = os.Remove(filepath.Join(p.runs, entry.Name()))
	}
	return names
}

func (p *project) diff() string {
	p.t.Helper()
	patch, _, err := WorkingTreeDiff(p.dir)
	if err != nil {
		p.t.Fatal(err)
	}
	return patch
}

func (p *project) addSubmodule() (path string) {
	p.t.Helper()
	source := p.t.TempDir()
	p.git("clone", "-q", p.dir, source)
	p.git("submodule", "--quiet", "add", source, "sub")
	p.git("commit", "-qm", "submodule")
	return filepath.Join(p.dir, "sub")
}

func TestLookingAtAProjectStartsNoneOfItsPrograms(t *testing.T) {
	for name, setUp := range map[string]func(p *project){
		"fsmonitor":     func(p *project) { p.git("config", "core.fsmonitor", p.program("x")) },
		"external diff": func(p *project) { p.git("config", "diff.external", p.program("x")) },
		"diff driver": func(p *project) {
			p.git("config", "diff.own.command", p.program("x"))
			p.write(".gitattributes", "*.txt diff=own\n")
		},
		"textconv": func(p *project) {
			p.git("config", "diff.own.textconv", p.program("x"))
			p.write(".gitattributes", "*.txt diff=own\n")
		},
		"filter": func(p *project) {
			p.git("config", "filter.own.clean", p.program("x"))
			p.git("config", "filter.own.required", "true")
			p.write(".gitattributes", "*.txt filter=own\n")
		},
		"filter process": func(p *project) {
			p.git("config", "filter.own.process", p.program("x"))
			p.write(".gitattributes", "*.txt filter=own\n")
		},
		"filter with = in its name": func(p *project) {
			p.git("config", "filter.a=b.clean", p.program("x"))
			p.write(".gitattributes", "*.txt filter=a=b\n")
		},
		"filter in place of the user's": func(p *project) {
			p.git("config", "--global", "filter.own.clean", "cat")
			p.git("config", "filter.own.clean", p.program("x"))
			p.write(".gitattributes", "*.txt filter=own\n")
		},
		"filter from an included file": func(p *project) {
			p.write("settings", "[filter \"own\"]\nclean = \""+p.program("x")+"\"\n")
			p.git("config", "include.path", "../settings")
			p.write(".gitattributes", "*.txt filter=own\n")
		},
		"filter of a worktree": func(p *project) {
			p.git("config", "extensions.worktreeConfig", "true")
			p.git("config", "--worktree", "filter.own.clean", p.program("x"))
			p.write(".gitattributes", "*.txt filter=own\n")
		},
		"hook": func(p *project) {
			p.write(".git/hooks/post-index-change", "#!/bin/sh\n"+p.program("x")+"\n")
		},
		"hook in another folder": func(p *project) {
			p.write("hooks/post-index-change", "#!/bin/sh\n"+p.program("x")+"\n")
			p.git("config", "core.hooksPath", "hooks")
		},
		"filter with the files in another repository": func(p *project) {
			settings := p.dir
			p.dir = p.t.TempDir()
			p.git("clone", "-q", settings, ".")
			p.write(".gitattributes", "*.txt filter=own\n")
			files := p.dir
			p.dir = settings
			p.git("config", "filter.own.clean", p.program("x"))
			p.git("config", "core.worktree", filepath.ToSlash(files))
			p.files = files
		},
		"filter of a submodule of a submodule that is the project again": func(p *project) {
			p.git("update-index", "--add", "--cacheinfo", "160000,"+strings.TrimSpace(p.git("rev-parse", "HEAD"))+",sub")
			p.git("commit", "-qm", "itself")
			p.write("sub/.git", "gitdir: "+filepath.ToSlash(filepath.Join(p.dir, ".git"))+"\n")
			p.git("clone", "-q", ".", "sub/sub")
			p.git("-C", "sub/sub", "config", "filter.other.clean", p.program("x"))
			p.write("sub/sub/.gitattributes", "*.txt filter=other\n")
			p.write("sub/sub/f.txt", "two\n")
		},
		"filter of a submodule": func(p *project) {
			sub := p.addSubmodule()
			p.git("-C", sub, "config", "filter.other.clean", p.program("x"))
			p.write("sub/.gitattributes", "*.txt filter=other\n")
			p.write("sub/f.txt", "two\n")
		},
		"fsmonitor of a submodule": func(p *project) {
			p.git("-C", p.addSubmodule(), "config", "core.fsmonitor", p.program("x"))
		},
		"external diff of a submodule": func(p *project) {
			p.git("-C", p.addSubmodule(), "config", "diff.external", p.program("x"))
			p.git("config", "diff.submodule", "diff")
			p.write("sub/f.txt", "two\n")
		},
	} {
		t.Run(name, func(t *testing.T) {
			p := newProject(t)
			setUp(p)
			p.write("f.txt", "two\n")
			p.ran()

			// So that the case is a real one.
			for _, args := range [][]string{{"status"}, {"diff", "HEAD"}} {
				cmd := exec.Command("git", args...)
				cmd.Dir = p.dir
				_ = cmd.Run()
			}
			if len(p.ran()) == 0 {
				t.Fatal("git itself does not start the program")
			}
			p.write("f.txt", "two\n")

			info, err := Describe(p.dir)
			if err != nil || !info.HasChanges {
				t.Errorf("Describe = %+v, %v", info, err)
			}
			if patch := p.diff(); !strings.Contains(patch, "-one\n+two\n") {
				t.Errorf("the change is missing in the diff:\n%s", patch)
			}
			p.write("f.txt", "two\n")
			changes, err := ListChanges(t.Context(), p.dir)
			if err != nil || !slices.ContainsFunc(changes.Files, func(f FileChange) bool { return f.Path == "f.txt" }) {
				t.Errorf("ListChanges = %+v, %v", changes, err)
			}
			if ran := p.ran(); len(ran) > 0 {
				t.Error("a program of the project ran")
			}
		})
	}
}

func TestRenamingABranchStartsNoHook(t *testing.T) {
	p := newProject(t)
	p.write(".git/hooks/reference-transaction", "#!/bin/sh\n"+p.program("x")+"\n")
	if _, err := RenameBranch(p.dir, "renamed"); err != nil {
		t.Fatal(err)
	}
	if branch, _ := CurrentBranch(p.dir); branch != "renamed" {
		t.Errorf("branch = %q", branch)
	}
	if len(p.ran()) > 0 {
		t.Error("the hook ran")
	}
}

func TestTheUsersOwnSettingsStayInForce(t *testing.T) {
	t.Run("filter", func(t *testing.T) {
		p := newProject(t)
		p.git("config", "--global", "filter.own.clean", "tr a-z A-Z")
		p.write(".gitattributes", "*.txt filter=own\n")
		p.write("f.txt", "two\n")
		if patch := p.diff(); !strings.Contains(patch, "+TWO\n") {
			t.Errorf("without the filter:\n%s", patch)
		}
		p.git("config", "filter.own.clean", p.program("x"))
		if patch := p.diff(); !strings.Contains(patch, "+TWO\n") || len(p.ran()) > 0 {
			t.Errorf("the project's filter took its place:\n%s", patch)
		}
	})
	t.Run("textconv", func(t *testing.T) {
		p := newProject(t)
		p.git("config", "--global", "diff.own.textconv", "tr a-z A-Z <")
		p.write(".gitattributes", "*.txt diff=own\n")
		p.write("f.txt", "two\n")
		if patch := p.diff(); !strings.Contains(patch, "+TWO\n") {
			t.Errorf("without textconv:\n%s", patch)
		}
	})
}

func TestGitLFS(t *testing.T) {
	if _, err := exec.LookPath("git-lfs"); err != nil {
		t.Skip("git-lfs not available")
	}
	for name, install := range map[string][]string{
		"of the user":    {"lfs", "install", "--skip-repo"},
		"of the project": {"lfs", "install", "--local"},
	} {
		t.Run(name, func(t *testing.T) {
			p := newProject(t)
			p.git(install...)
			p.git("lfs", "track", "*.dat")
			p.write("a.dat", "large\n")
			p.git("add", ".")
			p.git("commit", "-qm", "lfs")
			p.write("a.dat", "large\n")
			if HasLocalChanges(p.dir) || p.diff() != "" {
				t.Errorf("an unchanged file counts as changed:\n%s", p.diff())
			}
			p.write("a.dat", "larger\n")
			if patch := p.diff(); !strings.Contains(patch, "+oid sha256:") {
				t.Errorf("not the change of the pointer:\n%s", patch)
			}

			// git-lfs starts the program without a shell.
			p.git("config", "lfs.extension.x.clean", "touch "+filepath.ToSlash(filepath.Join(p.runs, "x")))
			p.git("config", "lfs.extension.x.smudge", "cat")
			p.git("config", "lfs.extension.x.priority", "0")
			cmd := exec.Command("git", "diff", "HEAD")
			cmd.Dir = p.dir
			_ = cmd.Run()
			if len(p.ran()) == 0 {
				t.Fatal("git itself does not start the program")
			}
			p.write("a.dat", "larger\n")
			_ = HasLocalChanges(p.dir)
			if patch := p.diff(); !strings.Contains(patch, "a.dat") {
				t.Errorf("the change is missing:\n%s", patch)
			}
			if len(p.ran()) > 0 {
				t.Error("a program of the project ran")
			}
		})
	}
}

func TestDiffWithWorktreesAndSubmodules(t *testing.T) {
	p := newProject(t)
	sub := p.addSubmodule()
	if patch := p.diff(); patch != "" || HasLocalChanges(p.dir) {
		t.Errorf("nothing changed, but:\n%s", patch)
	}
	p.write("sub/f.txt", "two\n")
	if patch := p.diff(); !strings.Contains(patch, "+Subproject commit") || !strings.Contains(patch, "-dirty") {
		t.Errorf("the submodule's change is missing:\n%s", patch)
	}
	p.dir = sub
	if patch := p.diff(); !strings.Contains(patch, "-one\n+two\n") {
		t.Errorf("inside the submodule:\n%s", patch)
	}

	p = newProject(t)
	linked := filepath.Join(t.TempDir(), "linked")
	p.git("worktree", "add", "-q", "-b", "other", linked)
	p.dir = linked
	p.write("f.txt", "two\n")
	if patch := p.diff(); !strings.Contains(patch, "-one\n+two\n") {
		t.Errorf("in a worktree:\n%s", patch)
	}
}

func TestDiffSaysWhenGitFails(t *testing.T) {
	p := newProject(t)
	p.write("f.txt", "two\n")
	object := strings.TrimSpace(p.git("rev-parse", "HEAD:f.txt"))
	if err := os.Remove(filepath.Join(p.dir, ".git", "objects", object[:2], object[2:])); err != nil {
		t.Fatal(err)
	}
	if patch, _, err := WorkingTreeDiff(p.dir); err == nil {
		t.Errorf("no error, and the diff is %q", patch)
	}
}

// Another way to run git would start the project's programs again.
func TestOnlyCommandRunsGit(t *testing.T) {
	err := filepath.WalkDir("..", func(path string, entry fs.DirEntry, err error) error {
		if err != nil || entry.IsDir() || !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return err
		}
		source, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		if strings.Contains(string(source), `"git"`) && filepath.Base(path) != "command.go" {
			t.Errorf("%s runs git itself; use git.Command", path)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
}

func TestDiffOfAPartialCloneFetchesNothing(t *testing.T) {
	p := newProject(t)
	p.git("config", "uploadpack.allowFilter", "true")
	clone := filepath.Join(t.TempDir(), "clone")
	p.git("clone", "-q", "--no-checkout", "--filter=blob:none", "file://"+filepath.ToSlash(p.dir), clone)
	p.dir = clone
	p.git("reset", "-q")
	p.git("config", "remote.origin.uploadpack", p.program("x"))
	p.write("f.txt", "two\n")

	cmd := exec.Command("git", "diff", "HEAD")
	cmd.Dir = p.dir
	_ = cmd.Run()
	if len(p.ran()) == 0 {
		t.Fatal("git itself does not start the program")
	}
	if patch, _, err := WorkingTreeDiff(p.dir); err == nil {
		t.Errorf("no error, although the old content is missing: %q", patch)
	}
	if len(p.ran()) > 0 {
		t.Error("a program of the project ran")
	}
}

func TestCommandDoesNotStartWhenTheSettingsCannotBeRead(t *testing.T) {
	p := newProject(t)
	p.write(".git/config", "[filter \"own\"\n")
	cmd := Command(t.Context(), p.dir, "status")
	if err := cmd.Run(); err == nil || cmd.Process != nil {
		t.Errorf("git status started: %v", err)
	}
}

func TestTimeLimitAlsoEndsWhatGitStarted(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("taskkill may not find what a shell of Git for Windows started")
	}
	p := newProject(t)
	started, late := filepath.Join(p.runs, "started"), filepath.Join(p.runs, "late")
	p.git("config", "--global", "filter.own.clean", "touch '"+started+"'; sleep 1; touch '"+late+"'; cat")
	p.write(".gitattributes", "*.txt filter=own\n")
	p.write("f.txt", "two\n")
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	done := make(chan error, 1)
	go func() { done <- Command(ctx, p.dir, "diff", "HEAD").Run() }()
	for deadline := time.Now().Add(10 * time.Second); ; time.Sleep(10 * time.Millisecond) {
		if _, err := os.Stat(started); err == nil {
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("the filter did not start")
		}
	}
	cancel()
	if err := <-done; err == nil {
		t.Error("git was not stopped")
	}
	time.Sleep(1500 * time.Millisecond)
	if _, err := os.Stat(late); err == nil {
		t.Error("the filter went on")
	}
}
