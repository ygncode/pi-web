package git

import (
	"context"
	"io"
	"os/exec"
	"strings"
	"time"
)

type FileChange struct {
	Path string `json:"path"`
	Kind string `json:"kind"`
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
	cmd := exec.CommandContext(ctx, "git", "rev-parse", "--show-prefix")
	cmd.Dir = cwd
	prefix, err := cmd.Output()
	if err != nil {
		if ctx.Err() != nil {
			return result, ctx.Err()
		}
		return result, nil
	}
	result.IsRepo = true
	cmd = exec.CommandContext(ctx, "git", "--no-optional-locks", "-c", "core.fsmonitor=false", "status", "--porcelain=v1", "-z", "--untracked-files=all", "--renames", "--", ".")
	cmd.Dir = cwd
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
		_ = cmd.Process.Kill()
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
		kind := "modified"
		switch status {
		case "DD", "AU", "UD", "UA", "DU", "AA", "UU":
			kind = "conflict"
		default:
			switch {
			case strings.ContainsRune(status, 'D'):
				kind = "deleted"
			case status == "??" || strings.ContainsRune(status, 'A'):
				kind = "new"
			case renames:
				kind = "renamed"
			}
		}
		changes = append(changes, FileChange{Path: rel, Kind: kind})
	}
	return changes, truncated
}
