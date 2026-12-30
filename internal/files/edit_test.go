package files

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestSaveProjectFileChecksRevision(t *testing.T) {
	cwd := filepath.Join(seedTree(t, "project~1/notes.txt"), "project~1")
	full := filepath.Join(cwd, "notes.txt")
	if err := os.Chmod(full, 0750); err != nil {
		t.Fatal(err)
	}
	base, err := PreviewFile(cwd, "notes.txt")
	if err != nil || base.Revision == "" {
		t.Fatalf("preview = %+v, %v", base, err)
	}
	other := strings.Repeat("y", len(base.Content))
	if err := os.WriteFile(full, []byte(other), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := SaveProjectFile(t.Context(), cwd, "notes.txt", base.Revision, []byte("draft")); !errors.Is(err, ErrFileChanged) {
		t.Fatalf("stale save: %v", err)
	}
	current, err := PreviewFile(cwd, "notes.txt")
	if err != nil || current.Content != other {
		t.Fatalf("stale save changed disk: %+v, %v", current, err)
	}
	saved, err := SaveProjectFile(t.Context(), cwd, "notes.txt", current.Revision, []byte("new\r\ntext\r\n"))
	if err != nil || saved.Revision == current.Revision {
		t.Fatalf("save = %+v, %v", saved, err)
	}
	fromDisk, err := PreviewFile(cwd, "notes.txt")
	if err != nil || fromDisk != saved || saved.Content != "new\r\ntext\r\n" {
		t.Fatalf("disk = %+v, save = %+v, err = %v", fromDisk, saved, err)
	}
	if info, err := os.Stat(full); runtime.GOOS != "windows" && (err != nil || info.Mode().Perm() != 0750) {
		t.Fatalf("mode not preserved: %v, %v", info, err)
	}
}

func TestSaveProjectFileRefusesUnsafePathsAndText(t *testing.T) {
	cwd := seedTree(t, "notes.txt", ".env", ".git/config", "secrets/token", "binary", "mixed", "large", editTempPrefix+"old")
	for name, text := range map[string]string{"binary": "\x00", "mixed": "one\r\ntwo\n", "large": strings.Repeat("x", MaxPreviewBytes+1)} {
		if err := os.WriteFile(filepath.Join(cwd, name), []byte(text), 0600); err != nil {
			t.Fatal(err)
		}
	}
	base, err := PreviewFile(cwd, "notes.txt")
	if err != nil || base.Revision == "" {
		t.Fatalf("preview = %+v, %v", base, err)
	}
	for _, tc := range []struct {
		name, text string
		want       error
	}{
		{"../escape", "draft", ErrProjectPath}, {".git/config", "draft", ErrProjectPath}, {".GiT/config", "draft", ErrProjectPath},
		{".env", "draft", ErrProjectPath}, {"secrets/token", "draft", ErrProjectPath}, {editTempPrefix + "old", "draft", ErrProjectPath},
		{"missing", "draft", os.ErrNotExist}, {"binary", "draft", ErrNotEditable}, {"mixed", "draft", ErrNotEditable},
		{"large", "draft", ErrNotEditable}, {"notes.txt", "\xff", ErrNotEditable}, {"notes.txt", "\x00", ErrNotEditable},
		{"notes.txt", strings.Repeat("x", MaxPreviewBytes+1), ErrEditTooLarge},
	} {
		t.Run(tc.name, func(t *testing.T) {
			if _, err := SaveProjectFile(t.Context(), cwd, tc.name, base.Revision, []byte(tc.text)); !errors.Is(err, tc.want) {
				t.Fatalf("got %v, want %v", err, tc.want)
			}
		})
	}
}

func TestSaveProjectFileDoesNotBreakHardLinks(t *testing.T) {
	cwd := seedTree(t, "notes.txt")
	file := filepath.Join(cwd, "notes.txt")
	base, err := PreviewFile(cwd, "notes.txt")
	if err != nil || base.Revision == "" {
		t.Fatalf("preview = %+v, %v", base, err)
	}
	link := filepath.Join(cwd, "second.txt")
	if err := os.Link(file, link); err != nil {
		t.Skipf("hard links unavailable: %v", err)
	}
	if preview, err := PreviewFile(cwd, "notes.txt"); err != nil || preview.Kind != "text" || preview.Revision != "" {
		t.Fatalf("linked preview = %+v, %v", preview, err)
	}
	if _, err := SaveProjectFile(t.Context(), cwd, "notes.txt", base.Revision, []byte("draft")); !errors.Is(err, ErrNotEditable) {
		t.Fatalf("linked save = %v", err)
	}
	first, err := os.Stat(file)
	if err != nil {
		t.Fatal(err)
	}
	second, err := os.Stat(link)
	if err != nil || !os.SameFile(first, second) {
		t.Fatalf("the original link was cut: %v", err)
	}
}

func TestSaveProjectFileRefusesCredentialRoot(t *testing.T) {
	cwd := seedTree(t, ".git/config", ".ssh/config", "notes.txt")
	base, err := PreviewFile(cwd, "notes.txt")
	if err != nil || base.Revision == "" {
		t.Fatalf("preview = %+v, %v", base, err)
	}
	roots := []string{filepath.Join(cwd, ".git"), filepath.Join(cwd, ".ssh")}
	link := filepath.Join(cwd, "linked")
	if os.Symlink(roots[0], link) == nil {
		roots = append(roots, link)
	}
	for _, root := range roots {
		if preview, err := PreviewFile(root, "config"); err != nil || preview.Revision != "" {
			t.Fatalf("preview in %s = %+v, %v", root, preview, err)
		}
		if _, err := SaveProjectFile(t.Context(), root, "config", base.Revision, []byte("draft")); !errors.Is(err, ErrProjectPath) {
			t.Fatalf("save in %s: %v", root, err)
		}
	}
}

func TestSaveProjectFileRechecksAfterStaging(t *testing.T) {
	for _, scenario := range []string{"cancelled", "changed", "moved parent"} {
		t.Run(scenario, func(t *testing.T) {
			if scenario == "moved parent" && runtime.GOOS == "windows" {
				t.Skip("an open folder cannot be moved")
			}
			cwd := seedTree(t, "docs/a.txt")
			parent := filepath.Join(cwd, "docs")
			base, err := PreviewFile(cwd, "docs/a.txt")
			if err != nil || base.Revision == "" {
				t.Fatalf("preview = %+v, %v", base, err)
			}
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			want := base.Content
			wantErr := ErrFileChanged
			// The third opening is the parent check after the temporary file was synced.
			swapBeforeOpen(t, 3, func() {
				switch scenario {
				case "cancelled":
					cancel()
					wantErr = context.Canceled
				case "changed":
					want = "changed externally"
					if err := os.WriteFile(filepath.Join(parent, "a.txt"), []byte(want), 0600); err != nil {
						t.Fatal(err)
					}
				case "moved parent":
					moved := filepath.Join(t.TempDir(), "moved")
					rename(t, parent, moved)
					if err := os.Symlink(moved, parent); err != nil {
						t.Fatal(err)
					}
					parent = moved
				}
			})
			if _, err := SaveProjectFile(ctx, cwd, "docs/a.txt", base.Revision, []byte("draft")); !errors.Is(err, wantErr) {
				t.Fatalf("got %v, want %v", err, wantErr)
			}
			if onDisk, err := os.ReadFile(filepath.Join(parent, "a.txt")); err != nil || string(onDisk) != want {
				t.Fatalf("file on disk = %q, err = %v", onDisk, err)
			}
			if entries, err := os.ReadDir(parent); err != nil || len(entries) != 1 {
				t.Fatalf("temporary file not removed: %v, err = %v", entries, err)
			}
		})
	}
}

func TestSaveProjectFileRefusesSignInFiles(t *testing.T) {
	// The revision a save would need, also for a file whose preview has none.
	revision := func(full string) string {
		t.Helper()
		data, err := os.ReadFile(full)
		if err != nil {
			t.Fatal(err)
		}
		info, err := os.Stat(full)
		if err != nil {
			t.Fatal(err)
		}
		return fileRevision(data, info)
	}
	unchanged := func(full string) {
		t.Helper()
		if data, err := os.ReadFile(full); err != nil || string(data) != "x" {
			t.Errorf("%s = %q, %v", full, data, err)
		}
		if left, _ := filepath.Glob(filepath.Join(filepath.Dir(full), editTempPrefix+"*")); len(left) > 0 {
			t.Errorf("left behind: %v", left)
		}
	}
	const agent = ".pi/agent/"
	private := []string{".config/pi-web/env", agent + "mcp.json", agent + "pi-web/machines.json",
		agent + "pi-web/session-key", agent + "pi-web/vapid.json", agent + "pi-web/push-subs.json"}
	home := seedTree(t, append(private, agent+"settings.json", "project/notes.txt")...)
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("PI_CODING_AGENT_DIR", "")

	for _, rel := range private {
		full := filepath.Join(home, filepath.FromSlash(rel))
		if preview, err := PreviewFile(home, rel); err != nil || preview.Kind != "sensitive" || preview.Revision != "" {
			t.Errorf("preview of %s = %+v, %v", rel, preview, err)
		}
		if _, err := SaveProjectFile(t.Context(), home, rel, revision(full), []byte("draft")); !errors.Is(err, ErrNotEditable) {
			t.Errorf("save of %s: %v", rel, err)
		}
		unchanged(full)
	}
	settings := agent + "settings.json"
	if _, err := SaveProjectFile(t.Context(), home, settings, revision(filepath.Join(home, filepath.FromSlash(settings))), []byte("draft")); err != nil {
		t.Errorf("save of %s: %v", settings, err)
	}

	t.Run("private since the first check", func(t *testing.T) {
		project := filepath.Join(home, "project")
		full := filepath.Join(project, "notes.txt")
		base := revision(full)
		// The third opening comes after the new text was written next to the file.
		swapBeforeOpen(t, 3, func() { t.Setenv("PI_CODING_AGENT_DIR", project) })
		if _, err := SaveProjectFile(t.Context(), project, "notes.txt", base, []byte("draft")); !errors.Is(err, ErrFileChanged) {
			t.Errorf("save: %v", err)
		}
		unchanged(full)
	})
}
