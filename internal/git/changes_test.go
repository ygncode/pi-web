package git

import (
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

func TestListChangesScopedToWorkingDirectory(t *testing.T) {
	root := initTestRepo(t)
	dir := filepath.Join(root, "sub dir")
	if err := os.Mkdir(dir, 0755); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"sub dir/name.txt", "sub dir/deleted.txt", "keep.txt"} {
		if err := os.WriteFile(filepath.Join(root, filepath.FromSlash(name)), []byte("hello"), 0600); err != nil {
			t.Fatal(err)
		}
	}
	for _, args := range [][]string{
		{"add", "."}, {"commit", "-qm", "files"}, {"mv", "sub dir/name.txt", "sub dir/renamed.txt"},
	} {
		cmd := exec.Command("git", args...)
		cmd.Dir = root
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v (%s)", args, err, out)
		}
	}
	if err := os.Remove(filepath.Join(dir, "deleted.txt")); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{filepath.Join(root, "outside.txt"), filepath.Join(dir, "new.txt")} {
		if err := os.WriteFile(path, nil, 0600); err != nil {
			t.Fatal(err)
		}
	}
	got, err := ListChanges(t.Context(), dir)
	want := []FileChange{
		{"deleted.txt", "deleted", "", "deleted"}, {"renamed.txt", "renamed", "renamed", ""}, {"new.txt", "new", "", "new"},
	}
	if err != nil || !got.IsRepo || got.Truncated || !reflect.DeepEqual(got.Files, want) {
		t.Fatalf("ListChanges = %+v, %v; want %+v", got, err, want)
	}
}

func TestParseChangesTellsStagedFromUnstaged(t *testing.T) {
	records := strings.Join([]string{
		"M  staged", " M unstaged", "MM both", "AM added", "D  removed", "D  kept", "R  new name", "old name", "UU fight", "?? kept", "?? new", "",
	}, "\x00")
	want := []FileChange{
		{"staged", "modified", "modified", ""},
		{"unstaged", "modified", "", "modified"},
		{"both", "modified", "modified", "modified"},
		{"added", "new", "new", "modified"},
		{"removed", "deleted", "deleted", ""},
		{"kept", "modified", "deleted", "new"},
		{"new name", "renamed", "renamed", ""},
		{"fight", "conflict", "", "conflict"},
		{"new", "new", "", "new"},
	}
	if got, truncated := parseChanges(records, "", false); truncated || !reflect.DeepEqual(got, want) {
		t.Fatalf("parseChanges = %+v, %v; want %+v", got, truncated, want)
	}
}
