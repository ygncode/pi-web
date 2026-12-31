package chatqueue

import (
	"errors"
	"fmt"
	"strings"
	"sync"
	"testing"

	"pi-web/internal/chat"
)

func img(data string) chat.Image {
	return chat.Image{Type: "image", Data: data, MimeType: "image/png"}
}

func countRows(t *testing.T, s *Store, table string) int {
	t.Helper()
	var n int
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM ` + table).Scan(&n); err != nil {
		t.Fatalf("count %s: %v", table, err)
	}
	return n
}

func TestAddWithImagesListsCountOnly(t *testing.T) {
	tests := []struct {
		name      string
		message   string
		images    []chat.Image
		wantCount int
		wantErr   error
	}{
		{name: "text only", message: "hi", wantCount: 0},
		{name: "text and images", message: "look", images: []chat.Image{img("a"), img("b")}, wantCount: 2},
		{name: "images without message", message: "", images: []chat.Image{img("a")}, wantCount: 1},
		{name: "neither message nor image", message: "", wantErr: ErrEmptyItem},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			s := newTestStore(t)
			added, err := s.Add("sess", tc.message, "", tc.images, "")
			if tc.wantErr != nil {
				if !errors.Is(err, tc.wantErr) {
					t.Fatalf("Add err=%v want %v", err, tc.wantErr)
				}
				if n := countRows(t, s, "chat_queue_items"); n != 0 {
					t.Fatalf("rejected add left %d item rows", n)
				}
				return
			}
			if err != nil {
				t.Fatalf("Add: %v", err)
			}
			if added.ImageCount != tc.wantCount {
				t.Fatalf("Add ImageCount=%d want %d", added.ImageCount, tc.wantCount)
			}
			snap, err := s.List("sess")
			if err != nil {
				t.Fatalf("List: %v", err)
			}
			if len(snap.Items) != 1 || snap.Items[0].ImageCount != tc.wantCount {
				t.Fatalf("List items=%#v want imageCount %d", snap.Items, tc.wantCount)
			}
			if snap.Items[0].Images != nil {
				t.Fatalf("List must not carry image data: %#v", snap.Items[0].Images)
			}
			if n := countRows(t, s, "chat_queue_images"); n != tc.wantCount {
				t.Fatalf("image rows=%d want %d", n, tc.wantCount)
			}
		})
	}
}

func TestPopHeadReturnsImagesInOrder(t *testing.T) {
	s := newTestStore(t)
	want := []chat.Image{img("first"), {Type: "image", Data: "second", MimeType: "image/jpeg"}, img("third")}
	if _, err := s.Add("sess", "with images", "", want, ""); err != nil {
		t.Fatalf("Add: %v", err)
	}
	if _, err := s.Add("sess", "text", "", nil, ""); err != nil {
		t.Fatalf("Add text: %v", err)
	}
	item, ok, err := s.PopHead("sess")
	if err != nil || !ok {
		t.Fatalf("PopHead ok=%v err=%v", ok, err)
	}
	if fmt.Sprint(item.Images) != fmt.Sprint(want) || item.ImageCount != 3 {
		t.Fatalf("images=%#v want %#v", item.Images, want)
	}
	item, ok, err = s.PopHead("sess")
	if err != nil || !ok || item.Message != "text" || len(item.Images) != 0 {
		t.Fatalf("second PopHead ok=%v err=%v item=%#v", ok, err, item)
	}
}

func TestImagesDeletedWithItemInEveryPath(t *testing.T) {
	tests := []struct {
		name   string
		remove func(s *Store, pos int64) error
	}{
		{"PopHead", func(s *Store, _ int64) error { _, _, err := s.PopHead("sess"); return err }},
		{"Take", func(s *Store, pos int64) error { _, _, err := s.Take("sess", pos); return err }},
		{"Remove", func(s *Store, pos int64) error { return s.Remove("sess", pos) }},
		{"Clear", func(s *Store, _ int64) error { return s.Clear("sess") }},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			s := newTestStore(t)
			item, err := s.Add("sess", "m", "", []chat.Image{img("a"), img("b")}, "")
			if err != nil {
				t.Fatalf("Add: %v", err)
			}
			// A neighbour in another session must be untouched.
			if _, err := s.Add("other", "o", "", []chat.Image{img("c")}, ""); err != nil {
				t.Fatalf("Add other: %v", err)
			}
			if err := tc.remove(s, item.Position); err != nil {
				t.Fatalf("%s: %v", tc.name, err)
			}
			var orphans int
			if err := s.db.QueryRow(`SELECT COUNT(*) FROM chat_queue_images WHERE session_id = 'sess'`).Scan(&orphans); err != nil {
				t.Fatal(err)
			}
			if orphans != 0 {
				t.Fatalf("%s left %d orphan image rows", tc.name, orphans)
			}
			if n := countRows(t, s, "chat_queue_images"); n != 1 {
				t.Fatalf("other session's image rows=%d want 1", n)
			}
			if n := countRows(t, s, "chat_queue_items"); n != 1 {
				t.Fatalf("item rows=%d want 1", n)
			}
		})
	}
}

func TestTakeByPosition(t *testing.T) {
	s := newTestStore(t)
	s.Add("sess", "a", "", nil, "")
	b, _ := s.Add("sess", "b", "shown b", []chat.Image{img("b1")}, "")
	s.Add("sess", "c", "", nil, "")

	item, ok, err := s.Take("sess", b.Position)
	if err != nil || !ok {
		t.Fatalf("Take ok=%v err=%v", ok, err)
	}
	if item.Message != "b" || item.DisplayText != "shown b" || len(item.Images) != 1 || item.Images[0].Data != "b1" {
		t.Fatalf("Take item=%#v", item)
	}
	if _, ok, err := s.Take("sess", b.Position); ok || err != nil {
		t.Fatalf("second Take ok=%v err=%v, want missing", ok, err)
	}
	snap, _ := s.List("sess")
	if len(snap.Items) != 2 || snap.Items[0].Message != "a" || snap.Items[1].Message != "c" {
		t.Fatalf("after Take: %#v", snap.Items)
	}
}

// A failure after the image rows are read must roll the whole take back:
// the item and its images stay queued together.
func TestTakeIsAtomicOnFailure(t *testing.T) {
	for _, name := range []string{"PopHead", "Take"} {
		t.Run(name, func(t *testing.T) {
			s := newTestStore(t)
			item, _ := s.Add("sess", "m", "", []chat.Image{img("a"), img("b")}, "")
			if _, err := s.db.Exec(`CREATE TRIGGER fail_delete BEFORE DELETE ON chat_queue_items
				BEGIN SELECT RAISE(ABORT, 'boom'); END`); err != nil {
				t.Fatal(err)
			}
			var err error
			if name == "PopHead" {
				_, _, err = s.PopHead("sess")
			} else {
				_, _, err = s.Take("sess", item.Position)
			}
			if err == nil || !strings.Contains(err.Error(), "boom") {
				t.Fatalf("want forced failure, got %v", err)
			}
			if n := countRows(t, s, "chat_queue_images"); n != 2 {
				t.Fatalf("image rows=%d after rolled-back take, want 2", n)
			}
			if n := countRows(t, s, "chat_queue_items"); n != 1 {
				t.Fatalf("item rows=%d after rolled-back take, want 1", n)
			}
		})
	}
}

func TestConcurrentPopHeadDeliversEachItemOnce(t *testing.T) {
	s := newTestStore(t)
	const n = 20
	for i := 0; i < n; i++ {
		if _, err := s.Add("sess", fmt.Sprintf("m%d", i), "", []chat.Image{img(fmt.Sprintf("i%d", i))}, ""); err != nil {
			t.Fatal(err)
		}
	}
	var mu sync.Mutex
	seen := map[string]string{}
	var wg sync.WaitGroup
	for w := 0; w < 8; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				item, ok, err := s.PopHead("sess")
				if err != nil {
					t.Errorf("PopHead: %v", err)
					return
				}
				if !ok {
					return
				}
				mu.Lock()
				if _, dup := seen[item.Message]; dup {
					t.Errorf("item %s popped twice", item.Message)
				}
				seen[item.Message] = item.Images[0].Data
				mu.Unlock()
			}
		}()
	}
	wg.Wait()
	if len(seen) != n {
		t.Fatalf("popped %d items, want %d", len(seen), n)
	}
	for msg, data := range seen {
		if "i"+msg[1:] != data {
			t.Fatalf("item %s carried image %s", msg, data)
		}
	}
	if c := countRows(t, s, "chat_queue_images"); c != 0 {
		t.Fatalf("%d orphan image rows", c)
	}
}

func TestQueuedImageBytesCap(t *testing.T) {
	s := newTestStore(t)
	s.MaxQueuedImageBytes = 10
	if _, err := s.Add("sess", "a", "", []chat.Image{img("123456")}, ""); err != nil {
		t.Fatalf("first add: %v", err)
	}
	if _, err := s.Add("sess", "b", "", []chat.Image{img("12345")}, ""); !errors.Is(err, ErrQueuedImagesTooLarge) {
		t.Fatalf("over-cap add err=%v want ErrQueuedImagesTooLarge", err)
	}
	if _, err := s.Add("sess", "text is not capped", "", nil, ""); err != nil {
		t.Fatalf("text add: %v", err)
	}
	if _, err := s.Add("other", "c", "", []chat.Image{img("1234567890")}, ""); err != nil {
		t.Fatalf("cap is per session: %v", err)
	}
	// Draining frees budget.
	if _, _, err := s.PopHead("sess"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Add("sess", "d", "", []chat.Image{img("1234567890")}, ""); err != nil {
		t.Fatalf("add after drain: %v", err)
	}
	snap, _ := s.List("sess")
	if len(snap.Items) != 2 || snap.Items[0].Message != "text is not capped" {
		t.Fatalf("rejected add must not insert: %#v", snap.Items)
	}
}

func TestPositionsMonotonicWithImages(t *testing.T) {
	s := newTestStore(t)
	a, _ := s.Add("sess", "a", "", []chat.Image{img("x")}, "")
	s.PopHead("sess")
	b, _ := s.Add("sess", "", "", []chat.Image{img("y")}, "")
	s.Remove("sess", b.Position)
	c, _ := s.Add("sess", "c", "", nil, "")
	if !(a.Position < b.Position && b.Position < c.Position) {
		t.Fatalf("positions not monotonic: %d %d %d", a.Position, b.Position, c.Position)
	}
	// A reused position must never inherit stale image rows.
	snap, _ := s.List("sess")
	if len(snap.Items) != 1 || snap.Items[0].ImageCount != 0 {
		t.Fatalf("snapshot=%#v", snap.Items)
	}
}
