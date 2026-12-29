package files

import (
	"context"
	"errors"
	"io"
	"os"
	"os/exec"
	"path"
	"sort"
	"strings"
	"time"
)

const (
	maxProjectRows       = 400
	maxProjectSearchRows = 100
	maxProjectScanned    = 8000
	maxProjectFolders    = 300
)

type ProjectListing struct {
	Files     []Entry `json:"files"`
	Truncated bool    `json:"truncated"`
}

// BrowseProject reads one directory, or searches across directories when query
// is nonempty. It never descends into symlinks. Search visits one depth at a
// time so ignored folders can be dropped before reading the next level.
func BrowseProject(ctx context.Context, cwd, rel, query string, showIgnored bool) (ProjectListing, error) {
	result := ProjectListing{Files: []Entry{}}
	if _, err := ProjectPath(rel); err != nil {
		return result, err
	}
	root, err := os.OpenRoot(cwd)
	if err != nil {
		return result, err
	}
	defer root.Close()
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	gitDir := root.Name()
	if rel != "." {
		dir, err := openProjectDir(root, rel)
		if err != nil {
			return result, err
		}
		gitDir = dir.Name()
		dir.Close()
	}
	var filterIgnored bool
	if !showIgnored {
		cmd := exec.CommandContext(ctx, "git", "rev-parse", "--is-inside-work-tree")
		cmd.Dir = gitDir
		out, err := cmd.Output()
		filterIgnored = err == nil && strings.TrimSpace(string(out)) == "true"
	}

	folders := []string{rel}
	scanned, opened := 0, 0
	for depth := 0; len(folders) > 0; depth++ {
		if depth >= defaultMaxDepth || scanned >= maxProjectScanned || opened >= maxProjectFolders {
			result.Truncated = true
			break
		}
		var batch []Entry
		for _, folder := range folders {
			if err := ctx.Err(); err != nil {
				return result, err
			}
			if scanned >= maxProjectScanned || opened >= maxProjectFolders {
				result.Truncated = true
				break
			}
			dir, err := openProjectDir(root, folder)
			if err != nil {
				if depth == 0 {
					return result, err
				}
				continue
			}
			opened++
			// A nested repository can be browsed explicitly. A parent search
			// does not cross into it and apply the wrong ignore rules.
			if depth > 0 && filterIgnored {
				if _, err := dir.Lstat(".git"); err == nil {
					dir.Close()
					result.Truncated = true
					continue
				}
			}
			file, err := dir.Open(".")
			if err != nil {
				dir.Close()
				if depth == 0 {
					return result, err
				}
				continue
			}
			entries, err := file.ReadDir(maxProjectScanned - scanned + 1)
			file.Close()
			dir.Close()
			if err != nil && !errors.Is(err, io.EOF) {
				if depth == 0 {
					return result, err
				}
				continue
			}
			if len(entries) > maxProjectScanned-scanned {
				entries = entries[:maxProjectScanned-scanned]
				result.Truncated = true
			}
			scanned += len(entries)
			for _, entry := range entries {
				name := path.Join(folder, entry.Name())
				if _, err := ProjectPath(name); err != nil || (!entry.IsDir() && !entry.Type().IsRegular()) {
					continue
				}
				batch = append(batch, Entry{Path: name, IsDir: entry.IsDir()})
			}
		}
		ignored, err := projectIgnored(ctx, gitDir, rel, batch, filterIgnored)
		if err != nil {
			return result, err
		}
		folders = nil
		for _, entry := range batch {
			if ignored[entry.Path] {
				continue
			}
			result.Files = append(result.Files, entry)
			if entry.IsDir && query != "" {
				folders = append(folders, entry.Path)
			}
		}
	}
	if query != "" {
		result.Files = Rank(result.Files, query, maxProjectSearchRows+1)
		if len(result.Files) > maxProjectSearchRows {
			result.Truncated = true
			result.Files = result.Files[:maxProjectSearchRows]
		}
	} else {
		sort.Slice(result.Files, func(i, j int) bool {
			a, b := result.Files[i], result.Files[j]
			if a.IsDir != b.IsDir {
				return a.IsDir
			}
			return a.Path < b.Path
		})
		if len(result.Files) > maxProjectRows {
			result.Truncated = true
			result.Files = result.Files[:maxProjectRows]
		}
	}
	return result, nil
}

func projectIgnored(ctx context.Context, cwd, scope string, entries []Entry, enabled bool) (map[string]bool, error) {
	if !enabled || len(entries) == 0 {
		return nil, nil
	}
	prefix := ""
	if scope != "." {
		prefix = scope + "/"
	}
	var input strings.Builder
	for _, entry := range entries {
		input.WriteString("./")
		input.WriteString(strings.TrimPrefix(entry.Path, prefix))
		input.WriteByte(0)
	}
	cmd := exec.CommandContext(ctx, "git", "check-ignore", "-z", "--stdin")
	cmd.Dir = cwd
	cmd.Stdin = strings.NewReader(input.String())
	out, err := cmd.Output()
	var exit *exec.ExitError
	if err != nil && !(errors.As(err, &exit) && exit.ExitCode() == 1) {
		return nil, err
	}
	ignored := make(map[string]bool)
	for _, name := range strings.Split(strings.TrimSuffix(string(out), "\x00"), "\x00") {
		if name != "" {
			ignored[prefix+strings.TrimPrefix(name, "./")] = true
		}
	}
	return ignored, nil
}
