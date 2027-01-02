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
	"time"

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

func (r replyingSender) StartSend(sessionID, sessionPath string, req chat.Request) (func(context.Context, func(error)) error, error) {
	return func(ctx context.Context, _ func(error)) error { return r.Send(ctx, sessionID, sessionPath, req) }, nil
}

func (r replyingSender) Send(ctx context.Context, sessionID, sessionPath string, req chat.Request) error {
	r.mu.Lock()
	r.chat = req
	r.mu.Unlock()
	text, _ := json.Marshal("echo: " + req.Message)
	reply := `{"type":"message","id":"bbbbbbbb","parentId":"aaaaaaaa","timestamp":"2026-05-06T00:00:02.000Z","message":{"role":"assistant","content":[{"type":"text","text":` + string(text) + `}]}}` + "\n"
	f, err := os.OpenFile(sessionPath, os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		return err
	}
	defer f.Close()
	_, err = f.WriteString(reply)
	return err
}

func isFromSession(message any, text string) bool {
	got, _ := message.(string)
	return strings.HasSuffix(got, ")]\n\n"+text)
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

// fails returns what the command prints when it is refused.
func (c piWebCtl) fails(args ...string) string {
	c.t.Helper()
	out, err := c.run(args...)
	if err == nil {
		c.t.Errorf("pi-web-ctl %s was not refused: %s", strings.Join(args, " "), out)
	}
	return out
}

// newPiWebCtl returns the CLI set up for the pi-web at serverURL, running inside
// the session at sessionFile.
func newPiWebCtl(t *testing.T, agentDir, serverURL, token, workDir, sessionFile string) piWebCtl {
	t.Helper()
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
	parsed, err := url.Parse(serverURL)
	if err != nil {
		t.Fatal(err)
	}
	stateDir := filepath.Join(agentDir, "pi-web")
	if err := os.MkdirAll(stateDir, 0o755); err != nil {
		t.Fatal(err)
	}
	state := `{"port":"` + parsed.Port() + `"}`
	if err := os.WriteFile(filepath.Join(stateDir, "pi-web-state.json"), []byte(state), 0o644); err != nil {
		t.Fatal(err)
	}
	return piWebCtl{
		t:       t,
		python:  python,
		script:  script,
		workDir: workDir,
		env: []string{
			"PATH=" + os.Getenv("PATH"),
			"HOME=" + t.TempDir(),
			"PI_CODING_AGENT_DIR=" + agentDir,
			"PI_WEB_TOKEN=" + token,
			"PI_SESSION_FILE=" + sessionFile,
		},
	}
}

// The queue is on disk, and what waits there is sent by the next pi-web.
func TestQueuedMessageKeepsItsSenderAfterARestart(t *testing.T) {
	agentDir := t.TempDir()
	sessionsDir := filepath.Join(agentDir, "sessions")
	const target = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	path := writeSessionFile(t, sessionsDir, "p", target)
	start := func(sender *fakeSender, disableBackgroundJobs bool) (*Server, *httptest.Server) {
		s, err := New(Deps{AgentDir: agentDir, SessionsDir: sessionsDir, Auth: auth.New("s3cret"), ChatSender: sender,
			Cache: sessions.NewCache(), DisableBackgroundJobs: disableBackgroundJobs})
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(s.Shutdown) // also when newPiWebCtl skips
		mux := http.NewServeMux()
		s.Register(mux)
		srv := httptest.NewServer(mux)
		t.Cleanup(srv.Close)
		return s, srv
	}

	before, srv := start(&fakeSender{}, true)
	ctl := newPiWebCtl(t, agentDir, srv.URL, "s3cret", filepath.Join(sessionsDir, "cwd"), path)
	ctl.json("session", "send", target, "--queue", "--message", "later")
	srv.Close()
	before.Shutdown()

	sender := &fakeSender{}
	after, _ := start(sender, false)
	after.StartBackgroundJobs()
	for deadline := time.Now().Add(30 * time.Second); ; time.Sleep(50 * time.Millisecond) {
		sender.mu.Lock()
		message := sender.chat.Message
		sender.mu.Unlock()
		if isFromSession(message, "later") {
			return
		}
		if message != "" || time.Now().After(deadline) {
			t.Fatalf("after the restart pi got %q", message)
		}
	}
}

// TestPiWebCtlAgainstServer runs the pi-web skill's CLI against a real server,
// so a handler that changes its request or response shape breaks here instead
// of in a user's session.
func TestPiWebCtlAgainstServer(t *testing.T) {
	agentDir := t.TempDir()
	sessionsDir := filepath.Join(agentDir, "sessions")
	writeSessionFile(t, sessionsDir, "test-project", "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl")
	const existing = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	projectDir := filepath.Join(sessionsDir, "cwd")

	s, err := New(Deps{
		AgentDir:    agentDir,
		SessionsDir: sessionsDir,
		Auth:        auth.New("s3cret"),
		ChatSender:  replyingSender{&fakeSender{commandsReady: true}},
		Cache:       sessions.NewCache(),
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

	ctl := newPiWebCtl(t, agentDir, srv.URL, "s3cret", projectDir, filepath.Join(sessionsDir, "test-project", existing))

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
		// Other tests here rename this session, so its name is not checked.
		reply, _ := sent["reply"].(string)
		if sent["status"] != "done" || !strings.HasPrefix(reply, "echo: [Sent by the session ") ||
			!strings.HasSuffix(reply, "(11111111-2222-3333-4444-555555555555)]\n\nping") {
			t.Fatalf("session send --wait = %#v", sent)
		}
		out, err := ctl.run("session", "read", id)
		if err != nil || !strings.Contains(out, "[assistant] echo: [Sent by the session ") {
			t.Fatalf("session read = %q, err %v", out, err)
		}
	})

	t.Run("marks what the server does not take for a command", func(t *testing.T) {
		id := ctl.json("session", "new", "--project", projectDir, "--name", "Commands")["id"].(string)
		for _, message := range []string{"/reload", "/reload now: publish", "/reload\npublish", "/compact", "/compact\nkeep it", "/compacted", "/ compact publish"} {
			out, err := ctl.run("queue", "add", id, "--message", message)
			if err != nil {
				t.Fatalf("queue add %q = %q, err %v", message, out, err)
			}
			var queued struct{ Message string }
			if err := json.Unmarshal([]byte(out), &queued); err != nil {
				t.Fatal(err)
			}
			_, compacts := chat.CompactCommand(message)
			isCommand := compacts || chat.IsReloadCommand(message)
			if isCommand && queued.Message != message || !isCommand && !isFromSession(queued.Message, message) {
				t.Errorf("%q was sent as %q", message, queued.Message)
			}
		}
	})

	t.Run("queues, lists and removes a message", func(t *testing.T) {
		queued := ctl.json("queue", "add", "current", "--message", "later")
		position := strconv.Itoa(int(queued["position"].(float64)))
		items := ctl.json("queue", "list", "current")["items"].([]any)
		if len(items) != 1 || !isFromSession(items[0].(map[string]any)["message"], "later") {
			t.Fatalf("queue list = %#v", items)
		}
		if paused := ctl.json("queue", "pause", "current"); paused["paused"] != true {
			t.Fatalf("queue pause = %#v", paused)
		}
		taken := ctl.json("queue", "take", "current", position)
		if !isFromSession(taken["message"], "later") {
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

	t.Run("downloads", func(t *testing.T) {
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

// TestPiWebCtlOnAnotherMachine runs the CLI against a hub whose machine "pirc"
// is a second real server.
func TestPiWebCtlOnAnotherMachine(t *testing.T) {
	sender := replyingSender{&fakeSender{commandsReady: true}}
	remote, remoteSrv := startPiWeb(t, remoteToken, sender)
	hub, hubSrv := startHub(t, remoteSrv.URL)
	const hubSession = "2026-05-06T00-00-00.000Z_11111111-2222-3333-4444-555555555555.jsonl"
	hubSessionFile := writeSessionFile(t, hub.sessionsDir, "hub-project", hubSession)
	ctl := newPiWebCtl(t, hub.agentDir, hubSrv.URL, hubToken, t.TempDir(), hubSessionFile)

	remoteProject := t.TempDir()
	created := ctl.json("--machine", "PIRC", "session", "new", "--project", remoteProject, "--name", "Far")
	id, _ := created["id"].(string)
	pageURL := hubSrv.URL + "/m/pirc/session?id=" + id

	fails := func(t *testing.T, want string, args ...string) {
		t.Helper()
		if out, err := ctl.run(args...); err == nil || !strings.Contains(out, want) {
			t.Errorf("pi-web-ctl %s: err %v, out %q, want an error with %q", strings.Join(args, " "), err, out, want)
		}
	}

	t.Run("creates a session there only", func(t *testing.T) {
		if created["url"] != pageURL {
			t.Fatalf("url = %v, want %s", created["url"], pageURL)
		}
		if _, err := sessions.ResolveByID(remote.sessionsDir, id); err != nil {
			t.Fatalf("not on the remote: %v", err)
		}
		if _, err := sessions.ResolveByID(hub.sessionsDir, id); err == nil {
			t.Fatal("the session was created on the hub too")
		}
		fails(t, "--project is required", "session", "new", "--machine", "pirc")
		fails(t, "not on pirc", "session", "get", "current", "--machine", "pirc")
	})

	t.Run("sends an image, waits, queues and downloads", func(t *testing.T) {
		image := filepath.Join(t.TempDir(), "a.png")
		if err := os.WriteFile(image, []byte("\x89PNG\r\n\x1a\nbytes"), 0o644); err != nil {
			t.Fatal(err)
		}
		sent := ctl.json("session", "send", "Far", "--message", "ping", "--image", image, "--wait", "--timeout", "20", "--machine", "pirc")
		if !isFromSession(sent["reply"], "ping") || sent["url"] != pageURL {
			t.Fatalf("session send --wait = %#v", sent)
		}
		sender.mu.Lock()
		images := len(sender.chat.Images)
		sender.mu.Unlock()
		if images != 1 {
			t.Fatalf("the remote got %d images, want 1", images)
		}

		ctl.json("session", "send", id, "--message", "later", "--queue", "--machine", "pirc")
		if items := ctl.json("queue", "list", id, "--machine", "pirc")["items"].([]any); len(items) != 1 {
			t.Fatalf("queue list = %#v", items)
		}

		raw := filepath.Join(t.TempDir(), "far.jsonl")
		ctl.json("session", "download", id, "--output", raw, "--machine", "pirc")
		if data, _ := os.ReadFile(raw); !strings.Contains(string(data), ")]\\n\\nping") {
			t.Fatalf("download wrote %q", data)
		}
	})

	t.Run("keeps notes, schedules and settings there", func(t *testing.T) {
		ctl.json("notes", "append", "--text", "remember", "--project", remoteProject, "--machine", "pirc")
		if got, _ := remote.lookupScratchpad(remoteProject); got != "remember" {
			t.Fatalf("remote note = %q", got)
		}
		ctl.json("schedule", "create", "--instructions", "check", "--project", remoteProject, "--machine", "pirc")
		if here, there := ctl.json("schedule", "list"), ctl.json("schedule", "list", "--machine", "pirc"); len(here["schedules"].([]any)) != 0 || len(there["schedules"].([]any)) != 1 {
			t.Fatalf("schedules here %#v, there %#v", here, there)
		}
		ctl.json("settings", "set", "auto-title-model", "a/b", "--machine", "pirc")
		if here, there := hub.getSetting(settingAutoTitleModel, ""), remote.getSetting(settingAutoTitleModel, ""); here != "" || there != "a/b" {
			t.Fatalf("auto-title-model here %q, there %q", here, there)
		}
		fails(t, "cannot be sent to another machine", "api", "POST", "/api/update", "--machine", "pirc")
	})

	t.Run("changes the themes and the settings of its pages there only", func(t *testing.T) {
		css := `[data-theme="dusk"] { --body-bg: #101010; }`
		if got := ctl.json("theme", "add", "dusk", "--css", css, "--use", "--machine", "pirc"); got["active"] != "dusk" || got["machine"] != "pirc" {
			t.Fatalf("theme add = %#v", got)
		}
		if got := ctl.json("theme", "get", "dusk", "--machine", "pirc"); got["css"] != css {
			t.Errorf("theme get = %#v", got)
		}
		if here, there := hub.getSetting("pi-web-theme", ""), remote.getSetting("pi-web-theme", ""); here == "dusk" || there != "dusk" {
			t.Errorf("theme here %q, there %q", here, there)
		}
		if _, err := os.Stat(hub.userThemePath("dusk")); err == nil {
			t.Error("the theme was saved on the hub too")
		}
		fails(t, "confirm with the user", "theme", "remove", "dusk", "--machine", "pirc")
		ctl.json("theme", "remove", "dusk", "--yes", "--machine", "pirc")
		if _, err := os.Stat(remote.userThemePath("dusk")); err == nil {
			t.Error("the theme is still there")
		}
	})

	t.Run("asks the server there, and never restarts one that stays off", func(t *testing.T) {
		if got := ctl.json("machine", "list", "--machine", "pirc"); got["of"] != "pirc" {
			t.Errorf("machine list = %#v", got)
		}
		if got := ctl.json("server", "metrics", "--machine", "pirc"); got["process"] == nil {
			t.Errorf("server metrics = %#v", got)
		}
		ctl.json("server", "sounds", "--machine", "pirc")
		fails(t, "--yes", "server", "restart", "--machine", "pirc")
		fails(t, "not restarted", "server", "restart", "--yes", "--machine", "pirc")
	})

	t.Run("adds, renames and removes a machine, and lists past an offline one", func(t *testing.T) {
		gone, goneSrv := startPiWeb(t, "gone-secret", nil)
		tokenFile := filepath.Join(t.TempDir(), "token")
		if err := os.WriteFile(tokenFile, []byte("gone-secret\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		out, err := ctl.run("machine", "add", "--url", goneSrv.URL, "--name", "Attic", "--token-file", tokenFile)
		if err != nil || strings.Contains(out, "gone-secret") || !strings.Contains(out, `"status": "pi_not_ready"`) {
			t.Fatalf("machine add: err %v, out %s", err, out)
		}
		writeSessionFile(t, gone.sessionsDir, "attic", "2026-05-06T00-00-00.000Z_attic.jsonl")
		if got := ctl.json("session", "list", "--machine", "attic"); got["total"] != float64(1) {
			t.Fatalf("session list on the added machine = %#v", got)
		}
		if got := ctl.json("machine", "rename", "attic", "Cellar"); got["id"] != "attic" || got["name"] != "Cellar" {
			t.Fatalf("machine rename = %#v", got)
		}
		if got := ctl.json("machine", "test", "cellar"); got["status"] != "pi_not_ready" {
			t.Fatalf("machine test = %#v", got)
		}
		goneSrv.Close()

		listed := ctl.json("session", "list", "--machine", "all")
		rows := listed["sessions"].([]any)
		failed := listed["errors"].([]any)
		if len(rows) != 2 || rows[0].(map[string]any)["machine"] != "pirc" || rows[1].(map[string]any)["id"] != hubSession {
			t.Fatalf("sessions of all machines = %#v", rows)
		}
		if len(failed) != 1 || failed[0].(map[string]any)["machine"] != "Cellar" {
			t.Fatalf("errors = %#v", failed)
		}
		if got := ctl.json("project", "list", "--machine", "all", "--limit", "1"); len(got["projects"].([]any)) != 1 || got["total"] != float64(2) {
			t.Fatalf("projects of all machines = %#v", got)
		}

		fails(t, "--yes", "machine", "remove", "cellar")
		ctl.json("machine", "remove", "cellar", "--yes")
		out, err = ctl.run("machine", "list")
		if err != nil || strings.Contains(out, "Cellar") || strings.Contains(out, remoteToken) || !strings.Contains(out, `"this": true`) {
			t.Fatalf("machine list: err %v, out %s", err, out)
		}
		fails(t, "known machines", "session", "list", "--machine", "cellar")
	})
}

func TestPiWebCtlSwitchesAutomaticUpdates(t *testing.T) {
	box := newAutoUpdateBox(t)
	srv := httptest.NewServer(box.mux)
	defer srv.Close()
	ctl := newPiWebCtl(t, box.agentDir, srv.URL, hubToken, t.TempDir(), "")
	for _, tc := range []struct {
		args []string
		on   bool
	}{{nil, true}, {[]string{"off"}, false}, {nil, false}, {[]string{"on"}, true}} {
		if got := ctl.json(append([]string{"server", "auto-update"}, tc.args...)...); got["on"] != tc.on || got["from"] != "02:00" {
			t.Errorf("%v: %v", tc.args, got)
		}
	}
	box.set(func() { box.problem = "no_service" })
	if out, err := ctl.run("server", "auto-update", "on"); err == nil || !strings.Contains(out, "no_service") {
		t.Errorf("err %v, out %s", err, out)
	}
}

// TestPiWebCtlUpdatesMachines runs the CLI against a real hub, so a change to
// the update endpoints' shape fails here.
func TestPiWebCtlUpdatesMachines(t *testing.T) {
	remote := newUpdatableRemote()
	remote.running = []string{"busy.jsonl"}
	hub := newUpdateHub(t, nil, map[string]string{"pirc": remote.start(t)})
	srv := httptest.NewServer(hub.mux)
	defer srv.Close()
	ctl := newPiWebCtl(t, hub.agentDir, srv.URL, hubToken, t.TempDir(), "")

	if out, err := ctl.run("server", "update", "--machine", "pirc", "--yes"); err == nil || !strings.Contains(out, "--stop-sessions busy.jsonl") {
		t.Fatalf("err %v, out %s", err, out)
	}
	if got := remote.writeCalls(); len(got) != 0 {
		t.Fatalf("writes without consent: %v", got)
	}
	if out, err := ctl.run("server", "update", "--machine", "pirc", "--yes", "--stop-sessions", "busy.jsonl"); err != nil || !strings.Contains(out, `"result": "updated"`) {
		t.Fatalf("err %v, out %s", err, out)
	}
	status := ctl.json("server", "update-status")["update"].(map[string]any)["machines"].([]any)[0].(map[string]any)
	if status["result"] != "updated" || status["version"] != newRelease {
		t.Errorf("update-status = %v", status)
	}
	if got := ctl.json("server", "check-update", "--machine", "all")["machines"].([]any); len(got) != 2 {
		t.Errorf("check-update = %v", got)
	}
}
