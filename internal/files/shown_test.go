package files

import (
	"errors"
	"image"
	"image/png"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"testing"
)

func writeShown(t *testing.T, name, content string) string {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(name), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(name, []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	return name
}

func TestOpenShown(t *testing.T) {
	home := t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	cwd, elsewhere := t.TempDir(), t.TempDir()
	writeShown(t, filepath.Join(cwd, "docs", "a.md"), "a")
	writeShown(t, filepath.Join(home, "h.mp4"), "h")
	outside := writeShown(t, filepath.Join(elsewhere, "shot.PNG"), "p")
	writeShown(t, filepath.Join(cwd, "notes.txt"), "t")
	writeShown(t, filepath.Join(cwd, ".env.md"), "SECRET")
	key := writeShown(t, filepath.Join(elsewhere, "id_rsa"), "SECRET")
	machines := writeShown(t, filepath.Join(home, ".pi", "agent", "pi-web", "machines.json"), "SECRET")
	if err := os.Mkdir(filepath.Join(cwd, "folder.png"), 0o755); err != nil {
		t.Fatal(err)
	}
	for link, target := range map[string]string{"key.png": key, "machines.html": machines, "linked.png": outside} {
		if err := os.Symlink(target, filepath.Join(cwd, link)); err != nil {
			t.Skipf("symlink unavailable: %v", err)
		}
	}
	for _, tc := range []struct {
		name, kind, content string
		err                 error
	}{
		{"docs/a.md", "markdown", "a", nil},
		{"./docs/../docs/a.md", "markdown", "a", nil},
		{"~/h.mp4", "video", "h", nil},
		{outside, "image", "p", nil},
		{"linked.png", "image", "p", nil},
		{"notes.txt", "", "", ErrNotShown},
		{"gone.png", "", "", fs.ErrNotExist},
		{"folder.png", "", "", fs.ErrNotExist},
		{"", "", "", fs.ErrNotExist},
		{"a\x00.png", "", "", fs.ErrNotExist},
		{".env.md", "", "", ErrSensitive},
		{"key.png", "", "", ErrSensitive},
		{"machines.html", "", "", ErrSensitive},
	} {
		t.Run(tc.name, func(t *testing.T) {
			shown, err := OpenShown(cwd, tc.name)
			if !errors.Is(err, tc.err) {
				t.Fatalf("err = %v, want %v", err, tc.err)
			}
			if err != nil {
				return
			}
			defer shown.File.Close()
			if content, _ := io.ReadAll(shown.File); shown.Kind != tc.kind || string(content) != tc.content {
				t.Fatalf("%s %q", shown.Kind, content)
			}
		})
	}
}

func TestDescribeShown(t *testing.T) {
	cwd := t.TempDir()
	file, err := os.Create(filepath.Join(cwd, "a.png"))
	if err != nil {
		t.Fatal(err)
	}
	if err := png.Encode(file, image.NewGray(image.Rect(0, 0, 30, 20))); err != nil {
		t.Fatal(err)
	}
	file.Close()
	big := writeShown(t, filepath.Join(cwd, "big.png"), "")
	if err := os.Truncate(big, maxShownImage+1); err != nil {
		t.Fatal(err)
	}
	film := writeShown(t, filepath.Join(cwd, "film.mp4"), "")
	if err := os.Truncate(film, maxShownImage+1); err != nil {
		t.Fatal(err)
	}
	if got := DescribeShown(cwd, "a.png"); got.State != "ok" || got.Width != 30 || got.Height != 20 || got.Modified == 0 || got.FullPath != filepath.Join(cwd, "a.png") {
		t.Errorf("%+v", got)
	}
	for name, state := range map[string]string{"big.png": "large", "film.mp4": "ok", "gone.png": "missing", ".env/x.png": "missing", "x.exe": "missing"} {
		if got := DescribeShown(cwd, name); got.State != state || got.Path != name {
			t.Errorf("%s: %+v", name, got)
		}
	}
}

func TestOpenPageFile(t *testing.T) {
	t.Setenv("HOME", t.TempDir())
	folder := t.TempDir()
	site := filepath.Join(folder, "site")
	page := writeShown(t, filepath.Join(site, "index.html"), "page")
	writeShown(t, filepath.Join(site, "js", "app.js"), "app")
	writeShown(t, filepath.Join(site, ".git", "config"), "SECRET")
	writeShown(t, filepath.Join(site, ".bash_history"), "SECRET")
	writeShown(t, filepath.Join(site, "secrets", "a.json"), "SECRET")
	outside := writeShown(t, filepath.Join(folder, "outside.json"), "SECRET")
	for link, target := range map[string]string{
		"out.json": outside, "history.txt": filepath.Join(site, ".bash_history"), "up": folder,
	} {
		if err := os.Symlink(target, filepath.Join(site, link)); err != nil {
			t.Skipf("symlink unavailable: %v", err)
		}
	}
	for rel, want := range map[string]string{
		"": "page", "index.html": "page", "js/app.js": "app", "js/../js/app.js": "app",
		"../outside.json": "", "js/../../outside.json": "", outside: "", "out.json": "", "up/outside.json": "",
		".git/config": "", ".bash_history": "", "history.txt": "", "secrets/a.json": "", "js": "", "gone.js": "",
	} {
		t.Run(rel, func(t *testing.T) {
			file, _, err := OpenPageFile("", page, rel)
			if err != nil {
				if want != "" {
					t.Fatal(err)
				}
				return
			}
			defer file.Close()
			if got, _ := io.ReadAll(file); string(got) != want || want == "" {
				t.Fatalf("got %q, want %q", got, want)
			}
		})
	}
	if _, _, err := OpenPageFile("", filepath.Join(site, "js", "app.js"), "app.js"); !errors.Is(err, ErrNotShown) {
		t.Fatalf("a script is no page: %v", err)
	}
}
