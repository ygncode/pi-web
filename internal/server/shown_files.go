package server

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"path"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"

	"pi-web/internal/files"
)

const (
	maxShownFiles = 60
	// One answer has at most this much of a file, so that a paused video keeps no
	// connection busy. The browser asks for the next piece.
	maxRangeBytes = 8 << 20
	maxPageBytes  = 32 << 20
)

// handleShownFileInfo says what the files are that a session names (?path=, repeated).
func (s *Server) handleShownFileInfo(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	cwd, ok := s.shownFilesFolder(w, r)
	if !ok {
		return
	}
	names := r.URL.Query()["path"]
	if len(names) > maxShownFiles {
		writeJSONError(w, http.StatusBadRequest, "too many files")
		return
	}
	infos := make([]files.ShownInfo, 0, len(names))
	for _, name := range names {
		infos = append(infos, files.DescribeShown(cwd, name))
	}
	writeJSON(w, http.StatusOK, map[string]any{"files": infos})
}

// handleShownFile sends a picture, video or sound, or the text of an HTML, SVG or
// Markdown file (?path=). Nothing it sends can run in pi-web's origin.
func (s *Server) handleShownFile(w http.ResponseWriter, r *http.Request) {
	cwd, ok := s.shownFilesFolder(w, r)
	if !ok {
		return
	}
	shown, err := files.OpenShown(cwd, r.URL.Query().Get("path"))
	if writeShownFileError(w, err) {
		return
	}
	defer shown.File.Close()
	header := w.Header()
	header.Set("Content-Type", shown.MediaType)
	if shown.MediaType == "text/plain" {
		header.Set("Content-Type", "text/plain; charset=utf-8")
	}
	header.Set("Cache-Control", "private, no-cache")
	header.Set("Content-Security-Policy", "sandbox; default-src 'none'")
	header.Set("Cross-Origin-Resource-Policy", "same-origin")
	serveShown(w, r, shown.File, shown.Info)
}

// handlePageFile sends an HTML page (?page=) or what it loads from its folder (&file=).
// It names no type: only the frame's address, see page_preview.go, makes it a page.
func (s *Server) handlePageFile(w http.ResponseWriter, r *http.Request) {
	cwd, ok := s.shownFilesFolder(w, r)
	if !ok {
		return
	}
	params := r.URL.Query()
	rel := params.Get("file")
	file, info, err := files.OpenPageFile(cwd, params.Get("page"), rel)
	if writeShownFileError(w, err) {
		return
	}
	defer file.Close()
	header := w.Header()
	header.Set("Content-Type", "application/octet-stream")
	header.Set("Cache-Control", "no-store")
	header.Set("Content-Security-Policy", "sandbox; default-src 'none'")
	if rel != "" && !isPageName(rel) {
		serveShown(w, r, file, info)
		return
	}
	page, err := io.ReadAll(io.LimitReader(file, maxPageBytes+1))
	if err != nil || len(page) > maxPageBytes {
		writeJSONError(w, http.StatusRequestEntityTooLarge, "the page is too large to show")
		return
	}
	http.ServeContent(w, r, "", info.ModTime(), bytes.NewReader(fromPageFolder(page, rel)))
}

func isPageName(name string) bool {
	ext := strings.ToLower(path.Ext(name))
	return ext == ".html" || ext == ".htm"
}

var rootAddress = regexp.MustCompile(`(?i)(\s(?:src|href|poster|data)=["'])/([^/])`)

// fromPageFolder turns addresses such as /assets/app.js, which a built site has, into
// ones that start at the page's folder. That is the site's root here.
func fromPageFolder(page []byte, rel string) []byte {
	up := "./" + strings.Repeat("../", strings.Count(rel, "/"))
	return rootAddress.ReplaceAll(page, []byte("${1}"+up+"${2}"))
}

func (s *Server) shownFilesFolder(w http.ResponseWriter, r *http.Request) (string, bool) {
	w.Header().Set("X-Content-Type-Options", "nosniff")
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return "", false
	}
	_, cwd, err := s.resolveSessionCwd(r.URL.Query().Get("id"))
	return cwd, !resolveOrWriteError(w, err)
}

func writeShownFileError(w http.ResponseWriter, err error) bool {
	switch {
	case err == nil:
		return false
	case errors.Is(err, files.ErrNotShown):
		writeJSONError(w, http.StatusUnsupportedMediaType, "this kind of file is not shown")
	case errors.Is(err, files.ErrSensitive):
		writeJSONError(w, http.StatusForbidden, "files with sign-in data are not shown")
	case errors.Is(err, files.ErrTooLarge):
		writeJSONError(w, http.StatusRequestEntityTooLarge, "the file is too large to show")
	default:
		// Also a file outside the page's folder, whether it exists or not.
		writeJSONError(w, http.StatusNotFound, "file unavailable")
	}
	return true
}

func serveShown(w http.ResponseWriter, r *http.Request, file io.ReadSeeker, info fs.FileInfo) {
	w.Header().Set("ETag", fmt.Sprintf(`"%x-%x"`, info.ModTime().UnixNano(), info.Size()))
	r = r.Clone(r.Context())
	if limited := limitRange(r.Header.Get("Range"), info.Size()); limited != "" {
		r.Header.Set("Range", limited)
	} else {
		r.Header.Del("Range")
	}
	http.ServeContent(w, r, "", info.ModTime(), file)
}

var singleRange = regexp.MustCompile(`^bytes=(\d*)-(\d*)$`)

// limitRange shortens a range to maxRangeBytes. Several ranges at once count as none.
func limitRange(value string, size int64) string {
	match := singleRange.FindStringSubmatch(value)
	if match == nil || match[1] == "" && match[2] == "" {
		return ""
	}
	if match[1] == "" {
		length, err := strconv.ParseInt(match[2], 10, 64)
		if err != nil || length > maxRangeBytes {
			// The last bytes were asked for, so a shorter answer has to start later.
			length = maxRangeBytes
		}
		return fmt.Sprintf("bytes=-%d", length)
	}
	start, err := strconv.ParseInt(match[1], 10, 64)
	if err != nil || start >= size {
		return value
	}
	end, err := strconv.ParseInt(match[2], 10, 64)
	if err != nil || end-start >= maxRangeBytes {
		end = start + maxRangeBytes - 1
	}
	return fmt.Sprintf("bytes=%d-%d", start, end)
}

// pageTypes are the types of what an HTML page loads. Anything else is a download.
var pageTypes = map[string]string{
	".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
	".json": "application/json", ".map": "application/json", ".geojson": "application/json",
	".wasm": "application/wasm", ".xml": "application/xml", ".svg": "image/svg+xml", ".pdf": "application/pdf",
	".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".csv": "text/csv; charset=utf-8", ".tsv": "text/tab-separated-values; charset=utf-8", ".vtt": "text/vtt; charset=utf-8",
	".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
	".webmanifest": "application/manifest+json",
}

func pageType(name string) string {
	ext := strings.ToLower(filepath.Ext(name))
	if known := pageTypes[ext]; known != "" {
		return known
	}
	if known := files.MediaType(ext); known != "" {
		return known
	}
	return "application/octet-stream"
}
