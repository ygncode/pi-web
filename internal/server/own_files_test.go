package server

import (
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
)

func TestFilesAndDiffDoNotShowSignInData(t *testing.T) {
	const secret = "made-up-secret"
	const agent = ".pi/agent/"
	private := []string{".config/pi-web/env", agent + "auth.json", agent + "mcp.json", agent + "pi-web/machines.json", agent + "pi-web/later.json"}
	s, home := newFilesTestServer(t)
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("PI_CODING_AGENT_DIR", "")
	t.Setenv("GIT_CONFIG_GLOBAL", os.DevNull)
	write := func(name, text string) {
		path := filepath.Join(home, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(text), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	get := func(query string) string {
		w := httptest.NewRecorder()
		s.handleProjectFiles(w, httptest.NewRequest("GET", "/api/project-files?id=s.jsonl&"+query, nil))
		return w.Body.String()
	}
	diff := func() string {
		w := httptest.NewRecorder()
		s.handleGitDiff(w, httptest.NewRequest("GET", "/api/git/diff?id=s.jsonl", nil))
		return w.Body.String()
	}
	runGit := func(args ...string) {
		t.Helper()
		args = append([]string{"-c", "user.name=T", "-c", "user.email=t@example.com"}, args...)
		cmd := exec.Command("git", args...)
		cmd.Dir = home
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v: %s", args, err, out)
		}
	}

	for _, name := range private {
		write(name, secret+"\n")
	}
	write("notes.txt", "one\n")
	runGit("init", "-q")
	for _, name := range private {
		if body := get("file=" + name); strings.Contains(body, secret) || !strings.Contains(body, `"sensitive"`) {
			t.Errorf("preview of %s: %s", name, body)
		}
	}
	if body := get("dir=" + agent + "pi-web"); !strings.Contains(body, "machines.json") {
		t.Errorf("the list leaves out the name: %s", body)
	}
	check := func(state string) {
		t.Helper()
		body := diff()
		if strings.Contains(body, secret) || !strings.Contains(body, "two") {
			t.Errorf("%s: %s", state, body)
		}
		if got := strings.Count(body, "file with sign-in data, not shown"); got != len(private) {
			t.Errorf("%s: %d files are named without content, want %d", state, got, len(private))
		}
	}
	write("notes.txt", "two\n")
	check("new files")
	write("notes.txt", "one\n")
	runGit("add", "-A")
	runGit("commit", "-qm", "first")
	write("notes.txt", "two\n")
	for _, name := range private {
		write(name, secret+" changed\n")
	}
	check("changed files")
	for _, name := range private {
		if err := os.Remove(filepath.Join(home, filepath.FromSlash(name))); err != nil {
			t.Fatal(err)
		}
	}
	check("deleted files")
}

func TestDiffOfOneFileDoesNotShowSignInData(t *testing.T) {
	const secret = "made-up-secret"
	const agent = ".pi/agent/"
	private := []string{".config/pi-web/env", agent + "mcp.json", agent + "pi-web/machines.json", agent + "pi-web/session-key"}
	s, home := newFilesTestServer(t)
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("PI_CODING_AGENT_DIR", "")
	t.Setenv("GIT_CONFIG_GLOBAL", os.DevNull)
	write := func(name, text string) {
		t.Helper()
		path := filepath.Join(home, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(text), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	runGit := func(args ...string) {
		t.Helper()
		args = append([]string{"-c", "user.name=T", "-c", "user.email=t@example.com"}, args...)
		cmd := exec.Command("git", args...)
		cmd.Dir = home
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v: %s", args, err, out)
		}
	}
	get := func(query string) string {
		w := httptest.NewRecorder()
		s.handleGitDiff(w, httptest.NewRequest("GET", "/api/git/diff?id=s.jsonl&"+query, nil))
		return w.Body.String()
	}
	const hidden = "file with sign-in data, not shown"
	text := strings.Repeat(secret+"\n", 20)
	for _, name := range private {
		write(name, text+"old\n")
	}
	write("notes.txt", "same\none\n")
	runGit("init", "-q")
	runGit("add", "-A")
	runGit("commit", "-qm", "first")
	for _, name := range private {
		write(name, text+"new\n")
	}
	write("notes.txt", "same\ntwo\n")

	for _, name := range private {
		if body := get("file=" + name); strings.Contains(body, secret) || !strings.Contains(body, hidden) {
			t.Errorf("%s: %s", name, body)
		}
	}
	if body := get("file=notes.txt"); !strings.Contains(body, "two") || strings.Contains(body, hidden) {
		t.Errorf("another file: %s", body)
	}
	// Moved out of the private folder, its old name still counts.
	runGit("mv", agent+"mcp.json", "moved.json")
	if body := get("file=moved.json&previous=" + agent + "mcp.json"); strings.Contains(body, secret) || !strings.Contains(body, hidden) {
		t.Errorf("moved file: %s", body)
	}
}
