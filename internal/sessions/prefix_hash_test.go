package sessions

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func parseLines(t *testing.T, lines ...string) Session {
	t.Helper()
	dir := t.TempDir()
	path := filepath.Join(dir, "s.jsonl")
	if err := os.WriteFile(path, []byte(strings.Join(lines, "\n")+"\n"), 0644); err != nil {
		t.Fatal(err)
	}
	s, err := ParseFile(path, "proj", "s.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	return s
}

func TestPrefixHash(t *testing.T) {
	header := `{"type":"session","version":3,"id":"sid","cwd":"/x"}`
	a := `{"type":"message","id":"a","message":{"role":"user","content":"hi"}}`
	b := `{"type":"message","id":"b","message":{"role":"assistant","content":"yo"}}`
	c := `{"type":"message","id":"c","message":{"role":"user","content":"more"}}`
	base := parseLines(t, header, a, b)

	tests := []struct {
		name string
		got  string
		want string
		same bool
	}{
		{"empty prefix is the same for every file", parseLines(t, header).PrefixHash(0), base.PrefixHash(0), true},
		{"append keeps earlier prefixes", parseLines(t, header, a, b, c).PrefixHash(3), base.PrefixHash(3), true},
		{"blank and malformed lines don't count", parseLines(t, header, "", a, "{bad", b).PrefixHash(3), base.PrefixHash(3), true},
		{"surrounding whitespace is trimmed", parseLines(t, "  "+header, a+"  ", b).PrefixHash(3), base.PrefixHash(3), true},
		{"different prefix lengths differ", base.PrefixHash(2), base.PrefixHash(3), false},
		{"an edited earlier line changes it", parseLines(t, header, strings.Replace(a, "hi", "HI", 1), b).PrefixHash(3), base.PrefixHash(3), false},
		{"reordered lines change it", parseLines(t, header, b, a).PrefixHash(3), base.PrefixHash(3), false},
		{"a different header changes it", parseLines(t, strings.Replace(header, "sid", "other", 1), a, b).PrefixHash(3), base.PrefixHash(3), false},
		{"a key-reordered but equal line changes it (raw bytes, not JSON value)", parseLines(t, header, `{"id":"a","type":"message","message":{"role":"user","content":"hi"}}`, b).PrefixHash(3), base.PrefixHash(3), false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if tt.got == "" || tt.want == "" {
				t.Fatalf("empty hash: got %q want %q", tt.got, tt.want)
			}
			if (tt.got == tt.want) != tt.same {
				t.Errorf("got %q, want %q, same=%v", tt.got, tt.want, tt.same)
			}
		})
	}
}

func TestPrefixHashBounds(t *testing.T) {
	s := parseLines(t, `{"type":"session","id":"sid"}`, `{"type":"message","id":"a"}`)
	for _, tt := range []struct {
		n    int
		want bool
	}{{-1, false}, {0, true}, {1, true}, {2, true}, {3, false}, {1 << 30, false}} {
		if got := s.PrefixHash(tt.n) != ""; got != tt.want {
			t.Errorf("PrefixHash(%d) known=%v, want %v", tt.n, got, tt.want)
		}
	}
	// A Session not parsed from a file (no recorded hashes) never vouches.
	bare := Session{Entries: s.Entries}
	if bare.PrefixHash(1) != "" {
		t.Errorf("bare session returned a hash")
	}
}

// Duplicate session headers (pi can write one per resume) are dropped by the
// parser; the hash must cover exactly the entries that survive.
func TestPrefixHashSkipsDuplicateHeaders(t *testing.T) {
	header := `{"type":"session","version":3,"id":"sid","timestamp":"t","cwd":"/x"}`
	a := `{"type":"message","id":"a"}`
	once := parseLines(t, header, a)
	twice := parseLines(t, header, a, header)
	if len(twice.Entries) != len(once.Entries) {
		t.Fatalf("entries = %d, want %d", len(twice.Entries), len(once.Entries))
	}
	if twice.PrefixHash(len(twice.Entries)) != once.PrefixHash(len(once.Entries)) {
		t.Errorf("a dropped duplicate header changed the hash")
	}
}
