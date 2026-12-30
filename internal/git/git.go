// Package git provides thin, read-mostly helpers around the local git CLI for
// the chat composer's branch indicator and PR button. All commands run with an
// explicit working directory and fixed argument lists (no shell), so session
// cwd values can never inject extra commands.
package git

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"

	"pi-web/internal/ownfiles"
)

var (
	// ErrNotRepo is returned when dir is not inside a git work tree.
	ErrNotRepo = errors.New("not a git repository")
	// ErrInvalidBranchName is returned when a requested branch name is empty
	// or contains characters git would reject.
	ErrInvalidBranchName = errors.New("invalid branch name")
	// ErrNoRemote is returned when no GitHub-style origin remote is configured.
	ErrNoRemote = errors.New("no github remote configured")
	// ErrDefaultBranch is returned when a rename targets the repository's
	// default branch, which we refuse to rename.
	ErrDefaultBranch = errors.New("refusing to rename the default branch")
)

// branchNamePattern is intentionally stricter than git's own check-ref-format:
// it covers the names humans actually type and rejects anything exotic.
var branchNamePattern = regexp.MustCompile(`^[A-Za-z0-9._/-]+$`)

// Info describes the git state surfaced in the composer footer.
type Info struct {
	IsRepo bool   `json:"isRepo"`
	Branch string `json:"branch"`
	// IsDefault marks the repository's default branch (no rename / no PR).
	IsDefault bool `json:"isDefault"`
	// HasChanges is true when the working tree is dirty or there are local
	// commits not yet pushed to the upstream — i.e. there's something to push.
	HasChanges bool `json:"hasChanges"`
	// PRCreateURL is the GitHub "open a pull request" URL for this branch.
	PRCreateURL string `json:"prCreateUrl"`
	// PRURL is set when an OPEN pull request already exists for this branch,
	// in which case the UI offers "View PR" instead of "Create PR".
	PRURL string `json:"prUrl"`
}

func run(dir string, args ...string) (string, error) {
	// Bound every git invocation: a command that blocks (huge untracked tree,
	// network filesystem, a stuck index lock) must not hang the HTTP handler.
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	out, err := Command(ctx, dir, args...).Output()
	if err != nil {
		return "", err
	}
	return strings.TrimSpace(string(out)), nil
}

// CurrentBranch returns the checked-out branch name for dir.
func CurrentBranch(dir string) (string, error) {
	if dir == "" {
		return "", ErrNotRepo
	}
	branch, err := run(dir, "rev-parse", "--abbrev-ref", "HEAD")
	if err != nil {
		return "", ErrNotRepo
	}
	if branch == "" || branch == "HEAD" {
		// Detached HEAD or empty repo: no editable branch.
		return "", ErrNotRepo
	}
	return branch, nil
}

// Describe gathers the branch and a best-effort GitHub PR URL for dir. A
// non-repo directory yields Info{IsRepo: false} with a nil error so callers can
// simply hide the footer.
func Describe(dir string) (Info, error) {
	branch, err := CurrentBranch(dir)
	if err != nil {
		return Info{IsRepo: false}, nil
	}
	info := Info{IsRepo: true, Branch: branch, HasChanges: HasLocalChanges(dir)}
	if def := DefaultBranch(dir); def != "" && def == branch {
		info.IsDefault = true
	}
	if url, err := pullRequestURL(dir, branch); err == nil {
		info.PRCreateURL = url
	}
	// Only feature branches can have a PR against the default branch.
	if !info.IsDefault {
		info.PRURL = existingOpenPRURL(dir)
	}
	return info, nil
}

// HasLocalChanges reports whether there is something to commit or push: either
// a dirty working tree, or local commits ahead of the upstream branch.
func HasLocalChanges(dir string) bool {
	if out, err := run(dir, "status", "--porcelain"); err == nil && out != "" {
		return true
	}
	if out, err := run(dir, "rev-list", "--count", "@{upstream}..HEAD"); err == nil {
		if out != "" && out != "0" {
			return true
		}
	}
	return false
}

// diffRun runs a git diff-style command and returns its stdout verbatim (no
// trimming, since patch whitespace is significant). git exits 1 to signal
// "differences found", which is not an error for us; any higher exit code or a
// failure to start the process is.
func diffRun(dir string, args ...string) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	out, err := Command(ctx, dir, args...).Output()
	if err != nil {
		var exit *exec.ExitError
		if errors.As(err, &exit) && exit.ExitCode() == 1 {
			return string(out), nil
		}
		return "", err
	}
	return string(out), nil
}

const (
	// maxDiffBytes bounds the combined patch so a repo with a huge working tree
	// can't produce a multi-megabyte payload that stalls the request or the
	// browser's diff renderer.
	maxDiffBytes = 2 << 20 // 2 MiB
	// maxUntrackedFileBytes skips reading the contents of very large untracked
	// files (they are shown as a placeholder instead).
	maxUntrackedFileBytes = 256 << 10 // 256 KiB
)

// notShown stands in for the content of a file with sign-in data. The page looks
// for this text, see diff-explain.js.
const notShown = "@@ -0,0 +1 @@\n+[file with sign-in data, not shown]\n"

// withoutPrivate replaces the content of private files in a patch of git.Command,
// whose names start at root. Every patch for the page goes through it. It looks at
// the patch that is sent and not at an earlier list of names: a file can change in
// between. A file whose names it cannot read keeps only its header.
func withoutPrivate(patch, root string) string {
	own := ownfiles.Find()
	isPrivate := func(name string) bool {
		if strings.HasPrefix(name, `"`) {
			plain, err := strconv.Unquote(name)
			if err != nil {
				return true
			}
			name = plain
		}
		return own.Private(filepath.Join(root, filepath.FromSlash(name)), nil)
	}
	var b strings.Builder
	// Lines of content start with another character.
	for i, section := range strings.Split("\n"+patch, "\ndiff --git ") {
		if i == 0 {
			continue // git names files in a conflict here, which have a section too
		}
		header, _, _ := strings.Cut(section, "\n")
		from, to, ok := patchNames(header, section)
		switch {
		case !ok:
			fmt.Fprintf(&b, "diff --git %s\n%s", header, notShown)
		case isPrivate(from) || (to != from && isPrivate(to)):
			fmt.Fprintf(&b, "diff --git %s\n--- %s\n+++ %s\n%s", header, withPrefix("a/", from), withPrefix("b/", to), notShown)
		default:
			fmt.Fprintf(&b, "diff --git %s\n", strings.TrimSuffix(section, "\n"))
		}
	}
	return b.String()
}

// patchNames returns the names of a file before and after, quoted if git did so.
func patchNames(header, section string) (from, to string, ok bool) {
	for _, line := range strings.Split(section, "\n")[1:] {
		if strings.HasPrefix(line, "@@") || strings.HasPrefix(line, "---") {
			break
		}
		for _, kind := range []string{"rename", "copy"} {
			if name, ok := strings.CutPrefix(line, kind+" from "); ok {
				from = name
			}
			if name, ok := strings.CutPrefix(line, kind+" to "); ok {
				to = name
			}
		}
	}
	if from != "" && to != "" {
		return from, to, true
	}
	// Both are the same, so the header has two halves.
	half := len(header) / 2
	if len(header)%2 == 0 || header[half] != ' ' {
		return "", "", false
	}
	name, ok := strings.CutPrefix(header[:half], "a/")
	if !ok {
		if name, ok = strings.CutPrefix(header[:half], `"a/`); ok {
			name = `"` + name
		}
	}
	if !ok || withPrefix("b/", name) != header[half+1:] {
		return "", "", false
	}
	return name, name, true
}

func withPrefix(prefix, name string) string {
	if quoted, ok := strings.CutPrefix(name, `"`); ok {
		return `"` + prefix + quoted
	}
	return prefix + name
}

// RepoRoot returns the top folder of the work tree that dir is in, and whether
// dir is a folder below it.
func RepoRoot(dir string) (root string, isSubfolder bool, err error) {
	if dir == "" {
		return "", false, ErrNotRepo
	}
	out, err := run(dir, "rev-parse", "--show-toplevel", "--show-prefix")
	if err != nil {
		return "", false, ErrNotRepo
	}
	root, prefix, _ := strings.Cut(out, "\n")
	return root, prefix != "", nil
}

// WorkingTreeDiff returns a single unified patch covering every uncommitted
// change in the repository that dir is in, with paths from the repository root:
// modifications to tracked files (staged and unstaged, compared
// against HEAD) followed by untracked files rendered as all-additions. It
// returns ErrNotRepo when dir is not a git work tree.
//
// Untracked files are synthesized in-process (one file read each) rather than
// shelling out to `git diff --no-index` per file, which previously spawned one
// subprocess per untracked file and could take tens of seconds in trees with
// thousands of untracked files. Once the patch reaches maxDiffBytes, further
// untracked files are omitted and truncated is true.
func WorkingTreeDiff(dir string) (patch string, truncated bool, err error) {
	// git lists untracked files only below the folder it runs in.
	root, _, err := RepoRoot(dir)
	if err != nil {
		return "", false, err
	}
	own := ownfiles.Find()
	var b strings.Builder
	// Tracked changes vs HEAD, which a repo with no commits yet does not have; the
	// untracked pass below still surfaces new files.
	if _, err := run(root, "rev-parse", "--verify", "--quiet", "HEAD"); err == nil {
		tracked, err := diffRun(root, "diff", "HEAD")
		if err != nil {
			return "", false, err
		}
		b.WriteString(withoutPrivate(tracked, root))
	}
	others, err := run(root, "ls-files", "--others", "--exclude-standard", "-z")
	if err == nil && others != "" {
		for _, f := range strings.Split(others, "\x00") {
			if f == "" {
				continue
			}
			if b.Len() >= maxDiffBytes {
				return b.String(), true, nil
			}
			appendUntrackedPatch(&b, root, f, own)
		}
	}
	return b.String(), false, nil
}

// ErrDiffTooLarge is for a file with more text than FileDiff returns.
var ErrDiffTooLarge = errors.New("the file is too large")

// FileDiff returns the patch of one tracked file with all its unchanged lines.
// path starts at the repository root, and previous is the old path of a renamed
// file, or empty. For a folder the patch is empty, and also for a file that was
// moved into a folder with its old name.
func FileDiff(ctx context.Context, dir, path, previous string) (string, error) {
	root, _, err := RepoRoot(dir)
	if err != nil {
		return "", err
	}
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	// No file within the limit has as many lines as this.
	args := []string{"diff", fmt.Sprintf("--unified=%d", maxDiffBytes), "HEAD", "--"}
	for _, name := range []string{path, previous} {
		if name != "" {
			// A folder would bring everything below it, whose names nobody checked.
			args = append(args, ":(literal)"+name, ":(exclude,literal)"+name+"/")
		}
	}
	cmd := Command(ctx, root, args...)
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return "", err
	}
	if err := cmd.Start(); err != nil {
		return "", err
	}
	patch, readErr := io.ReadAll(io.LimitReader(stdout, maxDiffBytes+1))
	if len(patch) > maxDiffBytes {
		cancel()
		_ = cmd.Wait()
		return "", ErrDiffTooLarge
	}
	if err := cmd.Wait(); err != nil {
		return "", err
	}
	return withoutPrivate(string(patch), root), readErr
}

// beforeOpen runs between the check of an untracked file and its opening. Tests
// swap the file there.
var beforeOpen = func() {}

// appendUntrackedPatch writes a synthetic "new file" patch for an untracked
// file. Directories, symlinks, and unreadable entries are skipped.
func appendUntrackedPatch(b *strings.Builder, dir, rel string, own *ownfiles.Places) {
	full := filepath.Join(dir, rel)
	info, err := os.Lstat(full)
	if err != nil || !info.Mode().IsRegular() {
		return
	}
	fmt.Fprintf(b, "diff --git a/%s b/%s\nnew file mode 100644\n", rel, rel)
	if own.Private(full, info) {
		fmt.Fprintf(b, "--- /dev/null\n+++ b/%s\n"+notShown, rel)
		return
	}
	if info.Size() > maxUntrackedFileBytes {
		fmt.Fprintf(b, "--- /dev/null\n+++ b/%s\n@@ -0,0 +1 @@\n+[file too large to display]\n", rel)
		return
	}
	beforeOpen()
	file, err := os.Open(full)
	if err != nil {
		return
	}
	defer file.Close()
	if opened, err := file.Stat(); err != nil || !os.SameFile(info, opened) {
		return // replaced since it was checked
	}
	data, err := io.ReadAll(file)
	if err != nil {
		return
	}
	if isBinary(data) {
		fmt.Fprintf(b, "Binary files /dev/null and b/%s differ\n", rel)
		return
	}
	fmt.Fprintf(b, "--- /dev/null\n+++ b/%s\n", rel)
	if len(data) == 0 {
		return
	}
	s := string(data)
	noTrailingNewline := !strings.HasSuffix(s, "\n")
	lines := strings.Split(strings.TrimSuffix(s, "\n"), "\n")
	fmt.Fprintf(b, "@@ -0,0 +1,%d @@\n", len(lines))
	for i, line := range lines {
		b.WriteString("+")
		b.WriteString(line)
		b.WriteString("\n")
		if noTrailingNewline && i == len(lines)-1 {
			b.WriteString("\\ No newline at end of file\n")
		}
	}
}

// isBinary reports whether data looks binary (contains a NUL byte in its head),
// matching git's own heuristic closely enough for display purposes.
func isBinary(data []byte) bool {
	head := data
	if len(head) > 8000 {
		head = head[:8000]
	}
	return bytes.IndexByte(head, 0) >= 0
}

// existingOpenPRURL returns the URL of an OPEN pull request for the current
// branch, using the gh CLI when available. It is best-effort: a missing/
// unauthenticated gh, no PR, or a closed/merged PR all yield "".
func existingOpenPRURL(dir string) string {
	gh, err := exec.LookPath("gh")
	if err != nil {
		return ""
	}
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, gh, "pr", "view", "--json", "url,state")
	cmd.Dir = dir
	out, err := cmd.Output()
	if err != nil {
		return ""
	}
	var pr struct {
		URL   string `json:"url"`
		State string `json:"state"`
	}
	if err := json.Unmarshal(out, &pr); err != nil {
		return ""
	}
	if strings.EqualFold(pr.State, "OPEN") {
		return pr.URL
	}
	return ""
}

// DefaultBranch reports the repository's default branch. It prefers the
// remote's published HEAD (origin/HEAD) and falls back to a local main/master
// when that isn't configured. Returns "" when it can't be determined.
func DefaultBranch(dir string) string {
	if out, err := run(dir, "symbolic-ref", "--short", "refs/remotes/origin/HEAD"); err == nil && out != "" {
		return strings.TrimPrefix(out, "origin/")
	}
	for _, candidate := range []string{"main", "master"} {
		if _, err := run(dir, "rev-parse", "--verify", "--quiet", "refs/heads/"+candidate); err == nil {
			return candidate
		}
	}
	return ""
}

// RenameBranch renames the currently checked-out branch to name via
// `git branch -m`, validating the name first.
func RenameBranch(dir, name string) (string, error) {
	name = strings.TrimSpace(name)
	if !ValidBranchName(name) {
		return "", ErrInvalidBranchName
	}
	branch, err := CurrentBranch(dir)
	if err != nil {
		return "", err
	}
	if def := DefaultBranch(dir); def != "" && def == branch {
		return "", ErrDefaultBranch
	}
	cmd := Command(context.Background(), dir, "branch", "-m", name)
	if out, err := cmd.CombinedOutput(); err != nil {
		msg := strings.TrimSpace(string(out))
		if msg == "" {
			msg = err.Error()
		}
		return "", fmt.Errorf("%s", msg)
	}
	return name, nil
}

// ValidBranchName reports whether name is safe to pass to git branch -m.
func ValidBranchName(name string) bool {
	if name == "" || len(name) > 255 {
		return false
	}
	if strings.HasPrefix(name, "-") || strings.HasPrefix(name, "/") || strings.HasSuffix(name, "/") {
		return false
	}
	if strings.Contains(name, "..") || strings.Contains(name, "//") {
		return false
	}
	return branchNamePattern.MatchString(name)
}

// pullRequestURL turns the origin remote + branch into a GitHub "open a pull
// request" URL. Supports both SSH (git@github.com:owner/repo.git) and HTTPS
// remotes. Returns ErrNoRemote for non-GitHub or missing remotes.
func pullRequestURL(dir, branch string) (string, error) {
	remote, err := run(dir, "remote", "get-url", "origin")
	if err != nil || remote == "" {
		return "", ErrNoRemote
	}
	slug, ok := githubSlug(remote)
	if !ok {
		return "", ErrNoRemote
	}
	return fmt.Sprintf("https://github.com/%s/pull/new/%s", slug, branch), nil
}

// githubSlug extracts "owner/repo" from a github remote URL, or returns false.
func githubSlug(remote string) (string, bool) {
	remote = strings.TrimSpace(remote)
	remote = strings.TrimSuffix(remote, ".git")

	switch {
	case strings.HasPrefix(remote, "git@github.com:"):
		return strings.TrimPrefix(remote, "git@github.com:"), true
	case strings.HasPrefix(remote, "ssh://git@github.com/"):
		return strings.TrimPrefix(remote, "ssh://git@github.com/"), true
	case strings.HasPrefix(remote, "https://github.com/"):
		return strings.TrimPrefix(remote, "https://github.com/"), true
	case strings.HasPrefix(remote, "http://github.com/"):
		return strings.TrimPrefix(remote, "http://github.com/"), true
	}
	return "", false
}
