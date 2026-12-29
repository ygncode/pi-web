package files

import (
	"os"
	"path/filepath"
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
		reveal        bool
		kind, content string
	}{
		{"src/readme.txt", false, "text", "x"},
		{"config/.env", false, "sensitive", ""},
		{"config/.env", true, "text", "x"},
		{"big.txt", false, "large", ""},
		{"blob.bin", false, "binary", ""},
		{".git/config", true, "", ""},
		{"src/../src/readme.txt", true, "", ""},
		{"../src/readme.txt", true, "", ""},
		{"/src/readme.txt", true, "", ""},
		{"src", true, "", ""},
	} {
		t.Run(tc.path, func(t *testing.T) {
			preview, err := PreviewFile(root, tc.path, tc.reveal)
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
		if _, err := PreviewFile(root, tc.read, true); err == nil {
			t.Fatalf("followed symlink %s", tc.read)
		}
	}
}
