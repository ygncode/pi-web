package sessions

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"math/rand/v2"
	"os"
	"path/filepath"
	"reflect"
	"sync"
	"testing"
	"time"
)

// A session file under test, changed the ways it can change on disk.
type changingFile struct {
	t       *testing.T
	random  *rand.Rand
	root    string
	path    string
	content []byte
	changes int
}

const changingID = "s.jsonl"

func newChangingFile(t *testing.T, seed uint64) *changingFile {
	root := t.TempDir()
	dir := filepath.Join(root, "proj")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	f := &changingFile{t: t, random: rand.New(rand.NewPCG(seed, 1)), root: root, path: filepath.Join(dir, changingID)}
	f.save()
	return f
}

// save writes in place and gives every version its own modtime, as the clock would.
func (f *changingFile) save() {
	if err := os.WriteFile(f.path, f.content, 0o644); err != nil {
		f.t.Fatal(err)
	}
	f.changes++
	stamp := time.Date(2026, 1, 1, 0, 0, f.changes, 0, time.UTC)
	if err := os.Chtimes(f.path, stamp, stamp); err != nil {
		f.t.Fatal(err)
	}
}

func (f *changingFile) line() string {
	n := f.random.IntN(1000)
	at := fmt.Sprintf(`"id":"e%d","timestamp":"2026-05-06T00:00:%02d.000Z"`, n, n%60)
	return []string{
		fmt.Sprintf(`{"type":"message",%s,"message":{"role":"user","content":"text %d"}}`, at, n),
		fmt.Sprintf(`{"type":"message",%s,"message":{"role":"user","content":[{"type":"text","text":"ünï %d"}]}}`, at, n),
		fmt.Sprintf(`{"type":"message",%s,"message":{"role":"assistant","model":"m%d","provider":"p","usage":{"totalTokens":%d,"cost":{"total":0.25}},"content":[]}}`, at, n%3, n),
		fmt.Sprintf(`{"type":"session_info",%s,"name":"name %d","autoTitle":%t}`, at, n, n%2 == 0),
		fmt.Sprintf(`{"type":"model_change",%s,"modelId":"m%d","provider":"q"}`, at, n%5),
		fmt.Sprintf(`{"type":"session","version":3,"id":"u%d","timestamp":"t","cwd":%s,"name":"header"}`, n%3, mustQuote(f.root)),
		`{"type":"compaction","summary":"s"}`,
		`{"type":"broken`,
		"   ",
		"",
	}[f.random.IntN(10)]
}

func mustQuote(s string) string {
	quoted, _ := json.Marshal(s)
	return string(quoted)
}

func (f *changingFile) change() {
	r := f.random
	switch r.IntN(12) {
	case 0: // shortened anywhere, also inside a line
		f.content = f.content[:r.IntN(len(f.content)+1)]
	case 1: // one byte differs, same length
		if len(f.content) > 0 {
			f.content = bytes.Clone(f.content)
			f.content[r.IntN(len(f.content))] = 'x'
		}
	case 2: // replaced
		f.content = nil
		for range r.IntN(6) {
			f.content = append(f.content, f.line()+"\n"...)
		}
	case 3, 4: // half a line, finished by a later change or never
		line := f.line()
		f.content = append(f.content, line[:r.IntN(len(line)+1)]...)
	case 5: // a whole line without its end
		f.content = append(f.content, f.line()...)
	case 6:
		f.content = append(f.content, "\r\n"...)
	default:
		for range 1 + r.IntN(4) {
			f.content = append(f.content, f.line()+"\n"...)
		}
	}
	f.save()
}

// Whatever happens to a file, a cache that followed it must say the same as one that
// reads it for the first time.
func TestCacheFollowsAFileLikeAFreshRead(t *testing.T) {
	for seed := range uint64(60) {
		f := newChangingFile(t, seed)
		cache := NewCache()
		type held struct {
			session Session
			want    string
		}
		var earlier []held
		for step := range 40 {
			f.change()
			// Not every version is looked at.
			if f.random.IntN(4) == 0 {
				continue
			}
			got, err := cache.Resolve(f.root, changingID)
			if err != nil {
				t.Fatal(err)
			}
			want, err := ParseFile(f.path, "proj", changingID)
			if err != nil {
				t.Fatal(err)
			}
			if !reflect.DeepEqual(got.Session, want) {
				t.Fatalf("seed %d step %d: session differs\n got %+v\nwant %+v\nfile:\n%s", seed, step, got.Session, want, f.content)
			}
			wantSummary, _ := ParseSummary(f.path, "proj", changingID)
			if summary, err := cache.Summary(f.root, changingID); err != nil || summary != wantSummary {
				t.Fatalf("seed %d step %d: summary = %+v, %v\nwant %+v", seed, step, summary, err, wantSummary)
			}
			if list, err := cache.LoadAll(f.root); err != nil || len(list) != 1 || list[0] != wantSummary {
				t.Fatalf("seed %d step %d: list = %+v, %v", seed, step, list, err)
			}
			wantTitles, _ := ReadTitleInputs(f.path)
			if titles, err := cache.TitleInputs(f.path); err != nil || titles != wantTitles {
				t.Fatalf("seed %d step %d: titles = %+v, %v\nwant %+v", seed, step, titles, err, wantTitles)
			}
			earlier = append(earlier, held{got.Session, asJSON(t, want)})
		}
		// A reply that is still being written must not change under its request.
		for i, old := range earlier {
			if asJSON(t, old.session) != old.want {
				t.Fatalf("seed %d: the session returned at %d changed later", seed, i)
			}
		}
	}
}

func asJSON(t *testing.T, v any) string {
	t.Helper()
	data, err := json.Marshal(v)
	if err != nil {
		t.Fatal(err)
	}
	return string(data)
}

func TestOnlyNewLinesAreParsed(t *testing.T) {
	path := filepath.Join(t.TempDir(), changingID)
	write := func(content string) {
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	read := func(known readPart) (part readPart, ok bool, lines []string) {
		part, ok, err := readNewLines(path, known, func(line []byte, isWhole bool) {
			lines = append(lines, fmt.Sprintf("%s %t", line, isWhole))
		})
		if err != nil {
			t.Fatal(err)
		}
		return part, ok, lines
	}
	expect := func(name string, ok, wantOK bool, lines []string, want ...string) {
		t.Helper()
		if ok != wantOK || !reflect.DeepEqual(lines, want) {
			t.Errorf("%s: ok %t, lines %q; want %t, %q", name, ok, lines, wantOK, want)
		}
	}

	write("a\nb\nhal")
	part, ok, lines := read(readPart{})
	expect("first read", ok, true, lines, "a true", "b true", "hal false")
	write("a\nb\nhalf\nc\n")
	grown, ok, lines := read(part)
	expect("grown", ok, true, lines, "half true", "c true")
	_, ok, lines = read(grown)
	expect("unchanged", ok, true, lines)
	write("a\nB\nhalf\nc\nd\n")
	_, ok, lines = read(grown)
	expect("rewritten in front", ok, false, lines)
	write("a\nb\n")
	_, ok, lines = read(grown)
	expect("shortened", ok, false, lines)
}

func TestCacheFollowsAMovedAndADeletedSession(t *testing.T) {
	f := newChangingFile(t, 1)
	f.content = []byte(`{"type":"session","id":"u","cwd":` + mustQuote(f.root) + "}\n")
	f.save()
	cache := NewCache()
	if _, err := cache.Resolve(f.root, changingID); err != nil {
		t.Fatal(err)
	}
	if _, err := cache.TitleInputs(f.path); err != nil {
		t.Fatal(err)
	}
	moved := filepath.Join(f.root, "other", changingID)
	if err := os.MkdirAll(filepath.Dir(moved), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(f.path, moved); err != nil {
		t.Fatal(err)
	}
	for name, resolve := range map[string]func(string, string) (ResolvedSession, error){
		"Resolve": cache.Resolve, "ResolveSummary": cache.ResolveSummary,
	} {
		if got, err := resolve(f.root, changingID); err != nil || got.Path != moved {
			t.Errorf("%s after a move = %q, %v", name, got.Path, err)
		}
	}
	if err := os.Remove(moved); err != nil {
		t.Fatal(err)
	}
	for name, resolve := range map[string]func(string, string) (ResolvedSession, error){
		"Resolve": cache.Resolve, "ResolveSummary": cache.ResolveSummary,
	} {
		if _, err := resolve(f.root, changingID); !errors.Is(err, ErrSessionNotFound) {
			t.Errorf("%s after a delete: %v", name, err)
		}
	}
	if len(cache.entries)+len(cache.sessionCache)+len(cache.titles)+len(cache.pathIndex) != 0 {
		t.Errorf("a deleted session is still in memory: %d/%d/%d/%d", len(cache.entries), len(cache.sessionCache), len(cache.titles), len(cache.pathIndex))
	}
}

// A deleted session must not stay in memory, whichever way the cache learns of it.
func TestNothingIsKeptOfADeletedSession(t *testing.T) {
	remembered := func(c *Cache) string {
		return fmt.Sprintf("summaries %d, sessions %d, titles %d, paths %d", len(c.entries), len(c.sessionCache), len(c.titles), len(c.pathIndex))
	}
	const nothing = "summaries 0, sessions 0, titles 0, paths 0"
	rememberAll := func(t *testing.T) (*changingFile, *Cache) {
		f := newChangingFile(t, 1)
		cache := NewCache()
		if _, err := cache.LoadAll(f.root); err != nil {
			t.Fatal(err)
		}
		if _, err := cache.Resolve(f.root, changingID); err != nil {
			t.Fatal(err)
		}
		if _, err := cache.TitleInputs(f.path); err != nil {
			t.Fatal(err)
		}
		if got := remembered(cache); got != "summaries 1, sessions 1, titles 1, paths 1" {
			t.Fatalf("before: %s", got)
		}
		return f, cache
	}

	t.Run("the list is read without it", func(t *testing.T) {
		f, cache := rememberAll(t)
		if err := os.Remove(f.path); err != nil {
			t.Fatal(err)
		}
		if _, err := cache.LoadAll(f.root); err != nil {
			t.Fatal(err)
		}
		if got := remembered(cache); got != nothing {
			t.Error(got)
		}
	})

	t.Run("it is deleted while its title is read", func(t *testing.T) {
		f, cache := rememberAll(t)
		// The file is still there, as for a reader that opened it before.
		cache.Forget(changingID)
		if _, err := cache.TitleInputs(f.path); err != nil {
			t.Fatal(err)
		}
		if got := remembered(cache); got != nothing {
			t.Error(got)
		}
	})
}

// The list can be refreshed, or the session moved, while a request looks it up.
func TestAnExistingSessionIsFoundWhileTheCacheForgetsIt(t *testing.T) {
	f := newChangingFile(t, 1)
	f.content = []byte(`{"type":"session","id":"u","cwd":` + mustQuote(f.root) + "}\n")
	f.save()
	cache := NewCache()
	done := make(chan struct{})
	var wg sync.WaitGroup
	wg.Go(func() {
		for {
			select {
			case <-done:
				return
			default:
				cache.Forget(changingID)
			}
		}
	})
	for i := range 3000 {
		got, err := cache.ResolveSummary(f.root, changingID)
		if err != nil || got.Path != f.path || !got.Session.ChatAvailable {
			t.Errorf("lookup %d: path %q, chat %t, %v", i, got.Path, got.Session.ChatAvailable, err)
			break
		}
	}
	close(done)
	wg.Wait()
}

func TestAMissingFolderIsNoticedWithoutAChangeOfTheFile(t *testing.T) {
	f := newChangingFile(t, 1)
	cwd := filepath.Join(f.root, "work")
	f.content = []byte(`{"type":"session","id":"u","cwd":` + mustQuote(cwd) + "}\n")
	f.save()
	cache := NewCache()
	for _, exists := range []bool{false, true, false} {
		if exists {
			if err := os.Mkdir(cwd, 0o755); err != nil {
				t.Fatal(err)
			}
		} else {
			_ = os.Remove(cwd)
		}
		full, err := cache.Resolve(f.root, changingID)
		if err != nil {
			t.Fatal(err)
		}
		summary, err := cache.ResolveSummary(f.root, changingID)
		if err != nil {
			t.Fatal(err)
		}
		for name, s := range map[string]Session{"Resolve": full.Session, "ResolveSummary": summary.Session} {
			if s.ChatAvailable != exists || (s.ChatDisabledReason == "") != exists {
				t.Errorf("%s: folder exists %t, chat available %t (%q)", name, exists, s.ChatAvailable, s.ChatDisabledReason)
			}
		}
	}
}

func TestResolveWhileTheFileGrows(t *testing.T) {
	f := newChangingFile(t, 1)
	cache := NewCache()
	const count = 300
	var wg sync.WaitGroup
	for range 4 {
		wg.Go(func() {
			seen := 0
			for seen < count {
				got, err := cache.Resolve(f.root, changingID)
				if err != nil {
					t.Error(err)
					return
				}
				if len(got.Session.Entries) < seen {
					t.Errorf("%d entries after %d", len(got.Session.Entries), seen)
					return
				}
				seen = len(got.Session.Entries)
				for i, entry := range got.Session.Entries {
					if entry["id"] != fmt.Sprint(i) {
						t.Errorf("entry %d is %v", i, entry["id"])
						return
					}
				}
				if _, err := cache.ResolveSummary(f.root, changingID); err != nil {
					t.Error(err)
				}
				_, _ = cache.LoadAll(f.root)
				_, _ = cache.TitleInputs(f.path)
				_, _ = cache.ProjectForID(changingID)
			}
		})
	}
	file, err := os.OpenFile(f.path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	defer file.Close()
	for i := range count {
		line := fmt.Sprintf(`{"type":"message","id":"%d","message":{"role":"user","content":"x"}}`+"\n", i)
		_, _ = file.WriteString(line[:20])
		_, _ = file.WriteString(line[20:])
	}
	wg.Wait()
}
