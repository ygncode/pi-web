package sessions

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

// Resolve caches a parsed session per file. Two writes inside one mtime tick
// (coarse-timestamp filesystems, or a same-tick append + rewrite) leave the
// modtime unchanged, so a modtime-only key served the stale parse. The key
// includes the size; a pinned modtime reproduces the same-tick case.
func TestResolveCacheKey(t *testing.T) {
	header := `{"type":"session","version":3,"id":"sid","cwd":"/x"}`
	a := `{"type":"message","id":"a","parentId":null,"message":{"role":"user","content":"hi"}}`
	b := `{"type":"message","id":"b","parentId":"a","message":{"role":"assistant","content":"yo"}}`
	c := `{"type":"message","id":"c","parentId":"b","message":{"role":"user","content":"again"}}`
	pinned := time.Date(2026, 12, 23, 10, 0, 0, 0, time.UTC)

	tests := []struct {
		name      string
		before    []string
		after     []string
		wantIDs   int
		wantParse bool
	}{
		{name: "same mtime, appended (size grows)", before: []string{header, a}, after: []string{header, a, b}, wantIDs: 3, wantParse: true},
		{name: "same mtime, truncated (size shrinks)", before: []string{header, a, b}, after: []string{header, a}, wantIDs: 2, wantParse: true},
		{name: "same mtime, appended two at once", before: []string{header, a}, after: []string{header, a, b, c}, wantIDs: 4, wantParse: true},
		{name: "same mtime and size: unchanged file is a cache hit", before: []string{header, a, b}, after: []string{header, a, b}, wantIDs: 3, wantParse: false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			root := t.TempDir()
			dir := filepath.Join(root, "proj")
			if err := os.MkdirAll(dir, 0o755); err != nil {
				t.Fatal(err)
			}
			path := filepath.Join(dir, "s.jsonl")
			write := func(lines []string) {
				data := ""
				for _, l := range lines {
					data += l + "\n"
				}
				if err := os.WriteFile(path, []byte(data), 0o644); err != nil {
					t.Fatal(err)
				}
				if err := os.Chtimes(path, pinned, pinned); err != nil {
					t.Fatal(err)
				}
			}
			cache := NewCache()
			write(tt.before)
			first, err := cache.Resolve(root, "s.jsonl")
			if err != nil {
				t.Fatal(err)
			}
			write(tt.after)
			second, err := cache.Resolve(root, "s.jsonl")
			if err != nil {
				t.Fatal(err)
			}
			if got := len(second.Session.Entries); got != tt.wantIDs {
				t.Fatalf("entries after rewrite = %d, want %d (stale parse served)", got, tt.wantIDs)
			}
			reparsed := len(first.Session.Entries) != len(second.Session.Entries) ||
				&first.Session.Entries[0] != &second.Session.Entries[0]
			if reparsed != tt.wantParse {
				t.Errorf("reparsed = %v, want %v", reparsed, tt.wantParse)
			}
			if second.Session.PrefixHash(len(second.Session.Entries)) == "" {
				t.Errorf("no prefix hash after reparse")
			}
		})
	}
}
