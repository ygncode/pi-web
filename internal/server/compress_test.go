package server

import (
	"bufio"
	"bytes"
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestCompressResponses(t *testing.T) {
	largeJSON := `{"items":"` + strings.Repeat("abcdefgh", 1000) + `"}`
	largeHTML := "<!doctype html><html><body>" + strings.Repeat("<p>hello</p>", 500) + "</body></html>"
	largeText := strings.Repeat("plain text ", 500)
	pregzipped := gzipBytes(t, largeJSON)

	tests := []struct {
		name           string
		method         string
		acceptEncoding string
		handler        http.HandlerFunc
		wantGzip       bool
		wantStatus     int
		wantBody       string
	}{
		{
			name:           "json gzipped when accepted",
			acceptEncoding: "gzip, deflate, br",
			handler:        writeTyped("application/json", largeJSON),
			wantGzip:       true,
			wantBody:       largeJSON,
		},
		{
			name:           "html gzipped when accepted",
			acceptEncoding: "gzip",
			handler:        writeTyped("text/html; charset=utf-8", largeHTML),
			wantGzip:       true,
			wantBody:       largeHTML,
		},
		{
			name:           "sniffed html gzipped",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				_, _ = io.WriteString(w, largeHTML)
			},
			wantGzip: true,
			wantBody: largeHTML,
		},
		{
			name:           "many small writes gzipped",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				w.Header().Set("Content-Type", "text/plain")
				for i := 0; i < 500; i++ {
					_, _ = io.WriteString(w, "plain text ")
				}
			},
			wantGzip: true,
			wantBody: largeText,
		},
		{
			name:           "error status gzipped",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusNotFound)
				_, _ = io.WriteString(w, largeJSON)
			},
			wantGzip:   true,
			wantStatus: http.StatusNotFound,
			wantBody:   largeJSON,
		},
		{
			name:     "not compressed without accept-encoding",
			handler:  writeTyped("application/json", largeJSON),
			wantBody: largeJSON,
		},
		{
			name:           "not compressed when gzip refused",
			acceptEncoding: "gzip;q=0, br",
			handler:        writeTyped("application/json", largeJSON),
			wantBody:       largeJSON,
		},
		{
			name:           "small body left alone",
			acceptEncoding: "gzip",
			handler:        writeTyped("application/json", `{"ok":true}`),
			wantBody:       `{"ok":true}`,
		},
		{
			name:           "small content-length left alone",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				w.Header().Set("Content-Type", "application/json")
				w.Header().Set("Content-Length", "11")
				_, _ = io.WriteString(w, `{"ok":true}`)
			},
			wantBody: `{"ok":true}`,
		},
		{
			name:           "head request left alone",
			method:         http.MethodHead,
			acceptEncoding: "gzip",
			handler:        writeTyped("application/json", largeJSON),
			wantBody:       largeJSON, // the recorder keeps HEAD bodies; net/http drops them
		},
		{
			name:           "already encoded passes through",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				w.Header().Set("Content-Type", "application/javascript")
				w.Header().Set("Content-Encoding", "gzip")
				_, _ = w.Write(pregzipped)
			},
			wantGzip: true, // exactly one layer: the handler's own
			wantBody: largeJSON,
		},
		{
			name:           "image left alone",
			acceptEncoding: "gzip",
			handler:        writeTyped("image/png", strings.Repeat("x", 4096)),
			wantBody:       strings.Repeat("x", 4096),
		},
		{
			name:           "audio left alone",
			acceptEncoding: "gzip",
			handler:        writeTyped("audio/mpeg", strings.Repeat("x", 4096)),
			wantBody:       strings.Repeat("x", 4096),
		},
		{
			name:           "not modified left alone",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusNotModified)
			},
			wantStatus: http.StatusNotModified,
		},
		{
			name:           "no content left alone",
			acceptEncoding: "gzip",
			handler: func(w http.ResponseWriter, r *http.Request) {
				w.WriteHeader(http.StatusNoContent)
			},
			wantStatus: http.StatusNoContent,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			method := tt.method
			if method == "" {
				method = http.MethodGet
			}
			req := httptest.NewRequest(method, "/x", nil)
			if tt.acceptEncoding != "" {
				req.Header.Set("Accept-Encoding", tt.acceptEncoding)
			}
			rec := httptest.NewRecorder()
			CompressResponses(tt.handler).ServeHTTP(rec, req)

			wantStatus := tt.wantStatus
			if wantStatus == 0 {
				wantStatus = http.StatusOK
			}
			if rec.Code != wantStatus {
				t.Fatalf("status = %d, want %d", rec.Code, wantStatus)
			}
			gotGzip := rec.Header().Get("Content-Encoding") == "gzip"
			if gotGzip != tt.wantGzip {
				t.Fatalf("Content-Encoding = %q, wantGzip %v", rec.Header().Get("Content-Encoding"), tt.wantGzip)
			}
			body := rec.Body.Bytes()
			if gotGzip {
				body = gunzipBytes(t, body)
			}
			if string(body) != tt.wantBody {
				t.Fatalf("body mismatch: got %d bytes, want %d", len(body), len(tt.wantBody))
			}
			compressedHere := gotGzip && !strings.Contains(tt.name, "already encoded")
			if compressedHere {
				if rec.Header().Get("Vary") != "Accept-Encoding" {
					t.Errorf("Vary = %q, want Accept-Encoding", rec.Header().Get("Vary"))
				}
				if rec.Header().Get("Content-Length") != "" {
					t.Errorf("Content-Length = %q, want none", rec.Header().Get("Content-Length"))
				}
			} else if !gotGzip && rec.Header().Get("Vary") != "" {
				t.Errorf("Vary = %q, want none on uncompressed response", rec.Header().Get("Vary"))
			}
		})
	}
}

func TestCompressResponsesStreamsSSE(t *testing.T) {
	release := make(chan struct{})
	srv := httptest.NewServer(CompressResponses(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		flusher, ok := w.(http.Flusher)
		if !ok {
			t.Error("wrapped writer does not implement http.Flusher")
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		w.WriteHeader(http.StatusOK)
		_, _ = io.WriteString(w, "data: first\n\n")
		flusher.Flush()
		<-release
		_, _ = io.WriteString(w, "data: second\n\n")
		flusher.Flush()
	})))
	defer srv.Close()
	defer close(release)

	req, _ := http.NewRequest(http.MethodGet, srv.URL, nil)
	req.Header.Set("Accept-Encoding", "gzip")
	// A custom transport keeps Go from transparently decoding gzip, so the
	// header we check is the one the server actually sent.
	client := &http.Client{Transport: &http.Transport{DisableCompression: true}, Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if enc := resp.Header.Get("Content-Encoding"); enc != "" {
		t.Fatalf("SSE Content-Encoding = %q, want none", enc)
	}

	lineCh := make(chan string, 1)
	go func() {
		line, _ := bufio.NewReader(resp.Body).ReadString('\n')
		lineCh <- line
	}()
	select {
	case line := <-lineCh:
		if line != "data: first\n" {
			t.Fatalf("first line = %q", line)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("first SSE event did not arrive before the handler returned")
	}
}

func TestCompressResponsesFlushedSmallJSON(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/api/restart", nil)
	req.Header.Set("Accept-Encoding", "gzip")
	rec := httptest.NewRecorder()
	CompressResponses(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 0, map[string]any{"status": "restarting"})
		w.(http.Flusher).Flush()
	})).ServeHTTP(rec, req)
	if !rec.Flushed {
		t.Fatal("Flush did not reach the underlying writer")
	}
	if rec.Header().Get("Content-Encoding") != "" {
		t.Fatal("small flushed JSON should not be compressed")
	}
	if !strings.Contains(rec.Body.String(), "restarting") {
		t.Fatalf("body = %q", rec.Body.String())
	}
}

func writeTyped(contentType, body string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", contentType)
		_, _ = io.WriteString(w, body)
	}
}

func gzipBytes(t *testing.T, s string) []byte {
	t.Helper()
	var buf bytes.Buffer
	gz := gzip.NewWriter(&buf)
	if _, err := io.WriteString(gz, s); err != nil {
		t.Fatal(err)
	}
	if err := gz.Close(); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

func gunzipBytes(t *testing.T, b []byte) []byte {
	t.Helper()
	gz, err := gzip.NewReader(bytes.NewReader(b))
	if err != nil {
		t.Fatal(err)
	}
	out, err := io.ReadAll(gz)
	if err != nil {
		t.Fatal(err)
	}
	return out
}
