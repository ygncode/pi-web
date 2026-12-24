package server

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

const mcpFixture = `{
  "$schema": "https://pi.dev/schemas/mcp.schema.json",
  "autoEnableCodemode": false,
  "mcpServers": {
    "zeta": {
      "url": "https://zeta.example.com/mcp",
      "headers": {
        "Authorization": "Bearer sk-live-secret",
        "X-Team": "${TEAM}"
      },
      "oauth": {
        "clientId": "abc"
      },
      "timeout": 30
    },
    "alpha": {
      "command": "npx",
      "args": ["-y", "some-server", "<dir>"],
      "env": {
        "API_KEY": "literal-key",
        "TOKEN": "!gh auth token"
      },
      "enabled": false
    }
  }
}
`

func newMcpTestServer(t *testing.T, content string) (*Server, string) {
	t.Helper()
	s := &Server{agentDir: t.TempDir()}
	path := filepath.Join(s.agentDir, "mcp.json")
	if content != "" {
		if err := os.WriteFile(path, []byte(content), 0640); err != nil {
			t.Fatalf("WriteFile: %v", err)
		}
	}
	return s, path
}

type mcpResponse struct {
	Servers     []mcpServerView `json:"servers"`
	Path        string          `json:"path"`
	ConfigError string          `json:"configError"`
	Error       string          `json:"error"`
}

func getMcp(t *testing.T, s *Server) mcpResponse {
	t.Helper()
	w := httptest.NewRecorder()
	s.handleGetMcpServers(w, httptest.NewRequest(http.MethodGet, "/api/mcp-servers", nil))
	if w.Code != http.StatusOK {
		t.Fatalf("GET: expected 200, got %d: %s", w.Code, w.Body.String())
	}
	var resp mcpResponse
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("decode: %v (%s)", err, w.Body.String())
	}
	return resp
}

func postMcp(t *testing.T, s *Server, body string) (int, mcpResponse) {
	t.Helper()
	w := httptest.NewRecorder()
	s.handleUpdateMcpServers(w, httptest.NewRequest(http.MethodPost, "/api/mcp-servers", bytes.NewBufferString(body)))
	var resp mcpResponse
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("decode: %v (%s)", err, w.Body.String())
	}
	return w.Code, resp
}

func readMcpFile(t *testing.T, path string) string {
	t.Helper()
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("ReadFile: %v", err)
	}
	return string(data)
}

func TestGetMcpServersMissingFile(t *testing.T) {
	s, path := newMcpTestServer(t, "")
	resp := getMcp(t, s)
	if len(resp.Servers) != 0 || resp.ConfigError != "" || resp.Path != path {
		t.Fatalf("unexpected response: %+v", resp)
	}
}

func TestGetMcpServersMasksLiteralSecrets(t *testing.T) {
	s, _ := newMcpTestServer(t, mcpFixture)
	w := httptest.NewRecorder()
	s.handleGetMcpServers(w, httptest.NewRequest(http.MethodGet, "/api/mcp-servers", nil))
	body := w.Body.String()
	for _, secret := range []string{"sk-live-secret", "literal-key"} {
		if strings.Contains(body, secret) {
			t.Errorf("response leaks %q: %s", secret, body)
		}
	}

	resp := getMcp(t, s)
	if len(resp.Servers) != 2 || resp.Servers[0].Name != "zeta" || resp.Servers[1].Name != "alpha" {
		t.Fatalf("expected zeta then alpha in file order, got %+v", resp.Servers)
	}
	zeta, alpha := resp.Servers[0], resp.Servers[1]
	if zeta.Transport != "http" || !zeta.Enabled {
		t.Errorf("zeta: %+v", zeta)
	}
	if got := string(zeta.Headers); got != `{"Authorization":"********","X-Team":"${TEAM}"}` {
		t.Errorf("zeta headers: %s", got)
	}
	if got := strings.Join(zeta.KeptFields, ","); got != "oauth,timeout" {
		t.Errorf("zeta kept fields: %q", got)
	}
	if alpha.Transport != "stdio" || alpha.Enabled || alpha.Command != "npx" || len(alpha.Args) != 3 {
		t.Errorf("alpha: %+v", alpha)
	}
	if got := string(alpha.Env); got != `{"API_KEY":"********","TOKEN":"!gh auth token"}` {
		t.Errorf("alpha env: %s", got)
	}
}

func TestGetMcpServersReportsInvalidFile(t *testing.T) {
	s, _ := newMcpTestServer(t, `{"mcpServers": {`)
	resp := getMcp(t, s)
	if resp.ConfigError == "" || len(resp.Servers) != 0 {
		t.Fatalf("expected configError, got %+v", resp)
	}
}

func TestUpdateMcpServersRefusesInvalidFile(t *testing.T) {
	broken := `{"mcpServers": {`
	s, path := newMcpTestServer(t, broken)
	code, _ := postMcp(t, s, `{"action":"save","create":true,"server":{"name":"x","transport":"stdio","command":"x"}}`)
	if code != http.StatusConflict {
		t.Fatalf("expected 409, got %d", code)
	}
	if got := readMcpFile(t, path); got != broken {
		t.Fatalf("invalid file was rewritten: %q", got)
	}
}

func TestSaveMcpServerCreatesFile(t *testing.T) {
	s, path := newMcpTestServer(t, "")
	code, resp := postMcp(t, s, `{"action":"save","create":true,"server":{
		"name":"fs","transport":"stdio","command":" npx ","args":["-y","pkg"],
		"env":{"B":"2","A":"1"},"description":"Files","exposure":"direct"}}`)
	if code != http.StatusOK || len(resp.Servers) != 1 {
		t.Fatalf("expected 200 with one server, got %d %+v", code, resp)
	}
	want := `{
  "mcpServers": {
    "fs": {
      "command": "npx",
      "args": [
        "-y",
        "pkg"
      ],
      "env": {
        "B": "2",
        "A": "1"
      },
      "description": "Files",
      "exposure": "direct"
    }
  }
}
`
	if got := readMcpFile(t, path); got != want {
		t.Fatalf("file mismatch:\n%s", got)
	}
	if runtime.GOOS != "windows" {
		info, err := os.Stat(path)
		if err != nil || info.Mode().Perm() != 0600 {
			t.Fatalf("new file should be 0600, got %v %v", info.Mode().Perm(), err)
		}
	}
}

func TestSaveMcpServerKeepsUnknownFieldsOrderAndMaskedSecrets(t *testing.T) {
	s, path := newMcpTestServer(t, mcpFixture)
	// Edit zeta: keep the masked Authorization, change X-Team, add a header.
	code, resp := postMcp(t, s, `{"action":"save","server":{
		"name":"zeta","transport":"http","url":"https://zeta.example.com/v2",
		"headers":{"Authorization":"********","X-Team":"core","X-New":"1"},"enabled":true}}`)
	if code != http.StatusOK {
		t.Fatalf("expected 200, got %d %+v", code, resp)
	}
	want := strings.NewReplacer(
		`"url": "https://zeta.example.com/mcp"`, `"url": "https://zeta.example.com/v2"`,
		`"X-Team": "${TEAM}"`, "\"X-Team\": \"core\",\n        \"X-New\": \"1\"",
		`"args": ["-y", "some-server", "<dir>"]`, "\"args\": [\n        \"-y\",\n        \"some-server\",\n        \"<dir>\"\n      ]",
	).Replace(mcpFixture)
	if got := readMcpFile(t, path); got != want {
		t.Fatalf("file mismatch:\n%s\nwant:\n%s", got, want)
	}
	if runtime.GOOS != "windows" {
		if info, _ := os.Stat(path); info.Mode().Perm() != 0640 {
			t.Fatalf("existing file mode should be kept, got %v", info.Mode().Perm())
		}
	}
}

func TestSaveMcpServerSwitchingTransportDropsOldFields(t *testing.T) {
	s, path := newMcpTestServer(t, mcpFixture)
	code, _ := postMcp(t, s, `{"action":"save","server":{"name":"zeta","transport":"stdio","command":"zeta-mcp","enabled":true}}`)
	if code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
	cfg, err := loadMcpConfigFile(path)
	if err != nil {
		t.Fatalf("load: %v", err)
	}
	if got := strings.Join(cfg.entry("zeta").keys, ","); got != "timeout,command" {
		t.Fatalf("zeta keys after switch: %q", got)
	}
}

func TestSaveMcpServerValidation(t *testing.T) {
	tests := []struct {
		name string
		body string
		code int
	}{
		{"bad name", `{"action":"save","create":true,"server":{"name":"a b","transport":"stdio","command":"x"}}`, 400},
		{"empty name", `{"action":"save","create":true,"server":{"name":"","transport":"stdio","command":"x"}}`, 400},
		{"duplicate", `{"action":"save","create":true,"server":{"name":"alpha","transport":"stdio","command":"x"}}`, 409},
		{"namespace clash", `{"action":"save","create":true,"server":{"name":"al_pha-x","transport":"stdio","command":"x"}}`, 200},
		{"edit unknown", `{"action":"save","server":{"name":"nope","transport":"stdio","command":"x"}}`, 404},
		{"missing command", `{"action":"save","create":true,"server":{"name":"n","transport":"stdio","command":"  "}}`, 400},
		{"bad url", `{"action":"save","create":true,"server":{"name":"n","transport":"http","url":"ftp://x"}}`, 400},
		{"relative url", `{"action":"save","create":true,"server":{"name":"n","transport":"http","url":"example.com/mcp"}}`, 400},
		{"bad transport", `{"action":"save","create":true,"server":{"name":"n","transport":"sse","url":"https://x"}}`, 400},
		{"bad exposure", `{"action":"save","create":true,"server":{"name":"n","transport":"stdio","command":"x","exposure":"all"}}`, 400},
		{"non-string env", `{"action":"save","create":true,"server":{"name":"n","transport":"stdio","command":"x","env":{"A":1}}}`, 400},
		{"mask without stored value", `{"action":"save","create":true,"server":{"name":"n","transport":"http","url":"https://x","headers":{"Authorization":"********"}}}`, 400},
		{"bad action", `{"action":"wipe"}`, 400},
		{"remove unknown", `{"action":"remove","name":"nope"}`, 404},
		{"set-enabled without value", `{"action":"set-enabled","name":"alpha"}`, 400},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s, path := newMcpTestServer(t, mcpFixture)
			code, resp := postMcp(t, s, tt.body)
			if code != tt.code {
				t.Fatalf("expected %d, got %d (%s)", tt.code, code, resp.Error)
			}
			if code != http.StatusOK && readMcpFile(t, path) != mcpFixture {
				t.Fatalf("rejected request changed the file")
			}
		})
	}
}

func TestSaveMcpServerRejectsDashUnderscoreTwin(t *testing.T) {
	s, _ := newMcpTestServer(t, `{"mcpServers":{"my-server":{"command":"x"}}}`)
	code, resp := postMcp(t, s, `{"action":"save","create":true,"server":{"name":"my_server","transport":"stdio","command":"x"}}`)
	if code != http.StatusConflict || !strings.Contains(resp.Error, "my-server") {
		t.Fatalf("expected 409 naming my-server, got %d %q", code, resp.Error)
	}
}

func TestRemoveAndSetEnabledMcpServer(t *testing.T) {
	s, path := newMcpTestServer(t, mcpFixture)

	code, resp := postMcp(t, s, `{"action":"set-enabled","name":"alpha","server":{"enabled":true}}`)
	if code != http.StatusOK || !resp.Servers[1].Enabled {
		t.Fatalf("enable alpha: %d %+v", code, resp)
	}
	if strings.Contains(readMcpFile(t, path), `"enabled"`) {
		t.Fatalf("enabling should drop the enabled key")
	}
	code, resp = postMcp(t, s, `{"action":"set-enabled","name":"zeta","server":{"enabled":false}}`)
	if code != http.StatusOK || resp.Servers[0].Enabled {
		t.Fatalf("disable zeta: %d %+v", code, resp)
	}

	code, resp = postMcp(t, s, `{"action":"remove","name":"zeta"}`)
	if code != http.StatusOK || len(resp.Servers) != 1 || resp.Servers[0].Name != "alpha" {
		t.Fatalf("remove zeta: %d %+v", code, resp)
	}
	file := readMcpFile(t, path)
	if strings.Contains(file, "zeta") || !strings.Contains(file, `"autoEnableCodemode": false`) || !strings.Contains(file, `"literal-key"`) {
		t.Fatalf("unexpected file after remove:\n%s", file)
	}
}

func TestSaveMcpConfigWritesThroughSymlink(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("symlinks need privileges on Windows")
	}
	s, path := newMcpTestServer(t, "")
	real := filepath.Join(t.TempDir(), "dotfiles-mcp.json")
	if err := os.WriteFile(real, []byte(`{"mcpServers":{}}`), 0600); err != nil {
		t.Fatalf("WriteFile: %v", err)
	}
	if err := os.Symlink(real, path); err != nil {
		t.Fatalf("Symlink: %v", err)
	}
	if code, _ := postMcp(t, s, `{"action":"save","create":true,"server":{"name":"n","transport":"stdio","command":"x"}}`); code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
	if info, err := os.Lstat(path); err != nil || info.Mode()&os.ModeSymlink == 0 {
		t.Fatalf("mcp.json should still be a symlink")
	}
	if !strings.Contains(readMcpFile(t, real), `"n"`) {
		t.Fatalf("symlink target was not updated")
	}
}
