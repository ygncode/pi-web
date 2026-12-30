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
	short := apply(ProjectAction{Action: "rename", Path: file.Path, Name: "r", Revision: file.Revision}, nil)
	file = apply(ProjectAction{Action: "rename", Path: short.Path, Name: "renamed.txt", Revision: read(short.Path).Revision}, nil)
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

func TestChangeProjectEntryRefusesSignInFiles(t *testing.T) {
	const agent = ".pi/agent/"
	home := seedTree(t, ".config/pi-web/env", agent+"mcp.json", agent+"pi-web/machines.json", agent+"settings.json", "notes.txt")
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("PI_CODING_AGENT_DIR", "")
	revision := func(rel string) string {
		t.Helper()
		info, err := os.Lstat(filepath.Join(home, filepath.FromSlash(rel)))
		if err != nil {
			t.Fatal(err)
		}
		return fileRevision(nil, info)
	}
	for _, tc := range []struct {
		action ProjectAction
		want   error
	}{
		{ProjectAction{Action: "delete", Path: agent + "mcp.json"}, ErrProjectPath},
		{ProjectAction{Action: "delete", Path: ".config/pi-web/env"}, ErrProjectPath},
		{ProjectAction{Action: "rename", Path: agent + "pi-web/machines.json", Name: "x.txt"}, ErrProjectPath},
		{ProjectAction{Action: "rename", Path: agent + "settings.json", Name: "models.json"}, ErrProjectPath},
		{ProjectAction{Action: "create-file", Path: ".config/pi-web", Name: "new.txt"}, ErrProjectPath},
		{ProjectAction{Action: "create-folder", Path: agent + "pi-web", Name: "new"}, ErrProjectPath},
		{ProjectAction{Action: "rename", Path: ".pi/agent", Name: "moved"}, ErrProtectedTree},
		{ProjectAction{Action: "rename", Path: ".pi", Name: "moved"}, ErrProtectedTree},
		{ProjectAction{Action: "rename", Path: ".config", Name: "moved"}, ErrProtectedTree},
		{ProjectAction{Action: "rename", Path: "notes.txt", Name: "plan.txt"}, nil},
		{ProjectAction{Action: "create-file", Path: ".pi/agent", Name: "AGENTS.md"}, nil},
	} {
		if tc.action.Action == "rename" || tc.action.Action == "delete" {
			tc.action.Revision = revision(tc.action.Path)
		}
		if _, err := ChangeProjectEntry(t.Context(), home, tc.action); !errors.Is(err, tc.want) {
			t.Errorf("%+v: got %v, want %v", tc.action, err, tc.want)
		}
	}
	for _, rel := range []string{".config/pi-web/env", agent + "mcp.json", agent + "pi-web/machines.json", agent + "settings.json"} {
		if data, err := os.ReadFile(filepath.Join(home, filepath.FromSlash(rel))); err != nil || string(data) != "x" {
			t.Errorf("%s = %q, %v", rel, data, err)
		}
	}
	if _, err := ProjectEntryInfo(home, agent+"mcp.json"); !errors.Is(err, ErrProjectPath) {
		t.Errorf("info of mcp.json: %v", err)
	}
}
