package rpc

import (
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"testing"
)

// A type that is missing in isKnownFromPi makes every rebuild doubtful in which it occurs.
// With another pi: PI_DOCS=<its docs folder> go test ./internal/rpc -run InstalledPi
func TestKnowsTheLineTypesOfTheInstalledPi(t *testing.T) {
	docs := os.Getenv("PI_DOCS")
	if docs == "" {
		pi, err := exec.LookPath("pi")
		if err != nil {
			t.Skip("no pi here")
		}
		if pi, err = filepath.EvalSymlinks(pi); err != nil {
			t.Skip(err)
		}
		docs = filepath.Join(filepath.Dir(pi), "..", "docs")
		// pi's own installer puts a script in the PATH, beside its releases.
		install := filepath.Join(filepath.Dir(pi), "..", "install")
		if version, err := os.ReadFile(filepath.Join(install, "current-version")); err == nil {
			docs = filepath.Join(install, "releases", strings.TrimSpace(string(version)),
				"node_modules", "@earendil-works", "pi-coding-agent", "docs")
		}
	}
	text, err := os.ReadFile(filepath.Join(docs, "json.md"))
	if err != nil {
		t.Skipf("no list of its events: %v", err)
	}
	source, err := os.ReadFile("rebuild_lines.go")
	if err != nil {
		t.Fatal(err)
	}
	var known []string
	for _, match := range regexp.MustCompile(`"([a-z_]+)"`).FindAllSubmatch(source, -1) {
		known = append(known, string(match[1]))
	}
	found := regexp.MustCompile("(?m)^\\| `([a-z_]+)` \\||\"type\": ?\"([a-z_]+)\"").FindAllSubmatch(text, -1)
	if len(found) < 30 {
		t.Fatalf("read only %d types: has the document another form?", len(found))
	}
	for _, match := range found {
		name := string(match[1]) + string(match[2])
		// The header of a session file and parts of messages, no lines of their own.
		if !slices.Contains(known, name) && !slices.Contains([]string{"session", "text", "toolCall", "thinking"}, name) {
			t.Errorf("pi can write %q, and isKnownFromPi does not know it", name)
		}
	}
}
