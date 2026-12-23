package server

import (
	"bytes"
	"compress/gzip"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/sessions"
)

type sinceResponse struct {
	Entries []map[string]any `json:"entries"`
	Outline []map[string]any `json:"outline"`
	Total   int              `json:"total"`
	From    int              `json:"from"`
	Hash    string           `json:"hash"`
	Reset   bool             `json:"reset"`
	Name    string           `json:"name"`
}

func getSessionSince(t *testing.T, s *Server, query string) (int, sinceResponse, []byte) {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, "/api/session?"+query, nil)
	w := httptest.NewRecorder()
	s.handleApiSession(w, req)
	var resp sinceResponse
	if w.Code == http.StatusOK {
		if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
			t.Fatalf("decode %q: %v", query, err)
		}
	}
	return w.Code, resp, w.Body.Bytes()
}

// bumpModTime moves the file's modtime forward so the session cache, which
// keys on modtime, can't serve a stale parse within the same clock tick.
func bumpModTime(t *testing.T, path string) {
	t.Helper()
	info, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	next := info.ModTime().Add(time.Second)
	if err := os.Chtimes(path, next, next); err != nil {
		t.Fatal(err)
	}
}

func appendLine(t *testing.T, path, line string) {
	t.Helper()
	f, err := os.OpenFile(path, os.O_WRONLY|os.O_APPEND, 0)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := f.WriteString(line + "\n"); err != nil {
		t.Fatal(err)
	}
	f.Close()
	bumpModTime(t, path)
}

func messageLine(id, text string) string {
	return fmt.Sprintf(`{"type":"message","id":%q,"parentId":null,"timestamp":"2026-05-06T00:00:00.000Z","message":{"role":"assistant","content":[{"type":"text","text":%q}]}}`, id, text)
}

// fullHash is the fingerprint a page holds after a full or windowed load.
func fullHash(t *testing.T, s *Server) (int, string) {
	t.Helper()
	code, resp, body := getSessionSince(t, s, "id=s.jsonl")
	if code != http.StatusOK || resp.Hash == "" {
		t.Fatalf("full load: status %d hash %q body %s", code, resp.Hash, body)
	}
	return resp.Total, resp.Hash
}

func TestHandleApiSession_Since(t *testing.T) {
	root := t.TempDir()
	const messages = 10
	writeSessionWithNMessages(t, root, "proj", "s.jsonl", messages)
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}
	total, hash := fullHash(t, s)
	if total != messages+1 {
		t.Fatalf("total = %d", total)
	}

	// Fingerprints of shorter prefixes, as a page that loaded earlier holds.
	prefix := func(n int) string {
		r, err := s.cache.Resolve(root, "s.jsonl")
		if err != nil {
			t.Fatal(err)
		}
		return r.Session.PrefixHash(n)
	}

	tests := []struct {
		name        string
		query       string
		wantStatus  int
		wantReset   bool
		wantFrom    int
		wantIDs     []string
		wantOutline bool
	}{
		{name: "at end: empty window", query: fmt.Sprintf("since=%d&hash=%s", total, hash), wantStatus: 200, wantFrom: total, wantIDs: []string{}},
		{name: "two behind", query: fmt.Sprintf("since=%d&hash=%s", total-2, prefix(total-2)), wantStatus: 200, wantFrom: total - 2, wantIDs: []string{"id000008", "id000009"}},
		{name: "from zero with empty-prefix hash", query: "since=0&hash=" + prefix(0), wantStatus: 200, wantFrom: 0, wantIDs: nil},
		{name: "outline requested", query: fmt.Sprintf("since=%d&hash=%s&outline=1", total-1, prefix(total-1)), wantStatus: 200, wantFrom: total - 1, wantIDs: []string{"id000009"}, wantOutline: true},
		{name: "hash for a different length", query: fmt.Sprintf("since=%d&hash=%s", total-1, hash), wantStatus: 200, wantReset: true},
		{name: "wrong hash", query: fmt.Sprintf("since=%d&hash=deadbeef", total), wantStatus: 200, wantReset: true},
		{name: "missing hash", query: fmt.Sprintf("since=%d", total), wantStatus: 200, wantReset: true},
		{name: "empty hash", query: fmt.Sprintf("since=%d&hash=", total), wantStatus: 200, wantReset: true},
		{name: "beyond total", query: fmt.Sprintf("since=%d&hash=%s", total+1, hash), wantStatus: 200, wantReset: true},
		{name: "far beyond total", query: "since=999999&hash=" + hash, wantStatus: 200, wantReset: true},
		{name: "negative", query: "since=-1&hash=" + hash, wantStatus: 400},
		{name: "not a number", query: "since=abc&hash=" + hash, wantStatus: 400},
		{name: "overflow", query: "since=99999999999999999999999&hash=" + hash, wantStatus: 400},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			code, resp, body := getSessionSince(t, s, "id=s.jsonl&"+tt.query)
			if code != tt.wantStatus {
				t.Fatalf("status = %d, want %d, body %s", code, tt.wantStatus, body)
			}
			if code != http.StatusOK {
				return
			}
			if resp.Reset != tt.wantReset {
				t.Fatalf("reset = %v, want %v (body %s)", resp.Reset, tt.wantReset, body)
			}
			if resp.Total != total {
				t.Errorf("total = %d, want %d", resp.Total, total)
			}
			if tt.wantReset {
				if len(resp.Entries) != 0 {
					t.Errorf("reset reply carried %d entries", len(resp.Entries))
				}
				return
			}
			if resp.From != tt.wantFrom {
				t.Errorf("from = %d, want %d", resp.From, tt.wantFrom)
			}
			if resp.Hash != hash {
				t.Errorf("hash = %q, want the full-file hash %q", resp.Hash, hash)
			}
			if resp.From+len(resp.Entries) != resp.Total {
				t.Errorf("window [%d,%d) does not reach total %d", resp.From, resp.From+len(resp.Entries), resp.Total)
			}
			if tt.wantIDs != nil {
				got := []string{}
				for _, e := range resp.Entries {
					id, _ := e["id"].(string)
					got = append(got, id)
				}
				if strings.Join(got, ",") != strings.Join(tt.wantIDs, ",") {
					t.Errorf("ids = %v, want %v", got, tt.wantIDs)
				}
			}
			if tt.wantOutline {
				if len(resp.Outline) != len(resp.Entries) {
					t.Fatalf("outline = %d stubs, want %d", len(resp.Outline), len(resp.Entries))
				}
				for i, stub := range resp.Outline {
					if stub["stub"] != true || stub["id"] != resp.Entries[i]["id"] {
						t.Errorf("outline[%d] = %v", i, stub)
					}
				}
			} else if resp.Outline != nil {
				t.Errorf("outline sent without outline=1")
			}
		})
	}
}

// The fingerprint must follow the file: an append keeps old prefixes valid,
// anything that changes an earlier line invalidates them.
func TestHandleApiSession_SinceTracksFileChanges(t *testing.T) {
	tests := []struct {
		name      string
		mutate    func(t *testing.T, path string)
		wantReset bool
		wantIDs   []string
	}{
		{
			name:    "append one",
			mutate:  func(t *testing.T, path string) { appendLine(t, path, messageLine("new1", "hello")) },
			wantIDs: []string{"new1"},
		},
		{
			name: "append many",
			mutate: func(t *testing.T, path string) {
				appendLine(t, path, messageLine("new1", "a"))
				appendLine(t, path, messageLine("new2", "b"))
				appendLine(t, path, `{"type":"session_info","timestamp":"2026-05-06T00:00:00Z","name":"Renamed"}`)
			},
			wantIDs: []string{"new1", "new2", ""},
		},
		{
			name: "truncate",
			mutate: func(t *testing.T, path string) {
				data, _ := os.ReadFile(path)
				lines := strings.SplitAfter(string(data), "\n")
				os.WriteFile(path, []byte(strings.Join(lines[:len(lines)-3], "")), 0644)
				bumpModTime(t, path)
			},
			wantReset: true,
		},
		{
			name: "rewrite an earlier line, same length",
			mutate: func(t *testing.T, path string) {
				data, _ := os.ReadFile(path)
				os.WriteFile(path, bytes.Replace(data, []byte(`"content":"m3"`), []byte(`"content":"X3"`), 1), 0644)
				bumpModTime(t, path)
			},
			wantReset: true,
		},
		{
			name: "replace with a different session of equal size",
			mutate: func(t *testing.T, path string) {
				root := filepath.Dir(filepath.Dir(path))
				os.Remove(path)
				writeSessionWithNMessages(t, root, "proj", "s.jsonl", 10)
				data, _ := os.ReadFile(path)
				os.WriteFile(path, bytes.Replace(data, []byte(`"id":"sid"`), []byte(`"id":"other"`), 1), 0644)
				bumpModTime(t, path)
			},
			wantReset: true,
		},
		{
			name: "rewrite then append (compaction-style rewrite)",
			mutate: func(t *testing.T, path string) {
				data, _ := os.ReadFile(path)
				lines := strings.SplitAfter(string(data), "\n")
				// Drop an early line and append, keeping the total the same plus one.
				out := strings.Join(append(lines[:2], lines[3:]...), "")
				os.WriteFile(path, []byte(out+messageLine("c1", "x")+"\n"+messageLine("c2", "y")+"\n"), 0644)
				bumpModTime(t, path)
			},
			wantReset: true,
		},
		{
			name: "blank and malformed lines appended are skipped, not counted",
			mutate: func(t *testing.T, path string) {
				appendLine(t, path, "")
				appendLine(t, path, "{not json")
				appendLine(t, path, messageLine("ok", "z"))
			},
			wantIDs: []string{"ok"},
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			root := t.TempDir()
			path := writeSessionWithNMessages(t, root, "proj", "s.jsonl", 10)
			s := &Server{sessionsDir: root, cache: sessions.NewCache()}
			total, hash := fullHash(t, s)
			tt.mutate(t, path)

			code, resp, body := getSessionSince(t, s, fmt.Sprintf("id=s.jsonl&since=%d&hash=%s", total, url.QueryEscape(hash)))
			if code != http.StatusOK {
				t.Fatalf("status %d body %s", code, body)
			}
			if resp.Reset != tt.wantReset {
				t.Fatalf("reset = %v, want %v (body %s)", resp.Reset, tt.wantReset, body)
			}
			if tt.wantReset {
				return
			}
			got := []string{}
			for _, e := range resp.Entries {
				id, _ := e["id"].(string)
				got = append(got, id)
			}
			if strings.Join(got, ",") != strings.Join(tt.wantIDs, ",") {
				t.Errorf("ids = %v, want %v", got, tt.wantIDs)
			}
			// The incremental reply must equal the tail of a fresh full load.
			_, full, _ := getSessionSince(t, s, "id=s.jsonl")
			if resp.Hash != full.Hash || resp.Total != full.Total {
				t.Errorf("hash/total = %s/%d, full load says %s/%d", resp.Hash, resp.Total, full.Hash, full.Total)
			}
			wantTail, _ := json.Marshal(full.Entries[total:])
			gotTail, _ := json.Marshal(resp.Entries)
			if !bytes.Equal(wantTail, gotTail) {
				t.Errorf("window differs from full load's tail:\n got %s\nwant %s", gotTail, wantTail)
			}
			if tt.name == "append many" && resp.Name != "Renamed" {
				t.Errorf("name = %q, want the appended session_info name", resp.Name)
			}
		})
	}
}

// Every load shape hands the page the same fingerprint for the same file, so
// whichever one the page started from, its first incremental fetch works.
func TestHandleApiSession_HashConsistentAcrossLoadShapes(t *testing.T) {
	root := t.TempDir()
	writeSessionWithNMessages(t, root, "proj", "s.jsonl", 30)
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}
	_, want := fullHash(t, s)
	for _, query := range []string{"id=s.jsonl&paginate=1", "id=s.jsonl&from=5&count=3", "id=s.jsonl&from=31&count=0"} {
		_, resp, _ := getSessionSince(t, s, query)
		if resp.Hash != want {
			t.Errorf("%s: hash = %q, want %q", query, resp.Hash, want)
		}
	}
	boot := s.sessionBootstrap("s.jsonl")
	if boot == "" {
		t.Fatal("no bootstrap")
	}
}

// Live updates travel gzipped through CompressResponses: the decoded body must
// be the same reply, and a one-entry window must stay small on the wire.
func TestHandleApiSession_SinceThroughGzip(t *testing.T) {
	root := t.TempDir()
	path := writeSessionWithNMessages(t, root, "proj", "s.jsonl", 2000)
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}
	total, hash := fullHash(t, s)
	appendLine(t, path, messageLine("tail", strings.Repeat("payload ", 400)))

	handler := CompressResponses(http.HandlerFunc(s.handleApiSession))
	fetch := func(query string) (*httptest.ResponseRecorder, []byte) {
		req := httptest.NewRequest(http.MethodGet, "/api/session?"+query, nil)
		req.Header.Set("Accept-Encoding", "gzip")
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)
		body := w.Body.Bytes()
		if w.Header().Get("Content-Encoding") == "gzip" {
			zr, err := gzip.NewReader(bytes.NewReader(body))
			if err != nil {
				t.Fatal(err)
			}
			body, _ = io.ReadAll(zr)
		}
		return w, body
	}

	incW, incBody := fetch(fmt.Sprintf("id=s.jsonl&since=%d&hash=%s", total, hash))
	if incW.Header().Get("Content-Encoding") != "gzip" {
		t.Fatalf("incremental reply not gzipped (size %d)", incW.Body.Len())
	}
	var inc sinceResponse
	if err := json.Unmarshal(incBody, &inc); err != nil {
		t.Fatal(err)
	}
	if inc.Reset || len(inc.Entries) != 1 || inc.Entries[0]["id"] != "tail" {
		t.Fatalf("incremental = %+v", inc)
	}
	// The window is one ~3 KB entry (gzips to a few hundred bytes); the full
	// reply holds every earlier entry too, each with unique text.
	fullW, _ := fetch("id=s.jsonl")
	if incW.Body.Len() > 2048 {
		t.Errorf("incremental wire size %d, want under 2 KB for one entry", incW.Body.Len())
	}
	if incW.Body.Len()*10 > fullW.Body.Len() {
		t.Errorf("incremental wire size %d not 10x smaller than full %d", incW.Body.Len(), fullW.Body.Len())
	}

	// Below the gzip threshold (an empty window) the reply passes through as is.
	smallW, smallBody := fetch(fmt.Sprintf("id=s.jsonl&since=%d&hash=%s", inc.Total, inc.Hash))
	var small sinceResponse
	if err := json.Unmarshal(smallBody, &small); err != nil {
		t.Fatalf("small body: %v (%s)", err, smallW.Header().Get("Content-Encoding"))
	}
	if small.Reset || len(small.Entries) != 0 {
		t.Errorf("empty window reply = %+v", small)
	}
}
