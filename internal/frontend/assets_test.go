package frontend

import (
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"testing/fstest"
)

func TestLoadFrontendScriptsSingleEntrypoint(t *testing.T) {
	fsys := fstest.MapFS{
		".vite/manifest.json": &fstest.MapFile{
			Data: []byte(`{"src/main.js":{"file":"assets/app-abc123.js"}}`),
		},
		"assets/app-abc123.js": &fstest.MapFile{Data: []byte("console.log('hello')")},
	}
	scripts, err := loadFrontendScripts(fsys, appEntry)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(scripts) != 1 {
		t.Fatalf("len(scripts) = %d, want 1", len(scripts))
	}
	if scripts[0].Path != "/static/assets/app-abc123.js" {
		t.Errorf("path = %q, want %q", scripts[0].Path, "/static/assets/app-abc123.js")
	}
	if scripts[0].JS != "console.log('hello')" {
		t.Errorf("js = %q, want %q", scripts[0].JS, "console.log('hello')")
	}
}

func TestLoadFrontendScriptsLoadsMultipleEntrypoints(t *testing.T) {
	fsys := fstest.MapFS{
		".vite/manifest.json": &fstest.MapFile{
			Data: []byte(`{"src/main.js":{"file":"assets/app-000111.js"},"src/other.js":{"file":"assets/other-222333.js"}}`),
		},
		"assets/app-000111.js":   &fstest.MapFile{Data: []byte("app")},
		"assets/other-222333.js": &fstest.MapFile{Data: []byte("other")},
	}
	scripts, err := loadFrontendScripts(fsys, appEntry, "src/other.js")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(scripts) != 2 {
		t.Fatalf("len(scripts) = %d, want 2", len(scripts))
	}
	checks := []struct {
		path string
		js   string
	}{
		{"/static/assets/app-000111.js", "app"},
		{"/static/assets/other-222333.js", "other"},
	}
	for i, check := range checks {
		if scripts[i].Path != check.path || scripts[i].JS != check.js {
			t.Fatalf("scripts[%d] = (%q, %q), want (%q, %q)", i, scripts[i].Path, scripts[i].JS, check.path, check.js)
		}
	}
}

func TestLoadFrontendScriptsMissingManifest(t *testing.T) {
	if _, err := loadFrontendScripts(fstest.MapFS{}, appEntry); err == nil {
		t.Fatal("expected error for missing manifest")
	}
}

func TestLoadFrontendScriptsEmptyFile(t *testing.T) {
	fsys := fstest.MapFS{
		".vite/manifest.json": &fstest.MapFile{
			Data: []byte(`{"src/main.js":{"file":""}}`),
		},
	}
	if _, err := loadFrontendScripts(fsys, appEntry); err == nil {
		t.Fatal("expected error for empty file")
	}
}

func TestLoadFrontendScriptsAbsolutePath(t *testing.T) {
	fsys := fstest.MapFS{
		".vite/manifest.json": &fstest.MapFile{
			Data: []byte(`{"src/main.js":{"file":"/etc/passwd"}}`),
		},
	}
	if _, err := loadFrontendScripts(fsys, appEntry); err == nil {
		t.Fatal("expected error for absolute path")
	}
}

func TestLoadFrontendScriptsPathTraversal(t *testing.T) {
	fsys := fstest.MapFS{
		".vite/manifest.json": &fstest.MapFile{
			Data: []byte(`{"src/main.js":{"file":"../etc/passwd"}}`),
		},
	}
	if _, err := loadFrontendScripts(fsys, appEntry); err == nil {
		t.Fatal("expected error for path traversal")
	}
}

func TestServeStaticAssetsContentType(t *testing.T) {
	fsys := fstest.MapFS{
		"assets/app-abc.js":     &fstest.MapFile{Data: []byte("console.log(1)")},
		"assets/app-abc.css":    &fstest.MapFile{Data: []byte("body{color:red}")},
		"assets/font-abc.woff2": &fstest.MapFile{Data: []byte("wOF2")},
		"assets/blob-abc.xyz":   &fstest.MapFile{Data: []byte("data")},
	}
	handler := ServeStaticAssets(fsys)
	tests := []struct {
		name         string
		file         string
		contentType  string
		wantEncoding string
	}{
		{"js", "app-abc.js", "application/javascript; charset=utf-8", "gzip"},
		{"css", "app-abc.css", "text/css; charset=utf-8", "gzip"},
		{"font is not gzipped", "font-abc.woff2", "font/woff2", ""},
		{"unknown", "blob-abc.xyz", "application/octet-stream", ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/static/assets/"+tt.file, nil)
			req.Header.Set("Accept-Encoding", "gzip")
			rec := httptest.NewRecorder()
			handler(rec, req)
			if rec.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200", rec.Code)
			}
			if got := rec.Header().Get("Content-Type"); got != tt.contentType {
				t.Errorf("Content-Type = %q, want %q", got, tt.contentType)
			}
			if got := rec.Header().Get("Content-Encoding"); got != tt.wantEncoding {
				t.Errorf("Content-Encoding = %q, want %q", got, tt.wantEncoding)
			}
		})
	}
}

func TestAcceptsGzip(t *testing.T) {
	tests := []struct {
		header string
		want   bool
	}{
		{"", false},
		{"identity", false},
		{"gzip", true},
		{"GZIP", true},
		{"gzip;q=0", false},
		{"gzip; q=0.0", false},
		{"gzip;q=0.001", true},
		{"*", true},
		{"*;q=0", false},
		{"*, gzip;q=0", false},
		{"br, gzip;q=0.5", true},
		{"br, deflate", false},
		{"deflate, x-gzip", true},
		{"gzip;q=bogus", false},
	}
	for _, tt := range tests {
		t.Run(tt.header, func(t *testing.T) {
			if got := acceptsGzip(tt.header); got != tt.want {
				t.Errorf("acceptsGzip(%q) = %v, want %v", tt.header, got, tt.want)
			}
		})
	}
}

func TestCompressibleResponsesNegotiateEncoding(t *testing.T) {
	const content = "console.log('negotiated')"
	handlers := map[string]http.HandlerFunc{
		"ServeStaticAssets": ServeStaticAssets(fstest.MapFS{"assets/app-abc.js": &fstest.MapFile{Data: []byte(content)}}),
		"ServeJS":           ServeJS(content, true),
	}
	tests := []struct {
		name           string
		acceptEncoding string
		wantGzip       bool
	}{
		{"identity without header", "", false},
		{"gzip", "gzip", true},
		{"gzip rejected", "gzip;q=0", false},
		{"wildcard", "*", true},
		{"gzip with lower q", "br, gzip;q=0.5", true},
	}
	for handlerName, handler := range handlers {
		for _, tt := range tests {
			t.Run(handlerName+"/"+tt.name, func(t *testing.T) {
				req := httptest.NewRequest(http.MethodGet, "/static/assets/app-abc.js", nil)
				if tt.acceptEncoding != "" {
					req.Header.Set("Accept-Encoding", tt.acceptEncoding)
				}
				rec := httptest.NewRecorder()
				handler(rec, req)
				if got := rec.Header().Get("Vary"); got != "Accept-Encoding" {
					t.Errorf("Vary = %q, want Accept-Encoding", got)
				}
				body := rec.Body.Bytes()
				if tt.wantGzip {
					if got := rec.Header().Get("Content-Encoding"); got != "gzip" {
						t.Fatalf("Content-Encoding = %q, want gzip", got)
					}
					reader, err := gzip.NewReader(rec.Body)
					if err != nil {
						t.Fatalf("gzip.NewReader: %v", err)
					}
					if body, err = io.ReadAll(reader); err != nil {
						t.Fatalf("decompress: %v", err)
					}
				} else if got := rec.Header().Get("Content-Encoding"); got != "" {
					t.Fatalf("Content-Encoding = %q, want identity", got)
				}
				if string(body) != content {
					t.Errorf("body = %q, want %q", body, content)
				}
			})
		}
	}
}

func TestServeStaticAssetsIncompressibleOmitsVary(t *testing.T) {
	handler := ServeStaticAssets(fstest.MapFS{"assets/font-abc.woff2": &fstest.MapFile{Data: []byte("wOF2")}})
	req := httptest.NewRequest(http.MethodGet, "/static/assets/font-abc.woff2", nil)
	req.Header.Set("Accept-Encoding", "gzip")
	rec := httptest.NewRecorder()
	handler(rec, req)
	if got := rec.Header().Get("Vary"); got != "" {
		t.Errorf("Vary = %q, want empty for incompressible asset", got)
	}
}

func TestConcurrentFirstRequestsGetTheWholeAsset(t *testing.T) {
	content := strings.Repeat("console.log('concurrent');", 10_000)
	handlers := map[string]http.HandlerFunc{
		"ServeStaticAssets": ServeStaticAssets(fstest.MapFS{"assets/app-abc.js": &fstest.MapFile{Data: []byte(content)}}),
		"ServeJS":           ServeJS(content, true),
	}
	for name, handler := range handlers {
		t.Run(name, func(t *testing.T) {
			start := make(chan struct{})
			var requests sync.WaitGroup
			for range 20 {
				requests.Go(func() {
					req := httptest.NewRequest(http.MethodGet, "/static/assets/app-abc.js", nil)
					req.Header.Set("Accept-Encoding", "gzip")
					rec := httptest.NewRecorder()
					<-start
					handler(rec, req)
					reader, err := gzip.NewReader(rec.Body)
					if err != nil {
						t.Errorf("gzip.NewReader: %v", err)
						return
					}
					if body, err := io.ReadAll(reader); err != nil || string(body) != content {
						t.Errorf("got %d bytes, %v; want %d", len(body), err, len(content))
					}
				})
			}
			close(start)
			requests.Wait()
		})
	}
}
