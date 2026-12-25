package machines

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
)

func newTestRegistry(t *testing.T) *Registry {
	t.Helper()
	return NewRegistry(filepath.Join(t.TempDir(), "pi-web", "machines.json"))
}

func mustSave(t *testing.T, r *Registry, input Machine) Machine {
	t.Helper()
	saved, err := r.Save(input)
	if err != nil {
		t.Fatalf("Save: %v", err)
	}
	return saved
}

func TestSaveAddsMachine(t *testing.T) {
	r := newTestRegistry(t)
	saved := mustSave(t, r, Machine{URL: "https://PIRC.tail1.ts.net:31415/", Token: " secret\n"})
	want := Machine{ID: "pirc", Name: "pirc", URL: "https://pirc.tail1.ts.net:31415", Token: "secret"}
	if saved != want {
		t.Fatalf("saved = %+v", saved)
	}
	if got, ok := NewRegistry(r.path).Lookup("pirc"); !ok || got != want {
		t.Fatalf("Lookup from disk = %+v, %v", got, ok)
	}
	entries, err := os.ReadDir(filepath.Dir(r.path))
	if err != nil || len(entries) != 1 {
		t.Fatalf("directory = %v, %v; want only machines.json", entries, err)
	}
}

func TestSavedFileIsPrivate(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("no POSIX modes")
	}
	r := newTestRegistry(t)
	mustSave(t, r, Machine{URL: "https://a.t.ts.net", Token: "x"})
	if err := os.Chmod(r.path, 0o644); err != nil {
		t.Fatal(err)
	}
	mustSave(t, r, Machine{ID: "a", Name: "renamed"})
	info, err := os.Stat(r.path)
	if err != nil || info.Mode().Perm() != 0o600 {
		t.Fatalf("mode = %v, %v; want 0600", info.Mode(), err)
	}
}

func TestSaveUpdatesOnlyGivenFields(t *testing.T) {
	base := Machine{ID: "a", Name: "a", URL: "https://a.t.ts.net", Token: "old"}
	for name, tc := range map[string]struct{ input, want Machine }{
		"name":                 {Machine{ID: "a", Name: "Büro"}, Machine{"a", "Büro", base.URL, "old"}},
		"url":                  {Machine{ID: "a", URL: "https://b.t.ts.net", Token: "new"}, Machine{"a", "a", "https://b.t.ts.net", "new"}},
		"token":                {Machine{ID: "a", Token: "new"}, Machine{"a", "a", base.URL, "new"}},
		"same":                 {Machine{ID: "a", URL: base.URL}, base},
		"same once normalized": {Machine{ID: "a", URL: "https://A.t.ts.net:443/"}, base},
	} {
		t.Run(name, func(t *testing.T) {
			r := newTestRegistry(t)
			mustSave(t, r, Machine{URL: base.URL, Token: "old"})
			if got := mustSave(t, r, tc.input); got != tc.want {
				t.Fatalf("saved = %+v, want %+v", got, tc.want)
			}
			if list, _ := r.List(); len(list) != 1 || list[0] != tc.want {
				t.Fatalf("list = %+v", list)
			}
		})
	}
}

func TestSaveNeedsTokenAgainForNewURL(t *testing.T) {
	r := newTestRegistry(t)
	mustSave(t, r, Machine{URL: "https://a.t.ts.net", Token: "hush"})
	before, err := os.ReadFile(r.path)
	if err != nil {
		t.Fatal(err)
	}
	for _, url := range []string{"https://b.t.ts.net", "https://a.t.ts.net:31415"} {
		_, err := r.Save(Machine{ID: "a", Name: "renamed", URL: url, Token: " "})
		var inputError InputError
		if !errors.As(err, &inputError) || !strings.Contains(err.Error(), "token") || strings.Contains(err.Error(), "hush") {
			t.Fatalf("Save with %s = %v", url, err)
		}
	}
	if after, err := os.ReadFile(r.path); err != nil || string(after) != string(before) {
		t.Fatalf("file changed (%v)", err)
	}
}

func TestSaveRejects(t *testing.T) {
	r := newTestRegistry(t)
	mustSave(t, r, Machine{URL: "https://a.t.ts.net", Token: "x"})
	mustSave(t, r, Machine{URL: "https://b.t.ts.net", Token: "x"})
	for name, tc := range map[string]struct {
		input Machine
		want  error
	}{
		"no token":       {Machine{URL: "https://c.t.ts.net"}, nil},
		"no url":         {Machine{Token: "x"}, nil},
		"bad url":        {Machine{ID: "a", URL: "https://example.com"}, nil},
		"long name":      {Machine{ID: "a", Name: strings.Repeat("é", 65)}, nil},
		"control name":   {Machine{ID: "a", Name: "a\x1bb"}, nil},
		"two-line token": {Machine{ID: "a", Token: "hush\nhush"}, nil},
		"duplicate add":  {Machine{URL: "https://A.t.ts.net:443", Token: "x"}, ErrDuplicateURL},
		"duplicate edit": {Machine{ID: "a", URL: "https://b.t.ts.net"}, ErrDuplicateURL},
		"unknown id":     {Machine{ID: "zzz", Name: "n"}, ErrUnknownMachine},
	} {
		t.Run(name, func(t *testing.T) {
			_, err := r.Save(tc.input)
			var inputError InputError
			if tc.want != nil && !errors.Is(err, tc.want) || tc.want == nil && !errors.As(err, &inputError) {
				t.Fatalf("err = %v", err)
			}
			if strings.Contains(err.Error(), "hush") {
				t.Fatalf("error repeats the token: %v", err)
			}
		})
	}
	if list, _ := r.List(); len(list) != 2 {
		t.Fatalf("rejected input changed the list: %+v", list)
	}
}

func TestNewIDs(t *testing.T) {
	r := newTestRegistry(t)
	for i, tc := range []struct{ name, want string }{
		{"Home Laptop!", "home-laptop"},
		{"home laptop", "home-laptop-2"},
		{"自宅", "host2"},
		{strings.Repeat("a", 64), strings.Repeat("a", 56)},
		{strings.Repeat("a", 64), strings.Repeat("a", 56) + "-2"},
	} {
		saved := mustSave(t, r, Machine{Name: tc.name, URL: fmt.Sprintf("https://host%d.t.ts.net", i), Token: "x"})
		if saved.ID != tc.want || !ValidID(saved.ID) {
			t.Errorf("id for %q = %q, want %q", tc.name, saved.ID, tc.want)
		}
	}
}

func TestRemove(t *testing.T) {
	r := newTestRegistry(t)
	mustSave(t, r, Machine{URL: "https://a.t.ts.net", Token: "x"})
	mustSave(t, r, Machine{URL: "https://b.t.ts.net", Token: "x"})
	if err := r.Remove("a"); err != nil {
		t.Fatal(err)
	}
	if list, _ := r.List(); len(list) != 1 || list[0].ID != "b" {
		t.Fatalf("list = %+v", list)
	}
	if err := r.Remove("a"); !errors.Is(err, ErrUnknownMachine) {
		t.Fatalf("second Remove = %v", err)
	}
}

func TestConcurrentSavesKeepEveryMachine(t *testing.T) {
	r := newTestRegistry(t)
	var wg sync.WaitGroup
	for i := range 20 {
		wg.Go(func() {
			if _, err := r.Save(Machine{Name: "same", URL: fmt.Sprintf("https://h%d.t.ts.net", i), Token: "x"}); err != nil {
				t.Error(err)
			}
			if _, err := r.List(); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	list, err := r.List()
	ids := map[string]bool{}
	for _, m := range list {
		ids[m.ID] = true
	}
	if err != nil || len(list) != 20 || len(ids) != 20 {
		t.Fatalf("%d machines, %d ids, %v", len(list), len(ids), err)
	}
}

func TestDamagedFileIsKeptAndNotQuoted(t *testing.T) {
	r := newTestRegistry(t)
	damaged := `[{"id":"a","token":secret}]`
	if err := os.MkdirAll(filepath.Dir(r.path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(r.path, []byte(damaged), 0o600); err != nil {
		t.Fatal(err)
	}
	_, err := r.Save(Machine{URL: "https://a.t.ts.net", Token: "x"})
	if err == nil || strings.Contains(err.Error(), "secret") || strings.Contains(err.Error(), "character") {
		t.Fatalf("err = %v", err)
	}
	if data, _ := os.ReadFile(r.path); string(data) != damaged {
		t.Fatalf("file was overwritten: %s", data)
	}
}
