package server

import (
	"net/http"
	"net/http/httptest"
	"os"
	"reflect"
	"regexp"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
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
		asked := 0
		connectToWebsite(t, s, func(w http.ResponseWriter, _ *http.Request) {
			asked++
			_, _ = w.Write([]byte(`{"machines":[{"name":"mac","state":"ready","this":false}]}`))
		})
		mux := http.NewServeMux()
		s.Register(mux)
		ask := func(method string, change func(*http.Request) *http.Request) *httptest.ResponseRecorder {
			r := httptest.NewRequest(method, "/api/ui/machines", nil)
			r.RemoteAddr = "127.0.0.1:5000"
			r.Header.Set("X-Pi-Token", remoteToken)
			if change != nil {
				r = change(r)
			}
			w := httptest.NewRecorder()
			mux.ServeHTTP(w, r)
			return w
		}
		for name, change := range map[string]func(*http.Request) *http.Request{
			"the website's line": func(r *http.Request) *http.Request { return r.WithContext(auth.WithRemoteLine(r.Context())) },
			"a hub":              func(r *http.Request) *http.Request { r.Header.Set("X-Forwarded-For", "100.64.0.1"); return r },
			"another device":     func(r *http.Request) *http.Request { r.RemoteAddr = "192.168.1.5:5000"; return r },
			"no token":           func(r *http.Request) *http.Request { r.Header.Del("X-Pi-Token"); return r },
		} {
			if w := ask(http.MethodGet, change); w.Code != http.StatusForbidden && w.Code != http.StatusUnauthorized {
				t.Errorf("headless %v, %s: %d %s", headless, name, w.Code, w.Body)
			}
		}
		if w := ask(http.MethodPost, nil); w.Code != http.StatusMethodNotAllowed {
			t.Errorf("POST: %d", w.Code)
		}
		if asked != 0 {
			t.Errorf("the website was asked %d times", asked)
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
		s, srv := startPiWeb(t, hubToken, nil, func(deps *Deps) { deps.Headless = headless })
		ctl := newPiWebCtl(t, s.agentDir, srv.URL, hubToken, t.TempDir(), "")
		if headless {
			setHeadlessState(t, s.agentDir, srv.URL)
		}
		if listed := ctl.json("machine", "list"); listed["website"] != nil {
			t.Errorf("without a connection: %v", listed)
		}
		status := http.StatusOK
		address := connectToWebsite(t, s, func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(status)
			_, _ = w.Write([]byte(`{"machines":[{"name":"mac","state":"offline","this":false}]}`))
		})
		listed := ctl.json("machine", "list")
		want := map[string]any{"url": address, "machines": []any{map[string]any{"name": "mac", "state": "offline", "this": false}}}
		if !reflect.DeepEqual(listed["website"], want) || len(listed["machines"].([]any)) != 1 {
			t.Errorf("headless %v: %v", headless, listed)
		}
		status = http.StatusConflict
		if website := ctl.json("machine", "list")["website"].(map[string]any); !strings.Contains(website["error"].(string), "confirm the notice") {
			t.Errorf("before the notice: %v", website)
		}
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
