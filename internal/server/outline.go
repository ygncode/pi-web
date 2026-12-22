package server

import (
	"strings"
	"unicode/utf8"
)

const (
	outlineTextRunes     = 200
	outlineArgumentRunes = 120
)

// outlineMessageFields are the message fields an outline stub keeps; the tree,
// filters, search and session stats read nothing else.
var outlineMessageFields = []string{"role", "timestamp", "model", "provider", "stopReason", "toolName", "toolCallId", "isError", "usage"}

// outlineEntries returns one lightweight stub per entry, in order, so the
// browser can build the whole outline while only a tail of full entries is
// loaded. Entries come from the session cache and are shared, so every changed
// level is a fresh map and the originals are never written.
func outlineEntries(entries []map[string]any) []map[string]any {
	out := make([]map[string]any, len(entries))
	for i, entry := range entries {
		out[i] = outlineEntry(entry)
	}
	return out
}

func outlineEntry(entry map[string]any) map[string]any {
	stub := make(map[string]any, len(entry)+1)
	for k, v := range entry {
		stub[k] = v
	}
	stub["stub"] = true

	typ, _ := entry["type"].(string)
	switch typ {
	case "message":
		if message, ok := entry["message"].(map[string]any); ok {
			stub["message"] = outlineMessage(message)
		}
	case "custom_message":
		if content, ok := entry["content"]; ok {
			stub["content"] = truncateRunes(concatText(content), outlineTextRunes)
		}
	case "branch_summary":
		if summary, ok := entry["summary"].(string); ok {
			stub["summary"] = truncateRunes(summary, outlineTextRunes)
		}
	case "compaction":
		delete(stub, "summary")
	}
	return stub
}

func outlineMessage(message map[string]any) map[string]any {
	stub := make(map[string]any, len(outlineMessageFields)+3)
	for _, k := range outlineMessageFields {
		if v, ok := message[k]; ok {
			stub[k] = v
		}
	}
	for _, k := range []string{"errorMessage", "command"} {
		if s, ok := message[k].(string); ok {
			stub[k] = truncateRunes(s, outlineTextRunes)
		}
	}

	role, _ := message["role"].(string)
	content := []any{}
	if role == "toolResult" {
		stub["content"] = content
		return stub
	}
	if text := concatText(message["content"]); text != "" {
		content = append(content, map[string]any{"type": "text", "text": truncateRunes(text, outlineTextRunes)})
	}
	if role == "assistant" {
		blocks, _ := message["content"].([]any)
		for _, item := range blocks {
			block, ok := item.(map[string]any)
			if !ok || block["type"] != "toolCall" {
				continue
			}
			content = append(content, map[string]any{
				"type":      "toolCall",
				"id":        block["id"],
				"name":      block["name"],
				"arguments": outlineArguments(block["arguments"]),
			})
		}
	}
	stub["content"] = content
	return stub
}

func outlineArguments(arguments any) map[string]any {
	args, _ := arguments.(map[string]any)
	out := make(map[string]any, len(args))
	for k, v := range args {
		if s, ok := v.(string); ok {
			out[k] = truncateRunes(s, outlineArgumentRunes)
		}
	}
	return out
}

// concatText mirrors the browser's extractContent: a string as-is, or the
// text blocks of a content array joined without separators. It stops once the
// result is long enough to fill an outline preview, so long replies aren't
// copied in full.
func concatText(content any) string {
	switch c := content.(type) {
	case string:
		return c
	case []any:
		var b strings.Builder
		for _, item := range c {
			if block, ok := item.(map[string]any); ok && block["type"] == "text" {
				if text, ok := block["text"].(string); ok {
					b.WriteString(text)
				}
				if b.Len() >= outlineTextRunes*utf8.UTFMax {
					break
				}
			}
		}
		return b.String()
	}
	return ""
}

func truncateRunes(s string, n int) string {
	count := 0
	for i := range s {
		if count == n {
			return s[:i]
		}
		count++
	}
	return s
}
