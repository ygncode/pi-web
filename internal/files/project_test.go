package files

import (
	"context"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"testing"
)

func TestBrowseProject(t *testing.T) {
	if _, err := exec.LookPath("git"); err != nil {
		t.Skip("git unavailable")
	}
	root := seedTree(t, "src/main.txt", "src/deep/main.txt", "src/draft.txt", "cache/main.txt", "README.md")
	cmd := exec.Command("git", "init", "-q")
	cmd.Dir = root
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("git init: %v: %s", err, out)
	}
	if err := os.WriteFile(filepath.Join(root, ".gitignore"), []byte("/cache/\n/src/draft.txt\n"), 0600); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		name, dir, query string
		ignored          bool
		want             []string
	}{
		{"root", ".", "", false, []string{"src", ".gitignore", "README.md"}},
		{"open folder", "src", "", false, []string{"src/deep", "src/main.txt"}},
		{"search", ".", "MAIN", false, []string{"src/deep/main.txt", "src/main.txt"}},
		{"search path", ".", "deep/main", false, []string{"src/deep/main.txt"}},
		{"search folder", "src", "main", false, []string{"src/deep/main.txt", "src/main.txt"}},
		{"show ignored", ".", "main", true, []string{"cache/main.txt", "src/deep/main.txt", "src/main.txt"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := BrowseProject(context.Background(), root, tc.dir, tc.query, tc.ignored)
			if err != nil || !reflect.DeepEqual(paths(got.Files), tc.want) || got.Truncated {
				t.Fatalf("listing = %+v, err = %v, want %v", got, err, tc.want)
			}
		})
	}
}

func TestBrowseProjectNoLinksOrOutsideFolders(t *testing.T) {
	root := seedTree(t, "inside.txt", "folder/text.txt", ".git/config")
	if err := os.Symlink(seedTree(t, "other.txt"), filepath.Join(root, "link")); err != nil {
		t.Skipf("symlink unavailable: %v", err)
	}
	for _, dir := range []string{"link", "../", ".git", "folder/../folder"} {
		if _, err := BrowseProject(context.Background(), root, dir, "", true); err == nil {
			t.Fatalf("allowed browsing %q", dir)
		}
	}
	got, err := BrowseProject(context.Background(), root, ".", "", true)
	if want := []string{"folder", "inside.txt"}; err != nil || !reflect.DeepEqual(paths(got.Files), want) {
		t.Fatalf("listing = %+v, err = %v, want %v", got, err, want)
	}
}
