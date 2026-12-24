package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/chat"
	"pi-web/internal/sessions"
)

// replyingSender stands in for the pi worker: a sent prompt appends an
// assistant reply to the session file, which is what `session send --wait`
// waits for.
type replyingSender struct {
	*fakeSender
}

func (r replyingSender) Send(ctx context.Context, sessionID, sessionPath string, req chat.Request) error {
	reply := `{"type":"message","id":"bbbbbbbb","parentId":"aaaaaaaa","timestamp":"2026-05-06T00:00:02.000Z","message":{"role":"assistant","content":[{"type":"text","text":"echo: ` + req.Message + `"}]}}` + "\n"
	f, err := os.OpenFile(sessionPath, os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		return err
	}
	defer f.Close()
	_, err = f.WriteString(reply)
	return err
}

type piWebCtl struct {
	t       *testing.T
	python  string
	script  string
	env     []string
	workDir string
}

func (c piWebCtl) run(args ...string) (string, error) {
	cmd := exec.Command(c.python, append([]string{c.script}, args...)...)
	cmd.Env = c.env
	cmd.Dir = c.workDir
	out, err := cmd.CombinedOutput()
	return string(out), err
}

func (c piWebCtl) json(args ...string) map[string]any {
	c.t.Helper()
	out, err := c.run(args...)
	if err != nil {
		c.t.Fatalf("pi-web-ctl %s: %v\n%s", strings.Join(args, " "), err, out)
	}
	var payload map[string]any
	if err := json.Unmarshal([]byte(out), &payload); err != nil {
		c.t.Fatalf("pi-web-ctl %s printed non-JSON: %s", strings.Join(args, " "), out)
	}
	return payload
}

// TestPiWebCtlAgainstServer runs the pi-web skill's CLI against a real server,
// so a handler that changes its request or response shape breaks here instead
// of in a user's session.
func TestPiWebCtlAgainstServer(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("covered on unix; the CLI's own unit tests run everywhere")
	}
	python, err := exec.LookPath("python3")
	if err != nil {
		t.Skip("python3 not installed")
	}
	script, err := filepath.Abs(filepath.Join("..", "..", ".pi", "skills", "pi-web", "scripts", "pi_web.py"))
	if err != nil {
		t.Fatal(err)
	}

	agentDir := t.TempDir()
	sessionsDir := filepath.Join(agentDir, "sessions")
	writeSessionFile(t, sessionsDir, "test-project", "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl")
	const existing = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	projectDir := filepath.Join(sessionsDir, "cwd")

	s, err := New(Deps{
		AgentDir:            agentDir,
		SessionsDir:         sessionsDir,
		Auth:                auth.New("s3cret"),
		ChatSender:          replyingSender{&fakeSender{}},
		Cache:               sessions.NewCache(),
		RenderExportSession: func(sessions.Session, string) string { return "<html>snapshot</html>" },
		Models: func(context.Context, bool) (json.RawMessage, error) {
			return json.RawMessage(`{"models":[{"provider":"anthropic","id":"claude","name":"Claude","reasoning":true}]}`), nil
		},
		DisableBackgroundJobs: true,
	})
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	t.Cleanup(s.Shutdown)
	mux := http.NewServeMux()
	s.Register(mux)
	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)

	serverURL, err := url.Parse(srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	stateDir := filepath.Join(agentDir, "pi-web")
	if err := os.MkdirAll(stateDir, 0o755); err != nil {
		t.Fatal(err)
	}
	state := `{"port":"` + serverURL.Port() + `"}`
	if err := os.WriteFile(filepath.Join(stateDir, "pi-web-state.json"), []byte(state), 0o644); err != nil {
		t.Fatal(err)
	}

	ctl := piWebCtl{
		t:       t,
		python:  python,
		script:  script,
		workDir: projectDir,
		env: []string{
			"PATH=" + os.Getenv("PATH"),
			"HOME=" + t.TempDir(),
			"PI_CODING_AGENT_DIR=" + agentDir,
			"PI_WEB_TOKEN=s3cret",
			"PI_SESSION_FILE=" + filepath.Join(sessionsDir, "test-project", existing),
		},
	}

	t.Run("lists and resolves sessions", func(t *testing.T) {
		listed := ctl.json("session", "list")
		rows := listed["sessions"].([]any)
		if len(rows) != 1 || rows[0].(map[string]any)["id"] != existing {
			t.Fatalf("session list = %#v", listed)
		}
		for _, target := range []string{"current", existing, "sid"} {
			if got := ctl.json("session", "get", target); got["id"] != existing {
				t.Fatalf("session get %s resolved to %v", target, got["id"])
			}
		}
	})

	t.Run("renames a session", func(t *testing.T) {
		ctl.json("session", "rename", "current", "Renamed by ctl")
		if got := ctl.json("session", "get", "Renamed by ctl"); got["name"] != "Renamed by ctl" || got["id"] != existing {
			t.Fatalf("after rename: %#v", got)
		}
	})

	t.Run("creates a named session", func(t *testing.T) {
		created := ctl.json("session", "new", "--project", projectDir, "--name", "Fresh")
		id, _ := created["id"].(string)
		if !strings.HasSuffix(id, ".jsonl") || created["name"] != "Fresh" {
			t.Fatalf("session new = %#v", created)
		}
		if got := ctl.json("session", "get", id); got["name"] != "Fresh" {
			t.Fatalf("new session = %#v", got)
		}
	})

	t.Run("sends a prompt and waits for the reply", func(t *testing.T) {
		created := ctl.json("session", "new", "--project", projectDir, "--name", "Chat")
		id := created["id"].(string)
		sent := ctl.json("session", "send", id, "--message", "ping", "--wait", "--timeout", "20")
		if sent["status"] != "done" || sent["reply"] != "echo: ping" {
			t.Fatalf("session send --wait = %#v", sent)
		}
		out, err := ctl.run("session", "read", id)
		if err != nil || !strings.Contains(out, "[assistant] echo: ping") {
			t.Fatalf("session read = %q, err %v", out, err)
		}
	})

	t.Run("queues, lists and removes a message", func(t *testing.T) {
		queued := ctl.json("queue", "add", "current", "--message", "later")
		position := strconv.Itoa(int(queued["position"].(float64)))
		items := ctl.json("queue", "list", "current")["items"].([]any)
		if len(items) != 1 || items[0].(map[string]any)["message"] != "later" {
			t.Fatalf("queue list = %#v", items)
		}
		if paused := ctl.json("queue", "pause", "current"); paused["paused"] != true {
			t.Fatalf("queue pause = %#v", paused)
		}
		taken := ctl.json("queue", "take", "current", position)
		if taken["message"] != "later" {
			t.Fatalf("queue take = %#v", taken)
		}
	})

	t.Run("registers and hides a project", func(t *testing.T) {
		added := filepath.Join(agentDir, "registered")
		ctl.json("project", "add", added)
		ctl.json("project", "disable", added)
		var found map[string]any
		for _, p := range ctl.json("project", "list")["projects"].([]any) {
			if p.(map[string]any)["path"] == added {
				found = p.(map[string]any)
			}
		}
		if found == nil || found["enabled"] != false || found["source"] != "registered" {
			t.Fatalf("registered project = %#v", found)
		}
		if got := ctl.json("project", "filter", "off"); got["filterEnabled"] != false {
			t.Fatalf("project filter off = %#v", got)
		}
	})

	t.Run("annotates and reviews", func(t *testing.T) {
		ann := ctl.json("annotation", "add", "current", "--anchor", "entry-aaaaaaaa", "--start", "0", "--end", "5", "--text", "note")
		annID := ann["annotation"].(map[string]any)["id"].(string)
		if got := ctl.json("annotation", "list", "current")["annotations"].([]any); len(got) != 1 {
			t.Fatalf("annotations = %#v", got)
		}
		ctl.json("annotation", "delete", "current", annID)

		rc := ctl.json("review", "add", "current", "--file", "main.go", "--line", "3", "--body", "why?")
		comment := rc["comment"].(map[string]any)
		if comment["startLine"] != float64(3) || comment["endLine"] != float64(3) || comment["side"] != "new" {
			t.Fatalf("review add = %#v", comment)
		}
		ctl.json("review", "delete", "current", comment["id"].(string))
	})

	t.Run("exports and downloads", func(t *testing.T) {
		html := filepath.Join(t.TempDir(), "snapshot.html")
		ctl.json("session", "export", "current", "--output", html)
		if data, _ := os.ReadFile(html); string(data) != "<html>snapshot</html>" {
			t.Fatalf("export wrote %q", data)
		}
		raw := filepath.Join(t.TempDir(), "session.jsonl")
		ctl.json("session", "download", "current", "--output", raw)
		if data, _ := os.ReadFile(raw); !strings.Contains(string(data), `"type":"session"`) {
			t.Fatalf("download wrote %q", data)
		}
	})

	t.Run("lists models and reaches any endpoint", func(t *testing.T) {
		models := ctl.json("models", "list")["models"].([]any)
		if len(models) != 1 || models[0].(map[string]any)["model"] != "anthropic/claude" {
			t.Fatalf("models list = %#v", models)
		}
		if got := ctl.json("api", "GET", "/api/recent-locations"); got["locations"] == nil {
			t.Fatalf("api GET = %#v", got)
		}
		if got := ctl.json("btw", "new", "--parent", "current"); !strings.HasSuffix(got["id"].(string), ".jsonl") {
			t.Fatalf("btw new = %#v", got)
		}
	})

	t.Run("adds, switches, edits and removes a theme", func(t *testing.T) {
		cssFile := filepath.Join(t.TempDir(), "sea.css")
		if err := os.WriteFile(cssFile, []byte(`[data-theme="sea"] { --body-bg: #012345; }`), 0o644); err != nil {
			t.Fatal(err)
		}
		added := ctl.json("theme", "add", "sea", "--file", cssFile, "--use")
		if added["active"] != "sea" || len(added["themes"].([]any)) != 1 {
			t.Fatalf("theme add = %#v", added)
		}
		if got := ctl.json("settings", "get", "theme")["value"]; got != "sea" {
			t.Fatalf("theme setting after add --use = %v", got)
		}
		if out, err := ctl.run("theme", "add", "sea", "--file", cssFile); err == nil || !strings.Contains(out, "already exists") {
			t.Fatalf("adding a theme twice: err %v, out %q", err, out)
		}
		ctl.json("theme", "update", "sea", "--css", `[data-theme="sea"] { --body-bg: #543210; }`)
		if got := ctl.json("theme", "get", "sea")["css"].(string); !strings.Contains(got, "#543210") {
			t.Fatalf("theme get after update = %q", got)
		}
		if out, err := ctl.run("theme", "use", "nope"); err == nil || !strings.Contains(out, "unknown theme") {
			t.Fatalf("using an unknown theme: err %v, out %q", err, out)
		}
		if out, err := ctl.run("theme", "remove", "sea"); err == nil || !strings.Contains(out, "--yes") {
			t.Fatalf("remove without --yes: err %v, out %q", err, out)
		}
		removed := ctl.json("theme", "remove", "sea", "--yes")
		if len(removed["themes"].([]any)) != 0 || removed["active"] != "dark" {
			t.Fatalf("theme remove = %#v", removed)
		}
	})

	t.Run("archives, restores and deletes", func(t *testing.T) {
		created := ctl.json("session", "new", "--project", projectDir, "--name", "Disposable")
		id := created["id"].(string)
		ctl.json("session", "archive", id)
		if total := ctl.json("archive", "list")["total"]; total != float64(1) {
			t.Fatalf("archive total = %v", total)
		}
		ctl.json("session", "unarchive", "Disposable")
		if out, err := ctl.run("session", "delete", id); err == nil || !strings.Contains(out, "--yes") {
			t.Fatalf("delete without --yes: err %v, out %q", err, out)
		}
		ctl.json("session", "delete", id, "--yes")
		if out, err := ctl.run("session", "get", id); err == nil {
			t.Fatalf("deleted session still resolves: %s", out)
		}
	})
}
