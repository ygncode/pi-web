package remote

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"
	"strings"
	"time"
	"unicode"
)

const (
	websiteTimeout   = 10 * time.Second
	maxWebsiteAnswer = 64 << 10
	maxMachineName   = 100
)

// WebsiteMachine is a machine of the account that this computer is connected to.
type WebsiteMachine struct {
	Name  string `json:"name"`
	State string `json:"state"`
	This  bool   `json:"this"`
}

var (
	errUnreadable = errors.New("the website's answer could not be read")
	errNoAnswer   = errors.New("the website did not answer")
	// ErrOtherEnrollment: this computer is connected anew since.
	ErrOtherEnrollment = errors.New("this computer is connected to another website or account by now")
)

// askWebsite sends one request with this computer's key. With an enrollment it is sent
// only while remote.json still is of that one. The address is empty while this
// computer is not connected. A request is never sent twice.
func askWebsite(ctx context.Context, configPath, enrollment, method, path string, send any) (address string, status int, body []byte, err error) {
	address, status, _, body, err = askWebsiteFor(ctx, configPath, enrollment, method, path, send, websiteTimeout, maxWebsiteAnswer)
	return address, status, body, err
}

func askWebsiteFor(ctx context.Context, configPath, enrollment, method, path string, send any, timeout time.Duration, maxAnswer int64) (address string, status int, header http.Header, body []byte, err error) {
	config, err := LoadConfig(configPath)
	if errors.Is(err, os.ErrNotExist) {
		return "", 0, nil, nil, nil
	}
	if err != nil {
		return "", 0, nil, nil, errors.New("the connection to the website cannot be used; `pi-web remote status` says why")
	}
	if enrollment != "" && config.Enrollment() != enrollment {
		return "", 0, nil, nil, ErrOtherEnrollment
	}
	website, err := websiteURL(config.URL)
	if err != nil {
		return "", 0, nil, nil, err
	}
	address = website.String()
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	var content io.Reader
	if send != nil {
		data, err := json.Marshal(send)
		if err != nil {
			return address, 0, nil, nil, err
		}
		content = bytes.NewReader(data)
	}
	req, err := http.NewRequestWithContext(ctx, method, address+path, content)
	if err != nil {
		return address, 0, nil, nil, err
	}
	req.Header.Set("Authorization", "Bearer "+config.Key)
	if send != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	// A redirect could send the key elsewhere.
	client := &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Do(req)
	if err != nil {
		return address, 0, nil, nil, errNoAnswer
	}
	defer res.Body.Close()
	body, err = io.ReadAll(io.LimitReader(res.Body, maxAnswer+1))
	if err != nil || int64(len(body)) > maxAnswer {
		return address, res.StatusCode, res.Header, nil, errUnreadable
	}
	return address, res.StatusCode, res.Header, body, nil
}

// WebsiteMachines asks the website for the machines of the account. The address is
// empty while this computer is not connected. The errors are for the user and
// never have the key or words of the website.
func WebsiteMachines(ctx context.Context, configPath string) (address string, list []WebsiteMachine, err error) {
	address, status, body, err := askWebsite(ctx, configPath, "", http.MethodGet, "/line/ui/machines", nil)
	if err != nil || address == "" {
		return address, nil, err
	}
	if err := websiteRefusal(status, address); err != nil {
		return address, nil, err
	}
	var answer struct {
		Machines []WebsiteMachine `json:"machines"`
	}
	if json.Unmarshal(body, &answer) != nil || answer.Machines == nil {
		return address, nil, errUnreadable
	}
	for i := range answer.Machines {
		machine := &answer.Machines[i]
		machine.Name = printable(machine.Name)
		switch machine.State {
		case "ready", "pi_not_ready", "offline":
		default:
			machine.State = "unknown"
		}
	}
	return address, answer.Machines, nil
}

func websiteRefusal(status int, address string) error {
	switch status {
	case http.StatusOK:
		return nil
	case http.StatusNotFound:
		return errors.New("the website cannot list its machines yet")
	case http.StatusUnauthorized, http.StatusGone:
		return errors.New("the website does not accept this computer's key; it was removed there, or the account is blocked")
	case http.StatusConflict:
		return errors.New("the website first has to tell the user that connected computers can see the names of the others: open " + address + " and confirm the notice")
	case http.StatusTooManyRequests:
		return errors.New("the website's hourly or daily limit was reached; try again later")
	}
	return errors.New("the website could not answer; try again later")
}

func printable(name string) string { return printableUpTo(name, maxMachineName) }

func printableUpTo(name string, limit int) string {
	name = strings.Map(func(r rune) rune {
		if unicode.IsPrint(r) {
			return r
		}
		return -1
	}, name)
	if runes := []rune(name); len(runes) > limit {
		name = string(runes[:limit])
	}
	return name
}
