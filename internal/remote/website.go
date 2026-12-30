package remote

import (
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

// WebsiteMachines asks the website for the machines of the account. The address is
// empty while this computer is not connected. The errors are for the user and
// never have the key or words of the website.
func WebsiteMachines(ctx context.Context, configPath string) (address string, list []WebsiteMachine, err error) {
	config, err := LoadConfig(configPath)
	if errors.Is(err, os.ErrNotExist) {
		return "", nil, nil
	}
	if err != nil {
		return "", nil, errors.New("the connection to the website cannot be used; `pi-web remote status` says why")
	}
	website, err := websiteURL(config.URL)
	if err != nil {
		return "", nil, err
	}
	address = website.String()
	ctx, cancel := context.WithTimeout(ctx, websiteTimeout)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, address+"/line/ui/machines", nil)
	if err != nil {
		return address, nil, err
	}
	req.Header.Set("Authorization", "Bearer "+config.Key)
	// A redirect could send the key elsewhere.
	client := &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Do(req)
	if err != nil {
		return address, nil, errors.New("the website did not answer")
	}
	defer res.Body.Close()
	if err := websiteRefusal(res.StatusCode, address); err != nil {
		return address, nil, err
	}
	var answer struct {
		Machines []WebsiteMachine `json:"machines"`
	}
	body, err := io.ReadAll(io.LimitReader(res.Body, maxWebsiteAnswer+1))
	if err != nil || len(body) > maxWebsiteAnswer || json.Unmarshal(body, &answer) != nil || answer.Machines == nil {
		return address, nil, errors.New("the website's answer could not be read")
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

func printable(name string) string {
	name = strings.Map(func(r rune) rune {
		if unicode.IsPrint(r) {
			return r
		}
		return -1
	}, name)
	if runes := []rune(name); len(runes) > maxMachineName {
		name = string(runes[:maxMachineName])
	}
	return name
}
