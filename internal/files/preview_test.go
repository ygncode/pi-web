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
		if !sensitivePath(rel) {
			t.Errorf("%q would be shown", rel)
		}
	}
	for _, rel := range []string{"src/auth.js", "docs/credentials.md", "key.go"} {
		if sensitivePath(rel) {
			t.Errorf("%q would be hidden", rel)
		}
	}
}
