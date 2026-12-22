package server

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"unicode/utf8"

	"pi-web/internal/sessions"
	"pi-web/internal/ui"
)

// "ü" and "猫" are multi-byte in UTF-8, so byte-based cutting would split them.
var (
	longText = strings.Repeat("ü猫", 300)
	longArg  = strings.Repeat("猫", 500)
)

func runes(s string, n int) string { return string([]rune(s)[:n]) }

func TestOutlineEntry(t *testing.T) {
	usage := map[string]any{"input": 10.0, "output": 5.0, "cost": map[string]any{"total": 0.01}}
	cases := []struct {
		name  string
		entry map[string]any
		want  map[string]any
	}{
		{
			name: "user message with string content",
			entry: map[string]any{"type": "message", "id": "u1", "parentId": nil, "timestamp": "t",
				"message": map[string]any{"role": "user", "content": longText, "timestamp": 1.0}},
			want: map[string]any{"type": "message", "id": "u1", "parentId": nil, "timestamp": "t", "stub": true,
				"message": map[string]any{"role": "user", "timestamp": 1.0,
					"content": []any{map[string]any{"type": "text", "text": runes(longText, 200)}}}},
		},
		{
			name: "user message with image only",
			entry: map[string]any{"type": "message", "id": "u2",
				"message": map[string]any{"role": "user", "content": []any{map[string]any{"type": "image", "data": "BASE64"}}}},
			want: map[string]any{"type": "message", "id": "u2", "stub": true,
				"message": map[string]any{"role": "user", "content": []any{}}},
		},
		{
			name: "assistant drops thinking, signatures, diagnostics and non-string arguments",
			entry: map[string]any{"type": "message", "id": "a1", "parentId": "u1",
				"message": map[string]any{
					"role": "assistant", "model": "m", "provider": "p", "stopReason": "toolUse", "usage": usage,
					"errorMessage": longText, "api": "x", "responseId": "r", "durationMs": 9.0,
					"diagnostics": map[string]any{"request": "HUGE"},
					"content": []any{
						map[string]any{"type": "thinking", "thinking": "secret", "thinkingSignature": "SIG"},
						map[string]any{"type": "text", "text": strings.Repeat("a", 150), "textSignature": "SIG"},
						map[string]any{"type": "text", "text": strings.Repeat("ü", 100)},
						map[string]any{"type": "toolCall", "id": "c1", "name": "bash", "arguments": map[string]any{
							"command": longArg, "timeout": 30.0, "opts": map[string]any{"x": "y"}}},
						map[string]any{"type": "toolCall", "id": "c2", "name": "read"},
					},
				}},
			want: map[string]any{"type": "message", "id": "a1", "parentId": "u1", "stub": true,
				"message": map[string]any{
					"role": "assistant", "model": "m", "provider": "p", "stopReason": "toolUse", "usage": usage,
					"errorMessage": runes(longText, 200),
					"content": []any{
						map[string]any{"type": "text", "text": strings.Repeat("a", 150) + strings.Repeat("ü", 50)},
						map[string]any{"type": "toolCall", "id": "c1", "name": "bash",
							"arguments": map[string]any{"command": runes(longArg, 120)}},
						map[string]any{"type": "toolCall", "id": "c2", "name": "read", "arguments": map[string]any{}},
					},
				}},
		},
		{
			name: "toolResult content is empty",
			entry: map[string]any{"type": "message", "id": "r1",
				"message": map[string]any{"role": "toolResult", "toolName": "bash", "toolCallId": "c1", "isError": true,
					"details": map[string]any{"diff": "big"},
					"content": []any{map[string]any{"type": "text", "text": "output"}, map[string]any{"type": "image", "data": "B64"}}}},
			want: map[string]any{"type": "message", "id": "r1", "stub": true,
				"message": map[string]any{"role": "toolResult", "toolName": "bash", "toolCallId": "c1", "isError": true,
					"content": []any{}}},
		},
		{
			name: "bashExecution command truncated",
			entry: map[string]any{"type": "message", "id": "b1",
				"message": map[string]any{"role": "bashExecution", "command": longText, "output": "lots", "exitCode": 0.0}},
			want: map[string]any{"type": "message", "id": "b1", "stub": true,
				"message": map[string]any{"role": "bashExecution", "command": runes(longText, 200), "content": []any{}}},
		},
		{
			name: "custom_message text content",
			entry: map[string]any{"type": "custom_message", "id": "cm", "customType": "note", "display": true,
				"content": []any{map[string]any{"type": "text", "text": longText}, map[string]any{"type": "image", "data": "B64"}}},
			want: map[string]any{"type": "custom_message", "id": "cm", "customType": "note", "display": true, "stub": true,
				"content": runes(longText, 200)},
		},
		{
			name:  "branch_summary summary truncated",
			entry: map[string]any{"type": "branch_summary", "id": "bs", "fromId": "x", "summary": longText},
			want:  map[string]any{"type": "branch_summary", "id": "bs", "fromId": "x", "stub": true, "summary": runes(longText, 200)},
		},
		{
			name:  "compaction drops summary",
			entry: map[string]any{"type": "compaction", "id": "co", "tokensBefore": 1000.0, "firstKeptEntryId": "k", "summary": longText},
			want:  map[string]any{"type": "compaction", "id": "co", "tokensBefore": 1000.0, "firstKeptEntryId": "k", "stub": true},
		},
		{
			name:  "label unchanged",
			entry: map[string]any{"type": "label", "id": "l", "targetId": "a1", "label": "keep"},
			want:  map[string]any{"type": "label", "id": "l", "targetId": "a1", "label": "keep", "stub": true},
		},
		{
			name:  "model_change unchanged",
			entry: map[string]any{"type": "model_change", "id": "mc", "provider": "p", "modelId": "m"},
			want:  map[string]any{"type": "model_change", "id": "mc", "provider": "p", "modelId": "m", "stub": true},
		},
		{
			name:  "custom unchanged",
			entry: map[string]any{"type": "custom", "id": "cu", "customType": "x", "data": map[string]any{"k": "v"}},
			want:  map[string]any{"type": "custom", "id": "cu", "customType": "x", "data": map[string]any{"k": "v"}, "stub": true},
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			before := mustJSON(t, tc.entry)
			got := outlineEntry(tc.entry)
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("stub mismatch\n got %s\nwant %s", mustJSON(t, got), mustJSON(t, tc.want))
			}
			if after := mustJSON(t, tc.entry); after != before {
				t.Errorf("source entry mutated\nbefore %s\n after %s", before, after)
			}
		})
	}
}

func TestTruncateRunes(t *testing.T) {
	cases := []struct {
		in   string
		n    int
		want string
	}{
		{"", 3, ""},
		{"abc", 3, "abc"},
		{"abcd", 3, "abc"},
		{"ü猫ü猫", 3, "ü猫ü"},
		{"猫", 0, ""},
	}
	for _, tc := range cases {
		got := truncateRunes(tc.in, tc.n)
		if got != tc.want || !utf8.ValidString(got) {
			t.Errorf("truncateRunes(%q, %d) = %q, want %q", tc.in, tc.n, got, tc.want)
		}
	}
}

func mustJSON(t *testing.T, v any) string {
	t.Helper()
	b, err := json.Marshal(v)
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// writeRichSession writes a header plus n entries cycling through the entry
// types the outline cuts down, each carrying fields the stubs must drop.
func writeRichSession(t *testing.T, root string, n int) {
	t.Helper()
	dir := filepath.Join(root, "proj")
	cwd := filepath.Join(root, "cwd")
	for _, d := range []string{dir, cwd} {
		if err := os.MkdirAll(d, 0755); err != nil {
			t.Fatal(err)
		}
	}
	var b strings.Builder
	b.WriteString(`{"type":"session","version":3,"id":"sid","timestamp":"2026-05-06T00:00:00.000Z","cwd":` + jsonString(cwd) + `}` + "\n")
	text := jsonString(longText)
	parent := "null"
	for i := 0; i < n; i++ {
		id := fmt.Sprintf("id%06d", i)
		head := fmt.Sprintf(`"id":"%s","parentId":%s,"timestamp":"2026-05-06T00:00:00.000Z"`, id, parent)
		switch i % 5 {
		case 0:
			fmt.Fprintf(&b, `{"type":"message",%s,"message":{"role":"user","content":%s}}`, head, text)
		case 1:
			fmt.Fprintf(&b, `{"type":"message",%s,"message":{"role":"assistant","model":"m","usage":{"input":1,"output":2},"diagnostics":{"request":"HUGE"},"content":[{"type":"thinking","thinking":"THOUGHT","thinkingSignature":"SIG"},{"type":"text","text":%s},{"type":"toolCall","id":"c%d","name":"bash","arguments":{"command":%s,"n":1}}]}}`, head, text, i, text)
		case 2:
			fmt.Fprintf(&b, `{"type":"message",%s,"message":{"role":"toolResult","toolName":"bash","toolCallId":"c%d","content":[{"type":"text","text":"RESULT BODY"},{"type":"image","data":"IMAGEDATA"}]}}`, head, i-1)
		case 3:
			fmt.Fprintf(&b, `{"type":"custom_message",%s,"customType":"note","display":true,"content":%s}`, head, text)
		case 4:
			fmt.Fprintf(&b, `{"type":"compaction",%s,"tokensBefore":5,"summary":"COMPACTION SUMMARY"}`, head)
		}
		b.WriteString("\n")
		parent = `"` + id + `"`
	}
	if err := os.WriteFile(filepath.Join(dir, "s.jsonl"), []byte(b.String()), 0644); err != nil {
		t.Fatal(err)
	}
}

type sessionResponse struct {
	Entries []map[string]any `json:"entries"`
	Outline []map[string]any `json:"outline"`
	Total   int              `json:"total"`
	From    int              `json:"from"`
}

func getSession(t *testing.T, s *Server, query string) (sessionResponse, map[string]json.RawMessage) {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, "/api/session?id=s.jsonl"+query, nil)
	w := httptest.NewRecorder()
	s.handleApiSession(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, body = %s", w.Code, w.Body.String())
	}
	var resp sessionResponse
	var raw map[string]json.RawMessage
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(w.Body.Bytes(), &raw); err != nil {
		t.Fatal(err)
	}
	return resp, raw
}

func cachedEntriesJSON(t *testing.T, s *Server) string {
	t.Helper()
	resolved, err := s.cache.Resolve(s.sessionsDir, "s.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	return mustJSON(t, resolved.Session.Entries)
}

func TestLargeSessionDefaults(t *testing.T) {
	if os.Getenv("PI_WEB_LARGE_SESSION_THRESHOLD") != "" || os.Getenv("PI_WEB_LARGE_SESSION_TAIL_ENTRIES") != "" {
		t.Skip("large-session env overrides set")
	}
	if ui.LargeSessionThreshold != 200 || ui.LargeSessionTailEntries != 150 {
		t.Errorf("threshold/tail = %d/%d, want 200/150", ui.LargeSessionThreshold, ui.LargeSessionTailEntries)
	}
}

func TestHandleApiSession_OutlineOnlyOnCutPaginatedLoad(t *testing.T) {
	large := ui.LargeSessionThreshold + 50 // entries incl. header = large+1
	cases := []struct {
		name        string
		messages    int
		query       string
		wantOutline bool
		wantEntries int
		wantFrom    int
	}{
		{"paginate over threshold", large, "&paginate=1", true, ui.LargeSessionTailEntries, large + 1 - ui.LargeSessionTailEntries},
		{"paginate under threshold", ui.LargeSessionThreshold - 1, "&paginate=1", false, ui.LargeSessionThreshold, 0},
		{"from/count window", large, "&from=10&count=20", false, 20, 10},
		{"from/count window at start", large, "&from=0&count=20", false, 20, 0},
		{"from/count wins over paginate", large, "&paginate=1&from=10&count=20", false, 20, 10},
		{"full mode", large, "", false, large + 1, 0},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			root := t.TempDir()
			writeRichSession(t, root, tc.messages)
			s := &Server{sessionsDir: root, cache: sessions.NewCache()}
			before := cachedEntriesJSON(t, s)

			resp, raw := getSession(t, s, tc.query)

			if after := cachedEntriesJSON(t, s); after != before {
				t.Error("cached session entries were mutated")
			}
			if len(resp.Entries) != tc.wantEntries || resp.From != tc.wantFrom || resp.Total != tc.messages+1 {
				t.Fatalf("entries/from/total = %d/%d/%d, want %d/%d/%d",
					len(resp.Entries), resp.From, resp.Total, tc.wantEntries, tc.wantFrom, tc.messages+1)
			}
			_, hasOutline := raw["outline"]
			if hasOutline != tc.wantOutline {
				t.Fatalf("outline present = %v, want %v", hasOutline, tc.wantOutline)
			}
			if !tc.wantOutline {
				return
			}
			if len(resp.Outline) != resp.Total {
				t.Fatalf("outline len = %d, want total %d", len(resp.Outline), resp.Total)
			}
			if resp.Outline[0]["type"] != "session" {
				t.Errorf("outline[0] = %v, want the session header entry", resp.Outline[0])
			}
			for i, stub := range resp.Outline[1:] {
				if want := fmt.Sprintf("id%06d", i); stub["id"] != want || stub["stub"] != true {
					t.Fatalf("outline[%d] = id %v stub %v, want id %s stub true", i+1, stub["id"], stub["stub"], want)
				}
			}
			for i, entry := range resp.Entries {
				if entry["id"] != resp.Outline[resp.From+i]["id"] || entry["stub"] != nil {
					t.Fatalf("entries[%d] id %v is not the full entry at outline[%d]", i, entry["id"], resp.From+i)
				}
			}
			outlineJSON := string(raw["outline"])
			for _, dropped := range []string{"HUGE", "THOUGHT", "SIG", "RESULT BODY", "IMAGEDATA", "COMPACTION SUMMARY", longText} {
				if strings.Contains(outlineJSON, dropped) {
					t.Errorf("outline still contains %.20q", dropped)
				}
			}
		})
	}
}

func TestSessionBootstrap_OutlineMatchesPaginate(t *testing.T) {
	for _, messages := range []int{ui.LargeSessionThreshold + 50, ui.LargeSessionThreshold - 1} {
		t.Run(fmt.Sprintf("messages=%d", messages), func(t *testing.T) {
			root := t.TempDir()
			writeRichSession(t, root, messages)
			s := &Server{sessionsDir: root, cache: sessions.NewCache()}
			before := cachedEntriesJSON(t, s)

			raw, err := base64.StdEncoding.DecodeString(s.sessionBootstrap("s.jsonl"))
			if err != nil {
				t.Fatal(err)
			}
			var boot struct {
				Data map[string]json.RawMessage `json:"data"`
			}
			if err := json.Unmarshal(raw, &boot); err != nil {
				t.Fatal(err)
			}
			_, paginated := getSession(t, s, "&paginate=1")

			if string(boot.Data["outline"]) != string(paginated["outline"]) {
				t.Errorf("bootstrap outline differs from paginate=1 (bootstrap %d bytes, paginate %d bytes)",
					len(boot.Data["outline"]), len(paginated["outline"]))
			}
			_, wantOutline := paginated["outline"]
			if wantOutline != (messages > ui.LargeSessionThreshold) {
				t.Errorf("paginate=1 outline present = %v for %d messages", wantOutline, messages)
			}
			for _, k := range []string{"entries", "total", "from"} {
				if string(boot.Data[k]) != string(paginated[k]) {
					t.Errorf("bootstrap %s differs from paginate=1", k)
				}
			}
			if after := cachedEntriesJSON(t, s); after != before {
				t.Error("cached session entries were mutated")
			}
		})
	}
}
