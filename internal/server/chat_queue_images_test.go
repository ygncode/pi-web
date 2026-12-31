package server

import (
	"bytes"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/chatqueue"
	"pi-web/internal/workers"

	_ "modernc.org/sqlite"
)

var pngHeader = []byte("\x89PNG\r\n\x1a\n")

func pngBytes(payload string) []byte {
	return append(append([]byte{}, pngHeader...), payload...)
}

type queueFile struct {
	name string
	data []byte
}

func multipartQueueRequest(t *testing.T, url string, fields map[string]string, files []queueFile) *http.Request {
	t.Helper()
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	for k, v := range fields {
		if err := mw.WriteField(k, v); err != nil {
			t.Fatal(err)
		}
	}
	for _, f := range files {
		fw, err := mw.CreateFormFile("images", f.name)
		if err != nil {
			t.Fatal(err)
		}
		fw.Write(f.data)
	}
	mw.Close()
	req := httptest.NewRequest(http.MethodPost, url, &buf)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	return req
}

func TestChatQueuePostMultipartAndJSON(t *testing.T) {
	tests := []struct {
		name          string
		request       func(t *testing.T, url string) *http.Request
		wantCode      int
		wantMessage   string
		wantDisplay   string
		wantImages    int
		wantErrSubstr string
	}{
		{
			name: "json text only",
			request: func(t *testing.T, url string) *http.Request {
				return httptest.NewRequest(http.MethodPost, url, strings.NewReader(`{"message":"hi","displayText":"shown"}`))
			},
			wantCode: http.StatusCreated, wantMessage: "hi", wantDisplay: "shown",
		},
		{
			name: "json empty message",
			request: func(t *testing.T, url string) *http.Request {
				return httptest.NewRequest(http.MethodPost, url, strings.NewReader(`{"message":" "}`))
			},
			wantCode: http.StatusBadRequest,
		},
		{
			name: "multipart text and two images",
			request: func(t *testing.T, url string) *http.Request {
				return multipartQueueRequest(t, url, map[string]string{"message": "look", "displayText": "look!"},
					[]queueFile{{"a.png", pngBytes("a")}, {"b.png", pngBytes("b")}})
			},
			wantCode: http.StatusCreated, wantMessage: "look", wantDisplay: "look!", wantImages: 2,
		},
		{
			name: "multipart image without message",
			request: func(t *testing.T, url string) *http.Request {
				return multipartQueueRequest(t, url, nil, []queueFile{{"a.png", pngBytes("a")}})
			},
			wantCode: http.StatusCreated, wantMessage: "", wantDisplay: "", wantImages: 1,
		},
		{
			name: "multipart text without images",
			request: func(t *testing.T, url string) *http.Request {
				return multipartQueueRequest(t, url, map[string]string{"message": "plain"}, nil)
			},
			wantCode: http.StatusCreated, wantMessage: "plain", wantDisplay: "plain",
		},
		{
			name: "multipart neither",
			request: func(t *testing.T, url string) *http.Request {
				return multipartQueueRequest(t, url, map[string]string{"message": "  "}, nil)
			},
			wantCode: http.StatusBadRequest, wantErrSubstr: "message or image required",
		},
		{
			name: "multipart non-image file",
			request: func(t *testing.T, url string) *http.Request {
				return multipartQueueRequest(t, url, map[string]string{"message": "x"}, []queueFile{{"a.txt", []byte("plain text here")}})
			},
			wantCode: http.StatusUnsupportedMediaType,
		},
		{
			name: "multipart image over per-image limit",
			request: func(t *testing.T, url string) *http.Request {
				big := pngBytes(strings.Repeat("x", int(chat.DefaultMaxImageBytes)))
				return multipartQueueRequest(t, url, map[string]string{"message": "x"}, []queueFile{{"a.png", big}})
			},
			wantCode: http.StatusRequestEntityTooLarge,
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			s, id := newQueueServer(t)
			w := httptest.NewRecorder()
			s.handleChatQueue(w, tc.request(t, "/api/chat/queue?id="+id))
			if w.Code != tc.wantCode {
				t.Fatalf("code=%d want %d body=%s", w.Code, tc.wantCode, w.Body.String())
			}
			if tc.wantErrSubstr != "" && !strings.Contains(w.Body.String(), tc.wantErrSubstr) {
				t.Fatalf("body=%s want %q", w.Body.String(), tc.wantErrSubstr)
			}
			snap, _ := s.chatQueue.List(id)
			if tc.wantCode != http.StatusCreated {
				if len(snap.Items) != 0 {
					t.Fatalf("rejected POST queued %#v", snap.Items)
				}
				return
			}
			var item chatqueue.Item
			if err := json.Unmarshal(w.Body.Bytes(), &item); err != nil {
				t.Fatal(err)
			}
			if item.Message != tc.wantMessage || item.DisplayText != tc.wantDisplay || item.ImageCount != tc.wantImages {
				t.Fatalf("item=%#v", item)
			}
			if strings.Contains(w.Body.String(), `"data"`) {
				t.Fatalf("POST response must not echo image data: %s", w.Body.String())
			}
			if len(snap.Items) != 1 || snap.Items[0].ImageCount != tc.wantImages {
				t.Fatalf("snapshot=%#v", snap.Items)
			}
		})
	}
}

func TestChatQueueGetReportsImageCountWithoutData(t *testing.T) {
	s, id := newQueueServer(t)
	s.handleChatQueue(httptest.NewRecorder(), multipartQueueRequest(t, "/api/chat/queue?id="+id,
		map[string]string{"message": "m"}, []queueFile{{"a.png", pngBytes("secret-pixels")}}))
	w := httptest.NewRecorder()
	s.handleChatQueue(w, httptest.NewRequest(http.MethodGet, "/api/chat/queue?id="+id, nil))
	snap := decodeSnapshot(t, w)
	if len(snap.Items) != 1 || snap.Items[0].ImageCount != 1 {
		t.Fatalf("snapshot=%#v", snap.Items)
	}
	if strings.Contains(w.Body.String(), base64.StdEncoding.EncodeToString(pngBytes("secret-pixels"))) {
		t.Fatalf("GET leaked image data: %s", w.Body.String())
	}
}

func TestChatQueuePostRejectsOverTotalCap(t *testing.T) {
	s, id := newQueueServer(t)
	one := base64.StdEncoding.EncodedLen(len(pngBytes("aaaa")))
	s.chatQueue.MaxQueuedImageBytes = int64(one) // room for exactly one image
	post := func() *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		s.handleChatQueue(w, multipartQueueRequest(t, "/api/chat/queue?id="+id,
			map[string]string{"message": "m"}, []queueFile{{"a.png", pngBytes("aaaa")}}))
		return w
	}
	if w := post(); w.Code != http.StatusCreated {
		t.Fatalf("first: %d %s", w.Code, w.Body.String())
	}
	w := post()
	if w.Code != http.StatusRequestEntityTooLarge || !strings.Contains(w.Body.String(), "size limit") {
		t.Fatalf("second: %d %s", w.Code, w.Body.String())
	}
	snap, _ := s.chatQueue.List(id)
	if len(snap.Items) != 1 {
		t.Fatalf("over-cap POST must not queue: %#v", snap.Items)
	}
}

func TestChatQueuePostMultipartUnknownSession(t *testing.T) {
	s, _ := newQueueServer(t)
	w := httptest.NewRecorder()
	s.handleChatQueue(w, multipartQueueRequest(t, "/api/chat/queue?id=2099-01-01T00-00-00.000Z_unknown.jsonl",
		map[string]string{"message": "m"}, []queueFile{{"a.png", pngBytes("a")}}))
	if w.Code != http.StatusNotFound {
		t.Fatalf("want 404, got %d %s", w.Code, w.Body.String())
	}
}

func TestChatQueueTake(t *testing.T) {
	s, id := newQueueServer(t)
	s.handleChatQueue(httptest.NewRecorder(), httptest.NewRequest(http.MethodPost, "/api/chat/queue?id="+id,
		strings.NewReader(`{"message":"first"}`)))
	addW := httptest.NewRecorder()
	s.handleChatQueue(addW, multipartQueueRequest(t, "/api/chat/queue?id="+id,
		map[string]string{"message": "pic", "displayText": "pic shown"},
		[]queueFile{{"a.png", pngBytes("one")}, {"b.png", pngBytes("two")}}))
	var added chatqueue.Item
	json.Unmarshal(addW.Body.Bytes(), &added)

	takeURL := "/api/chat/queue/take?id=" + id + "&position=" + strconv.FormatInt(added.Position, 10)
	w := httptest.NewRecorder()
	s.handleChatQueueTake(w, httptest.NewRequest(http.MethodPost, takeURL, nil))
	if w.Code != http.StatusOK {
		t.Fatalf("take: %d %s", w.Code, w.Body.String())
	}
	var got struct {
		Position    int64        `json:"position"`
		Message     string       `json:"message"`
		DisplayText string       `json:"displayText"`
		ImageCount  int          `json:"imageCount"`
		Images      []chat.Image `json:"images"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
		t.Fatal(err)
	}
	wantData := []string{
		base64.StdEncoding.EncodeToString(pngBytes("one")),
		base64.StdEncoding.EncodeToString(pngBytes("two")),
	}
	if got.Message != "pic" || got.DisplayText != "pic shown" || got.ImageCount != 2 || len(got.Images) != 2 ||
		got.Images[0].Data != wantData[0] || got.Images[1].Data != wantData[1] || got.Images[0].MimeType != "image/png" {
		t.Fatalf("take body=%s", w.Body.String())
	}
	snap, _ := s.chatQueue.List(id)
	if len(snap.Items) != 1 || snap.Items[0].Message != "first" {
		t.Fatalf("after take: %#v", snap.Items)
	}

	// Taking again (e.g. the drainer won the race) is a 404 so the browser
	// doesn't send or restore a message twice.
	w = httptest.NewRecorder()
	s.handleChatQueueTake(w, httptest.NewRequest(http.MethodPost, takeURL, nil))
	if w.Code != http.StatusNotFound {
		t.Fatalf("second take: %d %s", w.Code, w.Body.String())
	}

	// Text-only items come back with an empty images array, not null.
	w = httptest.NewRecorder()
	s.handleChatQueueTake(w, httptest.NewRequest(http.MethodPost,
		"/api/chat/queue/take?id="+id+"&position="+strconv.FormatInt(snap.Items[0].Position, 10), nil))
	if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"images":[]`) {
		t.Fatalf("text take: %d %s", w.Code, w.Body.String())
	}
}

func TestChatQueueTakeRejectsBadRequests(t *testing.T) {
	s, id := newQueueServer(t)
	tests := []struct {
		name   string
		method string
		url    string
		want   int
	}{
		{"wrong method", http.MethodGet, "/api/chat/queue/take?id=" + id + "&position=1", http.StatusMethodNotAllowed},
		{"missing position", http.MethodPost, "/api/chat/queue/take?id=" + id, http.StatusBadRequest},
		{"bad position", http.MethodPost, "/api/chat/queue/take?id=" + id + "&position=x", http.StatusBadRequest},
		{"unknown session", http.MethodPost, "/api/chat/queue/take?id=2099-01-01T00-00-00.000Z_unknown.jsonl&position=1", http.StatusNotFound},
		{"missing item", http.MethodPost, "/api/chat/queue/take?id=" + id + "&position=42", http.StatusNotFound},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			s.handleChatQueueTake(w, httptest.NewRequest(tc.method, tc.url, nil))
			if w.Code != tc.want {
				t.Fatalf("code=%d want %d body=%s", w.Code, tc.want, w.Body.String())
			}
		})
	}
}

func TestDrainerSendsQueuedImages(t *testing.T) {
	fake := &fakeSender{sendCh: make(chan struct{}, 1)}
	s, d, id := newDrainerServer(t, fake)
	images := []chat.Image{
		{Type: "image", Data: "Zmlyc3Q=", MimeType: "image/png"},
		{Type: "image", Data: "c2Vjb25k", MimeType: "image/jpeg"},
	}
	if _, err := s.chatQueue.Add(id, "", "", images, ""); err != nil {
		t.Fatal(err)
	}
	d.drainSession(id)
	select {
	case <-fake.sendCh:
	case <-time.After(2 * time.Second):
		t.Fatal("expected Send")
	}
	_, _, req := fake.sentInfo()
	if req.Message != "" || len(req.Images) != 2 || req.Images[0] != images[0] || req.Images[1] != images[1] {
		t.Fatalf("Send req=%#v want images %#v", req, images)
	}
	if snap, err := s.chatQueue.List(id); err != nil || len(snap.Items) != 0 {
		t.Fatalf("still listed: %+v, %v", snap, err)
	}
	// The copy stays until pi has used the message.
	s.settleCopiesOf(s.chatQueue.Owner, id, workers.CopyUsed, nil, workers.CopyUsed != workers.CopyUnsure)
	var orphans int
	s.db.QueryRow(`SELECT COUNT(*) FROM chat_queue_images`).Scan(&orphans)
	if orphans != 0 {
		t.Fatalf("drain left %d image rows", orphans)
	}
}

// A database written by a pi-web build without image support (items + state
// tables only, with rows) must upgrade in place: initDB adds the images table
// and the old text items still list and drain.
func TestInitDBMigratesPreImageQueue(t *testing.T) {
	dir := t.TempDir()
	old, err := sql.Open("sqlite", filepath.Join(dir, "pi-web.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	for _, stmt := range []string{
		`CREATE TABLE chat_queue_items (
			session_id   TEXT NOT NULL,
			position     INTEGER NOT NULL,
			message      TEXT NOT NULL,
			display_text TEXT NOT NULL,
			created_at   DATETIME NOT NULL,
			PRIMARY KEY (session_id, position)
		)`,
		`CREATE TABLE chat_queue_state (
			session_id    TEXT PRIMARY KEY,
			paused        INTEGER NOT NULL DEFAULT 0,
			next_position INTEGER NOT NULL DEFAULT 1,
			updated_at    DATETIME NOT NULL
		)`,
		`INSERT INTO chat_queue_items VALUES ('legacy', 1, 'old one', 'old one', '2026-01-01 00:00:00')`,
		`INSERT INTO chat_queue_items VALUES ('legacy', 2, 'old two', 'shown two', '2026-01-01 00:00:01')`,
		`INSERT INTO chat_queue_state VALUES ('legacy', 0, 3, '2026-01-01 00:00:01')`,
	} {
		if _, err := old.Exec(stmt); err != nil {
			t.Fatalf("old schema: %v", err)
		}
	}
	old.Close()

	db, err := initDB(dir)
	if err != nil {
		t.Fatalf("initDB: %v", err)
	}
	defer db.Close()
	var name string
	if err := db.QueryRow(`SELECT name FROM sqlite_master WHERE type='table' AND name='chat_queue_images'`).Scan(&name); err != nil {
		t.Fatalf("chat_queue_images not created: %v", err)
	}
	store := chatqueue.NewStore(db)
	snap, err := store.List("legacy")
	if err != nil {
		t.Fatalf("List: %v", err)
	}
	if len(snap.Items) != 2 || snap.Items[0].Message != "old one" || snap.Items[1].DisplayText != "shown two" ||
		snap.Items[0].ImageCount != 0 {
		t.Fatalf("legacy items=%#v", snap.Items)
	}
	item, ok, err := store.PopHead("legacy")
	if err != nil || !ok || item.Message != "old one" || len(item.Images) != 0 {
		t.Fatalf("PopHead legacy ok=%v err=%v item=%#v", ok, err, item)
	}
	added, err := store.Add("legacy", "new", "", []chat.Image{{Type: "image", Data: "eA==", MimeType: "image/png"}}, "")
	if err != nil || added.Position != 3 {
		t.Fatalf("Add after migrate: pos=%d err=%v", added.Position, err)
	}
}
