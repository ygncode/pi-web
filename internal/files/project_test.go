package files

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"runtime"
	"strings"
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

func TestBrowseProjectDoesNotRunTheProjectsMonitor(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the monitor is a shell script")
	}
	root := seedTree(t, "src/main.txt")
	ran := filepath.Join(t.TempDir(), "ran")
	script := filepath.Join(t.TempDir(), "monitor")
	if err := os.WriteFile(script, []byte("#!/bin/sh\necho ran > '"+ran+"'\n"), 0o755); err != nil {
		t.Fatal(err)
	}
	for _, args := range [][]string{{"init", "-q"}, {"add", "."}, {"config", "core.fsmonitor", script}, {"status"}} {
		cmd := exec.Command("git", args...)
		cmd.Dir = root
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v: %s", args, err, out)
		}
	}
	if err := os.Remove(ran); err != nil {
		t.Fatalf("git status did not run the monitor, so this test shows nothing: %v", err)
	}
	for _, query := range []string{"", "main"} {
		if _, err := BrowseProject(t.Context(), root, ".", query, false); err != nil {
			t.Fatal(err)
		}
		if _, err := os.Stat(ran); err == nil {
			t.Fatalf("query %q ran the monitor", query)
		}
	}
}

func TestBrowseProjectLimits(t *testing.T) {
	many := func(n int, format string) (names []string) {
		for i := range n {
			names = append(names, fmt.Sprintf(format, i))
		}
		return names
	}
	for _, tc := range []struct {
		name      string
		files     []string
		query     string
		want      int
		truncated bool
	}{
		{"rows", many(maxProjectRows, "%d.txt"), "", maxProjectRows, false},
		{"too many rows", many(maxProjectRows+1, "%d.txt"), "", maxProjectRows, true},
		{"matches", many(maxProjectSearchRows, "%d.txt"), "txt", maxProjectSearchRows, false},
		{"too many matches", many(maxProjectSearchRows+1, "%d.txt"), "txt", maxProjectSearchRows, true},
		{"entries read", many(maxProjectScanned, "%d.txt"), "absent", 0, false},
		{"too many entries", many(maxProjectScanned+1, "%d.txt"), "absent", 0, true},
		{"folders", many(maxProjectFolders-1, "%d/a"), "absent", 0, false},
		{"too many folders", many(maxProjectFolders, "%d/a"), "absent", 0, true},
		{"depth", []string{strings.Repeat("d/", defaultMaxDepth-1) + "a"}, "absent", 0, false},
		{"too deep", []string{strings.Repeat("d/", defaultMaxDepth) + "a"}, "absent", 0, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := BrowseProject(t.Context(), seedTree(t, tc.files...), ".", tc.query, true)
			if err != nil || len(got.Files) != tc.want || got.Truncated != tc.truncated {
				t.Fatalf("%d rows, truncated %v, err %v; want %d, %v", len(got.Files), got.Truncated, err, tc.want, tc.truncated)
			}
		})
	}
}
