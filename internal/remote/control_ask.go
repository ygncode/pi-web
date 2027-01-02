package remote

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"
	"slices"
	"time"

	"pi-web/internal/machines"
)

// This computer as the one that asks. What it asks goes to the website by HTTPS, not
// over the line, so its own line can sleep.

// controlTransport waits longer than the website does for the other computer. An answer
// itself may take as long as it needs. Without kept connections nothing is sent twice.
var controlTransport = &http.Transport{
	Proxy:                 http.ProxyFromEnvironment,
	TLSHandshakeTimeout:   10 * time.Second,
	ResponseHeaderTimeout: 16 * time.Minute,
	DisableKeepAlives:     true,
}

// ControlNews tells the computer that asked how its work goes, so that it need not look
// again and again. It never has text of a session.
type ControlNews struct {
	Computer  string // an id. At the one who asked: where it happened. At the target: who asked
	Number    string
	SessionID string
	State     string // finished for a run of its session, or ControlLook without any
}

// ControlLook is news without a session: something may have been missed on that computer.
const ControlLook = "look"

// OtherComputer is another computer of the account. ID is the website's.
type OtherComputer struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// ControlComputers are the other computers of the account: those that this one may use,
// and those that are switched off on the website.
func ControlComputers(ctx context.Context, configPath string) (computers, off []OtherComputer, err error) {
	address, status, body, err := askWebsite(ctx, configPath, "", http.MethodGet, "/line/control", nil)
	if err != nil {
		return nil, nil, err
	}
	var answer struct {
		Computers []OtherComputer `json:"computers"`
		Off       []OtherComputer `json:"off"`
	}
	switch {
	case address == "" || status == http.StatusNotFound:
		return nil, nil, nil
	case status == http.StatusUnauthorized || status == http.StatusGone:
		return nil, nil, errors.New("the website does not accept this computer's key")
	case status != http.StatusOK || json.Unmarshal(body, &answer) != nil:
		return nil, nil, errors.New("the website could not say which computers this one may use; try again later")
	}
	clean := func(list []OtherComputer) []OtherComputer {
		list = slices.DeleteFunc(list, func(each OtherComputer) bool { return !machineIDPattern.MatchString(each.ID) })
		for i := range list {
			list[i].Name = printable(list[i].Name)
		}
		return list
	}
	return clean(answer.Computers), clean(answer.Off), nil
}

// controlProblems are the answers of the website itself, in our words.
var controlProblems = map[string]string{
	"control_unavailable":    "the website does not offer this yet",
	"control_not_allowed":    "this computer may not use that one now; the account is paused, or it was switched off meanwhile",
	"control_off":            "its user switched this off: on the website in Settings → Machines, or with `pi-web remote control off` there",
	"control_too_old":        "pi-web there is too old for this; update it",
	"control_busy":           "too many requests are open there; try again in a moment",
	"control_limit":          "the limit for requests to other computers is reached; try again later",
	"machine_unknown":        "the website knows no such computer",
	"machine_offline":        "that computer is not connected. Nothing was kept for later",
	"machine_busy":           "that computer is busy; try again in a moment",
	"machine_path_forbidden": "this cannot be done on another computer",
	"control_too_large":      "the request is too long",
	"account_paused":         "the live time of the account is used up",
	CodeControlUnconfirmed:   "the answer got lost, so it is not known whether the request arrived",
}

// CodeControlUnconfirmed: the same number asked again tells what happened.
const CodeControlUnconfirmed = "machine_unconfirmed"

// codeControlWebsite: the website, or something in between, refused it with words that we
// do not know.
const codeControlWebsite = "website_refused"

// controlAnswerHeader is on an answer that the other computer gave. Without it, and without
// a code that we know, nobody can tell who answered.
const controlAnswerHeader = "X-Pi-Control-Answer"

// ControlRequest is a request for another computer, by its id. Body may be nil.
type ControlRequest struct {
	Computer string            `json:"to"`
	Method   string            `json:"method"`
	Path     string            `json:"path"`
	Headers  map[string]string `json:"headers,omitempty"`
	Body     io.Reader         `json:"-"`
	// ByUser: the user pressed this on a page of this pi-web. Never from a program's words.
	ByUser bool `json:"byUser,omitempty"`
}

// ControlProblem is why there is no answer of the other computer.
type ControlProblem struct {
	Status int
	Code   string
	Text   string
}

func (p ControlProblem) Error() string { return p.Text }

// Is lets machines.Remote tell a refusal from a machine that is off: it asks the one again,
// and not the other.
func (p ControlProblem) Is(target error) bool {
	if p.Code == "control_too_old" {
		return target == machines.ErrUnsupported
	}
	return target == machines.ErrUnauthorized && p.IsRefused()
}

// IsUnknown: nobody can tell whether the request was carried out.
func (p ControlProblem) IsUnknown() bool { return p.Code == CodeControlUnconfirmed }

// IsRefused: surely not carried out, and it stays so until somebody changes something
// there or on the website. Any other problem was surely not carried out either, but can be
// over in a moment.
func (p ControlProblem) IsRefused() bool {
	switch p.Code {
	case codeControlOff, "control_not_allowed", "control_too_old", "control_unavailable", "machine_unknown", machines.CodePathForbidden:
		return true
	}
	return false
}

// Control sends one request to another computer, once, and returns the answer of the
// pi-web there. Any other end is a ControlProblem.
func Control(ctx context.Context, configPath string, ask ControlRequest) (*http.Response, error) {
	config, err := LoadConfig(configPath)
	if errors.Is(err, os.ErrNotExist) {
		return nil, ControlProblem{http.StatusServiceUnavailable, codeControlWebsite, "this computer is not connected to the website"}
	}
	if err != nil {
		return nil, ControlProblem{http.StatusServiceUnavailable, codeControlWebsite, "the connection to the website cannot be used; `pi-web remote status` says why"}
	}
	website, err := websiteURL(config.URL)
	if err != nil {
		return nil, ControlProblem{http.StatusServiceUnavailable, codeControlWebsite, err.Error()}
	}
	head, err := json.Marshal(ask)
	if err != nil {
		return nil, err
	}
	parts := []io.Reader{bytes.NewReader(append(head, '\n'))}
	if ask.Body != nil {
		parts = append(parts, ask.Body)
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, website.String()+"/line/control", io.MultiReader(parts...))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+config.Key)
	req.Header.Set("Content-Type", "application/octet-stream")
	isRead := ask.Method == http.MethodGet || ask.Method == http.MethodHead
	unconfirmed := ControlProblem{http.StatusGatewayTimeout, CodeControlUnconfirmed, controlProblems[CodeControlUnconfirmed]}
	// A redirect could send the key elsewhere.
	client := &http.Client{Transport: controlTransport, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Do(req)
	if err != nil {
		if isRead {
			return nil, ControlProblem{http.StatusBadGateway, codeControlWebsite, errNoAnswer.Error()}
		}
		return nil, unconfirmed
	}
	if res.Header.Get(controlAnswerHeader) == "1" {
		return res, nil
	}
	defer res.Body.Close()
	var problem struct {
		Code string `json:"code"`
	}
	said, _ := io.ReadAll(io.LimitReader(res.Body, maxWebsiteAnswer))
	_ = json.Unmarshal(said, &problem)
	status := res.StatusCode
	if text := controlProblems[problem.Code]; text != "" && status >= 400 {
		return nil, ControlProblem{status, problem.Code, text}
	}
	switch {
	case !isRead && (status < 400 || status >= 499):
		// Whoever answered, such as a proxy, does not say whether it was done. 499 is the
		// website's for a request that broke off on the way.
		return nil, unconfirmed
	case status == http.StatusNotFound:
		return nil, ControlProblem{status, codeControlWebsite, controlProblems["control_unavailable"]}
	case status == http.StatusUnauthorized || status == http.StatusGone:
		return nil, ControlProblem{status, codeControlWebsite, "the website does not accept this computer's key"}
	}
	return nil, ControlProblem{http.StatusBadGateway, codeControlWebsite, "the website could not answer; try again later"}
}
