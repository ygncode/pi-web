package files

import (
	"errors"
	"io/fs"
	"maps"
	"os"
	"path"
	"path/filepath"
	"slices"
	"strings"
	"syscall"

	"pi-web/internal/ownfiles"
)

var ErrPageType = errors.New("not a kind of file a page loads")

// What makes up a page.
var pageParts = map[string]string{
	".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
	".wasm": "application/wasm", ".svg": "image/svg+xml",
	".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
}

// What a page can read as data, or lead to.
var pageData = map[string]string{
	".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
	".json": "application/json", ".map": "application/json", ".geojson": "application/json",
	".xml": "application/xml", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json",
	".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".vtt": "text/vtt; charset=utf-8",
	".csv": "text/csv; charset=utf-8", ".tsv": "text/tab-separated-values; charset=utf-8",
	".glb": "model/gltf-binary", ".gltf": "model/gltf+json",
}

// PageTypes are the types of the files an HTML page can load, by extension.
func PageTypes() map[string]string {
	types := MediaTypesByExtension()
	maps.Copy(types, pageParts)
	maps.Copy(types, pageData)
	return types
}

// PageType is the type of a file for a page, or "" when a page cannot load it.
func PageType(name string) string { return PageTypes()[strings.ToLower(path.Ext(name))] }

// OpenPageFile opens what an HTML page loads from its own folder and below. An empty
// rel is the page itself. The page's scripts choose rel, and can send what they read to
// the web. So only the types above open, and no link leads out of the folder. Names that
// start with a dot, keys and sign-in data stay closed. A folder that is a home folder or
// may hold the data of other programs gives a page only its parts, no data.
func OpenPageFile(cwd, page, rel string) (*os.File, os.FileInfo, error) {
	full, err := shownPath(cwd, page)
	if err != nil {
		return nil, nil, err
	}
	if shownTypes[strings.ToLower(filepath.Ext(full))].kind != "html" {
		return nil, nil, ErrNotShown
	}
	if rel == "" || rel == filepath.Base(full) {
		shown, err := OpenShown(cwd, page)
		return shown.File, shown.Info, err
	}
	name, err := filepath.Localize(path.Clean(rel))
	if err != nil {
		return nil, nil, fs.ErrNotExist
	}
	if hasDotName(filepath.ToSlash(name)) {
		return nil, nil, ErrSensitive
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
	if err := checkPageFile(folder, name, info); err != nil {
		file.Close()
		return nil, nil, err
	}
	return file, info, nil
}

func checkPageFile(folder, name string, info os.FileInfo) error {
	asset := filepath.Join(folder, name)
	resolved, err := filepath.EvalSymlinks(asset)
	if err != nil {
		return err
	}
	realFolder, err := filepath.EvalSymlinks(folder)
	if err != nil {
		return err
	}
	below, err := filepath.Rel(realFolder, resolved)
	if err != nil {
		return err
	}
	onlyParts := holdsOtherData(folder) || holdsOtherData(realFolder)
	// A link can have a harmless name.
	for _, path := range []string{asset, resolved} {
		ext := strings.ToLower(filepath.Ext(path))
		if PageType(ext) == "" || onlyParts && pageData[ext] != "" {
			return ErrPageType
		}
		if SensitivePath(filepath.ToSlash(path)) || keepsSignIn(path) {
			return ErrSensitive
		}
	}
	if hasDotName(filepath.ToSlash(below)) || ownfiles.Private(resolved, info) {
		return ErrSensitive
	}
	return nil
}

func hasDotName(rel string) bool {
	return slices.ContainsFunc(strings.Split(rel, "/"), func(part string) bool { return strings.HasPrefix(part, ".") })
}

// holdsOtherData reports whether folder is a home folder, one above it, or one where
// programs keep their data: below a name that starts with a dot, or Library, AppData and
// snap in the home folder. The folder for temporary files is not one, although Windows has
// it in AppData: pi writes its reports there.
func holdsOtherData(folder string) bool {
	if hasDotName(filepath.ToSlash(folder)) {
		return true
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return true
	}
	info, err := os.Stat(folder)
	if err != nil {
		return true
	}
	for dir := home; ; dir = filepath.Dir(dir) {
		if above, err := os.Stat(dir); err == nil && os.SameFile(info, above) {
			return true
		}
		if dir == filepath.Dir(dir) {
			break
		}
	}
	if inTempFolder(folder) {
		return false
	}
	real, err := filepath.EvalSymlinks(home)
	if err != nil {
		return true
	}
	for _, home := range []string{home, real} {
		rel, err := filepath.Rel(home, folder)
		if err != nil {
			continue
		}
		first, _, _ := strings.Cut(filepath.ToSlash(rel), "/")
		if strings.EqualFold(first, "Library") || strings.EqualFold(first, "AppData") || first == "snap" {
			return true
		}
	}
	return false
}

func inTempFolder(folder string) bool {
	temp, err := filepath.EvalSymlinks(os.TempDir())
	if err != nil {
		return false
	}
	real, err := filepath.EvalSymlinks(folder)
	if err != nil {
		return false
	}
	rel, err := filepath.Rel(temp, real)
	return err == nil && filepath.IsLocal(rel)
}

// keepsSignIn knows the data files that tools and browsers keep keys and tokens in, for
// folders where a page can read data.
func keepsSignIn(name string) bool {
	base := strings.ToLower(filepath.Base(name))
	switch strings.TrimSuffix(base, filepath.Ext(base)) {
	case "token", "tokens", "secret", "secrets", "credential", "credentials", "logins", "cookies", "passwords", "keys", "wallet",
		"service-account", "service_account", "serviceaccount", "serviceaccountkey", "client_secret", "client-secret",
		"application_default_credentials", "key", "private-key", "private_key":
		return pageData[filepath.Ext(base)] != ""
	}
	return pageData[filepath.Ext(base)] != "" &&
		(strings.HasPrefix(base, "client_secret_") || strings.HasPrefix(base, "service-account") || strings.HasPrefix(base, "id_"))
}
