package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/telegram"
)

type telegramStatus struct {
	// IsSetUp: there is a token. It is never part of an answer.
	IsSetUp bool            `json:"isSetUp"`
	On      bool            `json:"on"`
	State   string          `json:"state"`
	Bot     *telegramPerson `json:"bot,omitempty"`
	Owner   *telegramPerson `json:"owner,omitempty"`
	Folder  string          `json:"folder,omitempty"`
	Session string          `json:"session,omitempty"`
	// Pair is only in the answer to the page that asked for it.
	Pair *telegramPairing `json:"pair,omitempty"`
}

type telegramPairing struct {
	Code  string    `json:"code"`
	Link  string    `json:"link"`
	Until time.Time `json:"until"`
}

// Codes for the page, which has the texts.
const (
	telegramErrNotHere    = "not_here"
	telegramErrFolder     = "folder"
	telegramErrTokenForm  = "token_form"
	telegramErrToken      = "token"
	telegramErrWebhook    = "webhook"
	telegramErrReach      = "unreachable"
	telegramErrNotSaved   = "not_saved"
	telegramErrNotSetUp   = "not_set_up"
	telegramErrCannotPair = "cannot_pair"
)

// handleTelegram is only for the pages of this pi-web. It is not one of the paths that a
// hub or the website can ask for.
func (s *Server) handleTelegram(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	isPlainRead := r.Method == http.MethodGet && r.Header.Get("Origin") == ""
	if auth.FromRemoteLine(r.Context()) || !s.auth.FromOwnPage(r) && !(isPlainRead && s.auth.KnownHost(r)) {
		writeJSONError(w, http.StatusForbidden, "the Telegram bot is set up only on pi-web's own page")
		return
	}
	switch r.Method {
	case http.MethodGet:
		writeJSON(w, 0, s.telegram.report())
	case http.MethodPost:
		var input struct {
			Action string `json:"action"`
			Token  string `json:"token"`
			Folder string `json:"folder"`
			On     bool   `json:"on"`
		}
		if !decodeJSONBody(w, r, &input) {
			return
		}
		var pair *telegramPairing
		status, code := 0, ""
		switch input.Action {
		case "connect":
			status, code = s.telegram.connect(r.Context(), strings.TrimSpace(input.Token), input.Folder)
		case "switch":
			status, code = s.telegram.switchTo(r.Context(), input.On)
		case "folder":
			status, code = s.telegram.useFolder(input.Folder)
		case "pair":
			pair, status, code = s.telegram.startPairing()
		case "unpair":
			status, code = s.telegram.edit(func(config *telegramConfig) { config.Owner = nil })
		case "remove":
			status, code = s.telegram.remove()
		default:
			writeJSONError(w, http.StatusBadRequest, "unknown action")
			return
		}
		if code != "" {
			writeJSON(w, status, map[string]any{"error": "Telegram: " + code, "code": code})
			return
		}
		report := s.telegram.report()
		report.Pair = pair
		writeJSON(w, 0, report)
	default:
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (b *telegramBot) report() telegramStatus {
	session := b.session()
	b.mu.Lock()
	defer b.mu.Unlock()
	status := telegramStatus{State: b.state}
	if !b.isRunning {
		status.State = telegramErrNotHere
	}
	if b.config.Token == "" {
		return status
	}
	bot := b.config.Bot
	status.IsSetUp, status.On, status.Bot, status.Owner = true, b.config.On, &bot, b.config.Owner
	status.Folder, status.Session = b.config.Folder, session
	return status
}

// begin takes changing, which the caller gives back, and returns the settings of now.
func (b *telegramBot) begin(needsBot bool) (config telegramConfig, status int, code string) {
	b.changing.Lock()
	b.mu.Lock()
	defer b.mu.Unlock()
	switch {
	case !b.isRunning:
		// The development server, or an update that waits for a restart.
		return config, http.StatusConflict, telegramErrNotHere
	case needsBot && b.config.Token == "":
		return config, http.StatusConflict, telegramErrNotSetUp
	}
	return b.config, 0, ""
}

func (b *telegramBot) connect(ctx context.Context, token, folder string) (status int, code string) {
	config, status, code := b.begin(false)
	defer b.changing.Unlock()
	if code != "" {
		return status, code
	}
	if !telegram.ValidToken(token) {
		return http.StatusBadRequest, telegramErrTokenForm
	}
	if folder = strings.TrimSpace(folder); !isTelegramFolder(folder) {
		return http.StatusBadRequest, telegramErrFolder
	}
	client, err := telegram.NewClient(b.api, token)
	if err != nil {
		return telegramProblem(err)
	}
	me, err := client.Me(ctx)
	if err != nil {
		return telegramProblem(err)
	}
	if status, code := b.takeOver(ctx, client); code != "" {
		return status, code
	}
	if me.ID != config.Bot.ID {
		config.Owner = nil
	}
	config.Token, config.On, config.Bot, config.Folder = token, true, telegramPersonOf(me), folder
	return b.save(&config)
}

// takeOver leaves a bot alone that another program uses, and forgets what was written to
// it while it was off here.
func (b *telegramBot) takeOver(ctx context.Context, client *telegram.Client) (status int, code string) {
	hasWebhook, err := client.HasWebhook(ctx)
	if err == nil && hasWebhook {
		return http.StatusConflict, telegramErrWebhook
	}
	if err == nil {
		err = client.DropWaiting(ctx)
	}
	if err != nil {
		return telegramProblem(err)
	}
	return 0, ""
}

func telegramProblem(err error) (status int, code string) {
	if errors.Is(err, telegram.ErrToken) {
		return http.StatusBadRequest, telegramErrToken
	}
	fmt.Fprintf(os.Stderr, "Telegram: %v\n", err)
	return http.StatusBadGateway, telegramErrReach
}

func (b *telegramBot) save(config *telegramConfig) (status int, code string) {
	if err := b.change(config); err != nil {
		fmt.Fprintf(os.Stderr, "Telegram: %v\n", err)
		return http.StatusInternalServerError, telegramErrNotSaved
	}
	return 0, ""
}

func (b *telegramBot) switchTo(ctx context.Context, on bool) (status int, code string) {
	config, status, code := b.begin(true)
	defer b.changing.Unlock()
	if code != "" || config.On == on {
		return status, code
	}
	if on {
		client, err := telegram.NewClient(b.api, config.Token)
		if err != nil {
			return telegramProblem(err)
		}
		if status, code := b.takeOver(ctx, client); code != "" {
			return status, code
		}
	}
	config.On = on
	return b.save(&config)
}

func (b *telegramBot) useFolder(folder string) (status int, code string) {
	if folder = strings.TrimSpace(folder); !isTelegramFolder(folder) {
		return http.StatusBadRequest, telegramErrFolder
	}
	return b.edit(func(config *telegramConfig) { config.Folder = folder })
}

func (b *telegramBot) edit(edit func(*telegramConfig)) (status int, code string) {
	config, status, code := b.begin(true)
	defer b.changing.Unlock()
	if code != "" {
		return status, code
	}
	edit(&config)
	return b.save(&config)
}

func (b *telegramBot) remove() (status int, code string) {
	_, status, code = b.begin(false)
	defer b.changing.Unlock()
	if code != "" {
		return status, code
	}
	return b.save(nil)
}

func (b *telegramBot) startPairing() (pair *telegramPairing, status int, code string) {
	config, status, code := b.begin(true)
	defer b.changing.Unlock()
	if code != "" {
		return nil, status, code
	}
	secret, until, ok := b.newPairCode()
	if !ok {
		return nil, http.StatusConflict, telegramErrCannotPair
	}
	return &telegramPairing{secret, "https://t.me/" + url.PathEscape(config.Bot.Username) + "?start=" + secret, until}, 0, ""
}

// isTelegramFolder is about the form: the folder is made with the first session.
func isTelegramFolder(folder string) bool {
	isBelowHome := strings.HasPrefix(folder, "~/") && len(folder) > 2
	return (isBelowHome || filepath.IsAbs(folder)) && len(folder) <= 1024 && !strings.ContainsFunc(folder, func(r rune) bool { return r < ' ' || r == 0x7f })
}
