package machines

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestValidID(t *testing.T) {
	for id, want := range map[string]bool{
		"pirc": true, "home-laptop": true, "mini2": true,
		"": false, "Pirc": false, "-a": false, "a-": false, "a--b": false,
		"a/b": false, "..": false, "a b": false, strings.Repeat("a", 64): false,
	} {
		if got := ValidID(id); got != want {
			t.Errorf("ValidID(%q) = %v, want %v", id, got, want)
		}
	}
}

func TestRegistryLookup(t *testing.T) {
	path := filepath.Join(t.TempDir(), "machines.json")
	r := NewRegistry(path)
	if list, err := r.List(); err != nil || len(list) != 0 {
		t.Fatalf("List without a file = %v, %v", list, err)
	}
	stored := `[{"id":"pirc","name":"pirc","url":"https://pirc.example.ts.net:31415","token":"secret"}]`
	if err := os.WriteFile(path, []byte(stored), 0o600); err != nil {
		t.Fatal(err)
	}
	if m, ok := r.Lookup("pirc"); !ok || m.Token != "secret" {
		t.Fatalf("Lookup(pirc) = %+v, %v", m, ok)
	}
	if _, ok := r.Lookup("other"); ok {
		t.Fatal("Lookup(other) found a machine")
	}
}
