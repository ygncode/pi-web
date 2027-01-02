package server

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"sync"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/chat"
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
	// Permit is another one after each change that ends the right to run what was sent
	// before. It is in the file, so that the right ends with the file too.
	Permit string `json:"permit"`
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
	// Stops counts /stop, which ends the right of a message to run as well.
	Stops int `json:"stops"`
	// Follows: nobody has written to the session since the owner did in Telegram, as far
	// as is known. collect looks again.
	Follows bool `json:"follows"`
	// Seen is the sessions.End whose answer was sent, or is not for Telegram, and SeenSize
	// the size of the session file then.
	Seen     string `json:"seen"`
	SeenSize int64  `json:"seenSize"`
	// Given is the hash of the message from Telegram that pi has got since.
	Given string `json:"given"`
	// GivenCommand: it began with "/", and pi can put another text in its place.
	GivenCommand bool `json:"givenCommand"`
}

type telegramMessage struct {
	to   int64
	text string
}

type telegramBot struct {
	s         *Server
	api, path string
	stderr    io.Writer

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
	source   string // of a message that may run now, "" when none may

	talkMu sync.Mutex // taken before mu
	talk   telegramTalk

	changed, hasUnsent chan struct{} // buffered by one
}

func newTelegramBot(s *Server, api string) *telegramBot {
	return &telegramBot{
		s: s, api: api, stderr: os.Stderr, path: filepath.Join(agentdir.WebDir(s.agentDir), "telegram.json"), state: telegramOff,
		changed: make(chan struct{}, 1), hasUnsent: make(chan struct{}, 1),
	}
}

func (b *telegramBot) log(format string, args ...any) { fmt.Fprintf(b.stderr, format, args...) }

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
	defer b.talkMu.Unlock()
	b.readTalk()
	b.talk.GivenCommand = false // what came into the session meanwhile can be anything
	b.mu.Lock()
	b.isRunning = true
	b.useLocked(config)
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		b.state = telegramBadFile
		b.log("the Telegram bot is off, because %s cannot be used: %v\n", b.path, err)
	}
	b.mu.Unlock()
	// The file can have been removed or changed while no pi-web ran.
	b.removeWaiting()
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
	b.permitLocked()
	signal(b.changed)
	signal(b.hasUnsent) // those to the same owner go on
}

// permitLocked sets which messages may run now, by their source. The caller calls holdBack
// once it holds no lock. talkMu is held too.
func (b *telegramBot) permitLocked() {
	b.source = ""
	if b.config.On && b.config.Owner != nil && b.config.Permit != "" {
		b.source = fmt.Sprintf("%s%s:%d", sourceTelegram, b.config.Permit, b.talk.Stops)
	}
}

// holdBack stops the messages on their way to pi that may not run any more. When it
// returns, pi has the others, so a Stop reaches them.
func (b *telegramBot) holdBack() {
	if sender, ok := b.s.chatSender.(interface {
		HoldBack(isMeant func(chat.Request) bool)
	}); ok {
		sender.HoldBack(func(message chat.Request) bool { return !b.mayRun(message.Source) })
	}
}

// mayRun is asked right before a message of any source goes to pi. What was taken from the
// queue before the bot was switched off can come back to it later, so it is not enough to
// empty the queue.
func (b *telegramBot) mayRun(source string) bool {
	if !strings.HasPrefix(source, sourceTelegram) {
		return true
	}
	if b == nil {
		return false
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	return source == b.source
}

// noteDropped: the queue had a message that may not run any more.
func (b *telegramBot) noteDropped() {
	b.say("A message that pi did not have yet was dropped.")
}

func signal(channel chan struct{}) {
	select {
	case channel <- struct{}{}:
	default:
	}
}

// change saves and uses other settings. With nil the bot is gone.
func (b *telegramBot) change(config *telegramConfig) error {
	b.mu.Lock()
	before := b.config
	b.mu.Unlock()
	isSameOwner, isOtherFolder := false, true
	if config != nil {
		isSameOwner = config.On && before.On && config.Owner != nil && before.Owner != nil &&
			config.Bot.ID == before.Bot.ID && config.Owner.ID == before.Owner.ID
		isOtherFolder = config.Folder != before.Folder
		if !isSameOwner || isOtherFolder {
			config.Permit = rand.Text()
		}
	}
	if config == nil {
		if err := os.Remove(b.path); err != nil && !errors.Is(err, fs.ErrNotExist) {
			return err
		}
		config = &telegramConfig{}
	} else if err := writeTelegramConfig(b.path, *config); err != nil {
		return err
	}
	defer b.holdBack() // after the locks: it can wait for a message that is being written
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	b.mu.Lock()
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
	return b.saveTalk()
}

// removeWaiting deletes the messages that may not run any more, in every session, and says
// how many there were.
func (b *telegramBot) removeWaiting() int {
	b.mu.Lock()
	source := b.source
	b.mu.Unlock()
	sessionIDs, err := b.s.chatQueue.RemoveFrom(sourceTelegram, source)
	if err != nil {
		b.log("Telegram: waiting messages: %v\n", err)
	}
	for _, sessionID := range sessionIDs {
		b.s.notifyQueueChanged(sessionID)
	}
	return len(sessionIDs)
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
		b.log("Telegram: %v\n", err)
	}
	return err
}

func (b *telegramBot) setState(turn int, state string) {
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.turn == turn {
		b.state = state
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
	text := strings.TrimSpace(sessions.WithoutRuleLines(message.Text))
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
	// A command can have the name of the bot behind it, and "/start" a code.
	command := strings.ToLower(text)
	if strings.HasPrefix(command, "/") {
		if word, _, hasMore := strings.Cut(command, " "); !hasMore || word == "/start" {
			command, _, _ = strings.Cut(word, "@")
		}
	}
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
		b.log("Telegram: pairing was not saved: %v\n", err)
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
	wasWorking := b.s.computeRunningStatus(session) || b.s.queueDrainer.isDispatching(session)
	// First, or the next one would start when pi stops.
	b.talk.Stops++
	_ = b.saveTalk()
	b.mu.Lock()
	b.permitLocked()
	b.mu.Unlock()
	dropped := b.removeWaiting()
	b.talkMu.Unlock()
	b.holdBack()
	if session != "" {
		b.s.stopControl(session)
	}
	if dropped > 0 {
		b.say(fmt.Sprintf("Waiting messages that were dropped: %d", dropped))
	}
	switch {
	case session == "" || !b.s.computeRunningStatus(session):
		if !wasWorking { // else noteDropped or collect says what became of it
			b.say("pi is not working.")
		}
		return
	case b.s.runsOutsidePiWeb(session):
		b.say("This session runs outside pi-web. Stop it where it was started.")
		return
	}
	if b.s.isPaused(session) {
		b.s.noteStoppedByPause(session, true)
	} else if b.s.isInSwarm(session) {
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
	b.talk.Session, b.talk.Follows = "", false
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
		b.log("Telegram: no session: %v\n", err)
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
		isCurrent, source := b.turn == turn, b.source
		b.mu.Unlock()
		if isCurrent {
			_, err = b.s.chatQueue.Add(session, text, text, nil, source)
		}
		b.talkMu.Unlock()
		if !isCurrent {
			return
		}
	}
	if err != nil {
		b.log("Telegram: a message was not saved: %v\n", err)
		b.say("This message could not be saved, so pi did not get it. Send it again.")
		return
	}
	b.s.releaseReportsFor(session, text, func() bool { return true })
	b.s.notifyQueueChanged(session)
	_, isCompact := chat.CompactCommand(text)
	switch {
	case b.s.isPaused(session):
		b.say("The swarm of this session is paused in pi-web, so your message waits there.")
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
	b.talk.Session, b.talk.Follows = resolved.Session.ID, false
	if err := b.saveTalk(); err != nil {
		return "", err
	}
	return b.talk.Session, nil
}

// noteWriter is called for most messages of a person right before they go to pi. The
// answers go to where he wrote last, and the one before is still for Telegram.
func (b *telegramBot) noteWriter(sessionID, source string) {
	if b == nil || source == "" || strings.HasPrefix(source, sourceTelegram) || sessionID != b.session() {
		return
	}
	if b.s.isResponding(sessionID) {
		return // added to a run, which collect finds out
	}
	b.collect(sessionID, true)
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	if b.talk.Session == sessionID && b.talk.Follows {
		b.talk.Follows = false
		_ = b.saveTalk()
	}
}

// noteGiven is called right before pi gets a message from Telegram.
func (b *telegramBot) noteGiven(sessionID string, request chat.Request) {
	if b == nil || !strings.HasPrefix(request.Source, sourceTelegram) {
		return
	}
	b.collect(sessionID, true)
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	resolved, err := b.s.resolveSummary(sessionID)
	if b.talk.Session != sessionID || err != nil {
		return
	}
	b.talk.Seen, b.talk.SeenSize = b.s.sessionEnds.of(resolved.Path).ID, fileSize(resolved.Path)
	b.talk.Given, b.talk.GivenCommand = telegramHash(request.Message), strings.HasPrefix(request.Message, "/")
	b.talk.Follows = true
	_ = b.saveTalk()
}

// noteNotGiven takes noteGiven back.
func (b *telegramBot) noteNotGiven(request chat.Request) {
	if b == nil || !strings.HasPrefix(request.Source, sourceTelegram) {
		return
	}
	b.talkMu.Lock()
	defer b.talkMu.Unlock()
	b.talk.Given, b.talk.GivenCommand = "", false
	_ = b.saveTalk()
}

func telegramHash(text string) string {
	sum := sha256.Sum256([]byte(text))
	return hex.EncodeToString(sum[:])
}

// noteUnsent is called when pi did not get a message, which is in the queue as stopped.
func (b *telegramBot) noteUnsent(request chat.Request, err error) {
	switch {
	case !strings.HasPrefix(request.Source, sourceTelegram):
	case errors.Is(err, workers.ErrStartStopped):
		b.say("Stopped before pi got your message.")
	default:
		b.say("pi could not be started, so your message waits in pi-web: " + sessions.PlainLine(workers.ForBrowser(err), 500))
	}
}

// noteRunning is called when a session starts or stops working.
func (b *telegramBot) noteRunning(sessionID string, isRunning bool) {
	if b != nil && !isRunning && sessionID == b.session() {
		b.s.startTask(func(context.Context) { b.collect(sessionID, false) })
	}
}

// collect sends the answer of a run that has ended, once, if nobody wrote to the session
// elsewhere. Right before the next message goes to pi the session is idle for sure.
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
	size := fileSize(resolved.Path) // before the end is read: what comes meanwhile is for the next time
	end := b.s.sessionEnds.of(resolved.Path)
	if end.ID == "" || end.ID == b.talk.Seen {
		if !isBeforeNext && b.talk.Given != "" {
			// pi did something else with it, as with a command of an extension. What
			// comes into the session from now on is not that message.
			b.talk.Given, b.talk.GivenCommand = "", false
			_ = b.saveTalk()
		}
		return
	}
	// After the end was read, so that no message before that answer is missed.
	texts, err := sessions.UserTextsFrom(resolved.Path, b.talk.SeenSize)
	isForTelegram := err == nil && b.isOnlyFromTelegram(texts)
	wasGiven := b.talk.Given != ""
	b.talk.Seen, b.talk.SeenSize, b.talk.Given, b.talk.GivenCommand = end.ID, size, "", false
	b.talk.Follows = isForTelegram
	switch {
	case b.saveTalk() != nil:
	case isForTelegram:
		b.say(telegramAnswer(end))
	case wasGiven:
		b.say("pi has finished. The answer is only in pi-web, because somebody may also have written to this session there.")
	}
}

// isOnlyFromTelegram looks at the messages that came into the session since the last
// answer. The session file has them all, also from a terminal while no pi-web ran. What a
// session of the swarm reports is not written by a person.
func (b *telegramBot) isOnlyFromTelegram(texts []string) bool {
	texts = slices.DeleteFunc(texts, isReport)
	if len(texts) == 0 {
		return true
	}
	return len(texts) == 1 && b.talk.Given != "" && (b.talk.GivenCommand || telegramHash(texts[0]) == b.talk.Given)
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
	for _, part := range telegram.Split(b.client.WithoutToken(text), telegramMaxParts, "… The rest is in pi-web.") {
		b.unsent = append(b.unsent, telegramMessage{b.config.Owner.ID, part})
	}
	if tooMany := len(b.unsent) - telegramMaxUnsent; tooMany > 0 {
		// The first one left makes room for the word about it.
		b.unsent = b.unsent[tooMany:]
		b.unsent[0].text = "Telegram could not be reached for a while. Older answers were left out; they are in pi-web."
	}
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
				b.log("Telegram: an answer was not sent: %v\n", err)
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
		isWorkingForUs := b.talk.Follows && b.talk.Given != ""
		b.talkMu.Unlock()
		b.mu.Lock()
		client, owner, state := b.client, b.config.Owner, b.state
		b.mu.Unlock()
		if isWorkingForUs && client != nil && owner != nil && state == telegramOnline && b.s.isResponding(session) {
			_ = client.Typing(ctx, owner.ID) // the next one comes soon
		}
	}
}
