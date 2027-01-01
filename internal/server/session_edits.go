package server

import (
	"os"
	"path/filepath"
	"strings"

	"pi-web/internal/git"
)

type sessionChange struct {
	git.FileChange
	// EditedHere is set when the session itself wrote the file with a tool.
	EditedHere bool `json:"editedHere,omitempty"`
}

type sessionChanges struct {
	IsRepo    bool            `json:"isRepo"`
	Files     []sessionChange `json:"files"`
	Truncated bool            `json:"truncated"`
}

func markEdited(changes git.ChangedFiles, entries []map[string]any, cwd string) sessionChanges {
	marked := sessionChanges{IsRepo: changes.IsRepo, Files: make([]sessionChange, len(changes.Files)), Truncated: changes.Truncated}
	var edited map[string]bool
	if len(changes.Files) > 0 {
		edited = editedFiles(entries, cwd)
	}
	for i, change := range changes.Files {
		marked.Files[i] = sessionChange{change, edited[change.Path]}
	}
	return marked
}

// editedFiles returns the files below cwd that the write and edit tools of a session
// changed, with slashes and relative to cwd. What shell commands changed is not known.
func editedFiles(entries []map[string]any, cwd string) map[string]bool {
	folders := []string{cwd}
	if real, err := filepath.EvalSymlinks(cwd); err == nil && real != cwd {
		folders = append(folders, real)
	}
	home, _ := os.UserHomeDir()
	asked := map[string]string{}
	edited := map[string]bool{}
	for _, entry := range entries {
		message, _ := entry["message"].(map[string]any)
		switch message["role"] {
		case "assistant":
			content, _ := message["content"].([]any)
			for _, item := range content {
				block, _ := item.(map[string]any)
				if block["type"] != "toolCall" || (block["name"] != "write" && block["name"] != "edit") {
					continue
				}
				args, _ := block["arguments"].(map[string]any)
				name, _ := args["path"].(string)
				if name == "" {
					name, _ = args["file_path"].(string)
				}
				if id, _ := block["id"].(string); id != "" && name != "" {
					asked[id] = name
				}
			}
		case "toolResult":
			id, _ := message["toolCallId"].(string)
			name, ok := asked[id]
			if !ok || message["isError"] == true {
				continue
			}
			name = strings.TrimPrefix(name, "@")
			if rest, inHome := strings.CutPrefix(name, "~/"); inHome {
				name = filepath.Join(home, rest)
			}
			if !filepath.IsAbs(name) {
				name = filepath.Join(cwd, name)
			}
			for _, folder := range folders {
				if rel, err := filepath.Rel(folder, name); err == nil && filepath.IsLocal(rel) {
					edited[filepath.ToSlash(rel)] = true
				}
			}
		}
	}
	return edited
}
