package files

import (
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"runtime"
	"testing"
)

func TestPreviewFile(t *testing.T) {
	root := seedTree(t, "src/readme.txt", "config/.env", ".git/config", "big.txt", "blob.bin")
	if err := os.Truncate(filepath.Join(root, "big.txt"), MaxPreviewBytes+1); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(root, "blob.bin"), []byte{0, 255}, 0600); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		path          string
		kind, content string
	}{
		{"src/readme.txt", "text", "x"},
		{"config/.env", "sensitive", ""},
		{"big.txt", "large", ""},
		{"blob.bin", "binary", ""},
		{".git/config", "", ""},
		{"src/../src/readme.txt", "", ""},
		{"../src/readme.txt", "", ""},
		{"/src/readme.txt", "", ""},
		{"src", "", ""},
	} {
		t.Run(tc.path, func(t *testing.T) {
			preview, err := PreviewFile(root, tc.path)
			if tc.kind == "" {
				if err == nil {
					t.Fatal("invalid path was accepted")
				}
				return
			}
			if err != nil || preview.Kind != tc.kind || preview.Content != tc.content {
				t.Fatalf("preview = %+v, error = %v; want kind=%s, content=%q", preview, err, tc.kind, tc.content)
			}
		})
	}
}

func TestPreviewSaysThatLineEndingsPreventEditing(t *testing.T) {
	for content, want := range map[string]string{
		"a\nb\n": "", "a\r\nb\r\n": "", "a\r\nb\n": "line_endings", "a\rb\r": "line_endings",
	} {
		root := seedTree(t, "notes.txt")
		if err := os.WriteFile(filepath.Join(root, "notes.txt"), []byte(content), 0600); err != nil {
			t.Fatal(err)
		}
		preview, err := PreviewFile(root, "notes.txt")
		if err != nil || preview.NotEditable != want || (preview.Revision == "") != (want != "") {
			t.Errorf("%q: notEditable %q, revision %q, error %v; want %q", content, preview.NotEditable, preview.Revision, err, want)
		}
	}
}

func TestPreviewFileRejectsSymlinks(t *testing.T) {
	root := seedTree(t, "src/text.txt")
	outside := seedTree(t, "secret.txt")
	for _, tc := range []struct{ link, target, read string }{
		{"linked-file", filepath.Join(outside, "secret.txt"), "linked-file"},
		{"linked-dir", outside, "linked-dir/secret.txt"},
		{"inside-link", filepath.Join(root, "src"), "inside-link/text.txt"},
	} {
		if err := os.Symlink(tc.target, filepath.Join(root, tc.link)); err != nil {
			t.Skipf("symlink unavailable: %v", err)
		}
		if _, err := PreviewFile(root, tc.read); err == nil {
			t.Fatalf("followed symlink %s", tc.read)
		}
	}
}

func TestSensitivePath(t *testing.T) {
	for _, rel := range []string{"id_rsa", ".npmrc", "auth.json", "aws/credentials.json", ".aws/config", ".kube/config", ".docker/config.json", "a/.ENV.local", "prod.tfvars", "x.jks"} {
		if !SensitivePath(rel) {
			t.Errorf("%q would be shown", rel)
		}
	}
	for _, rel := range []string{"src/auth.js", "docs/credentials.md", "key.go"} {
		if SensitivePath(rel) {
			t.Errorf("%q would be hidden", rel)
		}
	}
}

func TestProjectPath(t *testing.T) {
	for _, rel := range []string{".git", ".GIT", ".Git/config", "a/.gIt/hooks/x", "../a", "a/../b", "/a", "a//b", "a/", "", "a\\b", "a\x00b"} {
		if _, err := ProjectPath(rel); !errors.Is(err, ErrProjectPath) {
			t.Errorf("%q was accepted", rel)
		}
	}
	for _, rel := range []string{".", "a", "a/b.txt", ".gitignore", ".github/x", "a.git"} {
		if _, err := ProjectPath(rel); err != nil {
			t.Errorf("%q was refused", rel)
		}
	}
}

func TestLinkedFolderHigherUpIsRefused(t *testing.T) {
	root := seedTree(t, "real/deep/text.txt")
	if err := os.Symlink("real", filepath.Join(root, "link")); err != nil {
		t.Skipf("symlink unavailable: %v", err)
	}
	if _, err := BrowseProject(t.Context(), root, "link/deep", "", true); !errors.Is(err, ErrProjectPath) {
		t.Errorf("browsing: %v", err)
	}
	if _, err := PreviewFile(root, "link/deep/text.txt"); !errors.Is(err, ErrProjectPath) {
		t.Errorf("preview: %v", err)
	}
}

// swapBeforeOpen runs swap once, at the given opening of a request.
func swapBeforeOpen(t *testing.T, opening int, swap func()) {
	t.Helper()
	t.Cleanup(func() { beforeOpen = func() {} })
	beforeOpen = func() {
		if opening--; opening == 0 {
			swap()
		}
	}
}

func rename(t *testing.T, from, to string) {
	t.Helper()
	if err := os.Rename(from, to); err != nil {
		t.Fatal(err)
	}
}

func TestSwappedPathIsRefused(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("an open folder cannot be renamed")
	}
	t.Run("folder", func(t *testing.T) {
		root := seedTree(t, "docs/a.txt", ".git/config")
		// The folder is opened for git first, and then to be read.
		swapBeforeOpen(t, 2, func() {
			rename(t, filepath.Join(root, "docs"), filepath.Join(root, "old"))
			if err := os.Symlink(".git", filepath.Join(root, "docs")); err != nil {
				t.Fatal(err)
			}
		})
		if got, err := BrowseProject(t.Context(), root, "docs", "", true); !errors.Is(err, ErrProjectPath) {
			t.Fatalf("listed %v, err %v", got.Files, err)
		}
	})
	t.Run("file", func(t *testing.T) {
		root := seedTree(t, "a.txt", ".env")
		// The first opening is the folder of the file.
		swapBeforeOpen(t, 2, func() { rename(t, filepath.Join(root, ".env"), filepath.Join(root, "a.txt")) })
		if got, err := PreviewFile(root, "a.txt"); !errors.Is(err, fs.ErrInvalid) {
			t.Fatalf("got %+v, err %v", got, err)
		}
	})
}
