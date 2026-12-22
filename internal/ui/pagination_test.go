package ui

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strings"
	"testing"

	"pi-web/internal/sessions"
)

func sessionWithNEntries(n int) sessions.Session {
	entries := make([]map[string]any, n)
	for i := 0; i < n; i++ {
		entries[i] = map[string]any{
			"type":      "message",
			"id":        fmt.Sprintf("id%06d", i),
			"timestamp": "2026-05-06T00:00:00.000Z",
			"message":   map[string]any{"role": "user", "content": "m"},
		}
	}
	return sessions.Session{
		SessionSummary: sessions.SessionSummary{ID: "test.jsonl", Filename: "test.jsonl", ChatAvailable: true},
		Header:         map[string]any{"cwd": "/tmp", "name": "Test"},
		Entries:        entries,
	}
}

func decodeEmbed(t *testing.T, dataBase64 string) map[string]any {
	t.Helper()
	raw, err := base64.StdEncoding.DecodeString(dataBase64)
	if err != nil {
		t.Fatalf("base64 decode: %v", err)
	}
	var payload map[string]any
	if err := json.Unmarshal(raw, &payload); err != nil {
		t.Fatalf("json decode: %v", err)
	}
	return payload
}

func TestPrepareSessionPageData_SmallSessionNotTruncated(t *testing.T) {
	sess := sessionWithNEntries(LargeSessionThreshold - 1)
	dataBase64, _, _ := prepareSessionPageData(sess, "")

	payload := decodeEmbed(t, dataBase64)
	entries, _ := payload["entries"].([]any)
	if len(entries) != LargeSessionThreshold-1 {
		t.Errorf("expected all %d entries embedded, got %d", LargeSessionThreshold-1, len(entries))
	}
	if truncated, _ := payload["truncated"].(bool); truncated {
		t.Errorf("truncated should be false for small session")
	}
	if from, _ := payload["from"].(float64); from != 0 {
		t.Errorf("from = %v, want 0", from)
	}
	if total, _ := payload["total"].(float64); int(total) != LargeSessionThreshold-1 {
		t.Errorf("total = %v, want %d", total, LargeSessionThreshold-1)
	}
}

// The export/share snapshot has no server to load earlier entries from, so it
// must embed every entry even when the live page would send only a tail.
func TestPrepareSessionPageData_LargeSessionEmbedsAllEntries(t *testing.T) {
	n := LargeSessionThreshold + 500
	sess := sessionWithNEntries(n)
	dataBase64, _, _ := prepareSessionPageData(sess, "")

	payload := decodeEmbed(t, dataBase64)
	assertEmbedsAllEntries(t, payload, n)
}

func TestRenderExportSessionPage_LargeSessionEmbedsAllEntries(t *testing.T) {
	n := LargeSessionThreshold + 500
	html := RenderExportSessionPage(sessionWithNEntries(n), "")

	const open = `<script id="session-data" type="application/json">`
	start := strings.Index(html, open)
	if start < 0 {
		t.Fatal("export page has no session-data script")
	}
	rest := html[start+len(open):]
	end := strings.Index(rest, "</script>")
	if end < 0 {
		t.Fatal("unterminated session-data script")
	}
	assertEmbedsAllEntries(t, decodeEmbed(t, rest[:end]), n)
}

func assertEmbedsAllEntries(t *testing.T, payload map[string]any, n int) {
	t.Helper()
	entries, _ := payload["entries"].([]any)
	if len(entries) != n {
		t.Fatalf("embedded %d entries, want all %d", len(entries), n)
	}
	for i, item := range entries {
		entry, _ := item.(map[string]any)
		if want := fmt.Sprintf("id%06d", i); entry["id"] != want {
			t.Fatalf("entries[%d].id = %v, want %s", i, entry["id"], want)
		}
	}
	if truncated, _ := payload["truncated"].(bool); truncated {
		t.Error("truncated should be false")
	}
	if from, _ := payload["from"].(float64); from != 0 {
		t.Errorf("from = %v, want 0", from)
	}
	if total, _ := payload["total"].(float64); int(total) != n {
		t.Errorf("total = %v, want %d", total, n)
	}
	if _, ok := payload["outline"]; ok {
		t.Error("export must not carry an outline")
	}
}

func TestPrepareSessionPageData_LeafIDIsLastEntryOfLargeSession(t *testing.T) {
	n := LargeSessionThreshold + 100
	sess := sessionWithNEntries(n)
	dataBase64, _, _ := prepareSessionPageData(sess, "")

	payload := decodeEmbed(t, dataBase64)
	leafID, _ := payload["leafId"].(string)
	want := fmt.Sprintf("id%06d", n-1)
	if !strings.Contains(leafID, want) {
		t.Errorf("leafId = %q, want it to contain %q (last entry of full session)", leafID, want)
	}
}
