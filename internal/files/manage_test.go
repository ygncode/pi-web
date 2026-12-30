package files

import (
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"testing"
	"time"
)

// revisionOf is the revision an entry would have, also one that is refused.
func revisionOf(t *testing.T, cwd, rel string, info os.FileInfo) string {
	t.Helper()
	full := filepath.Join(cwd, filepath.FromSlash(rel))
	parent, err := os.OpenRoot(filepath.Dir(full))
	if err != nil {
		t.Fatal(err)
	}
	defer parent.Close()
	return entryRevision(parent, filepath.Base(full), info)
}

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
		{Action: "create-file", Path: ".", Name: " "},
		{Action: "create-folder", Path: ".", Name: "two\nlines"},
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
		return revisionOf(t, home, rel, info)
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

func TestChangeProjectEntryLeavesLinksAlone(t *testing.T) {
	cwd := seedTree(t, "real.txt")
	link := filepath.Join(cwd, "link.txt")
	if err := os.Symlink("real.txt", link); err != nil {
		t.Skipf("symlink unavailable: %v", err)
	}
	info, err := os.Lstat(link)
	if err != nil {
		t.Fatal(err)
	}
	for _, action := range []ProjectAction{
		{Action: "delete", Path: "link.txt", Revision: revisionOf(t, cwd, "link.txt", info)},
		{Action: "rename", Path: "link.txt", Name: "moved.txt", Revision: revisionOf(t, cwd, "link.txt", info)},
	} {
		if _, err := ChangeProjectEntry(t.Context(), cwd, action); !errors.Is(err, ErrProjectPath) {
			t.Errorf("%s: %v", action.Action, err)
		}
	}
	if target, err := os.Readlink(link); err != nil || target != "real.txt" {
		t.Errorf("link = %q, %v", target, err)
	}
}

func TestChangeProjectEntryChecksAgainBeforeTheChange(t *testing.T) {
	info := func(t *testing.T, cwd, rel string) string {
		t.Helper()
		entry, err := ProjectEntryInfo(cwd, rel)
		if err != nil {
			t.Fatal(err)
		}
		return entry.Revision
	}
	t.Run("file written meanwhile", func(t *testing.T) {
		cwd := seedTree(t, "docs/a.txt")
		full := filepath.Join(cwd, "docs", "a.txt")
		revision := info(t, cwd, "docs/a.txt")
		// The second opening is the last check of the folder.
		swapBeforeOpen(t, 2, func() {
			if err := os.WriteFile(full, []byte("new text of somebody else"), 0o600); err != nil {
				t.Fatal(err)
			}
		})
		if _, err := ChangeProjectEntry(t.Context(), cwd, ProjectAction{Action: "delete", Path: "docs/a.txt", Revision: revision}); !errors.Is(err, ErrFileChanged) {
			t.Errorf("delete: %v", err)
		}
		if text, err := os.ReadFile(full); err != nil || string(text) != "new text of somebody else" {
			t.Errorf("file = %q, %v", text, err)
		}
	})
	t.Run("folder moved meanwhile", func(t *testing.T) {
		if runtime.GOOS == "windows" {
			t.Skip("an open folder cannot be renamed")
		}
		cwd := seedTree(t, "docs/sub/a.txt")
		revision := info(t, cwd, "docs/sub")
		// The second opening looks into the folder that is to be renamed.
		swapBeforeOpen(t, 2, func() {
			rename(t, filepath.Join(cwd, "docs"), filepath.Join(cwd, "old"))
			if err := os.MkdirAll(filepath.Join(cwd, "docs", "sub"), 0o755); err != nil {
				t.Fatal(err)
			}
		})
		if _, err := ChangeProjectEntry(t.Context(), cwd, ProjectAction{Action: "rename", Path: "docs/sub", Name: "new", Revision: revision}); !errors.Is(err, ErrFileChanged) {
			t.Errorf("rename: %v", err)
		}
		for _, rel := range []string{"old/sub/a.txt", "docs/sub"} {
			if _, err := os.Stat(filepath.Join(cwd, filepath.FromSlash(rel))); err != nil {
				t.Error(err)
			}
		}
	})
}

func TestChangeProjectEntryRefusesAnotherFileWithTheSameTime(t *testing.T) {
	old := time.Now().Add(-time.Hour).Truncate(time.Second)
	for _, tc := range []struct {
		name, text string
		replace    bool // another file is moved into the place, instead of writing to this one
	}{
		{"other size", "a longer text", false},
		{"same size, another file", "y", true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			cwd := seedTree(t, "a.txt")
			full := filepath.Join(cwd, "a.txt")
			if err := os.Chtimes(full, old, old); err != nil {
				t.Fatal(err)
			}
			entry, err := ProjectEntryInfo(cwd, "a.txt")
			if err != nil {
				t.Fatal(err)
			}
			target := full
			if tc.replace {
				target = filepath.Join(cwd, "b.txt")
			}
			if err := os.WriteFile(target, []byte(tc.text), 0o644); err != nil {
				t.Fatal(err)
			}
			if err := os.Chtimes(target, old, old); err != nil {
				t.Fatal(err)
			}
			if tc.replace {
				rename(t, target, full)
			}
			for _, action := range []ProjectAction{
				{Action: "delete", Path: "a.txt", Revision: entry.Revision},
				{Action: "rename", Path: "a.txt", Name: "c.txt", Revision: entry.Revision},
			} {
				if _, err := ChangeProjectEntry(t.Context(), cwd, action); !errors.Is(err, ErrFileChanged) {
					t.Errorf("%s: %v", action.Action, err)
				}
			}
			if text, err := os.ReadFile(full); err != nil || string(text) != tc.text {
				t.Errorf("file = %q, %v", text, err)
			}
		})
	}
}
