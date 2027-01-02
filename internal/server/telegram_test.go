package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/machines"
	"pi-web/internal/rpc"
	"pi-web/internal/telegram"
	"pi-web/internal/workers"
)

const (
	// Made up, and known only to the fake server.
	telegramTestToken  = "123456789:AAtest_token-for_the_fake_server_only0"
	telegramOtherToken = "987654321:BBtest_token-for_the_fake_server_only0"

	ownerID    = 42
	strangerID = 666
)

// fakeTelegram answers like api.telegram.org, for the few methods the bot uses.
type fakeTelegram struct {
	*httptest.Server
	mu      sync.Mutex
	updates []telegram.Update
	nextID  int64
	added   chan struct{}
	sent    []string // "to: text"
	calls   []string
	fail    map[string]int // by method, until it is removed
	webhook string
}

func startFakeTelegram(t *testing.T) *fakeTelegram {
	t.Helper()
	f := &fakeTelegram{nextID: 100, added: make(chan struct{}), fail: map[string]int{}}
	f.Server = httptest.NewServer(http.HandlerFunc(f.serve))
	t.Cleanup(f.Close)
	return f
}

func (f *fakeTelegram) serve(w http.ResponseWriter, r *http.Request) {
	rest, _ := strings.CutPrefix(r.URL.Path, "/bot")
	token, method, _ := strings.Cut(rest, "/")
	var params struct {
		Offset  int64  `json:"offset"`
		Timeout int    `json:"timeout"`
		ChatID  int64  `json:"chat_id"`
		Text    string `json:"text"`
		Drop    bool   `json:"drop_pending_updates"`
	}
	_ = json.NewDecoder(r.Body).Decode(&params)
	answer := func(result any) { _ = json.NewEncoder(w).Encode(map[string]any{"ok": true, "result": result}) }
	f.mu.Lock()
	f.calls = append(f.calls, method)
	code := f.fail[method]
	webhook := f.webhook
	f.mu.Unlock()
	if token != telegramTestToken && token != telegramOtherToken {
		code = http.StatusUnauthorized
	}
	if code != 0 {
		w.WriteHeader(code)
		fmt.Fprint(w, `{"ok":false,"description":"no","parameters":{"retry_after":1}}`)
		return
	}
	switch method {
	case "getMe":
		id, name := int64(123456789), "my_pi_bot"
		if token == telegramOtherToken {
			id, name = 987654321, "other_bot"
		}
		answer(map[string]any{"id": id, "is_bot": true, "first_name": "My pi", "username": name})
	case "getWebhookInfo":
		answer(map[string]any{"url": webhook})
	case "deleteWebhook":
		f.mu.Lock()
		if params.Drop {
			f.updates = nil
		}
		f.mu.Unlock()
		answer(true)
	case "sendMessage":
		f.mu.Lock()
		f.sent = append(f.sent, fmt.Sprintf("%d: %s", params.ChatID, params.Text))
		f.mu.Unlock()
		answer(map[string]any{})
	case "getUpdates":
		end := time.After(time.Duration(params.Timeout) * time.Second)
		for {
			f.mu.Lock()
			f.updates = slices.DeleteFunc(f.updates, func(u telegram.Update) bool { return u.ID < params.Offset })
			updates, added := slices.Clone(f.updates), f.added
			f.mu.Unlock()
			if len(updates) > 0 || params.Timeout == 0 {
				answer(append([]telegram.Update{}, updates...))
				return
			}
			select {
			case <-added:
			case <-end:
				params.Timeout = 0
			case <-r.Context().Done():
				return
			}
		}
	default:
		answer(true)
	}
}

func (f *fakeTelegram) set(method string, code int) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.fail[method] = code
}

func (f *fakeTelegram) write(from int64, text string) {
	f.add(from, text, func(*telegram.Message) {})
}

func (f *fakeTelegram) add(from int64, text string, change func(*telegram.Message)) {
	message := &telegram.Message{Date: time.Now().Unix(), From: &telegram.User{ID: from, FirstName: "Ann", Username: "ann"}, Text: text}
	message.Chat.ID, message.Chat.Type = from, "private"
	change(message)
	f.mu.Lock()
	defer f.mu.Unlock()
	f.nextID++
	f.updates = append(f.updates, telegram.Update{ID: f.nextID, Message: message})
	close(f.added)
	f.added = make(chan struct{})
}

func (f *fakeTelegram) messages() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return slices.Clone(f.sent)
}

func (f *fakeTelegram) waitFor(t *testing.T, want ...string) {
	t.Helper()
	waitTill(t, func() bool { return slices.Equal(f.messages(), want) }, func() string { return fmt.Sprintf("sent %q, want %q", f.messages(), want) })
}

func waitTill(t *testing.T, isDone func() bool, problem func() string) {
	t.Helper()
	for end := time.Now().Add(30 * time.Second); !isDone(); time.Sleep(5 * time.Millisecond) {
		if time.Now().After(end) {
			t.Fatal(problem())
		}
	}
}

// writingPi writes into the session file as pi does.
type writingPi struct {
	statusSender
	s        *Server
	got      []string // guarded by mu
	sessions []string
	paths    map[string]string
	entries  int
	refuse   error
	starting func(context.Context) // before pi has the message; done when it is held back
	inLine   *chat.Request         // guarded by mu, as stopSend
	stopSend context.CancelFunc
	isHeld   bool // one was held back
}

func (p *writingPi) StartSend(sessionID, path string, message chat.Request) (func(context.Context, func(error)) error, error) {
	return func(ctx context.Context, unsent func(error)) error {
		if p.refuse != nil {
			unsent(p.refuse)
			return p.refuse
		}
		if p.starting != nil {
			held, stop := context.WithCancel(ctx)
			p.mu.Lock()
			p.inLine, p.stopSend = &message, stop
			p.mu.Unlock()
			p.starting(held)
			p.mu.Lock()
			p.inLine = nil
			p.mu.Unlock()
			if held.Err() != nil && ctx.Err() == nil {
				return &workers.NotHandedOver{Err: workers.ErrStartStopped}
			}
		}
		if ctx.Err() != nil {
			unsent(ctx.Err())
			return ctx.Err()
		}
		p.set(map[string]workers.WorkerStatus{sessionID: {State: workers.WorkerStateRunning, Model: "m"}})
		p.mu.Lock()
		if p.paths == nil {
			p.paths = map[string]string{}
		}
		p.got, p.sessions, p.paths[sessionID] = append(p.got, message.Message), append(p.sessions, sessionID), path
		p.mu.Unlock()
		p.write(sessionID, map[string]any{"role": "user", "content": message.Message})
		_ = p.s.chatQueue.Remove(sessionID, message.CopyID)
		p.s.BroadcastRunEvent(sessionID, rpc.RunEvent{State: rpc.RunStateRunning})
		return nil
	}, nil
}

func (p *writingPi) HoldBack(isMeant func(chat.Request) bool) {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.inLine != nil && isMeant(*p.inLine) {
		p.isHeld = true
		p.stopSend()
	}
}

func (p *writingPi) write(sessionID string, message map[string]any) {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.entries++
	entry := map[string]any{"type": "message", "id": fmt.Sprintf("e%d", p.entries), "timestamp": time.Now().UTC(), "message": message}
	if p.entries > 1 {
		entry["parentId"] = fmt.Sprintf("e%d", p.entries-1)
	}
	line, _ := json.Marshal(entry)
	file, err := os.OpenFile(p.paths[sessionID], os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		panic(err)
	}
	defer file.Close()
	fmt.Fprintln(file, string(line))
}

func (p *writingPi) end(reason, text string) {
	sessionID := p.lastSession()
	p.write(sessionID, map[string]any{"role": "assistant", "stopReason": reason, "errorMessage": "no more money",
		"content": []map[string]any{{"type": "text", "text": text}}})
	p.set(map[string]workers.WorkerStatus{sessionID: {State: workers.WorkerStateIdle, Model: "m"}})
	p.s.BroadcastRunEvent(sessionID, rpc.RunEvent{State: rpc.RunStateIdle})
}

func (p *writingPi) Abort(context.Context, string) error {
	p.mu.Lock()
	hasRun := len(p.sessions) > 0
	p.mu.Unlock()
	if hasRun {
		p.end("aborted", "")
	}
	return nil
}

func (p *writingPi) lastSession() string {
	p.mu.Lock()
	defer p.mu.Unlock()
	return p.sessions[len(p.sessions)-1]
}

func (p *writingPi) waitFor(t *testing.T, want ...string) {
	t.Helper()
	got := func() []string { p.mu.Lock(); defer p.mu.Unlock(); return slices.Clone(p.got) }
	waitTill(t, func() bool { return slices.Equal(got(), want) }, func() string { return fmt.Sprintf("pi got %q, want %q", got(), want) })
}

type telegramBox struct {
	s   *Server
	srv *httptest.Server
	api *fakeTelegram
	pi  *writingPi
	log *lockedText
}

// lockedText is the log of the bot. os.Stderr cannot be changed while others write to it.
type lockedText struct {
	mu   sync.Mutex
	text strings.Builder
}

func (l *lockedText) Write(p []byte) (int, error) {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.text.Write(p)
}

func (l *lockedText) String() string {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.text.String()
}

func startTelegram(t *testing.T) *telegramBox {
	t.Helper()
	firstRetry := telegramFirstRetry
	telegramFirstRetry = 20 * time.Millisecond
	t.Cleanup(func() { telegramFirstRetry = firstRetry })
	box := &telegramBox{api: startFakeTelegram(t), pi: &writingPi{}, log: &lockedText{}}
	box.start(t, t.TempDir())
	return box
}

func (box *telegramBox) start(t *testing.T, dir string) {
	t.Helper()
	box.s, box.srv = box.serve(t, dir, box.pi)
	box.pi.s = box.s
	box.s.StartBackgroundJobs()
}

// serve does not start the background jobs yet.
func (box *telegramBox) serve(t *testing.T, dir string, sender ChatSender) (*Server, *httptest.Server) {
	t.Helper()
	s, srv := startPiWeb(t, "", sender, func(deps *Deps) {
		deps.DisableBackgroundJobs, deps.TelegramAPI = false, box.api.URL
		deps.AgentDir, deps.SessionsDir = dir, filepath.Join(dir, "sessions")
		if err := os.MkdirAll(deps.SessionsDir, 0o755); err != nil {
			t.Fatal(err)
		}
	})
	s.telegram.stderr = box.log
	if _, err := s.db.Exec(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, 'false')`, settingAutoTitleEnabled); err != nil {
		t.Fatal(err)
	}
	return s, srv
}

// ask sends what the page sends.
func (box *telegramBox) ask(t *testing.T, input map[string]any) (int, map[string]any, string) {
	t.Helper()
	body, _ := json.Marshal(input)
	request, _ := http.NewRequest(http.MethodPost, box.srv.URL+"/api/telegram", strings.NewReader(string(body)))
	request.Header.Set("Origin", box.srv.URL)
	request.Header.Set("Content-Type", "application/json")
	return answerOf(t, request)
}

func answerOf(t *testing.T, request *http.Request) (int, map[string]any, string) {
	t.Helper()
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	var answer map[string]any
	_ = json.Unmarshal(data, &answer)
	return response.StatusCode, answer, string(data)
}

func (box *telegramBox) must(t *testing.T, input map[string]any) map[string]any {
	t.Helper()
	code, answer, text := box.ask(t, input)
	if code != http.StatusOK {
		t.Fatalf("%v: HTTP %d %s", input["action"], code, text)
	}
	return answer
}

func (box *telegramBox) connect(t *testing.T) {
	t.Helper()
	box.must(t, map[string]any{"action": "connect", "token": telegramTestToken, "folder": filepath.Join(box.s.agentDir, "work")})
}

func (box *telegramBox) code(t *testing.T) string {
	t.Helper()
	pair, _ := box.must(t, map[string]any{"action": "pair"})["pair"].(map[string]any)
	code, _ := pair["code"].(string)
	if len(code) < 26 || pair["link"] != "https://t.me/my_pi_bot?start="+code {
		t.Fatalf("pairing: %v", pair)
	}
	return code
}

const connected = "42: Connected. What you write here goes to pi on your computer. /help shows the commands."

// paired is a bot with its owner, and nothing sent yet.
func paired(t *testing.T) *telegramBox {
	t.Helper()
	box := startTelegram(t)
	box.connect(t)
	box.api.write(ownerID, "/start "+box.code(t))
	box.api.waitFor(t, connected)
	box.api.mu.Lock()
	box.api.sent = nil
	box.api.mu.Unlock()
	return box
}

func TestTelegramIsOffUntilItIsSetUp(t *testing.T) {
	box := startTelegram(t)
	time.Sleep(50 * time.Millisecond)
	request, _ := http.NewRequest(http.MethodGet, box.srv.URL+"/api/telegram", nil)
	code, answer, text := answerOf(t, request)
	if code != http.StatusOK || answer["isSetUp"] != false || answer["state"] != telegramOff {
		t.Fatalf("HTTP %d %s", code, text)
	}
	if len(box.api.calls) != 0 {
		t.Fatalf("asked Telegram: %v", box.api.calls)
	}
}

func TestTelegramAnswersTheOwner(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "How much disk is free?")
	box.pi.waitFor(t, "How much disk is free?")
	box.pi.end("stop", "33 GB.")
	box.api.waitFor(t, "42: 33 GB.")
	box.api.write(ownerID, "And memory?")
	box.pi.waitFor(t, "How much disk is free?", "And memory?")
	box.pi.end("error", "")
	box.api.waitFor(t, "42: 33 GB.", "42: pi could not finish: no more money")
	if box.pi.sessions[0] != box.pi.sessions[1] {
		t.Fatal("another session for the second message")
	}
	resolved, err := box.s.resolveSummary(box.pi.sessions[0])
	if err != nil || resolved.Session.Project != filepath.Join(box.s.agentDir, "work") {
		t.Fatalf("session in %q: %v", resolved.Session.Project, err)
	}
}

func TestTelegramListensOnlyToTheOwner(t *testing.T) {
	box := paired(t)
	box.api.write(strangerID, "hello")
	box.api.write(strangerID, "/status")
	box.api.write(strangerID, "/start "+strings.Repeat("A", 26))
	// The owner himself, but where others read and write too.
	box.api.add(ownerID, "in a group", func(m *telegram.Message) { m.Chat.ID, m.Chat.Type = -100, "group" })
	box.api.add(ownerID, "says it is private", func(m *telegram.Message) { m.Chat.ID = strangerID })
	box.api.add(ownerID, "from nobody", func(m *telegram.Message) { m.From = nil })
	box.api.add(ownerID, "a bot", func(m *telegram.Message) { m.From.IsBot = true })
	box.api.add(strangerID, "the name of the owner", func(m *telegram.Message) { m.From.Username = "ann" })
	box.api.write(ownerID, "last")
	box.pi.waitFor(t, "last")
	if sent := box.api.messages(); len(sent) != 0 {
		t.Fatalf("answered: %q", sent)
	}
}

func TestTelegramPairsOnceAndOnlyWithTheCode(t *testing.T) {
	box := startTelegram(t)
	box.connect(t)
	box.api.write(strangerID, "/start")
	box.api.write(strangerID, "hello")
	first := box.code(t)
	code := box.code(t)
	box.api.write(strangerID, "/start "+first) // the newer one replaces it
	box.api.write(strangerID, "/start "+strings.ToLower(code))
	box.api.add(strangerID, code, func(m *telegram.Message) { m.Chat.ID, m.Chat.Type = -5, "group" })
	box.api.write(ownerID, code)
	box.api.waitFor(t, connected)
	box.api.write(strangerID, code)
	if code, answer, _ := box.ask(t, map[string]any{"action": "pair"}); code != http.StatusConflict || answer["code"] != telegramErrCannotPair {
		t.Fatalf("a code although there is an owner: HTTP %d %v", code, answer)
	}
	config, err := readTelegramConfig(box.s.telegram.path)
	if err != nil || config.Owner.ID != ownerID {
		t.Fatalf("owner %v, %v", config.Owner, err)
	}
	box.must(t, map[string]any{"action": "unpair"})
	box.api.write(ownerID, "still there?")
	box.api.write(ownerID, code)
	time.Sleep(100 * time.Millisecond)
	box.pi.waitFor(t)
	box.api.waitFor(t, connected)
}

func TestTelegramCodeExpires(t *testing.T) {
	box := startTelegram(t)
	box.connect(t)
	code := box.code(t)
	box.s.telegram.mu.Lock()
	box.s.telegram.pairEnd = time.Now().Add(-time.Second)
	box.s.telegram.mu.Unlock()
	box.s.telegram.pair(telegram.User{ID: strangerID}, code)
	if box.s.telegram.config.Owner != nil {
		t.Fatal("paired with an old code")
	}
}

func TestNothingShowsTheTelegramToken(t *testing.T) {
	box := paired(t)
	path := box.s.telegram.path
	if info, err := os.Stat(path); err != nil || runtime.GOOS != "windows" && info.Mode().Perm() != 0o600 {
		t.Fatalf("%v %v", info.Mode(), err)
	}
	secret := telegramTestToken[strings.Index(telegramTestToken, ":")+1:]
	// Also while Telegram cannot be reached, and when pi has read the file.
	box.api.write(ownerID, "what is in telegram.json?")
	box.pi.waitFor(t, "what is in telegram.json?")
	box.pi.end("stop", "The token is "+telegramTestToken)
	box.api.waitFor(t, "42: The token is [token]")
	_, _, wrongForm := box.ask(t, map[string]any{"action": "connect", "token": "x" + telegramTestToken, "folder": "~/x"})
	box.api.CloseClientConnections() // the open request would hold Close up
	box.api.Server.Listener.Close()
	_, _, unreachable := box.ask(t, map[string]any{"action": "connect", "token": telegramTestToken, "folder": "~/x"})
	if !strings.Contains(unreachable, telegramErrReach) {
		t.Fatal(unreachable)
	}
	request, _ := http.NewRequest(http.MethodGet, box.srv.URL+"/api/telegram", nil)
	_, _, status := answerOf(t, request)
	request, _ = http.NewRequest(http.MethodGet, box.srv.URL+"/api/settings", nil)
	_, _, settings := answerOf(t, request)
	waitTill(t, func() bool { return box.s.telegram.report().State == telegramOffline }, func() string { return box.s.telegram.report().State })
	for name, text := range map[string]string{"form": wrongForm, "unreachable": unreachable, "status": status, "settings": settings, "log": box.log.String()} {
		if strings.Contains(text, secret) {
			t.Errorf("%s: %s", name, text)
		}
	}
	// The file and nothing else has it: no database, no session.
	_ = filepath.WalkDir(box.s.agentDir, func(file string, entry os.DirEntry, err error) error {
		if err != nil || entry.IsDir() || file == path || strings.HasPrefix(filepath.Base(file), "pi-web.sqlite") {
			return nil
		}
		data, _ := os.ReadFile(file)
		// The session has it here only because the test let pi say it.
		if strings.Contains(string(data), secret) && !strings.Contains(string(data), "The token is") {
			t.Errorf("in %s", file)
		}
		return nil
	})
	rows, err := box.s.db.Query(`SELECT value FROM app_settings UNION ALL SELECT value FROM settings`)
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	for rows.Next() {
		var value string
		if rows.Scan(&value) == nil && strings.Contains(value, secret) {
			t.Error("in the database")
		}
	}
}

func TestTelegramDoesNotUseAFileThatOthersCanRead(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("modes say nothing there")
	}
	box := paired(t)
	box.s.Shutdown()
	if err := os.Chmod(box.s.telegram.path, 0o640); err != nil {
		t.Fatal(err)
	}
	box.start(t, box.s.agentDir)
	if state := box.s.telegram.report(); state.State != telegramBadFile || state.IsSetUp {
		t.Fatalf("%+v", state)
	}
}

func TestTelegramSettingsAreOnlyForOwnPages(t *testing.T) {
	box := startTelegram(t)
	for name, change := range map[string]func(*http.Request){
		"no page":      func(r *http.Request) { r.Header.Del("Origin") },
		"another site": func(r *http.Request) { r.Header.Set("Origin", "https://example.com") },
		"another port": func(r *http.Request) { r.Header.Set("Origin", "http://127.0.0.1:1") },
	} {
		request, _ := http.NewRequest(http.MethodPost, box.srv.URL+"/api/telegram", strings.NewReader(`{"action":"remove"}`))
		request.Header.Set("Origin", box.srv.URL)
		change(request)
		if code, _, text := answerOf(t, request); code != http.StatusForbidden {
			t.Errorf("%s: HTTP %d %s", name, code, text)
		}
	}
	for _, method := range []string{http.MethodGet, http.MethodPost} {
		if machines.ForwardedPath("/api/telegram", method) {
			t.Errorf("a hub and the website can send %s", method)
		}
	}
}

func TestTelegramRefusesABotThatIsInUse(t *testing.T) {
	box := startTelegram(t)
	box.api.webhook = "https://example.com/hook"
	code, answer, _ := box.ask(t, map[string]any{"action": "connect", "token": telegramTestToken, "folder": "~/x"})
	if code != http.StatusConflict || answer["code"] != telegramErrWebhook || slices.Contains(box.api.calls, "deleteWebhook") {
		t.Fatalf("HTTP %d %v, calls %v", code, answer, box.api.calls)
	}
	box.api.webhook = ""
	box.api.set("getUpdates", http.StatusConflict)
	box.connect(t)
	state := func(want string) {
		t.Helper()
		waitTill(t, func() bool { return box.s.telegram.report().State == want }, func() string { return box.s.telegram.report().State })
	}
	state(telegramConflict)
	box.api.set("getUpdates", 0)
	state(telegramOnline)
	box.api.set("getUpdates", http.StatusUnauthorized)
	box.api.write(ownerID, "wakes the request")
	state(telegramBadToken)
}

func TestTelegramRunsNothingFromBeforeItWasOn(t *testing.T) {
	box := paired(t)
	box.must(t, map[string]any{"action": "switch", "on": false})
	box.api.write(ownerID, "while it was off")
	box.must(t, map[string]any{"action": "switch", "on": true})
	box.api.add(ownerID, "long ago", func(m *telegram.Message) { m.Date = time.Now().Add(-2 * time.Hour).Unix() })
	box.api.write(ownerID, "now")
	box.pi.waitFor(t, "now")
	if sent := box.api.messages(); len(sent) != 1 || !strings.Contains(sent[0], "“long ago”") {
		t.Fatalf("%q", sent)
	}
}

func TestSwitchingTelegramOffDropsWhatWaits(t *testing.T) {
	for _, action := range []map[string]any{{"action": "switch", "on": false}, {"action": "unpair"}, {"action": "remove"}} {
		t.Run(action["action"].(string), func(t *testing.T) {
			box := paired(t)
			box.api.write(ownerID, "one")
			box.pi.waitFor(t, "one")
			box.api.write(ownerID, "two")
			session := box.pi.lastSession()
			box.waitForQueue(t, session, 1)
			if _, err := box.s.chatQueue.Add(session, "from the browser", "", nil, sourceThisPage); err != nil {
				t.Fatal(err)
			}
			box.must(t, action)
			box.waitForQueue(t, session, 1)
			box.pi.end("stop", "done")
			box.pi.waitFor(t, "one", "from the browser")
			if sent := box.api.messages(); len(sent) != 0 {
				t.Fatalf("sent %q", sent)
			}
		})
	}
}

func (box *telegramBox) waitForQueue(t *testing.T, session string, want int) {
	t.Helper()
	count := func() int { queue, _ := box.s.chatQueue.List(session); return len(queue.Items) }
	waitTill(t, func() bool { return count() == want }, func() string { return fmt.Sprintf("%d wait, want %d", count(), want) })
}

func TestRemovingTelegramDeletesTheToken(t *testing.T) {
	box := paired(t)
	box.must(t, map[string]any{"action": "remove"})
	if _, err := os.Stat(box.s.telegram.path); !errors.Is(err, os.ErrNotExist) {
		t.Fatal(err)
	}
	left, _ := filepath.Glob(filepath.Join(filepath.Dir(box.s.telegram.path), ".private-*"))
	if len(left) != 0 {
		t.Fatal(left)
	}
}

func TestTelegramStops(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "/stop")
	box.api.waitFor(t, "42: pi is not working.")
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	box.api.write(ownerID, "two")
	box.waitForQueue(t, box.pi.lastSession(), 1)
	box.api.write(ownerID, "/new")
	box.api.write(ownerID, "Stop")
	box.api.waitFor(t, "42: pi is not working.", "42: pi still works on this session. Send /stop first.",
		"42: Waiting messages that were dropped: 1", "42: Stopped.")
	box.pi.waitFor(t, "one")
	box.api.write(ownerID, "/new@my_pi_bot")
	box.api.write(ownerID, "three")
	box.pi.waitFor(t, "one", "three")
	if box.pi.sessions[0] == box.pi.sessions[1] {
		t.Fatal("/new kept the session")
	}
}

func TestAnswersGoToWhereTheLastMessageCameFrom(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	box.pi.end("stop", "first")
	box.api.waitFor(t, "42: first")
	session := box.pi.lastSession()

	// A background job of that run wakes pi.
	box.pi.write(session, map[string]any{"role": "assistant", "stopReason": "stop", "content": "the build is done"})
	box.s.telegram.collect(session, false)
	box.api.waitFor(t, "42: first", "42: the build is done")

	browser := func(text string) {
		t.Helper()
		if _, err := box.s.chatQueue.Add(session, text, text, nil, sourceThisPage); err != nil {
			t.Fatal(err)
		}
		box.s.notifyQueueChanged(session)
	}
	browser("private")
	box.pi.waitFor(t, "one", "private")
	box.pi.end("stop", "only for the browser")
	waitTill(t, func() bool { return !box.s.computeRunningStatus(session) }, func() string { return "still running" })
	box.api.write(ownerID, "two")
	box.pi.waitFor(t, "one", "private", "two")
	box.pi.end("stop", "second")
	box.api.waitFor(t, "42: first", "42: the build is done", "42: second")
}

func TestTelegramAnswersAfterARestart(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	box.s.Shutdown()
	box.pi.write(box.pi.lastSession(), map[string]any{"role": "assistant", "stopReason": "stop", "content": "went on"})
	box.pi.set(nil)
	box.start(t, box.s.agentDir)
	waitTill(t, func() bool { return len(box.api.messages()) > 0 || !box.s.computeRunningStatus(box.pi.lastSession()) }, func() string { return "running" })
	box.s.telegram.collect(box.pi.lastSession(), false)
	box.api.waitFor(t, "42: went on")
	box.pi.waitFor(t, "one") // and it was not given to pi again
}

func TestTelegramTriesAgain(t *testing.T) {
	box := paired(t)
	box.api.set("sendMessage", http.StatusBadGateway)
	box.api.write(ownerID, "/start")
	box.api.write(ownerID, "/stop")
	waitTill(t, func() bool {
		box.api.mu.Lock()
		defer box.api.mu.Unlock()
		return slices.Contains(box.api.calls, "sendMessage")
	}, func() string { return "nothing sent" })
	box.api.set("sendMessage", 0)
	waitTill(t, func() bool { return len(box.api.messages()) == 2 }, func() string { return fmt.Sprint(box.api.messages()) })
	if sent := box.api.messages(); !strings.Contains(sent[0], "/new") || sent[1] != "42: pi is not working." {
		t.Fatalf("%q", sent)
	}
}

func TestTelegramSaysWhenPiGotNothing(t *testing.T) {
	box := paired(t)
	box.pi.refuse = errors.New("pi was not found")
	box.api.write(ownerID, "one")
	waitTill(t, func() bool { return len(box.api.messages()) == 1 }, func() string { return fmt.Sprint(box.api.messages()) })
	if sent := box.api.messages()[0]; !strings.HasPrefix(sent, "42: pi could not be started, so your message waits in pi-web: ") {
		t.Fatal(sent)
	}
}

func TestTelegramAsksAQuestionOfPi(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	session := box.pi.lastSession()
	box.pi.write(session, map[string]any{"role": "assistant", "stopReason": "toolUse", "content": []map[string]any{
		{"type": "text", "text": "Ready."},
		{"type": "toolCall", "id": "c", "name": "pi_web_ask_user_question", "arguments": map[string]any{"questions": []map[string]any{
			{"question": "Merge?", "recommended": "Yes", "options": []map[string]any{{"label": "Yes", "description": "now"}, {"label": "No"}}},
		}}},
	}})
	box.pi.set(map[string]workers.WorkerStatus{session: {State: workers.WorkerStateIdle, Model: "m"}})
	box.s.BroadcastRunEvent(session, rpc.RunEvent{State: rpc.RunStateIdle})
	box.api.waitFor(t, "42: Ready.\n\nMerge?\n1. Yes (recommended): now\n2. No\n\nWrite your answer here.")
}

func TestAnotherBotHasNoOwner(t *testing.T) {
	box := paired(t)
	folder := filepath.Join(box.s.agentDir, "work")
	// The same bot with a new token keeps him.
	box.connect(t)
	if box.s.telegram.report().Owner == nil {
		t.Fatal("the owner is gone")
	}
	answer := box.must(t, map[string]any{"action": "connect", "token": telegramOtherToken, "folder": folder})
	if answer["owner"] != nil || box.s.telegram.talk.Session != "" {
		t.Fatalf("%v", answer)
	}
}

// A message that the queue has taken is not in it any more, and comes back when pi does not
// get it.
func TestNothingRunsAfterTelegramIsSwitchedOff(t *testing.T) {
	for _, action := range []string{"switch", "unpair", "remove", "/stop"} {
		for _, when := range []string{"pi starts", "it comes back to the queue"} {
			t.Run(action+", "+when, func(t *testing.T) {
				box := paired(t)
				asked, goOn := make(chan struct{}), make(chan struct{})
				var once sync.Once
				release := sync.OnceFunc(func() { close(goOn) })
				t.Cleanup(release) // a failure must not hold the end of the server up
				isBack := when != "pi starts"
				box.pi.starting = func(ctx context.Context) {
					once.Do(func() { close(asked) })
					if !isBack {
						<-ctx.Done()
						return
					}
					<-goOn
				}
				box.api.write(ownerID, "DELETE IT")
				<-asked
				session := box.s.telegram.session()
				if action == "/stop" {
					box.api.write(ownerID, "/stop")
					// Not when the stop is counted: until then pi can get the message, and is
					// told to abort.
					waitTill(t, func() bool {
						box.pi.mu.Lock()
						defer box.pi.mu.Unlock()
						return box.pi.isHeld
					}, func() string { return "not held back" })
				} else {
					box.must(t, map[string]any{"action": action, "on": false})
				}
				release()
				waitTill(t, func() bool { return !box.s.queueDrainer.isDispatching(session) }, func() string { return "still on its way" })
				box.s.queueDrainer.kick(session)
				box.waitForQueue(t, session, 0)
				box.pi.waitFor(t)
			})
		}
	}
}

func TestNothingRunsWhenTheFileIsGoneAtTheStart(t *testing.T) {
	for name, change := range map[string]func(path string) error{
		"removed": os.Remove,
		"damaged": func(path string) error { return os.WriteFile(path, []byte("{"), 0o600) },
		"switched off": func(path string) error {
			config, err := readTelegramConfig(path)
			config.On = false
			return errors.Join(err, writeTelegramConfig(path, config))
		},
		"another bot": func(path string) error {
			config, err := readTelegramConfig(path)
			config.Permit = "another"
			return errors.Join(err, writeTelegramConfig(path, config))
		},
	} {
		t.Run(name, func(t *testing.T) {
			box := paired(t)
			box.api.write(ownerID, "one")
			box.pi.waitFor(t, "one")
			session := box.pi.lastSession()
			box.api.write(ownerID, "DELETE IT")
			box.waitForQueue(t, session, 1)
			box.s.Shutdown()
			if err := change(box.s.telegram.path); err != nil {
				t.Fatal(err)
			}
			box.pi.set(nil)
			box.start(t, box.s.agentDir)
			box.waitForQueue(t, session, 0)
			box.pi.waitFor(t, "one")
		})
	}
}

func TestWhatWaitsSurvivesARestart(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	box.api.write(ownerID, "two")
	box.waitForQueue(t, box.pi.lastSession(), 1)
	box.s.Shutdown()
	box.pi.write(box.pi.lastSession(), map[string]any{"role": "assistant", "stopReason": "stop", "content": "first"})
	box.pi.set(nil)
	box.start(t, box.s.agentDir)
	box.pi.waitFor(t, "one", "two")
	box.pi.end("stop", "second")
	box.api.waitFor(t, "42: first", "42: second")
}

const onlyInPiWeb = "42: pi has finished. The answer is only in pi-web, because somebody may also have written to this session there."

func TestAnswersForOthersDoNotGoToTelegram(t *testing.T) {
	elsewhere := func(box *telegramBox, session string) {
		box.pi.write(session, map[string]any{"role": "user", "content": "typed elsewhere"})
	}
	t.Run("a terminal while pi-web was off", func(t *testing.T) {
		box := paired(t)
		box.api.write(ownerID, "one")
		box.pi.waitFor(t, "one")
		box.pi.end("stop", "first")
		box.api.waitFor(t, "42: first")
		session := box.pi.lastSession()
		box.s.Shutdown()
		elsewhere(box, session)
		box.pi.write(session, map[string]any{"role": "assistant", "stopReason": "stop", "content": "for the terminal"})
		box.pi.set(nil)
		box.start(t, box.s.agentDir)
		waitTill(t, func() bool { box.s.telegram.collect(session, false); return !box.follows() }, func() string { return "still follows" })
		box.api.write(ownerID, "/stop")
		box.api.waitFor(t, "42: first", "42: pi is not working.")
	})
	t.Run("added to a run from Telegram", func(t *testing.T) {
		box := paired(t)
		box.api.write(ownerID, "one")
		box.pi.waitFor(t, "one")
		box.s.noteUserMessage(box.pi.lastSession(), sourceThisPage)
		elsewhere(box, box.pi.lastSession())
		box.pi.end("stop", "for the browser")
		box.api.waitFor(t, onlyInPiWeb)
	})
	t.Run("after a command that left no message", func(t *testing.T) {
		box := paired(t)
		box.api.write(ownerID, "/extension-command")
		box.pi.waitFor(t, "/extension-command")
		session := box.pi.lastSession()
		box.s.telegram.talkMu.Lock()
		box.s.telegram.talk.Seen = box.s.sessionEnds.of(box.pi.paths[session]).ID // as if it had left none
		box.s.telegram.talk.SeenSize = fileSize(box.pi.paths[session])
		box.s.telegram.talkMu.Unlock()
		box.pi.set(nil)
		waitTill(t, func() bool {
			box.s.telegram.collect(session, false)
			box.s.telegram.talkMu.Lock()
			defer box.s.telegram.talkMu.Unlock()
			return box.s.telegram.talk.Given == ""
		}, func() string { return "still waits for it" })
		elsewhere(box, session)
		box.pi.write(session, map[string]any{"role": "assistant", "stopReason": "stop", "content": "for the terminal"})
		waitTill(t, func() bool { box.s.telegram.collect(session, false); return !box.follows() }, func() string { return "still follows" })
		box.api.waitFor(t)
	})
}

func (box *telegramBox) follows() bool {
	box.s.telegram.talkMu.Lock()
	defer box.s.telegram.talkMu.Unlock()
	return box.s.telegram.talk.Follows
}

func TestTelegramCommands(t *testing.T) {
	box := paired(t)
	for _, text := range []string{"/start " + strings.Repeat("A", 26), "/help@my_pi_bot", "/START"} {
		box.api.write(ownerID, text)
	}
	waitTill(t, func() bool { return len(box.api.messages()) == 3 }, func() string { return fmt.Sprint(box.api.messages()) })
	for _, text := range box.api.messages() {
		if !strings.Contains(text, "/new starts a new session") {
			t.Fatal(text)
		}
	}
	box.api.write(ownerID, "stop@home is a good name, use it")
	box.pi.waitFor(t, "stop@home is a good name, use it")
}

func TestTheTokenIsTakenOutBeforeTheTextIsCut(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	box.pi.end("stop", strings.Repeat("a", telegram.MessageLimit-10)+telegramTestToken)
	waitTill(t, func() bool { return len(box.api.messages()) > 0 }, func() string { return "nothing" })
	if all := strings.Join(box.api.messages(), ""); strings.Contains(all, telegramTestToken[:8]) {
		t.Fatal(all)
	}
}

func TestRemovingTelegramAlsoDropsWhatWaitsInAnOlderSession(t *testing.T) {
	box := paired(t)
	box.api.write(ownerID, "one")
	box.pi.waitFor(t, "one")
	older := box.pi.lastSession()
	if err := box.s.chatQueue.SetPaused(older, true); err != nil {
		t.Fatal(err)
	}
	box.api.write(ownerID, "DELETE IT")
	box.waitForQueue(t, older, 1)
	box.s.telegram.talkMu.Lock()
	box.s.telegram.talk.Session = "" // as after it was archived
	box.s.telegram.talkMu.Unlock()
	box.must(t, map[string]any{"action": "remove"})
	box.waitForQueue(t, older, 0)
}

func TestTelegramSaysWhenAnswersWereLeftOut(t *testing.T) {
	box := paired(t)
	box.api.set("sendMessage", http.StatusBadGateway)
	for i := range telegramMaxUnsent + 10 {
		box.s.telegram.say(fmt.Sprint(i))
	}
	box.api.set("sendMessage", 0)
	last := fmt.Sprintf("42: %d", telegramMaxUnsent+9)
	waitTill(t, func() bool { sent := box.api.messages(); return len(sent) > 0 && sent[len(sent)-1] == last }, func() string { return fmt.Sprint(box.api.messages()) })
	if !strings.Contains(strings.Join(box.api.messages(), "|"), "Older answers were left out") {
		t.Fatal(box.api.messages())
	}
}
