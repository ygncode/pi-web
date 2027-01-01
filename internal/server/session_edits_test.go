package server

import (
	"maps"
	"os"
	"path/filepath"
	"slices"
	"testing"
)

func TestEditedFiles(t *testing.T) {
	// Windows and macOS can name the folder for temporary files in another way than its real path.
	home, err := filepath.EvalSymlinks(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	real := filepath.Join(home, "project")
	if err := os.Mkdir(real, 0755); err != nil {
		t.Fatal(err)
	}
	cwd := filepath.Join(home, "linked")
	if err := os.Symlink(real, cwd); err != nil {
		t.Skipf("symlink unavailable: %v", err)
	}
	for _, tc := range []struct {
		name, tool, argument, path string
		result                     any
		want                       []string
	}{
		{"relative", "edit", "path", "src/../src/a.js", false, []string{"src/a.js"}},
		{"absolute", "write", "file_path", filepath.Join(cwd, "b.js"), false, []string{"b.js"}},
		{"real folder behind a link", "write", "path", filepath.Join(real, "b.js"), false, []string{"b.js"}},
		{"home", "edit", "path", "~/linked/c.js", false, []string{"c.js"}},
		{"only read", "read", "path", "a.js", false, nil},
		{"failed", "edit", "path", "a.js", true, nil},
		{"no answer yet", "edit", "path", "a.js", nil, nil},
		{"outside", "write", "path", "../other/a.js", false, nil},
	} {
		t.Run(tc.name, func(t *testing.T) {
			entries := []map[string]any{{"type": "message", "message": map[string]any{
				"role": "assistant",
				"content": []any{map[string]any{
					"type": "toolCall", "id": "c1", "name": tc.tool, "arguments": map[string]any{tc.argument: tc.path},
				}},
			}}}
			if tc.result != nil {
				entries = append(entries, map[string]any{"type": "message", "message": map[string]any{
					"role": "toolResult", "toolCallId": "c1", "isError": tc.result,
				}})
			}
			if got := slices.Collect(maps.Keys(editedFiles(entries, cwd))); !slices.Equal(got, tc.want) {
				t.Fatalf("editedFiles = %q, want %q", got, tc.want)
			}
		})
	}
}
