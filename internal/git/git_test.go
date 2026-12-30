package git

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func initTestRepo(t *testing.T) string {
	t.Helper()
	if _, err := exec.LookPath("git"); err != nil {
		t.Skip("git not available")
	}
	dir := t.TempDir()
	mustGit := func(args ...string) {
		cmd := exec.Command("git", args...)
		cmd.Dir = dir
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v (%s)", args, err, out)
		}
	}
	mustGit("init")
	mustGit("config", "user.email", "test@example.com")
	mustGit("config", "user.name", "Test")
	mustGit("commit", "--allow-empty", "-m", "init")
	mustGit("branch", "-M", "main")
	return dir
}

func TestDescribeDefaultBranch(t *testing.T) {
	dir := initTestRepo(t)

	info, err := Describe(dir)
	if err != nil {
		t.Fatalf("Describe: %v", err)
	}
	if !info.IsRepo || info.Branch != "main" {
		t.Fatalf("got %+v, want repo on main", info)
	}
	if !info.IsDefault {
		t.Fatalf("main should be reported as the default branch")
	}

	// The default branch must not be renamable, even via the API directly.
	if _, err := RenameBranch(dir, "renamed-main"); err != ErrDefaultBranch {
		t.Fatalf("renaming default branch: got %v, want ErrDefaultBranch", err)
	}
	if info, _ := Describe(dir); info.Branch != "main" {
		t.Fatalf("default branch was renamed to %q despite guard", info.Branch)
	}

	// Create and switch to a feature branch so the rename below is allowed.
	cmd := exec.Command("git", "checkout", "-b", "feature/tmp")
	cmd.Dir = dir
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("checkout feature branch: %v (%s)", err, out)
	}

	if _, err := RenameBranch(dir, "feature/x"); err != nil {
		t.Fatalf("RenameBranch: %v", err)
	}
	info, _ = Describe(dir)
	if info.Branch != "feature/x" {
		t.Fatalf("got branch %q, want feature/x", info.Branch)
	}
	if info.IsDefault {
		t.Fatalf("feature/x should not be the default branch")
	}
}

func TestDescribeNonRepo(t *testing.T) {
	info, err := Describe(filepath.Join(t.TempDir(), "nope"))
	if err != nil {
		t.Fatalf("Describe non-repo returned error: %v", err)
	}
	if info.IsRepo {
		t.Fatalf("expected IsRepo false for non-repo dir")
	}
}

func TestWorkingTreeDiff(t *testing.T) {
	dir := initTestRepo(t)
	mustGit := func(args ...string) {
		cmd := exec.Command("git", args...)
		cmd.Dir = dir
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v (%s)", args, err, out)
		}
	}
	write := func(name, content string) {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(content), 0644); err != nil {
			t.Fatalf("write %s: %v", name, err)
		}
	}

	// Clean tree: empty diff.
	if out, truncated, err := WorkingTreeDiff(dir); err != nil || out != "" || truncated {
		t.Fatalf("clean tree: got %q, %v; want empty", out, err)
	}

	// Tracked modification.
	write("tracked.txt", "line1\nline2\n")
	mustGit("add", "tracked.txt")
	mustGit("commit", "-m", "add tracked")
	write("tracked.txt", "line1\nCHANGED\n")
	// Untracked new file.
	write("untracked.txt", "brand new\n")

	out, _, err := WorkingTreeDiff(dir)
	if err != nil {
		t.Fatalf("WorkingTreeDiff: %v", err)
	}
	for _, want := range []string{
		"b/tracked.txt", "-line2", "+CHANGED",
		"b/untracked.txt", "new file mode", "+brand new",
	} {
		if !strings.Contains(out, want) {
			t.Fatalf("diff missing %q:\n%s", want, out)
		}
	}
}

func TestWorkingTreeDiffFromSubfolder(t *testing.T) {
	dir := initTestRepo(t)
	sub := filepath.Join(dir, "sub")
	if err := os.Mkdir(sub, 0755); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"outside.txt", filepath.Join("sub", "inside.txt")} {
		if err := os.WriteFile(filepath.Join(dir, name), []byte("new\n"), 0644); err != nil {
			t.Fatal(err)
		}
	}
	out, _, err := WorkingTreeDiff(sub)
	if err != nil {
		t.Fatalf("WorkingTreeDiff: %v", err)
	}
	for _, want := range []string{"+++ b/outside.txt\n", "+++ b/sub/inside.txt\n"} {
		if !strings.Contains(out, want) {
			t.Errorf("diff missing %q:\n%s", want, out)
		}
	}

	if _, isSubfolder, err := RepoRoot(dir); err != nil || isSubfolder {
		t.Errorf("RepoRoot(root) = subfolder %v, %v", isSubfolder, err)
	}
	root, isSubfolder, err := RepoRoot(sub)
	if err != nil || !isSubfolder {
		t.Fatalf("RepoRoot(sub) = subfolder %v, %v", isSubfolder, err)
	}
	if _, err := os.Stat(filepath.Join(root, "outside.txt")); err != nil {
		t.Errorf("RepoRoot(sub) = %q, which is not the root: %v", root, err)
	}
}

func TestWorkingTreeDiffNonRepo(t *testing.T) {
	if _, _, err := WorkingTreeDiff(filepath.Join(t.TempDir(), "nope")); err != ErrNotRepo {
		t.Fatalf("got %v, want ErrNotRepo", err)
	}
}

func TestWorkingTreeDiffBinaryUntracked(t *testing.T) {
	dir := initTestRepo(t)
	if err := os.WriteFile(filepath.Join(dir, "blob.bin"), []byte{0x00, 0x01, 0x02, 0x00}, 0644); err != nil {
		t.Fatal(err)
	}
	out, _, err := WorkingTreeDiff(dir)
	if err != nil {
		t.Fatalf("WorkingTreeDiff: %v", err)
	}
	if !strings.Contains(out, "b/blob.bin") || !strings.Contains(out, "Binary files") {
		t.Fatalf("expected a binary marker for blob.bin:\n%s", out)
	}
}

// Many untracked files must stay bounded and fast (the previous implementation
// spawned one `git` process per untracked file and stalled on large trees).
func TestWorkingTreeDiffBoundedOnManyUntracked(t *testing.T) {
	dir := initTestRepo(t)
	big := strings.Repeat("a line of content that is reasonably long\n", 400) // ~17 KiB each
	for i := 0; i < 1000; i++ {
		if err := os.WriteFile(filepath.Join(dir, fmt.Sprintf("u%04d.txt", i)), []byte(big), 0644); err != nil {
			t.Fatal(err)
		}
	}
	start := time.Now()
	out, truncated, err := WorkingTreeDiff(dir)
	if err != nil {
		t.Fatalf("WorkingTreeDiff: %v", err)
	}
	if !truncated {
		t.Fatal("expected truncation when untracked files are omitted")
	}
	if elapsed := time.Since(start); elapsed > 5*time.Second {
		t.Fatalf("WorkingTreeDiff took %v on 1000 untracked files; expected it to be fast", elapsed)
	}
	if len(out) > maxDiffBytes+(64<<10) {
		t.Fatalf("output %d bytes exceeds the cap %d", len(out), maxDiffBytes)
	}
}

func TestValidBranchName(t *testing.T) {
	valid := []string{
		"main",
		"feature/pr-button",
		"fix_123",
		"release-2.1.0",
		"a",
	}
	for _, name := range valid {
		if !ValidBranchName(name) {
			t.Errorf("expected %q to be valid", name)
		}
	}

	invalid := []string{
		"",
		"-leading-dash",
		"/leading-slash",
		"trailing-slash/",
		"has space",
		"double..dot",
		"double//slash",
		"semicolon;rm",
		"tilde~name",
		"caret^name",
		"colon:name",
		"quote\"name",
	}
	for _, name := range invalid {
		if ValidBranchName(name) {
			t.Errorf("expected %q to be invalid", name)
		}
	}
}

func TestGithubSlug(t *testing.T) {
	cases := []struct {
		remote string
		want   string
		ok     bool
	}{
		{"git@github.com:owner/repo.git", "owner/repo", true},
		{"git@github.com:owner/repo", "owner/repo", true},
		{"https://github.com/owner/repo.git", "owner/repo", true},
		{"https://github.com/owner/repo", "owner/repo", true},
		{"ssh://git@github.com/owner/repo.git", "owner/repo", true},
		{"git@gitlab.com:owner/repo.git", "", false},
		{"https://example.com/owner/repo.git", "", false},
		{"", "", false},
	}
	for _, c := range cases {
		got, ok := githubSlug(c.remote)
		if ok != c.ok || got != c.want {
			t.Errorf("githubSlug(%q) = (%q, %v), want (%q, %v)", c.remote, got, ok, c.want, c.ok)
		}
	}
}

func TestFileDiffHasEveryLine(t *testing.T) {
	dir := initTestRepo(t)
	write := func(name, content string) {
		t.Helper()
		if err := os.MkdirAll(filepath.Dir(filepath.Join(dir, name)), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(dir, name), []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	gitRun := func(args ...string) {
		t.Helper()
		cmd := exec.Command("git", args...)
		cmd.Dir = dir
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v (%s)", args, err, out)
		}
	}
	var lines []string
	for i := 1; i <= 60; i++ {
		lines = append(lines, fmt.Sprintf("line %d", i))
	}
	text := strings.Join(lines, "\n") + "\n"
	write("sub/long.txt", text)
	write("sub/old.txt", text)
	write("sub/[x].txt", text)
	write("sub/x.txt", text)
	gitRun("add", ".")
	gitRun("commit", "-qm", "files")
	changed := strings.Replace(text, "line 30\n", "changed\n", 1)
	write("sub/long.txt", changed)
	write("sub/[x].txt", changed)
	write("sub/x.txt", changed)
	gitRun("mv", "sub/old.txt", "sub/new.txt")
	write("sub/new.txt", changed)

	for _, test := range []struct{ path, previous string }{
		{"sub/long.txt", ""}, {"sub/new.txt", "sub/old.txt"}, {"sub/[x].txt", ""},
	} {
		// Paths start at the root, also for a session in a folder below it.
		patch, err := FileDiff(t.Context(), filepath.Join(dir, "sub"), test.path, test.previous)
		if err != nil {
			t.Fatalf("%s: %v", test.path, err)
		}
		for _, want := range []string{"\n line 1\n", "\n line 60\n", "\n-line 30\n+changed\n"} {
			if !strings.Contains(patch, want) {
				t.Errorf("%s: no %q in the patch", test.path, want)
			}
		}
		if n := strings.Count(patch, "diff --git "); n != 1 {
			t.Errorf("%s: %d files in the patch, want 1", test.path, n)
		}
		if test.previous != "" && !strings.Contains(patch, "rename from "+test.previous) {
			t.Errorf("%s: not shown as renamed", test.path)
		}
	}

	write("sub/long.txt", strings.Repeat("a line of a large file\n", maxDiffBytes/20))
	if _, err := FileDiff(t.Context(), dir, "sub/long.txt", ""); err != ErrDiffTooLarge {
		t.Errorf("large file: got %v, want ErrDiffTooLarge", err)
	}
	if _, err := FileDiff(t.Context(), t.TempDir(), "a", ""); err != ErrNotRepo {
		t.Errorf("no repository: got %v, want ErrNotRepo", err)
	}
}

// A path can be a file in one version and a folder in the other. Only what is
// at the path itself may be in the answer, as nobody checked the names below it.
func TestFileDiffHasNothingBelowThePath(t *testing.T) {
	dir := initTestRepo(t)
	gitRun := func(args ...string) {
		t.Helper()
		cmd := exec.Command("git", args...)
		cmd.Dir = dir
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v (%s)", args, err, out)
		}
	}
	write := func(name, content string) {
		t.Helper()
		full := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(full, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	remove := func(name string) {
		t.Helper()
		if err := os.RemoveAll(filepath.Join(dir, name)); err != nil {
			t.Fatal(err)
		}
	}
	const secret = "MADE UP SECRET"
	write("folder/.env", secret+"\n")
	write("folder/a.txt", "one\n")
	write("was-folder/.env", secret+"\n")
	write("was-file", "the old file\n")
	write("deleted.txt", "the deleted file\n")
	gitRun("add", ".")
	gitRun("commit", "-qm", "files")
	write("folder/.env", secret+" changed\n")
	write("folder/a.txt", "two\n")
	remove("was-folder")
	write("was-folder", "a file now\n")
	remove("was-file")
	write("was-file/.env", secret+"\n")
	remove("deleted.txt")
	gitRun("add", ".")

	for _, test := range []struct{ path, previous, want string }{
		{"folder", "", ""},
		// Renamed from "folder" to "folder/a.txt": rather nothing than too much.
		{"folder/a.txt", "folder", ""},
		{"was-folder", "", "+a file now"},
		{"was-file", "", "-the old file"},
		{"deleted.txt", "", "-the deleted file"},
	} {
		patch, err := FileDiff(t.Context(), dir, test.path, test.previous)
		if err != nil {
			t.Fatalf("%s: %v", test.path, err)
		}
		if strings.Contains(patch, secret) || strings.Contains(patch, ".env") {
			t.Errorf("%s: shows a file below it:\n%s", test.path, patch)
		}
		if test.want == "" && patch != "" {
			t.Errorf("%s: got a patch, want none", test.path)
		}
		if !strings.Contains(patch, test.want) {
			t.Errorf("%s: no %q in the patch:\n%s", test.path, test.want, patch)
		}
	}
}
