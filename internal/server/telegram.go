package server

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/chat"
	"pi-web/internal/pikeeper"
	"pi-web/internal/sessions"
	"pi-web/internal/telegram"
	"pi-web/internal/workers"
)

// The Telegram bot: its owner writes to one session from the Telegram app. See
// docs/architecture/telegram.md. Nothing here runs until the owner has set it up.

const (
	telegramPairTime = 10 * time.Minute
	// A message that waited longer, because pi-web did not run, is not given to pi:
	// nobody expects it to run any more.
	telegramMessageAge = time.Hour
	telegramMaxWaiting = 20
	telegramMaxParts   = 5
	telegramMaxUnsent  = 50

	settingTelegramTalk = "telegram:talk"
)

// Variables for tests.
var (
	telegramPollTime   = telegram.PollTime
	telegramFirstRetry = 5 * time.Second
	telegramTypingTime = 4 * time.Second
)

const telegramLastRetry = time.Minute

// What Settings shows about the connection.
const (
	telegramOff        = "off"
	telegramConnecting = "connecting"
	telegramOnline     = "online"
	telegramOffline    = "offline"
	telegramConflict   = "conflict"
	telegramBadToken   = "token"
	telegramBadFile    = "file"
)

// telegramConfig is telegram.json, which only the user of pi-web can read.
type telegramConfig struct {
	Token  string         `json:"token"`
	On     bool           `json:"on"`
	Bot    telegramPerson `json:"bot"`
	Folder string         `json:"folder"`
	// Owner is the only one the bot listens to, nil until somebody is paired.
	Owner *telegramPerson `json:"owner,omitempty"`
}

type telegramPerson struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Username string `json:"username,omitempty"`
}

func telegramPersonOf(user telegram.User) telegramPerson {
	return telegramPerson{user.ID, sessions.PlainLine(user.FirstName+" "+user.LastName, 64), sessions.PlainLine(user.Username, 64)}
}

// telegramTalk is where the conversation stands. It is in the database.
type telegramTalk struct {
	BotID int64 `json:"botId"`
	// Offset is the first message that was not fetched yet.
	Offset  int64  `json:"offset"`
	Session string `json:"session"`
	// Follows: the last one who wrote to the session did it in Telegram, so its answers
	// go there.
	Follows bool `json:"follows"`
	// Seen is the sessions.End whose answer was sent, or is not for Telegram.
	Seen string `json:"seen"`
}

type telegramMessage struct {
	to   int64
	text string
}

type telegramBot struct {
	s         *Server
	api, path string

	changing sync.Mutex // one change of the settings at a time; taken before mu

	mu        sync.Mutex
	config    telegramConfig
	client    *telegram.Client // nil while it is off
	state     string
	isRunning bool
	// turn counts the changes, so that what was fetched before one is not used after it.
	turn     int
	stopPoll context.CancelFunc
	pairCode string
	pairEnd  time.Time
	unsent   []telegramMessage

	talkMu sync.Mutex // taken before mu
	talk   telegramTalk

	changed, hasUnsent chan struct{} // buffered by one
}

func newTelegramBot(s *Server, api string) *telegramBot {
	b := &telegramBot{
		s: s, api: api, path: filepath.Join(agentdir.WebDir(s.agentDir), "telegram.json"), state: telegramOff,
		changed: make(chan struct{}, 1), hasUnsent: make(chan struct{}, 1),
	}
	return b
}

func readTelegramConfig(path string) (telegramConfig, error) {
	var config telegramConfig
	file, err := os.Open(path)
	if err != nil {
		return config, err
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil {
		return config, err
	}
	if runtime.GOOS != "windows" && info.Mode().Perm()&0o077 != 0 {
		return config, errors.New("other users of this computer can use the file")
	}
	data, err := io.ReadAll(io.LimitReader(file, 64<<10))
	if err != nil {
		return config, err
	}
	// Without the error of the decoder, which can quote the file.
	if json.Unmarshal(data, &config) != nil || !telegram.ValidToken(config.Token) {
		return telegramConfig{}, errors.New("the file is damaged")
	}
	return config, nil
}

func writeTelegramConfig(path string, config telegramConfig) error {
	data, err := json.MarshalIndent(config, "", "  ")
	if err != nil {
		return err
	}
	staged, err := createPrivateFile(filepath.Dir(path))
	if err != nil {
		return err
	}
	defer os.Remove(staged.Name())
	_, err = staged.Write(append(data, '\n'))
	if err := errors.Join(err, staged.Sync(), staged.Close()); err != nil {
		return err
	}
	return os.Rename(staged.Name(), path)
}

// start is called once, by StartBackgroundJobs, with taskMu held.
func (b *telegramBot) start() {
	config, err := readTelegramConfig(b.path)
	b.talkMu.Lock()
	b.readTalk()
	b.talkMu.Unlock()
	b.mu.Lock()
	b.isRunning = true
	b.useLocked(config)
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		b.state = telegramBadFile
		fmt.Fprintf(os.Stderr, "the Telegram bot is off, because %s cannot be used: %v\n", b.path, err)
	}
	b.mu.Unlock()
	ctx := b.s.taskCtx
	for _, work := range []func(context.Context){b.receive, b.sendAll, b.showTyping} {
		b.s.wg.Add(1)
		go func() {
			defer b.s.wg.Done()
			work(ctx)
		}()
	}
}

func (b *telegramBot) useLocked(config telegramConfig) {
	b.config, b.client, b.state = config, nil, telegramOff
	b.pairCode = ""
	b.turn++
	if config.On {
		client, err := telegram.NewClient(b.api, config.Token)
		if err != nil {
			b.state = telegramBadToken
		} else {
			b.client, b.state = client, telegramConnecting
		}
	}
	if b.stopPoll != nil {
		b.stopPoll()
	}
	signal(b.changed)
	signal(b.hasUnsent) // those to the same owner go on
}

func signal(channel chan struct{}) {
	select {
	case channel <- struct{}{}:
	default:
	}
}

// change saves and uses other settings. With nil the bot is gone.
func (b *telegramBot) change(config *telegramConfig) error {
	if config == nil {
		if err := os.Remove(b.path); err != nil && !errors.Is(err, fs.ErrNotExist) {
			return err
		}
		config = &telegramConfig{}
	} else if err := writeTelegramConfig(b.path, *config); err != nil {
		return err
	}
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	b.mu.Lock()
	isSameOwner := config.On && config.Owner != nil && b.config.Owner != nil &&
		config.Bot.ID == b.config.Bot.ID && config.Owner.ID == b.config.Owner.ID
	isOtherFolder := config.Folder != b.config.Folder
	b.useLocked(*config)
	if !isSameOwner {
		b.unsent = nil
	}
	b.mu.Unlock()
	if !isSameOwner || isOtherFolder {
		// What somebody sent before must not run after the bot was switched off.
		b.removeWaiting()
		b.talk.Follows = false
	}
	if b.talk.BotID != config.Bot.ID {
		b.talk = telegramTalk{BotID: config.Bot.ID}
	}
	if isOtherFolder {
		b.talk.Session = ""
	}
	err := b.saveTalk()
	b.tellPages()
	return err
}

func (b *telegramBot) removeWaiting() int {
	if b.talk.Session == "" || b.s.chatQueue == nil {
		return 0
	}
	count, err := b.s.chatQueue.RemoveFrom(b.talk.Session, sourceTelegram)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Telegram: waiting messages: %v\n", err)
	}
	if count > 0 {
		b.s.notifyQueueChanged(b.talk.Session)
	}
	return count
}

func (b *telegramBot) readTalk() {
	var value string
	if b.s.db.QueryRow("SELECT value FROM app_settings WHERE key = ?", settingTelegramTalk).Scan(&value) == nil {
		_ = json.Unmarshal([]byte(value), &b.talk)
	}
}

func (b *telegramBot) saveTalk() error {
	value, err := json.Marshal(b.talk)
	if err == nil {
		_, err = b.s.db.Exec(`INSERT INTO app_settings (key, value) VALUES (?, ?)
			ON CONFLICT(key) DO UPDATE SET value = excluded.value`, settingTelegramTalk, string(value))
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "Telegram: %v\n", err)
	}
	return err
}

func (b *telegramBot) setState(turn int, state string) {
	b.mu.Lock()
	isNew := b.turn == turn && b.state != state
	if isNew {
		b.state = state
	}
	b.mu.Unlock()
	if isNew {
		b.tellPages()
	}
}

func (b *telegramBot) tellPages() {
	if message, err := formatSSEJSONEvent("telegram", map[string]any{}); err == nil {
		b.s.broadcast(globalSessID, message)
	}
}

// receive fetches the messages for as long as pi-web runs.
func (b *telegramBot) receive(ctx context.Context) {
	retry := telegramFirstRetry
	wait := time.Duration(0) // at first, to learn at once whether it works
	lastTurn := 0
	for ctx.Err() == nil {
		b.mu.Lock()
		client, turn, botID := b.client, b.turn, b.config.Bot.ID
		pollCtx, cancel := context.WithCancel(ctx)
		b.stopPoll = cancel
		b.mu.Unlock()
		if turn != lastTurn {
			lastTurn, retry, wait = turn, telegramFirstRetry, 0
		}
		if client == nil {
			cancel()
			b.pause(ctx, turn, 0)
			continue
		}
		b.talkMu.Lock()
		offset := b.talk.Offset
		b.talkMu.Unlock()
		updates, err := client.Updates(pollCtx, offset, wait)
		isCancelled := pollCtx.Err() != nil
		cancel()
		if isCancelled {
			continue
		}
		if err != nil {
			wait = 0
			var limit telegram.WaitError
			switch {
			case errors.Is(err, telegram.ErrToken):
				b.setState(turn, telegramBadToken)
				b.pause(ctx, turn, 0)
				continue
			case errors.Is(err, telegram.ErrConflict):
				b.setState(turn, telegramConflict)
			case errors.As(err, &limit):
				b.pause(ctx, turn, limit.For)
				continue
			default:
				b.setState(turn, telegramOffline)
			}
			b.pause(ctx, turn, retry)
			retry = min(2*retry, telegramLastRetry)
			continue
		}
		retry, wait = telegramFirstRetry, telegramPollTime
		b.setState(turn, telegramOnline)
		for _, update := range updates {
			if !b.take(turn, botID, update.ID) {
				break
			}
			b.handle(ctx, turn, update.Message)
		}
		b.collect(b.session(), false)
	}
}

// pause ends early when the settings change. Without a time only then.
func (b *telegramBot) pause(ctx context.Context, turn int, limit time.Duration) {
	var timeout <-chan time.Time
	if limit > 0 {
		timer := time.NewTimer(limit)
		defer timer.Stop()
		timeout = timer.C
	}
	for {
		b.mu.Lock()
		isOther := b.turn != turn
		b.mu.Unlock()
		if isOther {
			return
		}
		select {
		case <-ctx.Done():
			return
		case <-timeout:
			return
		case <-b.changed:
		}
	}
}

// take notes that a message was fetched, before anything is done with it: one that runs
// twice is worse than one that has to be sent again.
func (b *telegramBot) take(turn int, botID, updateID int64) bool {
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	b.mu.Lock()
	isCurrent := b.turn == turn
	b.mu.Unlock()
	if !isCurrent {
		return false
	}
	b.talk.BotID, b.talk.Offset = botID, updateID+1
	return b.saveTalk() == nil
}

func (b *telegramBot) session() string {
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	return b.talk.Session
}

func (b *telegramBot) handle(ctx context.Context, turn int, message *telegram.Message) {
	if !message.IsPrivateFromUser() {
		return
	}
	text := strings.TrimSpace(message.Text)
	b.mu.Lock()
	isCurrent, owner := b.turn == turn, b.config.Owner
	b.mu.Unlock()
	if !isCurrent {
		return
	}
	if owner == nil {
		b.pair(*message.From, text)
		return
	}
	// By the number: names can be changed and taken. Nobody else gets an answer.
	if message.From.ID != owner.ID {
		return
	}
	if text == "" {
		b.say("Only text works so far, no pictures, files or voice messages.")
		return
	}
	if b.s.now().Sub(time.Unix(message.Date, 0)) > telegramMessageAge {
		b.say("This message was not given to pi, because pi-web was not reachable for more than an hour. Send it again if you still want it: “" + sessions.PlainLine(text, 80) + "”")
		return
	}
	command, _, _ := strings.Cut(strings.ToLower(text), "@")
	switch command {
	case "/start", "/help":
		b.say("What you write here goes to pi on your computer.\n\n/new starts a new session\n/stop stops pi\n/status shows what it does\n/compact shortens a long session")
	case "/status":
		b.say(b.status())
	case "/stop", "stop":
		b.stop(ctx)
	case "/new":
		b.startAgain()
	default:
		b.giveToPi(turn, text)
	}
}

// pair makes the person who sends the code from Settings the owner.
func (b *telegramBot) pair(user telegram.User, text string) {
	code := strings.TrimSpace(strings.TrimPrefix(text, "/start"))
	b.changing.Lock()
	defer b.changing.Unlock()
	b.mu.Lock()
	config := b.config
	isRight := config.On && config.Owner == nil && b.pairCode != "" && b.s.now().Before(b.pairEnd) &&
		subtle.ConstantTimeCompare([]byte(code), []byte(b.pairCode)) == 1
	b.mu.Unlock()
	if !isRight {
		return
	}
	owner := telegramPersonOf(user)
	config.Owner = &owner
	if err := b.change(&config); err != nil {
		fmt.Fprintf(os.Stderr, "Telegram: pairing was not saved: %v\n", err)
		return
	}
	b.say("Connected. What you write here goes to pi on your computer. /help shows the commands.")
}

// newPairCode is valid once, for telegramPairTime.
func (b *telegramBot) newPairCode() (code string, end time.Time, ok bool) {
	b.mu.Lock()
	defer b.mu.Unlock()
	if !b.config.On || b.config.Owner != nil {
		return "", time.Time{}, false
	}
	b.pairCode, b.pairEnd = rand.Text(), b.s.now().Add(telegramPairTime)
	return b.pairCode, b.pairEnd, true
}

func (b *telegramBot) status() string {
	session := b.session()
	resolved, err := b.s.resolveSummary(session)
	if session == "" || err != nil {
		return "No session yet. Your next message starts one."
	}
	state := "idle"
	if b.s.computeRunningStatus(session) {
		state = "working"
	}
	lines := []string{sessions.PlainLine(resolved.Session.Name, 200), "pi is " + state + "."}
	if model := b.s.chatSender.Status(session).Model; model != "" {
		lines = append(lines, "Model: "+model)
	}
	if queue, err := b.s.chatQueue.List(session); err == nil && len(queue.Items) > 0 {
		lines = append(lines, fmt.Sprintf("Waiting messages: %d", len(queue.Items)))
	}
	return strings.TrimSpace(strings.Join(lines, "\n"))
}

func (b *telegramBot) stop(ctx context.Context) {
	b.talkMu.Lock()
	session, follows := b.talk.Session, b.talk.Follows
	// First, or the next one would start when pi stops.
	dropped := b.removeWaiting()
	b.talkMu.Unlock()
	if dropped > 0 {
		b.say(fmt.Sprintf("Waiting messages that were dropped: %d", dropped))
	}
	switch {
	case session == "" || !b.s.computeRunningStatus(session):
		b.say("pi is not working.")
		return
	case b.s.runsOutsidePiWeb(session):
		b.say("This session runs outside pi-web. Stop it where it was started.")
		return
	}
	if b.s.isInSwarm(session) {
		b.s.holdReports(session)
	}
	ctx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()
	if err := b.s.chatSender.Abort(ctx, session); err != nil {
		b.say("pi could not be stopped: " + sessions.PlainLine(workers.ForBrowser(err), 500))
		return
	}
	b.s.recomputeAndBroadcastStatus(session)
	b.s.broadcast(session, "reload")
	if !follows {
		b.say("Stopped.") // otherwise collect says it
	}
}

func (b *telegramBot) startAgain() {
	session := b.session()
	if session != "" {
		queue, err := b.s.chatQueue.List(session)
		if b.s.computeRunningStatus(session) || err != nil || len(queue.Items) > 0 {
			b.say("pi still works on this session. Send /stop first.")
			return
		}
	}
	b.talkMu.Lock()
	b.talk.Session, b.talk.Follows, b.talk.Seen = "", false, ""
	err := b.saveTalk()
	b.talkMu.Unlock()
	if err != nil {
		b.say("This did not work. Look at pi-web on the computer.")
		return
	}
	b.say("Your next message starts a new session.")
}

func (b *telegramBot) giveToPi(turn int, text string) {
	session, err := b.openSession()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Telegram: no session: %v\n", err)
		b.say("The session could not be opened. Look at Settings > Telegram in pi-web on the computer.")
		return
	}
	queue, err := b.s.chatQueue.List(session)
	if err == nil && len(queue.Items) >= telegramMaxWaiting {
		b.say("Too many messages are waiting, so this one was not taken. /stop drops them.")
		return
	}
	if err == nil {
		// Together with switching the bot off, which removes what waits.
		b.talkMu.Lock()
		b.mu.Lock()
		isCurrent := b.turn == turn
		b.mu.Unlock()
		if isCurrent {
			_, err = b.s.chatQueue.Add(session, text, text, nil, sourceTelegram)
		}
		b.talkMu.Unlock()
		if !isCurrent {
			return
		}
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "Telegram: a message was not saved: %v\n", err)
		b.say("This message could not be saved, so pi did not get it. Send it again.")
		return
	}
	b.s.releaseReportsFor(session, text, func() bool { return true })
	b.s.notifyQueueChanged(session)
	_, isCompact := chat.CompactCommand(text)
	switch {
	case queue.Paused:
		b.say("The queue of this session is paused in pi-web, so your message waits there.")
	case isCompact || chat.IsReloadCommand(text):
		b.say("pi does this once it is idle.") // and gives no answer
	}
}

// openSession returns the session of the conversation. One that was archived or deleted is
// replaced.
func (b *telegramBot) openSession() (string, error) {
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	if b.talk.Session != "" {
		resolved, err := b.s.resolveSummary(b.talk.Session)
		if err == nil && !resolved.Session.ChatAvailable {
			return "", errors.New(resolved.Session.ChatDisabledReason)
		}
		if err == nil {
			return b.talk.Session, nil
		}
	}
	b.mu.Lock()
	folder := b.config.Folder
	b.mu.Unlock()
	filename, err := sessions.CreateSessionFile(b.s.sessionsDir, folder)
	if err != nil {
		return "", err
	}
	resolved, err := b.s.cache.Resolve(b.s.sessionsDir, filename)
	if err != nil {
		return "", err
	}
	b.talk.Session, b.talk.Follows, b.talk.Seen = resolved.Session.ID, false, ""
	if err := b.saveTalk(); err != nil {
		return "", err
	}
	b.tellPages()
	return b.talk.Session, nil
}

// noteWriter is called for each message of a person right before it goes to pi. The
// answers go to where he wrote last.
func (b *telegramBot) noteWriter(sessionID, source string) {
	if b == nil || source == "" || sessionID != b.session() {
		return
	}
	isTelegram := source == sourceTelegram
	if !isTelegram && b.s.isResponding(sessionID) {
		return // added to a run, which stays the one of who began it
	}
	b.collect(sessionID, true)
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	if b.talk.Session != sessionID {
		return
	}
	if resolved, err := b.s.resolveSummary(sessionID); err == nil {
		b.talk.Seen = b.s.sessionEnds.of(resolved.Path).ID
	}
	b.talk.Follows = isTelegram
	_ = b.saveTalk()
}

// noteUnsent is called when pi did not get a message, which is in the queue as stopped.
func (b *telegramBot) noteUnsent(request chat.Request, err error) {
	switch {
	case request.Source != sourceTelegram:
	case errors.Is(err, workers.ErrStartStopped):
		b.say("Stopped before pi got your message.")
	default:
		b.say("pi could not be started, so your message waits in pi-web: " + sessions.PlainLine(workers.ForBrowser(err), 500))
	}
}

// noteRunning is called when a session starts or stops working.
func (b *telegramBot) noteRunning(sessionID string, isRunning bool) {
	if b == nil || sessionID != b.session() {
		return
	}
	if !isRunning {
		b.s.startTask(func(context.Context) { b.collect(sessionID, false) })
		return
	}
	// Somebody writes in a terminal. A pi that a pi-web before this one started looks
	// the same, but is known to its keeper.
	if b.s.runsOutsidePiWeb(sessionID) && !pikeeper.RunsWithoutPiWeb(b.s.agentDir, sessionID) {
		b.talkMu.Lock()
		defer b.talkMu.Unlock()
		if b.talk.Session == sessionID && b.talk.Follows {
			b.talk.Follows = false
			_ = b.saveTalk()
		}
	}
}

// collect sends the answer of a run that has ended, once. Right before the next message
// goes to pi the session is idle for sure.
func (b *telegramBot) collect(sessionID string, isBeforeNext bool) {
	if sessionID == "" {
		return
	}
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	if b.talk.Session != sessionID || !b.talk.Follows {
		return
	}
	if !isBeforeNext && (b.s.isResponding(sessionID) || b.s.queueDrainer != nil && b.s.queueDrainer.isDispatching(sessionID)) {
		return
	}
	resolved, err := b.s.resolveSummary(sessionID)
	if err != nil {
		return
	}
	end := b.s.sessionEnds.of(resolved.Path)
	if end.ID == "" || end.ID == b.talk.Seen {
		return
	}
	b.talk.Seen = end.ID
	if b.saveTalk() == nil {
		b.say(telegramAnswer(end))
	}
}

func telegramAnswer(end sessions.End) string {
	switch {
	case end.Question != nil:
		return strings.TrimSpace(end.Text + "\n\n" + telegramQuestion(*end.Question))
	case end.StopReason == "error":
		return strings.TrimSpace(end.Text + "\n\npi could not finish: " + sessions.PlainLine(end.Error, 500))
	case end.StopReason == "aborted":
		return strings.TrimSpace(end.Text + "\n\nStopped.")
	case end.IsCutOff:
		return strings.TrimSpace(end.Text + "\n\npi stopped before its answer was complete.")
	case end.Text == "":
		return "pi finished without an answer."
	}
	return end.Text
}

func telegramQuestion(question sessions.Question) string {
	var text strings.Builder
	for _, part := range question.Parts {
		text.WriteString(part.Question + "\n")
		if part.Reason != "" {
			text.WriteString(part.Reason + "\n")
		}
		for i, option := range part.Options {
			fmt.Fprintf(&text, "%d. %s", i+1, option.Label)
			if option.Label == part.Recommended {
				text.WriteString(" (recommended)")
			}
			if option.Description != "" {
				text.WriteString(": " + option.Description)
			}
			text.WriteString("\n")
		}
		text.WriteString("\n")
	}
	return text.String() + "Write your answer here."
}

// say sends a text to the owner, after those before it.
func (b *telegramBot) say(text string) {
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.client == nil || b.config.Owner == nil {
		return
	}
	for _, part := range telegram.Split(text, telegramMaxParts, "… The rest is in pi-web.") {
		b.unsent = append(b.unsent, telegramMessage{b.config.Owner.ID, part})
	}
	b.unsent = b.unsent[max(0, len(b.unsent)-telegramMaxUnsent):]
	signal(b.hasUnsent)
}

// sendAll sends what say has collected. What Telegram does not get is tried again, but not
// kept when pi-web ends: the answer is in the session.
func (b *telegramBot) sendAll(ctx context.Context) {
	retry := telegramFirstRetry
	for {
		b.mu.Lock()
		client, turn := b.client, b.turn
		var next telegramMessage
		hasNext := client != nil && len(b.unsent) > 0
		if hasNext {
			next, b.unsent = b.unsent[0], b.unsent[1:]
		}
		b.mu.Unlock()
		if !hasNext {
			select {
			case <-ctx.Done():
				return
			case <-b.hasUnsent:
			}
			continue
		}
		err := client.Send(ctx, next.to, next.text)
		if err == nil || errors.Is(err, telegram.ErrRefused) || errors.Is(err, telegram.ErrToken) {
			if err != nil {
				fmt.Fprintf(os.Stderr, "Telegram: an answer was not sent: %v\n", err)
			}
			retry = telegramFirstRetry
			continue
		}
		b.mu.Lock()
		if b.config.Owner != nil && b.config.Owner.ID == next.to && b.client != nil {
			b.unsent = append([]telegramMessage{next}, b.unsent...)
		}
		b.mu.Unlock()
		wait := retry
		if limit := (telegram.WaitError{}); errors.As(err, &limit) {
			wait = limit.For
		} else {
			retry = min(2*retry, telegramLastRetry)
		}
		b.waitToSend(ctx, turn, wait)
		if ctx.Err() != nil {
			return
		}
	}
}

// waitToSend looks at the settings from time to time: the signal about a change is for
// receive.
func (b *telegramBot) waitToSend(ctx context.Context, turn int, limit time.Duration) {
	for end := time.Now().Add(limit); time.Now().Before(end); {
		b.mu.Lock()
		isOther := b.turn != turn
		b.mu.Unlock()
		if isOther {
			return
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(min(time.Second, time.Until(end))):
		}
	}
}

func (b *telegramBot) showTyping(ctx context.Context) {
	ticker := time.NewTicker(telegramTypingTime)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
		b.talkMu.Lock()
		session := b.talk.Session
		follows := b.talk.Follows
		b.talkMu.Unlock()
		b.mu.Lock()
		client, owner, state := b.client, b.config.Owner, b.state
		b.mu.Unlock()
		if follows && client != nil && owner != nil && state == telegramOnline && b.s.isResponding(session) {
			_ = client.Typing(ctx, owner.ID) // the next one comes soon
		}
	}
}
