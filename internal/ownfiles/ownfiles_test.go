package ownfiles

import (
	"os"
	"path/filepath"
	"testing"
)

func write(t *testing.T, path string) string {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte("made up"), 0o600); err != nil {
		t.Fatal(err)
	}
	return path
}

func link(t *testing.T, make func(string, string) error, target, name string) string {
	t.Helper()
	if err := make(target, name); err != nil {
		t.Skip(err)
	}
	return name
}

// setUp makes a home folder, and an agent folder elsewhere when own is true.
func setUp(t *testing.T, own bool) (home, agent string) {
	home = t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	agent = filepath.Join(home, ".pi", "agent")
	t.Setenv("PI_CODING_AGENT_DIR", "")
	if own {
		agent = t.TempDir()
		t.Setenv("PI_CODING_AGENT_DIR", agent)
	}
	return home, agent
}

func TestPrivate(t *testing.T) {
	for _, own := range []bool{false, true} {
		home, agent := setUp(t, own)
		usual := filepath.Join(home, ".pi", "agent")
		for path, want := range map[string]bool{
			filepath.Join(home, ".config/pi-web/env"):         true,
			filepath.Join(home, ".config/pi-web/env.bak.1"):   true,
			filepath.Join(home, ".config/other/env"):          false,
			filepath.Join(home, "project/machines.json"):      false,
			filepath.Join(usual, "auth.json"):                 true,
			filepath.Join(agent, "auth.json"):                 true,
			filepath.Join(agent, "mcp-auth.json"):             true,
			filepath.Join(agent, "mcp.json"):                  true,
			filepath.Join(agent, "models.json"):               true,
			filepath.Join(agent, "pi-web.sqlite-wal"):         true,
			filepath.Join(agent, "of-an-extension.token"):     true,
			filepath.Join(agent, "settings.json"):             false,
			filepath.Join(agent, "AGENTS.md"):                 false,
			filepath.Join(agent, "extensions/mine.ts"):        false,
			filepath.Join(agent, "sessions/p/s.jsonl"):        false,
			filepath.Join(agent, "pi-web/machines.json"):      true,
			filepath.Join(agent, "pi-web/session-key"):        true,
			filepath.Join(agent, "pi-web/vapid.json"):         true,
			filepath.Join(agent, "pi-web/push-subs.json"):     true,
			filepath.Join(agent, "pi-web/remote.json"):        true,
			filepath.Join(agent, "pi-web/later/new.json"):     true,
			filepath.Join(agent, "pi-web/themes/mine.css"):    false,
			filepath.Join(agent, "pi-web/assets/mine.mp3"):    false,
			filepath.Join(agent, "pi-web/custom-themes.css"):  false,
			filepath.Join(agent, "git/repository/README.txt"): false,
		} {
			write(t, path)
			if got := Private(path, nil); got != want {
				t.Errorf("Private(%s) = %v, want %v", path, got, want)
			}
			if err := os.Remove(path); err != nil {
				t.Fatal(err)
			}
			if got := Private(path, nil); got != want {
				t.Errorf("Private(%s) = %v for a new file, want %v", path, got, want)
			}
		}
	}
}

func TestPrivateByOtherNames(t *testing.T) {
	home, agent := setUp(t, false)
	secret := write(t, filepath.Join(agent, "pi-web", "machines.json"))
	project := filepath.Join(home, "project")
	plain := write(t, filepath.Join(project, "plain.txt"))

	t.Run("link to the file", func(t *testing.T) {
		if !Private(link(t, os.Symlink, secret, filepath.Join(project, "a.txt")), nil) {
			t.Error("not private")
		}
	})
	t.Run("link to the folder", func(t *testing.T) {
		folder := link(t, os.Symlink, filepath.Dir(secret), filepath.Join(project, "folder"))
		if !Private(filepath.Join(folder, "machines.json"), nil) || !Private(filepath.Join(folder, "new.json"), nil) {
			t.Error("not private")
		}
	})
	t.Run("new file in a linked folder further down", func(t *testing.T) {
		write(t, filepath.Join(agent, "pi-web", "later", "old.json"))
		folder := link(t, os.Symlink, filepath.Join(agent, "pi-web", "later"), filepath.Join(project, "later"))
		if !Private(filepath.Join(folder, "new.json"), nil) {
			t.Error("not private")
		}
	})
	t.Run("hard link", func(t *testing.T) {
		if !Private(link(t, os.Link, secret, filepath.Join(project, "b.txt")), nil) {
			t.Error("not private")
		}
	})
	t.Run("file kept elsewhere", func(t *testing.T) {
		kept := write(t, filepath.Join(home, "dotfiles", "login.json"))
		link(t, os.Symlink, kept, filepath.Join(agent, "auth.json"))
		if !Private(kept, nil) || !ContainsPrivate(filepath.Dir(kept)) {
			t.Error("not private")
		}
	})
	t.Run("agent folder that is a link", func(t *testing.T) {
		t.Setenv("PI_CODING_AGENT_DIR", link(t, os.Symlink, agent, filepath.Join(home, "agent-link")))
		if !Private(secret, nil) {
			t.Error("not private")
		}
	})
	t.Run("upper case", func(t *testing.T) {
		other := filepath.Join(home, ".PI", "Agent", "PI-WEB", "Machines.json")
		if _, err := os.Stat(other); err != nil {
			t.Skip("names differ by case here")
		}
		if !Private(other, nil) {
			t.Error("not private")
		}
	})
	t.Run("opened file", func(t *testing.T) {
		info, err := os.Stat(secret)
		if err != nil {
			t.Fatal(err)
		}
		if !Private(plain, info) || Private(plain, nil) {
			t.Error("the opened file does not decide")
		}
	})
}

// On macOS and Windows a folder can have names that differ in more than case. Here
// only the identity can tell, because the names have nothing in common.
func TestFolderIsKnownByItsIdentity(t *testing.T) {
	_, agent := setUp(t, false)
	write(t, filepath.Join(agent, "auth.json"))
	info, err := os.Stat(agent)
	if err != nil {
		t.Fatal(err)
	}
	places := Find()
	for _, folder := range places.folders {
		if sameFile(folder.info, info) && !folder.is("/another/spelling", info) {
			t.Error("not recognized under another name")
		}
		if folder.is("/another/spelling", nil) {
			t.Error("recognized without a reason")
		}
	}
}

func TestContainsPrivate(t *testing.T) {
	home, agent := setUp(t, false)
	write(t, filepath.Join(agent, "pi-web", "machines.json"))
	write(t, filepath.Join(agent, "extensions", "mine.ts"))
	write(t, filepath.Join(home, "project", "a.txt"))
	for path, want := range map[string]bool{
		home:                               true,
		filepath.Join(home, ".pi"):         true,
		agent:                              true,
		filepath.Join(agent, "pi-web"):     true,
		filepath.Join(agent, "extensions"): false,
		filepath.Join(home, "project"):     false,
		filepath.Join(home, "missing"):     false,
	} {
		if got := ContainsPrivate(path); got != want {
			t.Errorf("ContainsPrivate(%s) = %v, want %v", path, got, want)
		}
	}
	// Deleting a link leaves the folder alone, but changing what is in it does not.
	folder := link(t, os.Symlink, home, filepath.Join(home, "project", "home"))
	if ContainsPrivate(folder) {
		t.Error("a link counts as its folder")
	}
}
