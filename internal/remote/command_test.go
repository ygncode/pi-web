package remote

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// The setup script passes the code on standard input: arguments can be read
// by every user of the computer.
func TestConnectReadsTheCodeFromStandardInput(t *testing.T) {
	var got string
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var body map[string]string
		_ = json.NewDecoder(r.Body).Decode(&body)
		got = body["code"]
		_ = json.NewEncoder(w).Encode(map[string]string{"machineId": "abcdefghijklmnop", "key": "prc_abcdefghijklmnop_" + strings.Repeat("k", 43)})
	}))
	defer site.Close()
	path := filepath.Join(t.TempDir(), "remote.json")
	var out, errs bytes.Buffer
	status := Command([]string{"connect", "--code-stdin", "--url", site.URL}, AgentDirs{Default: path}, strings.NewReader("abcde-fghjk\n"), &out, &errs)
	if status != 0 {
		t.Fatalf("status %d: %s", status, errs.String())
	}
	if got != "abcde-fghjk" {
		t.Fatalf("code sent = %q", got)
	}
	if strings.Contains(out.String()+errs.String(), "prc_") {
		t.Fatal("the key was printed")
	}
}

func TestConnectRefusesAnEmptyCodeOnStandardInput(t *testing.T) {
	var out, errs bytes.Buffer
	status := Command([]string{"connect", "--code-stdin", "--url", "http://127.0.0.1:1"}, AgentDirs{Default: t.TempDir()}, strings.NewReader("\n"), &out, &errs)
	if status != 2 {
		t.Fatalf("status %d", status)
	}
}

func TestDisconnectSaysWhatItDoesNotEnd(t *testing.T) {
	dir := t.TempDir()
	if err := SaveConfig(ConfigPath(dir), testConfig(DefaultURL)); err != nil {
		t.Fatal(err)
	}
	var out, errs bytes.Buffer
	if status := Command([]string{"disconnect"}, AgentDirs{Default: dir}, nil, &out, &errs); status != 0 {
		t.Fatalf("status %d: %s", status, errs.String())
	}
	if _, err := os.Stat(ConfigPath(dir)); !os.IsNotExist(err) {
		t.Fatalf("remote.json is still there: %v", err)
	}
	for _, text := range []string{"still lists this machine", "started from the website goes on"} {
		if !strings.Contains(out.String(), text) {
			t.Errorf("%q is missing: %s", text, out.String())
		}
	}
}

// The user learns what the website may do before anything is sent to it.
func TestConnectSaysWhatTheWebsiteMayDoFirst(t *testing.T) {
	var out, errs bytes.Buffer
	said := ""
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		said = out.String()
		w.WriteHeader(http.StatusNotFound)
	}))
	defer site.Close()
	dir := t.TempDir()
	if status := Command([]string{"connect", "--code", "abcde", "--url", site.URL}, AgentDirs{Default: dir}, nil, &out, &errs); status != 1 {
		t.Fatalf("status %d", status)
	}
	for _, word := range []string{site.URL, "shell commands", "schedules", "files", "not a sandbox"} {
		if !strings.Contains(said, word) {
			t.Fatalf("%q is missing before the request: %q", word, said)
		}
	}
	if _, err := os.Stat(ConfigPath(dir)); !os.IsNotExist(err) {
		t.Fatalf("a refused code left a file: %v", err)
	}
}

func TestTheKeyIsFoundInTheFolderOfTheServiceOrTheShell(t *testing.T) {
	for name, tc := range map[string]struct {
		dirs    string   // which are set: s(hell), e(nv file)
		keys    []string // where a key is before
		target  string   // where connect saves it; empty: it refuses
		removes bool     // whether disconnect removes the only key
	}{
		"nothing set, no key":           {"", nil, "default", false},
		"nothing set":                   {"", []string{"default"}, "default", true},
		"only in the env file":          {"e", []string{"env"}, "env", true},
		"only in the env file, old key": {"e", []string{"default"}, "env", true},
		"only in the shell":             {"s", []string{"shell"}, "shell", true},
		"both, key of the service":      {"se", []string{"env"}, "", true},
		"both, key of the shell":        {"se", []string{"shell"}, "", true},
		"both have a key":               {"se", []string{"shell", "env"}, "", false},
		"both set, no key":              {"se", nil, "", false},
	} {
		t.Run(name, func(t *testing.T) {
			root := t.TempDir()
			dirs := AgentDirs{Default: filepath.Join(root, "default")}
			if strings.Contains(tc.dirs, "s") {
				dirs.Shell = filepath.Join(root, "shell")
			}
			if strings.Contains(tc.dirs, "e") {
				dirs.Service = filepath.Join(root, "env")
			}
			for _, key := range tc.keys {
				if err := SaveConfig(ConfigPath(filepath.Join(root, key)), testConfig(DefaultURL)); err != nil {
					t.Fatal(err)
				}
			}
			run := func(args ...string) (int, string) {
				var out bytes.Buffer
				status := Command(args, dirs, strings.NewReader(testConfig("").Key+"\n"), &out, &out)
				return status, out.String()
			}
			keyIn := func(dir string) bool {
				_, err := os.Stat(ConfigPath(filepath.Join(root, dir)))
				return err == nil
			}

			status, said := run("status")
			if status != 0 || strings.Contains(said, "is set up") != (len(tc.keys) > 0) {
				t.Errorf("status %d: %s", status, said)
			}
			looked := tc.keys
			if len(looked) == 0 {
				looked = []string{"default"}
			}
			for _, dir := range looked {
				if !strings.Contains(said, filepath.Join(root, dir)) {
					t.Errorf("status does not name %s: %s", dir, said)
				}
			}

			status, said = run("disconnect")
			if tc.removes != (status == 0) || tc.removes != strings.Contains(said, "Disconnected here") {
				t.Errorf("disconnect %d: %s", status, said)
			}
			for _, dir := range looked {
				if !strings.Contains(said, filepath.Join(root, dir)) {
					t.Errorf("disconnect does not name %s: %s", dir, said)
				}
			}
			for _, key := range tc.keys {
				if keyIn(key) == tc.removes {
					t.Errorf("after disconnect: key in %s: %v", key, keyIn(key))
				}
			}

			status, said = run("connect", "--key-stdin")
			if tc.target == "" {
				if status != 1 || !strings.Contains(said, dirs.Shell) || !strings.Contains(said, dirs.Service) {
					t.Errorf("connect %d: %s", status, said)
				}
				tc.target = "env"
				if err := os.MkdirAll(dirs.Service, 0o700); err != nil {
					t.Fatal(err)
				}
				status, said = run("connect", "--key-stdin", "--agent-dir", dirs.Service)
			}
			if status != 0 || !keyIn(tc.target) || !strings.Contains(said, filepath.Join(root, tc.target)) {
				t.Errorf("connect %d: %s", status, said)
			}
			if status, said = run("disconnect", "--agent-dir", filepath.Join(root, tc.target)); status != 0 || keyIn(tc.target) {
				t.Errorf("disconnect of one folder %d: %s", status, said)
			}
		})
	}
}

// One folder under two names has one key.
func TestAnAgentDirThatIsALinkCountsOnce(t *testing.T) {
	root := t.TempDir()
	dir, link := filepath.Join(root, "agent"), filepath.Join(root, "link")
	if err := SaveConfig(ConfigPath(dir), testConfig(DefaultURL)); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(dir, link); err != nil {
		t.Skip(err)
	}
	var out bytes.Buffer
	if status := Command([]string{"disconnect"}, AgentDirs{Shell: link, Service: dir}, nil, &out, &out); status != 0 {
		t.Fatalf("status %d: %s", status, out.String())
	}
}
