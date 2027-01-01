package server

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/sessions"
	"pi-web/internal/ui"
)

// A 3x2 PNG.
const testPNG = "iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAEElEQVR4nGP4z8AAQQxwFgBB0gX7h/C5SAAAAABJRU5ErkJggg=="

func openingServer(t *testing.T, messages int) *Server {
	t.Helper()
	root := t.TempDir()
	writeSessionWithNMessages(t, root, "proj", "s.jsonl", messages)
	return &Server{sessionsDir: root, cache: sessions.NewCache()}
}

func getRaw(t *testing.T, s *Server, query string) map[string]any {
	t.Helper()
	w := httptest.NewRecorder()
	s.handleApiSession(w, httptest.NewRequest(http.MethodGet, "/api/session?id=s.jsonl"+query, nil))
	if w.Code != http.StatusOK {
		t.Fatalf("%s: status %d: %s", query, w.Code, w.Body)
	}
	var data map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &data); err != nil {
		t.Fatal(err)
	}
	return data
}

// The page shows it and cycles from it, also when the entry that set it is not in the reply.
func TestOpeningReplyHasTheThinkingLevelSetBeforeItsEntries(t *testing.T) {
	s := openingServer(t, ui.LargeSessionThreshold+100)
	path := filepath.Join(s.sessionsDir, "proj", "s.jsonl")
	content, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	header, messages, _ := strings.Cut(string(content), "\n")
	change := `{"type":"thinking_level_change","id":"level","parentId":null,"timestamp":"2026-05-06T00:00:00.000Z","thinkingLevel":"high"}`
	if err := os.WriteFile(path, []byte(header+"\n"+change+"\n"+messages), 0o644); err != nil {
		t.Fatal(err)
	}
	opening := getRaw(t, s, "&paginate=1&outline=later&images=later")
	if opening["from"] == 0.0 || opening["thinkingLevel"] != "high" {
		t.Errorf("from/thinkingLevel = %v/%v, want a later start and high", opening["from"], opening["thinkingLevel"])
	}
}

func TestOpeningReplyAndItsPartsAddUpToThePaginatedReply(t *testing.T) {
	s := openingServer(t, ui.LargeSessionThreshold+100)
	paginated := getRaw(t, s, "&paginate=1")
	opening := getRaw(t, s, "&paginate=1&outline=later&images=later")

	entries := opening["entries"].([]any)
	if len(entries) != openingEntries {
		t.Fatalf("%d entries, want %d", len(entries), openingEntries)
	}
	if _, ok := opening["outline"]; ok {
		t.Error("the opening reply has an outline")
	}
	if opening["tailFrom"] != paginated["from"] || opening["total"] != paginated["total"] || opening["hash"] != paginated["hash"] {
		t.Errorf("tailFrom/total/hash = %v/%v/%v, want %v/%v/%v", opening["tailFrom"], opening["total"], opening["hash"],
			paginated["from"], paginated["total"], paginated["hash"])
	}

	held := fmt.Sprintf("&until=%v&hash=%v", opening["total"], opening["hash"])
	from, tailFrom := opening["from"].(float64), opening["tailFrom"].(float64)
	rest := getRaw(t, s, fmt.Sprintf("&from=%v&count=%v&images=later%s", tailFrom, from-tailFrom, held))
	joined := append(rest["entries"].([]any), entries...)
	if mustJSON(t, joined) != mustJSON(t, paginated["entries"]) {
		t.Error("the parts are not the paginated tail")
	}
	outline := getRaw(t, s, "&from=0&count=0&outline=only"+held)
	if mustJSON(t, outline["outline"]) != mustJSON(t, paginated["outline"]) {
		t.Error("the outline differs from the paginated one")
	}
	if _, ok := outline["entries"]; ok {
		t.Error("the outline reply has entries")
	}
}

func TestOpeningReplyOfASmallSessionIsComplete(t *testing.T) {
	s := openingServer(t, ui.LargeSessionThreshold-1)
	opening := getRaw(t, s, "&paginate=1&outline=later&images=later")
	if n := len(opening["entries"].([]any)); n != ui.LargeSessionThreshold || opening["from"] != 0.0 || opening["tailFrom"] != 0.0 {
		t.Errorf("entries/from/tailFrom = %d/%v/%v, want all of them", n, opening["from"], opening["tailFrom"])
	}
}

func TestPartsAreRefusedWhenTheFileWasReplaced(t *testing.T) {
	s := openingServer(t, ui.LargeSessionThreshold+100)
	opening := getRaw(t, s, "&paginate=1&outline=later")
	held := fmt.Sprintf("&until=%v&hash=%v", opening["total"], opening["hash"])
	path := filepath.Join(s.sessionsDir, "proj", "s.jsonl")
	original, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	queries := []string{"&from=0&count=5" + held, "&from=0&count=0&outline=only" + held}

	appended := `{"type":"message","id":"new","parentId":null,"message":{"role":"user","content":"new"}}` + "\n"
	if err := os.WriteFile(path, append(original, appended...), 0o644); err != nil {
		t.Fatal(err)
	}
	for _, query := range queries {
		data := getRaw(t, s, query)
		if data["reset"] != nil {
			t.Errorf("%s: refused after an append", query)
		}
		if outline, ok := data["outline"].([]any); ok && len(outline) != int(opening["total"].(float64)) {
			t.Errorf("the outline has %d entries, want those the page holds", len(outline))
		}
	}

	replaced := map[string][]byte{
		"changed":   []byte(strings.Replace(string(original), `"content":"m3"`, `"content":"other"`, 1)),
		"shortened": original[:len(original)/2],
	}
	for name, content := range replaced {
		if err := os.WriteFile(path, content, 0o644); err != nil {
			t.Fatal(err)
		}
		for _, query := range queries {
			if data := getRaw(t, s, query); data["reset"] != true || data["entries"] != nil || data["outline"] != nil {
				t.Errorf("%s file, %s: not refused", name, query)
			}
		}
	}
}

func TestUntilMustBeANumber(t *testing.T) {
	s := openingServer(t, 1)
	w := httptest.NewRecorder()
	s.handleApiSession(w, httptest.NewRequest(http.MethodGet, "/api/session?id=s.jsonl&until=-1&hash=x", nil))
	if w.Code != http.StatusBadRequest {
		t.Errorf("status %d, want 400", w.Code)
	}
}

func TestImagesOfToolResultsComeLater(t *testing.T) {
	root := t.TempDir()
	dir := filepath.Join(root, "proj")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	image := func(data string) string {
		return `{"type":"image","mimeType":"image/png","data":"` + data + `"}`
	}
	file := strings.Join([]string{
		`{"type":"session","version":3,"id":"sid","timestamp":"2026-05-06T00:00:00.000Z","cwd":` + jsonString(root) + `}`,
		`{"type":"message","id":"user","parentId":null,"message":{"role":"user","content":[` + image(testPNG) + `]}}`,
		`{"type":"message","id":"result","parentId":"user","message":{"role":"toolResult","toolCallId":"c","content":[{"type":"text","text":"done"},` + image(testPNG) + `,` + image("bm90IGEgcGljdHVyZQ==") + `]}}`,
	}, "\n") + "\n"
	if err := os.WriteFile(filepath.Join(dir, "s.jsonl"), []byte(file), 0o644); err != nil {
		t.Fatal(err)
	}
	s := &Server{sessionsDir: root, cache: sessions.NewCache()}
	complete := getRaw(t, s, "")
	since := fmt.Sprintf("&since=0&hash=%s", sessions.Session{PrefixHashes: []uint64{}}.PrefixHash(0))

	raw, err := base64.StdEncoding.DecodeString(s.sessionBootstrap("s.jsonl"))
	if err != nil {
		t.Fatal(err)
	}
	var boot struct{ Data map[string]any }
	if err := json.Unmarshal(raw, &boot); err != nil {
		t.Fatal(err)
	}
	replies := map[string]map[string]any{"the page itself": boot.Data}
	for _, query := range []string{"&images=later", "&paginate=1&images=later", "&paginate=1&outline=later&images=later", "&from=0&count=3&images=later", since + "&images=later"} {
		replies[query] = getRaw(t, s, query)
	}
	for name, data := range replies {
		entries := data["entries"].([]any)
		if mustJSON(t, entries[1]) != mustJSON(t, complete["entries"].([]any)[1]) {
			t.Errorf("%s: the picture of the user's message changed", name)
		}
		content := entries[2].(map[string]any)["message"].(map[string]any)["content"].([]any)
		want := `[{"text":"done","type":"text"},{"height":2,"mimeType":"image/png","omitted":true,"type":"image","width":3},` +
			`{"data":"bm90IGEgcGljdHVyZQ==","mimeType":"image/png","type":"image"}]`
		if got := mustJSON(t, content); got != want {
			t.Errorf("%s: content = %s\nwant %s", name, got, want)
		}
	}
	if after := getRaw(t, s, ""); mustJSON(t, after) != mustJSON(t, complete) {
		t.Error("a reply without this parameter changed")
	}
	if one := getRaw(t, s, "&from=2&count=1"); mustJSON(t, one["entries"].([]any)[0]) != mustJSON(t, complete["entries"].([]any)[2]) {
		t.Error("the entry alone does not have its pictures")
	}
}

func TestPrecedingRootedEntry(t *testing.T) {
	entry := func(typ, id string, parent any) map[string]any {
		return map[string]any{"type": typ, "id": id, "parentId": parent}
	}
	header := entry("session", "header", nil)
	cases := map[string]struct {
		before []map[string]any
		want   string
	}{
		"nothing":            {nil, ""},
		"only the header":    {[]map[string]any{header}, ""},
		"a conversation":     {[]map[string]any{header, entry("message", "a", nil), entry("message", "b", "a")}, "b"},
		"a label at the end": {[]map[string]any{entry("message", "a", nil), entry("label", "l", "a")}, "a"},
		"no root":            {[]map[string]any{entry("message", "b", "gone")}, ""},
	}
	for name, tc := range cases {
		if got := precedingRootedEntry(tc.before); got != tc.want {
			t.Errorf("%s: %q, want %q", name, got, tc.want)
		}
	}
}
