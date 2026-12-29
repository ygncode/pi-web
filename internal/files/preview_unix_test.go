//go:build !windows

package files

import (
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"syscall"
	"testing"
	"time"
)

func TestPreviewOfAPipeDoesNotWait(t *testing.T) {
	pipe := func(name string) {
		if err := syscall.Mkfifo(name, 0o600); err != nil {
			t.Fatal(err)
		}
	}
	for _, tc := range []struct {
		name  string
		setup func(name string)
		want  error
	}{
		{"from the start", func(name string) {
			if err := os.Remove(name); err != nil {
				t.Fatal(err)
			}
			pipe(name)
		}, ErrProjectPath},
		{"swapped in", func(name string) {
			pipe(name + ".pipe")
			swapBeforeOpen(t, 2, func() { rename(t, name+".pipe", name) })
		}, fs.ErrInvalid},
	} {
		t.Run(tc.name, func(t *testing.T) {
			root := seedTree(t, "a.txt")
			tc.setup(filepath.Join(root, "a.txt"))
			done := make(chan error, 1)
			go func() {
				_, err := PreviewFile(root, "a.txt")
				done <- err
			}()
			select {
			case err := <-done:
				if !errors.Is(err, tc.want) {
					t.Fatalf("err = %v, want %v", err, tc.want)
				}
			case <-time.After(5 * time.Second):
				t.Fatal("waits for someone to write into the pipe")
			}
		})
	}
}
