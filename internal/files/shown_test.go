package files

import (
	"encoding/hex"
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

// The chat looks at any name in an answer, so none may lead to another computer.
func TestOnWindowsDrive(t *testing.T) {
	for name, want := range map[string]bool{
		`C:\shots\a.png`: true, `d:\a.png`: true,
		`\\host\share\a.png`: false, `\??\UNC\host\share\a.png`: false, `\\?\UNC\host\share\a.png`: false,
		`\\.\UNC\host\share\a.png`: false, `\\?\C:\a.png`: false, `\a.png`: false, `C:a.png`: false, `C:\\host\share\a.png`: false,
		`//host/share/a.png`: false, `C:/a.png`: false, `C:\:a.png`: false, ``: false,
	} {
		if got := onWindowsDrive(name); got != want {
			t.Errorf("%s: %v", name, got)
		}
	}
}

func TestWebpSize(t *testing.T) {
	for name, tc := range map[string]struct {
		header        string
		width, height int
	}{
		"lossy":      {"52494646880c000057454250565038207c0c00007047009d012a2c01aa00", 300, 170},
		"lossless":   {"5249464620040000574542505650384c140400002f2b412a000cc56ddb38", 300, 170},
		"with alpha": {"52494646d600000057454250565038580a000000100000002b0100a90000", 300, 170},
		"cut off":    {"52494646880c000057454250565038207c0c0000", 0, 0},
		"no WebP":    {"89504e470d0a1a0a0000000d4948445200000140000000b408020000000000", 0, 0},
	} {
		header, err := hex.DecodeString(tc.header)
		if err != nil {
			t.Fatal(err)
		}
		if width, height := webpSize(header); width != tc.width || height != tc.height {
			t.Errorf("%s: %dx%d", name, width, height)
		}
	}
}
