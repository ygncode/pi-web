package git

import (
	"context"
	"io"
	"strings"
	"time"
)

type FileChange struct {
	Path string `json:"path"`
	Kind string `json:"kind"`
	// What changed from the last commit to the index, and from there to the disk.
	Staged   string `json:"staged,omitempty"`
	Unstaged string `json:"unstaged,omitempty"`
}

type ChangedFiles struct {
	IsRepo    bool         `json:"isRepo"`
	Files     []FileChange `json:"files"`
	Truncated bool         `json:"truncated"`
}

// ListChanges returns metadata, scoped to the session's working directory,
// without reading patch hunks or updating Git's index.
func ListChanges(ctx context.Context, cwd string) (ChangedFiles, error) {
	result := ChangedFiles{Files: []FileChange{}}
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	prefix, err := Command(ctx, cwd, "rev-parse", "--show-prefix").Output()
	if err != nil {
		if ctx.Err() != nil {
			return result, ctx.Err()
		}
		return result, nil
	}
	result.IsRepo = true
	cmd := Command(ctx, cwd, "status", "--porcelain=v1", "-z", "--untracked-files=all", "--renames", "--", ".")
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return result, err
	}
	if err := cmd.Start(); err != nil {
		return result, err
	}
	const maxStatusBytes = 512 << 10
	data, readErr := io.ReadAll(io.LimitReader(stdout, maxStatusBytes+1))
	result.Truncated = len(data) > maxStatusBytes
	if readErr != nil || result.Truncated {
		cancel()
	}
	if err := cmd.Wait(); !result.Truncated && err != nil {
		return result, err
	}
	if readErr != nil {
		return result, readErr
	}
	result.Files, result.Truncated = parseChanges(string(data), strings.TrimSuffix(string(prefix), "\n"), result.Truncated)
	return result, nil
}

func parseChanges(records, prefix string, truncated bool) ([]FileChange, bool) {
	const maxRows = 400
	changes := []FileChange{}
	rows := map[string]int{}
	for records != "" {
		var record string
		var complete bool
		record, records, complete = strings.Cut(records, "\x00")
		if !complete || len(record) < 4 || len(changes) == maxRows {
			return changes, true
		}
		status := record[:2]
		rel, inScope := strings.CutPrefix(record[3:], prefix)
		renames := strings.ContainsAny(status, "RC")
		if renames {
			_, records, complete = strings.Cut(records, "\x00")
			if !complete {
				return changes, true
			}
		}
		if !inScope || rel == "" {
			continue
		}
		change := FileChange{Path: rel, Kind: "modified", Staged: statusKind(status[0]), Unstaged: statusKind(status[1])}
		switch status {
		case "??":
			change.Kind, change.Staged = "new", ""
		case "DD", "AU", "UD", "UA", "DU", "AA", "UU":
			change.Kind, change.Staged, change.Unstaged = "conflict", "", "conflict"
		default:
			switch {
			case strings.ContainsRune(status, 'D'):
				change.Kind = "deleted"
			case strings.ContainsRune(status, 'A'):
				change.Kind = "new"
			case renames:
				change.Kind = "renamed"
			}
		}
		// Removed from the index but still on the disk: git names it twice.
		if row, known := rows[rel]; known {
			changes[row].Kind, changes[row].Unstaged = "modified", change.Unstaged
			continue
		}
		rows[rel] = len(changes)
		changes = append(changes, change)
	}
	return changes, truncated
}

func statusKind(letter byte) string {
	switch letter {
	case ' ':
		return ""
	case 'D':
		return "deleted"
	case 'A', '?':
		return "new"
	case 'R', 'C':
		return "renamed"
	}
	return "modified"
}
