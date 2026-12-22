package server

import (
	"compress/gzip"
	"io"
	"mime"
	"net/http"
	"strconv"
	"strings"
	"sync"
)

// minCompressSize is the smallest body worth gzipping; below it the gzip
// header and footer eat most of the saving.
const minCompressSize = 1024

var compressibleTypes = map[string]bool{
	"application/json":       true,
	"text/html":              true,
	"text/css":               true,
	"text/plain":             true,
	"application/javascript": true,
	"text/javascript":        true,
	"image/svg+xml":          true,
}

var gzipWriterPool = sync.Pool{
	New: func() any {
		gz, _ := gzip.NewWriterLevel(io.Discard, gzip.BestSpeed)
		return gz
	},
}

// CompressResponses gzips compressible responses for clients that accept
// gzip. Streams (text/event-stream), already-encoded bodies, range and
// non-text responses, HEAD requests, 204/304 and bodies under 1 KB pass
// through untouched, so http.Flusher streaming keeps working.
func CompressResponses(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodHead || r.Header.Get("Range") != "" ||
			!acceptsGzipEncoding(r.Header.Get("Accept-Encoding")) {
			next.ServeHTTP(w, r)
			return
		}
		cw := &compressWriter{ResponseWriter: w}
		defer cw.finish()
		next.ServeHTTP(cw, r)
	})
}

type compressMode int

const (
	modeUndecided compressMode = iota
	modePassthrough
	modeGzip
)

type compressWriter struct {
	http.ResponseWriter
	status      int
	wroteHeader bool
	mode        compressMode
	buf         []byte
	gz          *gzip.Writer
}

func (cw *compressWriter) WriteHeader(status int) {
	if cw.wroteHeader || cw.mode != modeUndecided {
		return
	}
	if status >= 100 && status < 200 {
		cw.ResponseWriter.WriteHeader(status)
		return
	}
	cw.wroteHeader = true
	cw.status = status
	if !cw.mayCompress() {
		cw.startPassthrough()
	}
}

func (cw *compressWriter) Write(p []byte) (int, error) {
	if !cw.wroteHeader {
		cw.WriteHeader(http.StatusOK)
	}
	switch cw.mode {
	case modePassthrough:
		return cw.ResponseWriter.Write(p)
	case modeGzip:
		return cw.gz.Write(p)
	}
	cw.buf = append(cw.buf, p...)
	if len(cw.buf) >= minCompressSize {
		if err := cw.decide(); err != nil {
			return 0, err
		}
	}
	return len(p), nil
}

// Flush sends whatever is buffered. An undecided response is too small to
// be worth compressing yet, so it is committed uncompressed.
func (cw *compressWriter) Flush() {
	if !cw.wroteHeader {
		cw.WriteHeader(http.StatusOK)
	}
	switch cw.mode {
	case modeUndecided:
		cw.startPassthrough()
	case modeGzip:
		_ = cw.gz.Flush()
	}
	if f, ok := cw.ResponseWriter.(http.Flusher); ok {
		f.Flush()
	}
}

// Unwrap lets http.ResponseController reach the underlying writer.
func (cw *compressWriter) Unwrap() http.ResponseWriter {
	return cw.ResponseWriter
}

// mayCompress applies the checks that only need the status and headers.
func (cw *compressWriter) mayCompress() bool {
	h := cw.Header()
	if cw.status == http.StatusNoContent || cw.status == http.StatusNotModified ||
		cw.status == http.StatusPartialContent {
		return false
	}
	if h.Get("Content-Encoding") != "" || h.Get("Content-Range") != "" {
		return false
	}
	if n, err := strconv.Atoi(h.Get("Content-Length")); err == nil && n < minCompressSize {
		return false
	}
	contentType := h.Get("Content-Type")
	return contentType == "" || isCompressibleType(contentType)
}

// decide picks gzip or passthrough once enough of the body is buffered (or
// the handler has finished), sniffing the type when none was set.
func (cw *compressWriter) decide() error {
	h := cw.Header()
	if h.Get("Content-Type") == "" {
		h.Set("Content-Type", http.DetectContentType(cw.buf))
	}
	if len(cw.buf) < minCompressSize || !isCompressibleType(h.Get("Content-Type")) {
		return cw.startPassthrough()
	}
	h.Del("Content-Length")
	h.Set("Content-Encoding", "gzip")
	h.Add("Vary", "Accept-Encoding")
	cw.ResponseWriter.WriteHeader(cw.status)
	cw.mode = modeGzip
	cw.gz = gzipWriterPool.Get().(*gzip.Writer)
	cw.gz.Reset(cw.ResponseWriter)
	buffered := cw.buf
	cw.buf = nil
	_, err := cw.gz.Write(buffered)
	return err
}

func (cw *compressWriter) startPassthrough() error {
	cw.mode = modePassthrough
	cw.ResponseWriter.WriteHeader(cw.status)
	if len(cw.buf) == 0 {
		return nil
	}
	buffered := cw.buf
	cw.buf = nil
	_, err := cw.ResponseWriter.Write(buffered)
	return err
}

func (cw *compressWriter) finish() {
	switch cw.mode {
	case modeUndecided:
		if !cw.wroteHeader {
			// The handler wrote nothing; let net/http send its default 200.
			return
		}
		_ = cw.decide()
	case modeGzip:
		_ = cw.gz.Close()
		cw.gz.Reset(io.Discard)
		gzipWriterPool.Put(cw.gz)
		cw.gz = nil
	}
}

func isCompressibleType(contentType string) bool {
	mediaType, _, err := mime.ParseMediaType(contentType)
	return err == nil && compressibleTypes[mediaType]
}

// acceptsGzipEncoding reports whether an Accept-Encoding header allows gzip:
// gzip listed with q>0, or "*" with q>0 when gzip is not listed explicitly.
func acceptsGzipEncoding(acceptEncoding string) bool {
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
