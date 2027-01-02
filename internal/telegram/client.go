// Package telegram talks to the Bot API of Telegram: the few methods the bot of
// pi-web needs, see docs/architecture/telegram.md.
//
// The token of a bot is part of every address. Nothing that leaves this package has
// an address in it, and no text that is sent has the token.
package telegram

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"
)

// DefaultAPI is the address of Telegram.
const DefaultAPI = "https://api.telegram.org"

// PollTime is the longest that Telegram keeps a request for new messages open.
const PollTime = 50 * time.Second

const (
	answerTime   = 20 * time.Second
	maxAnswer    = 4 << 20
	updatesLimit = 20
)

var tokenPattern = regexp.MustCompile(`^[0-9]{5,20}:[A-Za-z0-9_-]{30,64}$`)

// ValidToken is about the form only.
func ValidToken(token string) bool { return tokenPattern.MatchString(token) }

var (
	// ErrToken: Telegram does not know the token, or not any more.
	ErrToken = errors.New("Telegram refused the token")
	// ErrConflict: another program asks for the messages of the same bot.
	ErrConflict = errors.New("another program uses this bot")
	// ErrRefused: the request itself is wrong, or the user has blocked the bot. It
	// makes no sense to send it again.
	ErrRefused = errors.New("Telegram refused the request")
)

// WaitError: Telegram wants no request for this long.
type WaitError struct{ For time.Duration }

func (e WaitError) Error() string { return fmt.Sprintf("Telegram asks to wait for %s", e.For) }

type User struct {
	ID        int64  `json:"id"`
	IsBot     bool   `json:"is_bot"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	Username  string `json:"username"`
}

type Message struct {
	ID   int64 `json:"message_id"`
	Date int64 `json:"date"`
	From *User `json:"from"`
	Chat struct {
		ID   int64  `json:"id"`
		Type string `json:"type"`
	} `json:"chat"`
	Text string `json:"text"`
}

// IsPrivateFromUser: the chat of one person with the bot, and written by that person.
func (m *Message) IsPrivateFromUser() bool {
	return m != nil && m.From != nil && !m.From.IsBot && m.From.ID > 0 && m.Chat.Type == "private" && m.Chat.ID == m.From.ID
}

type Update struct {
	ID      int64    `json:"update_id"`
	Message *Message `json:"message"`
}

type Client struct {
	api, token string
	http       *http.Client
}

// NewClient is for DefaultAPI, or for a server on this computer, as tests have one. The
// token goes nowhere else.
func NewClient(api, token string) (*Client, error) {
	if api == "" {
		api = DefaultAPI
	}
	if api != DefaultAPI && !isOnThisComputer(api) {
		return nil, errors.New("the address of Telegram's API can only be changed to one on this computer")
	}
	if !ValidToken(token) {
		return nil, ErrToken
	}
	return &Client{api: api, token: token, http: &http.Client{
		// To wherever it leads, the token must not go.
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}}, nil
}

func isOnThisComputer(api string) bool {
	u, err := url.Parse(api)
	if err != nil || u.Scheme != "http" || u.User != nil || u.Path != "" || u.RawQuery != "" || u.Fragment != "" {
		return false
	}
	ip := net.ParseIP(u.Hostname())
	return ip != nil && ip.IsLoopback()
}

// Me is the bot itself.
func (c *Client) Me(ctx context.Context) (User, error) {
	var me User
	err := c.call(ctx, answerTime, "getMe", nil, &me)
	return me, err
}

// HasWebhook: the messages of the bot go to another program, which has told Telegram an
// address for them.
func (c *Client) HasWebhook(ctx context.Context) (bool, error) {
	var info struct {
		URL string `json:"url"`
	}
	err := c.call(ctx, answerTime, "getWebhookInfo", nil, &info)
	return info.URL != "", err
}

// DropWaiting makes Telegram forget the messages nobody has fetched.
func (c *Client) DropWaiting(ctx context.Context) error {
	return c.call(ctx, answerTime, "deleteWebhook", map[string]any{"drop_pending_updates": true}, nil)
}

// Updates waits up to wait for messages. With offset Telegram forgets those before it.
func (c *Client) Updates(ctx context.Context, offset int64, wait time.Duration) ([]Update, error) {
	var updates []Update
	err := c.call(ctx, wait+answerTime, "getUpdates", map[string]any{
		"offset": offset, "limit": updatesLimit, "timeout": int(wait.Seconds()),
		"allowed_updates": []string{"message"},
	}, &updates)
	return updates, err
}

// Send sends one message of at most MessageLimit. Without a preview of its links: for that
// Telegram would open addresses that a model wrote.
func (c *Client) Send(ctx context.Context, chatID int64, text string) error {
	return c.call(ctx, answerTime, "sendMessage", map[string]any{
		"chat_id": chatID, "text": c.WithoutToken(text),
		"link_preview_options": map[string]any{"is_disabled": true},
	}, nil)
}

// Typing shows for some seconds that the bot is working.
func (c *Client) Typing(ctx context.Context, chatID int64) error {
	return c.call(ctx, answerTime, "sendChatAction", map[string]any{"chat_id": chatID, "action": "typing"}, nil)
}

// WithoutToken is also for a text that is cut before it is sent: the token could be cut too.
func (c *Client) WithoutToken(text string) string {
	return strings.ReplaceAll(text, c.token, "[token]")
}

func (c *Client) call(ctx context.Context, limit time.Duration, method string, params, result any) error {
	ctx, cancel := context.WithTimeout(ctx, limit)
	defer cancel()
	if params == nil {
		params = struct{}{}
	}
	body, err := json.Marshal(params)
	if err != nil {
		return err
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, c.api+"/bot"+c.token+"/"+method, bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("%s: the request could not be made", method)
	}
	request.Header.Set("Content-Type", "application/json")
	response, err := c.http.Do(request)
	if err != nil {
		// A url.Error has the whole address in its text.
		if withURL := (*url.Error)(nil); errors.As(err, &withURL) {
			err = withURL.Err
		}
		return c.failed(method, err)
	}
	defer response.Body.Close()
	data, err := io.ReadAll(io.LimitReader(response.Body, maxAnswer))
	if err != nil {
		return c.failed(method, err)
	}
	var answer struct {
		OK          bool            `json:"ok"`
		Result      json.RawMessage `json:"result"`
		Description string          `json:"description"`
		Parameters  struct {
			RetryAfter int `json:"retry_after"`
		} `json:"parameters"`
	}
	isJSON := json.Unmarshal(data, &answer) == nil
	switch code := response.StatusCode; {
	case code == http.StatusOK && isJSON && answer.OK:
		if result == nil {
			return nil
		}
		if json.Unmarshal(answer.Result, result) != nil {
			return fmt.Errorf("%s: unexpected answer", method)
		}
		return nil
	case !isJSON:
		// Not from Telegram, but from a proxy or a sign-in page of a network.
		return fmt.Errorf("%s: unexpected answer (HTTP %d)", method, code)
	case code == http.StatusUnauthorized || code == http.StatusNotFound:
		return ErrToken
	case code == http.StatusConflict:
		return ErrConflict
	case code == http.StatusTooManyRequests:
		return WaitError{time.Duration(min(max(answer.Parameters.RetryAfter, 1), 3600)) * time.Second}
	case code >= 400 && code < 500:
		return fmt.Errorf("%w: %s", ErrRefused, c.WithoutToken(answer.Description))
	default:
		return fmt.Errorf("%s: HTTP %d", method, code)
	}
}

// failed keeps the cause, so that the end of ctx can be told.
func (c *Client) failed(method string, err error) error {
	if text := err.Error(); strings.Contains(text, c.token) {
		return fmt.Errorf("%s: %s", method, c.WithoutToken(text))
	}
	return fmt.Errorf("%s: %w", method, err)
}
