package server

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/remote"
)

const remoteKeySecret = "madeupmadeupmadeupmadeupmadeupmadeupmadeup1"

// remoteKeyHome is a home folder that is a repository, with a session in cwd and
// the key of the piremotecontrol website where pi-web saves it.
type remoteKeyHome struct {
	t         *testing.T
	mux       *http.ServeMux
	home, key string
}

func newRemoteKeyHome(t *testing.T, agent, cwd string, committed bool) *remoteKeyHome {
	t.Helper()
	s, home := newFilesTestServer(t)
	s.auth = auth.New("a-token")
	h := &remoteKeyHome{t: t, mux: http.NewServeMux(), home: home, key: agent + "/pi-web/remote.json"}
	s.Register(h.mux)
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("GIT_CONFIG_GLOBAL", os.DevNull)
	t.Setenv("PI_CODING_AGENT_DIR", "")
	if agent != ".pi/agent" {
		t.Setenv("PI_CODING_AGENT_DIR", h.path(agent))
	}
	h.write("notes.txt", "one\n")
	h.git("init", "-q")
	if !committed {
		h.commit()
	}
	if err := remote.SaveConfig(remote.ConfigPath(h.path(agent)), remote.Config{
		URL: remote.DefaultURL, MachineID: "abcdefghij012345", Key: "prc_abcdefghij012345_" + remoteKeySecret,
	}); err != nil {
		t.Fatal(err)
	}
	if committed {
		h.commit()
	}
	if cwd != "" {
		writeSessionWithCWD(t, filepath.Join(s.sessionsDir, "project"), "s.jsonl", h.path(cwd))
	}
	return h
}

func (h *remoteKeyHome) path(name string) string {
	return filepath.Join(h.home, filepath.FromSlash(name))
}

func (h *remoteKeyHome) write(name, text string) {
	h.t.Helper()
	if err := os.MkdirAll(filepath.Dir(h.path(name)), 0o755); err != nil {
		h.t.Fatal(err)
	}
	if err := os.WriteFile(h.path(name), []byte(text), 0o600); err != nil {
		h.t.Fatal(err)
	}
}

func (h *remoteKeyHome) git(args ...string) {
	h.t.Helper()
	cmd := exec.Command("git", append([]string{"-c", "user.name=T", "-c", "user.email=t@example.com"}, args...)...)
	cmd.Dir = h.home
	if out, err := cmd.CombinedOutput(); err != nil {
		h.t.Fatalf("git %v: %v: %s", args, err, out)
	}
}

func (h *remoteKeyHome) commit() {
	h.t.Helper()
	h.git("add", "-A")
	h.git("commit", "-qm", "home")
}

// fromWebsite asks as the line of internal/remote does. The key is never in the answer.
func (h *remoteKeyHome) fromWebsite(status int, path string, query url.Values) string {
	h.t.Helper()
	query.Set("id", "s.jsonl")
	r := httptest.NewRequest(http.MethodGet, path+"?"+query.Encode(), nil)
	w := httptest.NewRecorder()
	h.mux.ServeHTTP(w, r.WithContext(auth.WithRemoteLine(r.Context(), "website:test")))
	if w.Code != status {
		h.t.Fatalf("%s %v: %d %s", path, query, w.Code, w.Body)
	}
	if strings.Contains(w.Body.String(), remoteKeySecret) {
		h.t.Errorf("%s %v shows the key: %s", path, query, w.Body)
	}
	return w.Body.String()
}

func (h *remoteKeyHome) previewIsHidden(name string) {
	h.t.Helper()
	if body := h.fromWebsite(http.StatusOK, "/api/project-files", url.Values{"file": {name}}); !strings.Contains(body, `"sensitive"`) {
		h.t.Errorf("preview of %s: %s", name, body)
	}
}

// diffHides checks that Diff names the key's file without its content and still
// shows another change.
func (h *remoteKeyHome) diffHides(files int) {
	h.t.Helper()
	h.write("notes.txt", "two\n")
	body := h.fromWebsite(http.StatusOK, "/api/git/diff", url.Values{})
	if got := strings.Count(body, "file with sign-in data, not shown"); got != files || !strings.Contains(body, "+two") {
		h.t.Errorf("%d files without content, want %d: %s", got, files, body)
	}
}

func (h *remoteKeyHome) link(make func(string, string) error, target, name string) {
	h.t.Helper()
	if err := make(h.path(target), h.path(name)); err != nil {
		h.t.Skip(err)
	}
}

func TestTheWebsiteCannotReadItsKeyInFilesAndDiff(t *testing.T) {
	for _, agent := range []string{".pi/agent", "other/agent"} {
		t.Run(agent, func(t *testing.T) {
			t.Run("by name", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", false)
				h.previewIsHidden(h.key)
				h.diffHides(1)
				h.write("notes.txt", "one\n")
				h.commit()
				h.write(h.key, `{"key":"`+remoteKeySecret+`","changed":true}`)
				h.diffHides(1)
			})
			t.Run("half written", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", false)
				h.write(agent+"/pi-web/.remote-123.json", remoteKeySecret)
				h.previewIsHidden(agent + "/pi-web/.remote-123.json")
				h.diffHides(2)
			})
			t.Run("session in the folder", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, agent+"/pi-web", false)
				for _, query := range []url.Values{{}, {"q": {"remote"}}, {"changes": {"1"}}} {
					if body := h.fromWebsite(http.StatusOK, "/api/project-files", query); !strings.Contains(body, "remote.json") {
						t.Errorf("the name is missing for %v: %s", query, body)
					}
				}
				h.previewIsHidden("remote.json")
				h.diffHides(1)
			})
			t.Run("links", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", false)
				h.link(os.Symlink, h.key, "link.json")
				h.link(os.Symlink, agent+"/pi-web", "folder")
				h.link(os.Link, h.key, "hard.json")
				for _, name := range []string{"link.json", "folder/remote.json"} {
					h.fromWebsite(http.StatusNotFound, "/api/project-files", url.Values{"file": {name}})
				}
				h.previewIsHidden("hard.json")
				h.diffHides(2) // the file and its hard link; Diff leaves new links out
			})
			t.Run("deleted", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", true)
				if err := remote.RemoveConfig(h.path(h.key)); err != nil {
					t.Fatal(err)
				}
				h.diffHides(1)
			})
			t.Run("renamed out of the folder", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", true)
				h.git("mv", h.key, "plain.json")
				h.diffHides(1)
			})
			t.Run("renamed into the folder", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", true)
				h.git("mv", h.key, "plain.json")
				h.commit()
				if err := os.MkdirAll(h.path(agent+"/pi-web"), 0o700); err != nil {
					t.Fatal(err)
				}
				h.git("mv", "plain.json", h.key)
				h.previewIsHidden(h.key)
				h.diffHides(1)
			})
			t.Run("folder renamed", func(t *testing.T) {
				h := newRemoteKeyHome(t, agent, "", true)
				h.git("mv", agent+"/pi-web", agent+"/pi-web-old")
				h.previewIsHidden(agent + "/pi-web-old/remote.json")
				h.diffHides(1)
			})
		})
	}
}
