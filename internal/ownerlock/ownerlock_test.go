package ownerlock

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"
)

func newOwner(t *testing.T, dir string) *Owner {
	t.Helper()
	owner, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { owner.Close() })
	return owner
}

func TestOwnerHasEndedOnlyOnceItsLockIsFree(t *testing.T) {
	dir := t.TempDir()
	first, second := newOwner(t, dir), newOwner(t, dir)
	if ended, _ := second.HasEnded(first.ID); ended {
		t.Fatal("a running owner has ended")
	}
	second.RemoveEnded(func(string) bool { return false })
	if _, err := os.Stat(filepath.Join(dir, first.ID)); err != nil {
		t.Fatalf("file of a running owner: %v", err)
	}
	first.Close()
	if ended, certain := second.HasEnded(first.ID); !ended || certain != HeldByChildren {
		t.Fatalf("HasEnded = %v, %v", ended, certain)
	}
	second.RemoveEnded(func(id string) bool { return id == first.ID })
	if _, err := os.Stat(filepath.Join(dir, first.ID)); err != nil {
		t.Fatalf("a file to keep: %v", err)
	}
	second.RemoveEnded(func(string) bool { return false })
	if ended, certain := second.HasEnded(first.ID); !ended || certain {
		t.Fatalf("without a file HasEnded = %v, %v", ended, certain)
	}
}

func TestAChildKeepsItsOwnerFromHavingEnded(t *testing.T) {
	if !HeldByChildren {
		t.Skip("not on this system")
	}
	dir := t.TempDir()
	first, second := newOwner(t, dir), newOwner(t, dir)
	child := exec.Command("sleep", "60")
	child.ExtraFiles = []*os.File{first.File()}
	if err := child.Start(); err != nil {
		t.Fatal(err)
	}
	first.Close()
	if ended, _ := second.HasEnded(first.ID); ended {
		t.Error("ended although its child runs")
	}
	_ = child.Process.Kill()
	_ = child.Wait()
	if ended, certain := second.HasEnded(first.ID); !ended || !certain {
		t.Errorf("after the child: %v, %v", ended, certain)
	}
}
