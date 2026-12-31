package app

import (
	"bytes"
	"fmt"
	"io"
	"math/rand/v2"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"
)

func TestPrepareSessionsDir(t *testing.T) {
	file := func(t *testing.T, path string) {
		if err := os.WriteFile(path, nil, 0o600); err != nil {
			t.Fatal(err)
		}
	}
	for name, tc := range map[string]struct {
		prepare func(t *testing.T, home string)
		setting string // below home
		wantErr string
	}{
		"a new computer":               {},
		"pi was there, no message yet": {prepare: func(t *testing.T, home string) { mkdir(t, home, ".pi", "agent") }},
		"with sessions":                {prepare: func(t *testing.T, home string) { mkdir(t, home, ".pi", "agent", "sessions") }},
		"a file is in the way": {prepare: func(t *testing.T, home string) {
			mkdir(t, home, ".pi", "agent")
			file(t, filepath.Join(home, ".pi", "agent", "sessions"))
		}, wantErr: "cannot be made"},
		"no home folder":                {prepare: func(t *testing.T, home string) { _ = os.Remove(home) }, wantErr: "home folder"},
		"a setting":                     {setting: "other", prepare: func(t *testing.T, home string) { mkdir(t, home, "other") }},
		"a setting with a typing error": {setting: "othre", prepare: func(t *testing.T, home string) { mkdir(t, home, "other") }, wantErr: "othre"},
		"a setting that is a file":      {setting: "other", prepare: func(t *testing.T, home string) { file(t, filepath.Join(home, "other")) }, wantErr: "other"},
	} {
		t.Run(name, func(t *testing.T) {
			home := filepath.Join(t.TempDir(), "home")
			mkdir(t, home)
			if tc.prepare != nil {
				tc.prepare(t, home)
			}
			agentDir, setting := filepath.Join(home, ".pi", "agent"), ""
			if tc.setting != "" {
				agentDir = filepath.Join(home, tc.setting)
				setting = agentDir
			}
			got, err := prepareSessionsDir(agentDir, setting)
			if tc.wantErr != "" {
				if err == nil || !strings.Contains(err.Error(), tc.wantErr) {
					t.Fatalf("err = %v", err)
				}
				if _, err := os.Stat(filepath.Join(agentDir, "sessions", "x")); err == nil {
					t.Error("made the folder all the same")
				}
				if tc.setting == "othre" {
					if _, err := os.Stat(agentDir); err == nil {
						t.Error("made the folder with the typing error")
					}
				}
				return
			}
			if info, statErr := os.Stat(got); err != nil || statErr != nil || !info.IsDir() || got != filepath.Join(agentDir, "sessions") {
				t.Fatalf("%q: %v, %v", got, err, statErr)
			}
		})
	}
}

func TestTheFoldersArePrivateAsInPi(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("Windows has no such rights")
	}
	agentDir := filepath.Join(t.TempDir(), ".pi", "agent")
	if _, err := prepareSessionsDir(agentDir, ""); err != nil {
		t.Fatal(err)
	}
	for _, dir := range []string{filepath.Dir(agentDir), agentDir} {
		if info, err := os.Stat(dir); err != nil || info.Mode().Perm() != 0o700 {
			t.Errorf("%s: %v, %v", dir, info.Mode(), err)
		}
	}
}

func TestAFolderThatCannotBeMade(t *testing.T) {
	if runtime.GOOS == "windows" || os.Getuid() == 0 {
		t.Skip("needs rights that count")
	}
	home := t.TempDir()
	if err := os.Chmod(home, 0o500); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.Chmod(home, 0o700) })
	_, err := prepareSessionsDir(filepath.Join(home, ".pi", "agent"), "")
	if err == nil || !strings.Contains(err.Error(), "sessions") || !strings.Contains(err.Error(), "permission denied") {
		t.Fatalf("err = %v", err)
	}
}

func mkdir(t *testing.T, parts ...string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Join(parts...), 0o755); err != nil {
		t.Fatal(err)
	}
}

// TestMainProcess is pi-web itself, for the tests below.
func TestMainProcess(t *testing.T) {
	port := os.Getenv("PI_WEB_TEST_PORT")
	if port == "" {
		t.Skip("only as a process of another test")
	}
	os.Args = []string{"pi-web", "-p", port, "-host", "127.0.0.1"}
	Main("dev")
}

type output struct {
	mu   sync.Mutex
	text bytes.Buffer
}

func (o *output) Write(p []byte) (int, error) {
	o.mu.Lock()
	defer o.mu.Unlock()
	return o.text.Write(p)
}

func (o *output) String() string {
	o.mu.Lock()
	defer o.mu.Unlock()
	return o.text.String()
}

// reservePort returns a free port for another process. It is below those that the system
// gives out itself, so no other test gets it, and the lock 1000 above keeps other runs of
// this one away. The browser tests have 20000 to 29999.
func reservePort(t *testing.T) int {
	t.Helper()
	for range 200 {
		port := 18000 + rand.IntN(1000)
		lock, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", port+1000))
		if err != nil {
			continue
		}
		free, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", port))
		if err != nil {
			lock.Close()
			continue
		}
		free.Close()
		t.Cleanup(func() { lock.Close() })
		return port
	}
	t.Fatal("no free port between 18000 and 18999")
	return 0
}

func startMain(t *testing.T, home string, env ...string) (url string, out *output, ended chan error) {
	t.Helper()
	port := reservePort(t)
	cmd := exec.Command(os.Args[0], "-test.run=^TestMainProcess$")
	out = &output{}
	cmd.Stdout, cmd.Stderr = out, out
	// Neither the settings of whoever runs the tests nor a real pi.
	cmd.Env = append([]string{
		"HOME=" + home, "USERPROFILE=" + home, "SystemRoot=" + os.Getenv("SystemRoot"),
		"PATH=" + t.TempDir(), "TMPDIR=" + t.TempDir(), "TMP=" + t.TempDir(), fmt.Sprintf("PI_WEB_TEST_PORT=%d", port),
	}, env...)
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	ended = make(chan error, 1)
	gone := make(chan struct{})
	go func() { ended <- cmd.Wait(); close(gone) }()
	t.Cleanup(func() { _ = cmd.Process.Kill(); <-gone })
	return fmt.Sprintf("http://127.0.0.1:%d", port), out, ended
}

func TestPiWebStartsBeforeTheFirstMessageInPi(t *testing.T) {
	home := t.TempDir()
	url, out, ended := startMain(t, home)
	sessions := func() string {
		select {
		case err := <-ended:
			t.Fatalf("pi-web ended: %v\n%s", err, out)
		default:
		}
		res, err := http.Get(url + "/api/sessions")
		if err != nil {
			return ""
		}
		defer res.Body.Close()
		body, _ := io.ReadAll(res.Body)
		return string(body)
	}
	waitUntil := func(what string, ok func(string) bool) {
		t.Helper()
		var last string
		for deadline := time.Now().Add(20 * time.Second); time.Now().Before(deadline); time.Sleep(50 * time.Millisecond) {
			if last = sessions(); ok(last) {
				return
			}
		}
		t.Fatalf("%s: %q\n%s", what, last, out)
	}
	waitUntil("no answer", func(body string) bool { return body != "" })

	// The first message in pi, while pi-web runs.
	project := filepath.Join(home, ".pi", "agent", "sessions", "--first--")
	mkdir(t, project)
	session := `{"type":"session","version":3,"id":"first","timestamp":"2026-01-01T00:00:00Z","cwd":"/first"}` + "\n" +
		`{"type":"message","id":"a","parentId":null,"timestamp":"2026-01-01T00:00:01Z","message":{"role":"user","content":"hello"}}` + "\n"
	if err := os.WriteFile(filepath.Join(project, "first.jsonl"), []byte(session), 0o600); err != nil {
		t.Fatal(err)
	}
	waitUntil("the first session is not there", func(body string) bool { return strings.Contains(body, "first.jsonl") })
}

func TestPiWebEndsForAWrongAgentFolder(t *testing.T) {
	home := t.TempDir()
	wrong := filepath.Join(home, "agnet")
	_, out, ended := startMain(t, home, "PI_CODING_AGENT_DIR="+wrong)
	select {
	case err := <-ended:
		if err == nil || !strings.Contains(out.String(), wrong) || !strings.Contains(out.String(), "start pi once with it") {
			t.Fatalf("%v: %s", err, out)
		}
	case <-time.After(20 * time.Second):
		t.Fatalf("still running: %s", out)
	}
	if _, err := os.Stat(wrong); err == nil {
		t.Error("made the wrong folder")
	}
}
