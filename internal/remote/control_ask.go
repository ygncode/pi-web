package remote

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"time"
)

// This computer as the one that asks. What it asks goes to the website by HTTPS, not
// over the line, so its own line can sleep.

const (
	controlTimeout   = 60 * time.Second
	maxControlAnswer = 16 << 20
)

// ControlNews tells the computer that asked how its work goes, so that it need not look
// again and again. It never has text of a session.
type ControlNews struct {
	Computer  string // at the one who asked: where it happened. At the target: who asked
	Number    string
	SessionID string
	State     string // started, refused, failed, or finished for a run of its session
}

// ControlAnswer is what another computer, or the website in its place, answered.
type ControlAnswer struct {
	Status int
	Body   json.RawMessage
}

// ControlComputers are the names of the computers that this one may ask.
func ControlComputers(ctx context.Context, configPath string) ([]string, error) {
	address, status, body, err := askWebsite(ctx, configPath, "", http.MethodGet, "/line/control", nil)
	if err != nil {
		return nil, err
	}
	var answer struct {
		Available bool     `json:"available"`
		Computers []string `json:"computers"`
	}
	switch {
	case address == "" || status == http.StatusNotFound:
		return nil, nil
	case status == http.StatusUnauthorized || status == http.StatusGone:
		return nil, errors.New("the website does not accept this computer's key")
	case status != http.StatusOK || json.Unmarshal(body, &answer) != nil:
		return nil, errors.New("the website could not say which computers this one may ask; try again later")
	}
	for i := range answer.Computers {
		answer.Computers[i] = printable(answer.Computers[i])
	}
	return answer.Computers, nil
}

// controlProblems are the answers of the website itself, in our words.
var controlProblems = map[string]string{
	"control_unavailable":    "the website does not offer this yet",
	"control_not_allowed":    "this computer may not work there. The user can allow it on the website: Settings → Machines",
	"control_off":            "the user of that computer has not switched this on: `pi-web remote control on` there",
	"control_too_old":        "pi-web there is too old for this; update it",
	"control_busy":           "too many requests are open there; try again in a moment",
	"control_limit":          "the limit for requests to other computers is reached; try again later",
	"machine_unknown":        "the website knows no such computer",
	"machine_ambiguous":      "several computers on the website have that name; rename one of them there",
	"machine_offline":        "that computer is not connected. Nothing was kept for later",
	"machine_busy":           "that computer is busy; try again in a moment",
	"machine_path_forbidden": "another computer may not do that there",
	"control_too_large":      "the request is too long: at most 64 KiB of text",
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

// Control sends one request to another computer. It is never sent twice from here. An
// answer without a code is always the other pi-web's.
func Control(ctx context.Context, configPath, computer, method, path string, body json.RawMessage) (ControlAnswer, error) {
	address, status, header, answer, err := askWebsiteFor(ctx, configPath, "", http.MethodPost, "/line/control", struct {
		To     string          `json:"to"`
		Method string          `json:"method"`
		Path   string          `json:"path"`
		Body   json.RawMessage `json:"body,omitempty"`
	}{computer, method, path, body}, controlTimeout, maxControlAnswer)
	if address == "" && err == nil {
		return ControlAnswer{}, errors.New("this computer is not connected to the website")
	}
	if errors.Is(err, errNoAnswer) || errors.Is(err, errUnreadable) {
		status, answer = http.StatusGatewayTimeout, json.RawMessage(`{"code":"`+CodeControlUnconfirmed+`"}`)
	} else if err != nil {
		return ControlAnswer{}, err
	}
	isOfComputer := header.Get(controlAnswerHeader) == "1"
	if isOfComputer && status >= 200 && status < 300 && json.Valid(answer) {
		return ControlAnswer{Status: status, Body: answer}, nil
	}
	var problem struct {
		Error string `json:"error"`
		Code  string `json:"code"`
	}
	_ = json.Unmarshal(answer, &problem)
	said := struct {
		Error string `json:"error"`
		Code  string `json:"code,omitempty"`
	}{controlProblems[problem.Code], problem.Code}
	switch {
	case said.Error != "":
	case isOfComputer && status >= 400 && problem.Error != "":
		said.Code, said.Error = "", printableUpTo(problem.Error, 500)
	case method != http.MethodGet && (status < 400 || status >= 500):
		// Whoever answered, such as a proxy, does not say whether it was done.
		said.Code, said.Error = CodeControlUnconfirmed, controlProblems[CodeControlUnconfirmed]
	case status == http.StatusNotFound:
		said.Code, said.Error = codeControlWebsite, controlProblems["control_unavailable"]
	case status == http.StatusUnauthorized || status == http.StatusGone:
		said.Code, said.Error = codeControlWebsite, "the website does not accept this computer's key"
	default:
		said.Code, said.Error = codeControlWebsite, "the website could not answer; try again later"
	}
	if status < 400 {
		status = http.StatusBadGateway
	}
	encoded, _ := json.Marshal(said)
	return ControlAnswer{Status: status, Body: encoded}, nil
}
