package server

import (
	"encoding/base64"
	"errors"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"maps"
	"net/http"
	"os"
	"slices"
	"strconv"
	"strings"
)

// browserEntries returns entries without the fields the browser never reads
// but that dominate long sessions: message.diagnostics (pi's full request
// record) and the provider signatures on content blocks. Entries come from the
// session cache and are shared, so only the maps that change are copied.
func browserEntries(entries []map[string]any) []map[string]any {
	out := make([]map[string]any, len(entries))
	for i, entry := range entries {
		out[i] = browserEntry(entry)
	}
	return out
}

func browserEntry(entry map[string]any) map[string]any {
	message, ok := entry["message"].(map[string]any)
	if !ok {
		return entry
	}
	_, hasDiagnostics := message["diagnostics"]
	content, _ := message["content"].([]any)
	strippedContent, contentChanged := stripContentSignatures(content)
	if !hasDiagnostics && !contentChanged {
		return entry
	}

	strippedMessage := make(map[string]any, len(message))
	for k, v := range message {
		if k != "diagnostics" {
			strippedMessage[k] = v
		}
	}
	if contentChanged {
		strippedMessage["content"] = strippedContent
	}

	strippedEntry := make(map[string]any, len(entry))
	for k, v := range entry {
		strippedEntry[k] = v
	}
	strippedEntry["message"] = strippedMessage
	return strippedEntry
}

func stripContentSignatures(content []any) ([]any, bool) {
	var out []any
	for i, item := range content {
		block, ok := item.(map[string]any)
		if !ok {
			continue
		}
		_, hasThinking := block["thinkingSignature"]
		_, hasText := block["textSignature"]
		if !hasThinking && !hasText {
			continue
		}
		if out == nil {
			out = make([]any, len(content))
			copy(out, content)
		}
		strippedBlock := make(map[string]any, len(block))
		for k, v := range block {
			if k != "thinkingSignature" && k != "textSignature" {
				strippedBlock[k] = v
			}
		}
		out[i] = strippedBlock
	}
	return out, out != nil
}

// withoutResultImages replaces the data of pictures in tool results with their size.
// They are most of a session's bytes, and the page shows them only inside an opened
// step. Pictures in the user's own messages stay, and so does one whose size cannot
// be read: the page reserves the room before the picture arrives.
func withoutResultImages(entries []map[string]any) []map[string]any {
	out := make([]map[string]any, len(entries))
	for i, entry := range entries {
		out[i] = entry
		message, _ := entry["message"].(map[string]any)
		content, _ := message["content"].([]any)
		if message["role"] != "toolResult" || !slices.ContainsFunc(content, isImageBlock) {
			continue
		}
		light := slices.Clone(content)
		for j, item := range content {
			if !isImageBlock(item) {
				continue
			}
			block := item.(map[string]any)
			data, _ := block["data"].(string)
			size, _, err := image.DecodeConfig(base64.NewDecoder(base64.StdEncoding, strings.NewReader(data)))
			if err == nil {
				light[j] = map[string]any{
					"type": "image", "mimeType": block["mimeType"],
					"omitted": true, "width": size.Width, "height": size.Height,
				}
			}
		}
		out[i] = maps.Clone(entry)
		lightMessage := maps.Clone(message)
		lightMessage["content"] = light
		out[i]["message"] = lightMessage
	}
	return out
}

func isImageBlock(item any) bool {
	block, _ := item.(map[string]any)
	return block["type"] == "image"
}

// handleApiSessionRaw serves the session file exactly as stored, so "Download
// JSONL" keeps the fields /api/session strips for the browser.
func (s *Server) handleApiSessionRaw(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	id := r.URL.Query().Get("id")
	resolved, err := s.cache.Resolve(s.sessionsDir, id)
	if resolveOrWriteError(w, err) {
		return
	}
	file, err := os.Open(resolved.Path)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			writeJSONError(w, http.StatusNotFound, "session not found")
		} else {
			writeJSONError(w, http.StatusInternalServerError, err.Error())
		}
		return
	}
	defer file.Close()

	w.Header().Set("Content-Type", "application/x-ndjson")
	w.Header().Set("Content-Disposition", `attachment; filename=`+strconv.Quote(id))
	if r.Method == http.MethodHead {
		return
	}
	_, _ = io.Copy(w, file)
}
