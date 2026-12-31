package files

import (
	"errors"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"io/fs"
	"maps"
	"os"
	"path"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"syscall"

	"pi-web/internal/ownfiles"
)

const (
	maxShownImage = 50 << 20
	maxShownText  = 5 << 20
	// The size of a picture is in its first bytes, after its metadata at most.
	maxImageHeader = 1 << 20
)

var (
	ErrNotShown  = errors.New("not a kind of file the chat shows")
	ErrSensitive = errors.New("a file with sign-in data")
	ErrTooLarge  = errors.New("the file is too large to show")
)

type shownType struct{ kind, mediaType string }

// shownTypes are the files the chat and the Artifacts tab show, wherever they are.
// The type comes from the name alone. SVG, HTML and Markdown are sent as plain text.
var shownTypes = map[string]shownType{
	".png":      {"image", "image/png"},
	".jpg":      {"image", "image/jpeg"},
	".jpeg":     {"image", "image/jpeg"},
	".gif":      {"image", "image/gif"},
	".webp":     {"image", "image/webp"},
	".avif":     {"image", "image/avif"},
	".bmp":      {"image", "image/bmp"},
	".ico":      {"image", "image/x-icon"},
	".mp4":      {"video", "video/mp4"},
	".m4v":      {"video", "video/mp4"},
	".mov":      {"video", "video/quicktime"},
	".webm":     {"video", "video/webm"},
	".ogv":      {"video", "video/ogg"},
	".mp3":      {"audio", "audio/mpeg"},
	".m4a":      {"audio", "audio/mp4"},
	".aac":      {"audio", "audio/aac"},
	".wav":      {"audio", "audio/wav"},
	".flac":     {"audio", "audio/flac"},
	".ogg":      {"audio", "audio/ogg"},
	".oga":      {"audio", "audio/ogg"},
	".opus":     {"audio", "audio/ogg"},
	".svg":      {"svg", "text/plain"},
	".html":     {"html", "text/plain"},
	".htm":      {"html", "text/plain"},
	".md":       {"markdown", "text/plain"},
	".markdown": {"markdown", "text/plain"},
}

// MediaTypesByExtension are the types of pictures, video and sound that the chat shows.
func MediaTypesByExtension() map[string]string {
	types := map[string]string{}
	for ext, shown := range shownTypes {
		if shown.mediaType != "text/plain" {
			types[ext] = shown.mediaType
		}
	}
	return types
}

// MediaTypes are the same types, each once.
func MediaTypes() []string {
	return slices.Compact(slices.Sorted(maps.Values(MediaTypesByExtension())))
}

// MediaType is the type of a picture, video or sound with this extension, or "".
func MediaType(ext string) string {
	if shown := shownTypes[ext]; shown.mediaType != "text/plain" {
		return shown.mediaType
	}
	return ""
}

// Shown is a file opened for the chat.
type Shown struct {
	File      *os.File
	Info      os.FileInfo
	Path      string // absolute
	Kind      string
	MediaType string
}

// shownPath makes the path a session names absolute, as its commands would read it.
func shownPath(cwd, name string) (string, error) {
	if name == "" || strings.ContainsRune(name, 0) {
		return "", fs.ErrNotExist
	}
	if rest, ok := strings.CutPrefix(filepath.ToSlash(name), "~/"); ok {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", fs.ErrNotExist
		}
		name = filepath.Join(home, filepath.FromSlash(rest))
	} else if !filepath.IsAbs(name) {
		if !filepath.IsAbs(cwd) {
			return "", fs.ErrNotExist
		}
		name = filepath.Join(cwd, name)
	}
	name = filepath.Clean(name)
	// Windows signs in to the computer that such a path names, only to look.
	if runtime.GOOS == "windows" && strings.HasPrefix(name, `\\`) {
		return "", fs.ErrNotExist
	}
	return name, nil
}

// OpenShown opens a picture, video, sound, HTML, SVG or Markdown file anywhere on this
// computer. pi can read all of them already. Files with sign-in data stay closed.
func OpenShown(cwd, name string) (Shown, error) {
	full, err := shownPath(cwd, name)
	if err != nil {
		return Shown{}, err
	}
	shown, ok := shownTypes[strings.ToLower(filepath.Ext(full))]
	if !ok {
		return Shown{}, ErrNotShown
	}
	resolved, err := filepath.EvalSymlinks(full)
	if err != nil {
		return Shown{}, err
	}
	if SensitivePath(filepath.ToSlash(full)) || SensitivePath(filepath.ToSlash(resolved)) {
		return Shown{}, ErrSensitive
	}
	file, info, err := openRegular(resolved, os.Stat, func() (*os.File, error) {
		return os.OpenFile(resolved, os.O_RDONLY|syscall.O_NONBLOCK, 0)
	})
	if err != nil {
		return Shown{}, err
	}
	limit := int64(maxShownText)
	switch shown.kind {
	case "image":
		limit = maxShownImage
	case "video", "audio":
		limit = info.Size()
	}
	switch {
	case ownfiles.Private(resolved, info):
		err = ErrSensitive
	case info.Size() > limit:
		err = ErrTooLarge
	}
	if err != nil {
		file.Close()
		return Shown{}, err
	}
	return Shown{File: file, Info: info, Path: full, Kind: shown.kind, MediaType: shown.mediaType}, nil
}

// openRegular opens only what is a regular file before and after opening, so that
// neither a pipe nor a device is touched.
func openRegular(name string, stat func(string) (os.FileInfo, error), open func() (*os.File, error)) (*os.File, os.FileInfo, error) {
	before, err := stat(name)
	if err != nil {
		return nil, nil, err
	}
	if !before.Mode().IsRegular() {
		return nil, nil, fs.ErrNotExist
	}
	beforeOpen()
	file, err := open()
	if err != nil {
		return nil, nil, err
	}
	info, err := file.Stat()
	if err == nil && !info.Mode().IsRegular() {
		err = fs.ErrNotExist
	}
	if err != nil {
		file.Close()
		return nil, nil, err
	}
	return file, info, nil
}

// ShownInfo tells the chat what a file is before it loads it.
type ShownInfo struct {
	Path     string `json:"path"`
	State    string `json:"state"` // ok, missing, large, sensitive
	FullPath string `json:"fullPath,omitempty"`
	Kind     string `json:"kind,omitempty"`
	Size     int64  `json:"size,omitempty"`
	Modified int64  `json:"modified,omitempty"` // Unix milliseconds
	Width    int    `json:"width,omitempty"`
	Height   int    `json:"height,omitempty"`
}

func DescribeShown(cwd, name string) ShownInfo {
	described := ShownInfo{Path: name, State: "missing"}
	shown, err := OpenShown(cwd, name)
	switch {
	case errors.Is(err, ErrTooLarge):
		described.State = "large"
	case errors.Is(err, ErrSensitive):
		described.State = "sensitive"
	}
	if err != nil {
		return described
	}
	defer shown.File.Close()
	described.State = "ok"
	described.FullPath = shown.Path
	described.Kind = shown.Kind
	described.Size = shown.Info.Size()
	described.Modified = shown.Info.ModTime().UnixMilli()
	if shown.Kind == "image" {
		if size, _, err := image.DecodeConfig(io.LimitReader(shown.File, maxImageHeader)); err == nil {
			described.Width, described.Height = size.Width, size.Height
		}
	}
	return described
}

// OpenPageFile opens what an HTML page loads from its own folder and below. An empty
// rel is the page itself. The page's scripts choose rel, so names that start with a dot
// and files with sign-in data stay closed, and no link leads out of the folder.
func OpenPageFile(cwd, page, rel string) (*os.File, os.FileInfo, error) {
	full, err := shownPath(cwd, page)
	if err != nil {
		return nil, nil, err
	}
	if shownTypes[strings.ToLower(filepath.Ext(full))].kind != "html" {
		return nil, nil, ErrNotShown
	}
	if rel == "" {
		shown, err := OpenShown(cwd, page)
		return shown.File, shown.Info, err
	}
	name, err := filepath.Localize(path.Clean(rel))
	if err != nil {
		return nil, nil, fs.ErrNotExist
	}
	for _, part := range strings.Split(filepath.ToSlash(name), "/") {
		if strings.HasPrefix(part, ".") {
			return nil, nil, ErrSensitive
		}
	}
	folder := filepath.Dir(full)
	root, err := os.OpenRoot(folder)
	if err != nil {
		return nil, nil, err
	}
	defer root.Close()
	file, info, err := openRegular(name, root.Stat, func() (*os.File, error) {
		return root.OpenFile(name, os.O_RDONLY|syscall.O_NONBLOCK, 0)
	})
	if err != nil {
		return nil, nil, err
	}
	asset := filepath.Join(folder, name)
	resolved, err := filepath.EvalSymlinks(asset)
	if err == nil && (SensitivePath(filepath.ToSlash(asset)) || SensitivePath(filepath.ToSlash(resolved)) ||
		hidesBelow(folder, resolved) || ownfiles.Private(resolved, info)) {
		err = ErrSensitive
	}
	if err != nil {
		file.Close()
		return nil, nil, err
	}
	return file, info, nil
}

// hidesBelow reports whether a link in folder leads to something with a dot name in it.
func hidesBelow(folder, resolved string) bool {
	if real, err := filepath.EvalSymlinks(folder); err == nil {
		folder = real
	}
	rel, err := filepath.Rel(folder, resolved)
	if err != nil {
		return true
	}
	return slices.ContainsFunc(strings.Split(filepath.ToSlash(rel), "/"), func(part string) bool {
		return strings.HasPrefix(part, ".")
	})
}
