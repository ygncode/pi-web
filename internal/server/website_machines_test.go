package server

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"runtime"
	"strings"
	"sync/atomic"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/ownfiles"
	"pi-web/internal/remote"
)

func connectToWebsite(t *testing.T, s *Server, handler http.HandlerFunc) string {
	t.Helper()
	website := httptest.NewServer(handler)
	t.Cleanup(website.Close)
	if err := remote.SaveConfig(remote.ConfigPath(s.agentDir), remote.Config{
		URL: website.URL, MachineID: "abcdefghij012345", Key: "prc_abcdefghij012345_" + remoteKeySecret,
	}); err != nil {
		t.Fatal(err)
	}
	return website.URL
}

func TestWebsiteMachinesAreOnlyForThisComputer(t *testing.T) {
	for _, headless := range []bool{false, true} {
		s, _ := startPiWeb(t, remoteToken, nil, func(deps *Deps) { deps.Headless = headless })
		if err := s.EnableLocalCLI(); err != nil {
			t.Fatal(err)
		}
		var asked atomic.Int32
		connectToWebsite(t, s, func(w http.ResponseWriter, _ *http.Request) {
			asked.Add(1)
			_, _ = w.Write([]byte(`{"machines":[{"name":"mac","state":"ready","this":false}]}`))
		})
		mux := http.NewServeMux()
		s.Register(mux)
		ask := func(method string, change func(*http.Request) *http.Request) *httptest.ResponseRecorder {
			r := httptest.NewRequest(method, "/api/ui/machines", nil)
			r.RemoteAddr = "127.0.0.1:5000"
			r.Header.Set("X-Pi-Token", remoteToken)
			r.Header.Set("X-Pi-Local-Cli", s.localCLIKey)
			if change != nil {
				r = change(r)
			}
			w := httptest.NewRecorder()
			mux.ServeHTTP(w, r)
			return w
		}
		for name, change := range map[string]func(*http.Request) *http.Request{
			"the website's line": func(r *http.Request) *http.Request {
				return r.WithContext(auth.WithRemoteLine(r.Context(), "website:test"))
			},
			"a hub":          func(r *http.Request) *http.Request { r.Header.Set("X-Forwarded-For", "100.64.0.1"); return r },
			"another device": func(r *http.Request) *http.Request { r.RemoteAddr = "192.168.1.5:5000"; return r },
			"no token":       func(r *http.Request) *http.Request { r.Header.Del("X-Pi-Token"); return r },
			"tunnel, HTTP token only": func(r *http.Request) *http.Request {
				r.Header.Del("X-Pi-Local-Cli")
				return r
			},
			"HTTP token as CLI proof": func(r *http.Request) *http.Request {
				r.Header.Set("X-Pi-Local-Cli", remoteToken)
				return r
			},
		} {
			if w := ask(http.MethodGet, change); w.Code != http.StatusForbidden && w.Code != http.StatusUnauthorized {
				t.Errorf("headless %v, %s: %d %s", headless, name, w.Code, w.Body)
			}
		}
		if w := ask(http.MethodPost, nil); w.Code != http.StatusMethodNotAllowed {
			t.Errorf("POST: %d", w.Code)
		}
		if calls := asked.Load(); calls != 0 {
			t.Errorf("the website was asked %d times", calls)
		}
		w := ask(http.MethodGet, nil)
		if w.Code != http.StatusOK || !strings.Contains(w.Body.String(), `"name":"mac"`) || strings.Contains(w.Body.String(), remoteKeySecret) || w.Header().Get("Cache-Control") != "no-store" {
			t.Errorf("headless %v: %d %s", headless, w.Code, w.Body)
		}
	}
	if machines.ForwardedPath("/api/ui/machines", http.MethodGet) {
		t.Error("a hub and the website may ask for it")
	}
}

func TestPiWebCtlListsTheMachinesOfTheWebsite(t *testing.T) {
	for _, headless := range []bool{false, true} {
		s, _ := startPiWeb(t, hubToken, nil, func(deps *Deps) { deps.Headless = headless })
		if err := s.EnableLocalCLI(); err != nil {
			t.Fatal(err)
		}
		mux := http.NewServeMux()
		s.Register(mux)
		srv := httptest.NewServer(mux)
		t.Cleanup(srv.Close)
		ctl := newPiWebCtl(t, s.agentDir, srv.URL, hubToken, t.TempDir(), "")
		if headless {
			setHeadlessState(t, s.agentDir, srv.URL)
		}
		if listed := ctl.json("machine", "list"); listed["website"] != nil {
			t.Errorf("without a connection: %v", listed)
		}
		var status atomic.Int32
		status.Store(http.StatusOK)
		address := connectToWebsite(t, s, func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(int(status.Load()))
			_, _ = w.Write([]byte(`{"machines":[{"name":"mac","state":"offline","this":false}]}`))
		})
		listed := ctl.json("machine", "list")
		want := map[string]any{"url": address, "machines": []any{map[string]any{"name": "mac", "state": "offline", "this": false}}}
		if !reflect.DeepEqual(listed["website"], want) || len(listed["machines"].([]any)) != 1 {
			t.Errorf("headless %v: %v", headless, listed)
		}
		status.Store(http.StatusConflict)
		if website := ctl.json("machine", "list")["website"].(map[string]any); !strings.Contains(website["error"].(string), "confirm the notice") {
			t.Errorf("before the notice: %v", website)
		}
	}
}

func TestPiWebCtlDoesNotRedirectLocalCLIRequests(t *testing.T) {
	var redirected atomic.Bool
	other := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		redirected.Store(true)
		w.WriteHeader(http.StatusUnauthorized)
	}))
	t.Cleanup(other.Close)
	local := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/machines":
			writeJSON(w, 0, map[string]any{"self": map[string]string{"name": "here"}, "machines": []any{}})
		case "/api/machine-info":
			writeJSON(w, 0, map[string]any{})
		case "/api/ui/machines":
			http.Redirect(w, r, other.URL, http.StatusFound)
		}
	}))
	t.Cleanup(local.Close)
	dir := t.TempDir()
	ctl := newPiWebCtl(t, dir, local.URL, hubToken, t.TempDir(), "")
	s := &Server{agentDir: dir}
	if err := s.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	listed := ctl.json("machine", "list")
	if redirected.Load() || !strings.Contains(listed["website"].(map[string]any)["error"].(string), "302") {
		t.Fatal("the local CLI request followed a redirect")
	}
}

func TestLocalCLIKeyIsPrivateAndReplacedOnStartup(t *testing.T) {
	s, _ := startPiWeb(t, hubToken, nil)
	t.Setenv("PI_CODING_AGENT_DIR", s.agentDir)
	path := filepath.Join(s.agentDir, "pi-web", "local-cli-key")
	// A stale file must not determine the mode of the new file.
	if err := os.WriteFile(path, []byte("old"), 0o644); err != nil {
		t.Fatal(err)
	}
	var previous string
	for range 2 {
		if err := s.EnableLocalCLI(); err != nil {
			t.Fatal(err)
		}
		key, err := os.ReadFile(path)
		if err != nil || len(key) != 64 || string(key) != s.localCLIKey || string(key) == previous {
			t.Fatal("the private CLI key was not renewed")
		}
		info, err := os.Stat(path)
		if err != nil {
			t.Fatal(err)
		}
		if runtime.GOOS != "windows" && info.Mode().Perm()&0o077 != 0 {
			t.Fatal("the CLI key is readable by other users")
		}
		if !ownfiles.Private(path, info) {
			t.Fatal("the CLI key is visible in Files or Diff")
		}
		previous = string(key)
	}
}

// The website keeps what is not in this list per account.
func TestMachineSettingKeysMatchTheFrontend(t *testing.T) {
	source, err := os.ReadFile("../../web/src/shared/settings-store.js")
	if err != nil {
		t.Fatal(err)
	}
	block := regexp.MustCompile(`(?s)MACHINE_SETTING_KEYS = new Set\(\[(.*?)\]\)`).FindSubmatch(source)
	want := map[string]bool{}
	for _, key := range regexp.MustCompile(`'([^']+)'`).FindAllSubmatch(block[1], -1) {
		want[string(key[1])] = true
	}
	if len(want) == 0 || !reflect.DeepEqual(machineSettingKeys, want) {
		t.Errorf("machineSettingKeys %v, settings-store.js %v", machineSettingKeys, want)
	}
}

func setHeadlessState(t *testing.T, agentDir, serverURL string) {
	t.Helper()
	port := serverURL[strings.LastIndex(serverURL, ":")+1:]
	if err := os.WriteFile(agentDir+"/pi-web/pi-web-state.json", []byte(`{"port":"`+port+`","headless":true}`), 0o644); err != nil {
		t.Fatal(err)
	}
}
