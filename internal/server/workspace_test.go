package server

import (
	"net/http"
	"strings"
	"testing"

	"pi-web/internal/machines"
)

func workspaceMux(t *testing.T, headless bool) http.Handler {
	t.Helper()
	mux, _ := newMachinesMux(t, hubToken, func(d *Deps) { d.Headless = headless })
	return mux
}

func TestWorkspaceName(t *testing.T) {
	mux := workspaceMux(t, false)
	if code, got := callHub(t, mux, http.MethodGet, "/api/workspace", ""); code != 200 || got["name"] != "" {
		t.Fatalf("new: %d %v", code, got)
	}
	for _, tc := range []struct{ body, want string }{
		{`{"name":"  Studio \n 7 "}`, "Studio 7"},
		{`{"name":"a\u202eb\u0007c"}`, "abc"},
		{`{"name":"👩\u200d💻 ရုံး"}`, "👩\u200d💻 ရုံး"},
		{`{"name":"` + strings.Repeat("é", 50) + `"}`, strings.Repeat("é", 40)},
		{`{"name":""}`, ""},
	} {
		if code, got := callHub(t, mux, http.MethodPost, "/api/workspace", tc.body); code != 200 || got["name"] != tc.want {
			t.Fatalf("%s: %d %v", tc.body, code, got)
		}
	}
	callHub(t, mux, http.MethodPost, "/api/workspace", `{"name":"Home"}`)
	if code, got := callHub(t, mux, http.MethodPost, "/api/workspace", `{}`); code != 400 {
		t.Fatalf("no name: %d %v", code, got)
	}
	if _, got := callHub(t, mux, http.MethodGet, "/api/workspace", ""); got["name"] != "Home" {
		t.Fatalf("kept: %v", got)
	}
	if _, got := callHub(t, mux, http.MethodGet, "/api/machines", ""); got["workspace"].(map[string]any)["name"] != "Home" {
		t.Fatalf("with the machines: %v", got)
	}
	_, got := callHub(t, mux, http.MethodPost, "/api/settings", `{"settings":{"workspace:name":"Taken"}}`)
	if _, shown := got["settings"].(map[string]any)["workspace:name"]; shown {
		t.Fatal("the name is a setting")
	}
	if _, got := callHub(t, mux, http.MethodGet, "/api/workspace", ""); got["name"] != "Home" {
		t.Fatalf("changed through the settings: %v", got)
	}
}

func TestWorkspaceStaysHere(t *testing.T) {
	if get(workspaceMux(t, false), "/api/workspace", nil).Code != http.StatusUnauthorized {
		t.Error("answers without the token")
	}
	if code := get(workspaceMux(t, true), "/api/workspace", map[string]string{"Authorization": "Bearer " + hubToken}).Code; code != http.StatusNotFound {
		t.Errorf("headless: %d", code)
	}
	if machines.ForwardedPath("/api/workspace", http.MethodGet) || machines.ForwardedPath("/api/workspace", http.MethodPost) {
		t.Error("another pi-web or the website can ask for it")
	}
}
