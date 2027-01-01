package frontend

import (
	"bytes"
	"compress/gzip"
	"encoding/json"
	"fmt"
	"io/fs"
	"net/http"
	"path"
	"strconv"
	"strings"
	"sync"

	"pi-web/internal/render"
)

const (
	AppEntry = "src/main.js"
	// SignInTexts has the texts of the sign-in page by language (vite.config.js).
	SignInTexts = "signin-texts.json"

	// Backward-compatible unexported alias used by package tests.
	appEntry = AppEntry
)

// Script is one Vite-built JavaScript entrypoint ready to be served by Go.
type Script struct {
	Entry string
	Path  string
	JS    string
}

type frontendScript = Script

func loadManifest(distFS fs.FS) (render.Manifest, error) {
	data, err := fs.ReadFile(distFS, ".vite/manifest.json")
	if err != nil {
		return nil, fmt.Errorf("read manifest: %w", err)
	}
	var manifest render.Manifest
	if err := json.Unmarshal(data, &manifest); err != nil {
		return nil, fmt.Errorf("parse manifest: %w", err)
	}
	return manifest, nil
}

func validateManifestEntry(manifest render.Manifest, entryName string) (render.ManifestEntry, error) {
	entry, ok := manifest[entryName]
	if !ok {
		return render.ManifestEntry{}, fmt.Errorf("manifest missing %s entry", entryName)
	}
	if entry.File == "" {
		return render.ManifestEntry{}, fmt.Errorf("manifest entry file is empty: %s", entryName)
	}
	if strings.HasPrefix(entry.File, "/") {
		return render.ManifestEntry{}, fmt.Errorf("manifest entry file is absolute: %s", entry.File)
	}
	if strings.Contains(entry.File, "..") {
		return render.ManifestEntry{}, fmt.Errorf("manifest entry file contains path traversal: %s", entry.File)
	}
	return entry, nil
}

func loadFrontendScript(distFS fs.FS, manifest render.Manifest, entryName string) (frontendScript, error) {
	entry, err := validateManifestEntry(manifest, entryName)
	if err != nil {
		return frontendScript{}, err
	}
	scriptPath, ok := manifest.ScriptPath(entryName)
	if !ok {
		return frontendScript{}, fmt.Errorf("manifest script path not found: %s", entryName)
	}
	content, err := fs.ReadFile(distFS, entry.File)
	if err != nil {
		return frontendScript{}, fmt.Errorf("read %s js: %w", entryName, err)
	}
	return frontendScript{Entry: entryName, Path: scriptPath, JS: string(content)}, nil
}

func LoadScripts(distFS fs.FS, entryNames ...string) ([]Script, error) {
	return loadFrontendScripts(distFS, entryNames...)
}

func loadFrontendScripts(distFS fs.FS, entryNames ...string) ([]Script, error) {
	manifest, err := loadManifest(distFS)
	if err != nil {
		return nil, err
	}
	scripts := make([]Script, 0, len(entryNames))
	for _, entryName := range entryNames {
		script, err := loadFrontendScript(distFS, manifest, entryName)
		if err != nil {
			return nil, err
		}
		scripts = append(scripts, script)
	}
	return scripts, nil
}

func gzipJS(js string) []byte {
	var buf bytes.Buffer
	w, err := gzip.NewWriterLevel(&buf, gzip.DefaultCompression)
	if err != nil {
		return []byte(js)
	}
	_, _ = w.Write([]byte(js))
	_ = w.Close()
	return buf.Bytes()
}

type staticAsset struct {
	raw         []byte
	compressed  func() []byte // nil when not worth compressing
	contentType string
}

type assetType struct {
	contentType  string
	compressible bool
}

var assetTypesByExtension = map[string]assetType{
	".js":    {"application/javascript; charset=utf-8", true},
	".mjs":   {"application/javascript; charset=utf-8", true},
	".css":   {"text/css; charset=utf-8", true},
	".json":  {"application/json; charset=utf-8", true},
	".map":   {"application/json; charset=utf-8", true},
	".svg":   {"image/svg+xml", true},
	".wasm":  {"application/wasm", true},
	".html":  {"text/html; charset=utf-8", true},
	".txt":   {"text/plain; charset=utf-8", true},
	".png":   {"image/png", false},
	".jpg":   {"image/jpeg", false},
	".jpeg":  {"image/jpeg", false},
	".gif":   {"image/gif", false},
	".webp":  {"image/webp", false},
	".ico":   {"image/x-icon", false},
	".woff":  {"font/woff", false},
	".woff2": {"font/woff2", false},
	".ttf":   {"font/ttf", false},
	".otf":   {"font/otf", false},
}

func assetTypeFor(name string) assetType {
	if t, ok := assetTypesByExtension[strings.ToLower(path.Ext(name))]; ok {
		return t
	}
	return assetType{contentType: "application/octet-stream"}
}

// ServeStaticAssets serves hashed Vite chunks (lazy hljs chunk, rolldown
// runtime, any emitted CSS/fonts/wasm) from the embed FS with a Content-Type
// matching the file extension. A compressible asset is gzipped once, on its first
// request: doing all of them here would hold up every start.
func ServeStaticAssets(dfs fs.FS) http.HandlerFunc {
	cache := make(map[string]staticAsset)
	entries, _ := fs.ReadDir(dfs, "assets")
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		raw, err := fs.ReadFile(dfs, "assets/"+e.Name())
		if err != nil {
			continue
		}
		kind := assetTypeFor(e.Name())
		asset := staticAsset{raw: raw, contentType: kind.contentType}
		if kind.compressible {
			asset.compressed = sync.OnceValue(func() []byte { return gzipJS(string(raw)) })
		}
		cache[e.Name()] = asset
	}

	return func(w http.ResponseWriter, r *http.Request) {
		name := r.URL.Path[len("/static/assets/"):]
		if name == "" || strings.Contains(name, "/") || strings.Contains(name, "..") {
			http.NotFound(w, r)
			return
		}
		asset, ok := cache[name]
		if !ok {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", asset.contentType)
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		if asset.compressed == nil {
			_, _ = w.Write(asset.raw)
			return
		}
		w.Header().Set("Vary", "Accept-Encoding")
		if acceptsGzip(r.Header.Get("Accept-Encoding")) {
			w.Header().Set("Content-Encoding", "gzip")
			_, _ = w.Write(asset.compressed())
		} else {
			_, _ = w.Write(asset.raw)
		}
	}
}

// acceptsGzip reports whether an Accept-Encoding header allows gzip: gzip
// listed with q>0, or "*" with q>0 when gzip is not listed explicitly.
func acceptsGzip(acceptEncoding string) bool {
	gzipQ, wildcardQ := -1.0, -1.0
	for _, token := range strings.Split(acceptEncoding, ",") {
		coding, params, _ := strings.Cut(token, ";")
		q := 1.0
		for _, param := range strings.Split(params, ";") {
			key, value, ok := strings.Cut(strings.TrimSpace(param), "=")
			if !ok || !strings.EqualFold(strings.TrimSpace(key), "q") {
				continue
			}
			parsed, err := strconv.ParseFloat(strings.TrimSpace(value), 64)
			if err != nil {
				parsed = 0
			}
			q = parsed
		}
		switch strings.ToLower(strings.TrimSpace(coding)) {
		case "gzip", "x-gzip":
			gzipQ = q
		case "*":
			wildcardQ = q
		}
	}
	if gzipQ >= 0 {
		return gzipQ > 0
	}
	return wildcardQ > 0
}

func ServeJS(js string, immutable bool) http.HandlerFunc {
	raw := []byte(js)
	compressed := sync.OnceValue(func() []byte { return gzipJS(js) })
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/javascript; charset=utf-8")
		if immutable {
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		} else {
			w.Header().Set("Cache-Control", "no-cache")
		}
		w.Header().Set("Vary", "Accept-Encoding")
		if acceptsGzip(r.Header.Get("Accept-Encoding")) {
			w.Header().Set("Content-Encoding", "gzip")
			_, _ = w.Write(compressed())
		} else {
			_, _ = w.Write(raw)
		}
	}
}
