package server

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/sessions"
	"pi-web/internal/updater"
)

const (
	hubToken    = "hub-token"
	remoteToken = "remote-secret"
	oneModel    = `{"models":[{"id":"m","provider":"p"}]}`
)

func modelsReturning(payload string, err error) func(context.Context, bool) (json.RawMessage, error) {
	return func(context.Context, bool) (json.RawMessage, error) { return json.RawMessage(payload), err }
}

func newMachinesMux(t *testing.T, token string, change func(*Deps)) (http.Handler, string) {
	t.Helper()
	dir := t.TempDir()
	deps := Deps{
		AgentDir:              dir,
		SessionsDir:           dir,
		Auth:                  auth.New(token),
		Cache:                 sessions.NewCache(),
		Models:                modelsReturning(oneModel, nil),
		TailscaleDNS:          func(context.Context) (string, error) { return "mini.tail1.ts.net", nil },
		Updater:               updater.New("1.2.3"),
		DisableBackgroundJobs: true,
	}
	if change != nil {
		change(&deps)
	}
	s, err := New(deps)
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	t.Cleanup(s.Shutdown)
	mux := http.NewServeMux()
	s.Register(mux)
	return mux, filepath.Join(dir, "pi-web", "machines.json")
}

// callHub sends an authenticated request and fails if a token comes back.
func callHub(t *testing.T, hub http.Handler, method, path, body string) (int, map[string]any) {
	t.Helper()
	req := httptest.NewRequest(method, "http://127.0.0.1"+path, strings.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+hubToken)
	w := httptest.NewRecorder()
	hub.ServeHTTP(w, req)
	if strings.Contains(w.Body.String(), remoteToken) {
		t.Fatalf("%s %s returned a token: %s", method, path, w.Body)
	}
	var payload map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &payload); err != nil {
		t.Fatalf("%s %s: %d %q", method, path, w.Code, w.Body)
	}
	return w.Code, payload
}

func startRemote(t *testing.T) string {
	t.Helper()
	t.Setenv(machines.AllowLoopbackEnv, "1")
	mux, _ := newMachinesMux(t, remoteToken, func(d *Deps) {
		d.TailscaleDNS = func(context.Context) (string, error) { return "pirc.tail1.ts.net", nil }
	})
	remote := httptest.NewServer(mux)
	t.Cleanup(remote.Close)
	return remote.URL
}

func TestMachinesEmptyList(t *testing.T) {
	hub, file := newMachinesMux(t, "", nil)
	code, got := callHub(t, hub, http.MethodGet, "/api/machines", "")
	list, isList := got["machines"].([]any)
	if code != 200 || !isList || len(list) != 0 || got["self"].(map[string]any)["name"] != "mini" {
		t.Fatalf("%d %v", code, got)
	}
	if _, err := os.Stat(file); !os.IsNotExist(err) {
		t.Fatalf("listing created %s (%v)", file, err)
	}
}

func TestMachinesAddListUpdateRemove(t *testing.T) {
	url := startRemote(t)
	hub, _ := newMachinesMux(t, hubToken, nil)

	code, got := callHub(t, hub, http.MethodPost, "/api/machines", `{"name":"Pirc","url":"`+url+`","token":"`+remoteToken+`"}`)
	if code != 200 || got["id"] != "pirc" || got["name"] != "Pirc" || got["url"] != url {
		t.Fatalf("add: %d %v", code, got)
	}

	// The omitted token is kept, so the renamed machine is still ready.
	if code, got = callHub(t, hub, http.MethodPost, "/api/machines", `{"id":"pirc","name":"Office","url":"`+url+`"}`); code != 200 {
		t.Fatalf("rename: %d %v", code, got)
	}
	_, got = callHub(t, hub, http.MethodGet, "/api/machines", "")
	m := got["machines"].([]any)[0].(map[string]any)
	if len(m) != 5 || m["id"] != "pirc" || m["name"] != "Office" || m["url"] != url || m["status"] != "ready" || m["version"] != "1.2.3" {
		t.Fatalf("list: %v", m)
	}

	if code, got = callHub(t, hub, http.MethodDelete, "/api/machines?id=pirc", ""); code != 200 || got["ok"] != true {
		t.Fatalf("remove: %d %v", code, got)
	}
	if code, got = callHub(t, hub, http.MethodDelete, "/api/machines?id=pirc", ""); code != 404 || got["code"] != machines.CodeUnknown {
		t.Fatalf("remove again: %d %v", code, got)
	}
}

func TestMachinesErrors(t *testing.T) {
	hub, _ := newMachinesMux(t, hubToken, nil)
	add := `{"url":"https://a.t.ts.net","token":"` + remoteToken + `"}`
	if code, got := callHub(t, hub, http.MethodPost, "/api/machines", add); code != 200 {
		t.Fatalf("add: %d %v", code, got)
	}
	for _, tc := range []struct {
		method, path, body string
		want               int
	}{
		{http.MethodPost, "/api/machines", add, 409},
		{http.MethodPost, "/api/machines", `{"url":"https://example.com/` + remoteToken + `","token":"x"}`, 400},
		{http.MethodPost, "/api/machines", `{"id":"nope","name":"x"}`, 404},
		{http.MethodPost, "/api/machines", `{`, 400},
		{http.MethodPut, "/api/machines", "", 405},
		{http.MethodPost, "/api/machines/test", `{"url":"http://127.0.0.1:1","token":"x"}`, 400},
		{http.MethodGet, "/api/machines/test", "", 405},
		{http.MethodPost, "/api/machine-info", "", 405},
	} {
		if code, got := callHub(t, hub, tc.method, tc.path, tc.body); code != tc.want || got["error"] == "" {
			t.Errorf("%s %s %s = %d %v, want %d", tc.method, tc.path, tc.body, code, got, tc.want)
		}
	}
}

func TestMachinesNeedHubToken(t *testing.T) {
	hub, file := newMachinesMux(t, "", nil)
	code, got := callHub(t, hub, http.MethodPost, "/api/machines", `{"url":"https://a.t.ts.net","token":"x"}`)
	if code != 403 || !strings.Contains(got["error"].(string), "PI_WEB_TOKEN") {
		t.Fatalf("%d %v", code, got)
	}
	if _, err := os.Stat(file); !os.IsNotExist(err) {
		t.Fatalf("machine was stored (%v)", err)
	}
}

func TestMachinesTest(t *testing.T) {
	url := startRemote(t)
	hub, file := newMachinesMux(t, hubToken, nil)
	test := func(token string) map[string]any {
		t.Helper()
		code, got := callHub(t, hub, http.MethodPost, "/api/machines/test", `{"url":"`+url+`","token":"`+token+`"}`)
		if code != 200 {
			t.Fatalf("%d %v", code, got)
		}
		return got
	}
	if got := test(remoteToken); got["status"] != "ready" || got["version"] != "1.2.3" || got["hostname"] != "pirc" {
		t.Fatalf("right token: %v", got)
	}
	if got := test("wrong"); got["status"] != "unauthorized" {
		t.Fatalf("wrong token: %v", got)
	}
	if got := test(""); got["status"] != "unauthorized" {
		t.Fatalf("no token, machine not saved: %v", got)
	}
	if _, err := os.Stat(file); !os.IsNotExist(err) {
		t.Fatalf("testing stored the machine (%v)", err)
	}

	callHub(t, hub, http.MethodPost, "/api/machines", `{"url":"`+url+`","token":"`+remoteToken+`"}`)
	if got := test(""); got["status"] != "ready" {
		t.Fatalf("saved token: %v", got)
	}
}

func TestMachinesTestSendsSavedTokenOnlyToItsMachine(t *testing.T) {
	url := startRemote(t)
	hub, _ := newMachinesMux(t, hubToken, nil)
	callHub(t, hub, http.MethodPost, "/api/machines", `{"url":"`+url+`","token":"`+remoteToken+`"}`)

	other := httptest.NewServer(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		if strings.Contains(r.Header.Get("Authorization"), remoteToken) {
			t.Error("saved token was sent to another URL")
		}
	}))
	defer other.Close()
	callHub(t, hub, http.MethodPost, "/api/machines/test", `{"url":"`+other.URL+`"}`)
}

func TestMachineInfo(t *testing.T) {
	osHostname, _ := os.Hostname()
	for name, tc := range map[string]struct {
		change   func(*Deps)
		hostname string
		piReady  bool
	}{
		"ready":     {nil, "mini", true},
		"no models": {func(d *Deps) { d.Models = modelsReturning(`{"models":[]}`, nil) }, "mini", false},
		"pi fails":  {func(d *Deps) { d.Models = modelsReturning("", errors.New("no pi")) }, "mini", false},
		"no tailscale": {func(d *Deps) {
			d.TailscaleDNS = func(context.Context) (string, error) { return "", errors.New("stopped") }
		}, osHostname, true},
	} {
		t.Run(name, func(t *testing.T) {
			mux, _ := newMachinesMux(t, hubToken, tc.change)
			code, got := callHub(t, mux, http.MethodGet, "/api/machine-info", "")
			if code != 200 || len(got) != 4 || got["apiVersion"] != 1.0 || got["version"] != "1.2.3" ||
				got["hostname"] != tc.hostname || got["piReady"] != tc.piReady {
				t.Fatalf("%d %v", code, got)
			}
		})
	}
}

func TestMachineInfoDoesNotWaitForSlowPi(t *testing.T) {
	release := make(chan struct{})
	answered := make(chan struct{}, 1)
	mux, _ := newMachinesMux(t, hubToken, func(d *Deps) {
		d.Models = func(context.Context, bool) (json.RawMessage, error) {
			<-release
			answered <- struct{}{}
			return json.RawMessage(oneModel), nil
		}
	})
	start := time.Now()
	code, got := callHub(t, mux, http.MethodGet, "/api/machine-info", "")
	if elapsed := time.Since(start); elapsed >= machines.CheckTimeout {
		t.Fatalf("took %s; a hub would report this machine offline", elapsed)
	}
	if code != 200 || got["piReady"] != false {
		t.Fatalf("while pi is slow: %d %v", code, got)
	}
	close(release)
	<-answered
	if _, got = callHub(t, mux, http.MethodGet, "/api/machine-info", ""); got["piReady"] != true {
		t.Fatalf("after pi answered: %v", got)
	}
}

func TestMachineRoutesNeedAuth(t *testing.T) {
	mux, _ := newMachinesMux(t, hubToken, nil)
	for _, path := range []string{"/api/machines", "/api/machines/test", "/api/machine-info"} {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest(http.MethodGet, path, nil))
		if body, _ := io.ReadAll(w.Body); w.Code != 401 {
			t.Errorf("%s without a token = %d %s", path, w.Code, body)
		}
	}
}
