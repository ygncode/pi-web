package files

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
)

func TestChangeProjectEntry(t *testing.T) {
	cwd := seedTree(t, "existing.txt", "full/child.txt", "empty/.keep")
	if err := os.Remove(filepath.Join(cwd, "empty", ".keep")); err != nil {
		t.Fatal(err)
	}
	apply := func(action ProjectAction, want error) ProjectEntry {
		t.Helper()
		entry, err := ChangeProjectEntry(t.Context(), cwd, action)
		if !errors.Is(err, want) {
			t.Fatalf("%+v: got %v, want %v", action, err, want)
		}
		return entry
	}
	read := func(rel string) ProjectEntry {
		t.Helper()
		entry, err := ProjectEntryInfo(cwd, rel)
		if err != nil || entry.Revision == "" {
			t.Fatalf("read %q = %+v, %v", rel, entry, err)
		}
		return entry
	}

	apply(ProjectAction{Action: "create-file", Path: ".", Name: "existing.txt"}, ErrEntryExists)
	apply(ProjectAction{Action: "create-folder", Path: ".", Name: "existing.txt"}, ErrEntryExists)
	folder := apply(ProjectAction{Action: "create-folder", Path: ".", Name: "docs"}, nil)
	file := apply(ProjectAction{Action: "create-file", Path: folder.Path, Name: "new.txt"}, nil)
	if folder.Path != "docs" || !folder.IsDir || file.Path != "docs/new.txt" || file.IsDir {
		t.Fatalf("folder=%+v file=%+v", folder, file)
	}
	if content, err := os.ReadFile(filepath.Join(cwd, "docs", "new.txt")); err != nil || len(content) != 0 {
		t.Fatalf("new file=%q, %v", content, err)
	}
	apply(ProjectAction{Action: "rename", Path: "docs", Name: "empty", Revision: read("docs").Revision}, ErrEntryExists)
	apply(ProjectAction{Action: "delete", Path: "docs", Revision: read("docs").Revision}, ErrDirectoryNotEmpty)
	apply(ProjectAction{Action: "delete", Path: "docs/new.txt", Revision: "stale"}, ErrFileChanged)
	file = apply(ProjectAction{Action: "rename", Path: file.Path, Name: "renamed.txt", Revision: file.Revision}, nil)
	if file.Path != "docs/renamed.txt" {
		t.Fatalf("renamed file=%+v", file)
	}
	apply(ProjectAction{Action: "rename", Path: "full", Name: "moved", Revision: read("full").Revision}, nil)
	if _, err := os.Stat(filepath.Join(cwd, "moved", "child.txt")); err != nil {
		t.Fatal(err)
	}
	apply(ProjectAction{Action: "delete", Path: file.Path, Revision: read(file.Path).Revision}, nil)
	apply(ProjectAction{Action: "delete", Path: "docs", Revision: read("docs").Revision}, nil)
	if original, err := os.ReadFile(filepath.Join(cwd, "existing.txt")); err != nil || len(original) == 0 {
		t.Fatalf("existing file=%q, %v", original, err)
	}
}

func TestChangeProjectEntryRefusesProtectedPaths(t *testing.T) {
	cwd := seedTree(t, ".git/config", ".env", "src/normal.txt", "repo/.git/config", "private/deep/.env.local")
	for _, change := range []ProjectAction{
		{Action: "create-file", Path: ".", Name: "../outside"},
		{Action: "create-file", Path: ".", Name: ".env.local"},
		{Action: "create-folder", Path: ".GIT", Name: "sub"},
		{Action: "create-folder", Path: ".", Name: "secrets"},
		{Action: "rename", Path: "src/normal.txt", Name: "../moved.txt", Revision: "anything"},
		{Action: "rename", Path: "src/normal.txt", Name: ".env", Revision: "anything"},
		{Action: "delete", Path: ".env", Revision: "anything"},
		{Action: "delete", Path: ".git/config", Revision: "anything"},
		{Action: "delete", Path: ".", Revision: "anything"},
	} {
		if _, err := ChangeProjectEntry(t.Context(), cwd, change); !errors.Is(err, ErrProjectPath) {
			t.Errorf("%+v: %v", change, err)
		}
	}
	for _, rel := range []string{"repo", "private"} {
		meta, err := ProjectEntryInfo(cwd, rel)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := ChangeProjectEntry(t.Context(), cwd, ProjectAction{Action: "rename", Path: rel, Name: "safe", Revision: meta.Revision}); !errors.Is(err, ErrProtectedTree) {
			t.Errorf("rename %s: %v", rel, err)
		}
	}
	if err := os.Symlink(t.TempDir(), filepath.Join(cwd, "src", "link")); err == nil {
		if _, err := ChangeProjectEntry(t.Context(), cwd, ProjectAction{Action: "create-file", Path: "src/link", Name: "blocked"}); !errors.Is(err, ErrProjectPath) {
			t.Errorf("create in linked folder: %v", err)
		}
	}
}
