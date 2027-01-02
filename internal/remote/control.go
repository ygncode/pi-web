package remote

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"pi-web/internal/fileinuse"
	"pi-web/internal/machines"
)

// Other computers of the account may use this one through the website, when its user
// switched that on here and allowed that computer on the website. Their requests are
// frames of their own ("control"), which a pi-web from before this ignores: as a "req"
// with one more field it would have run them as the user's own.

// controlVersion is the form of these requests, in hello.
const controlVersion = 1

// How many of them may be open at once: of one computer, and of all. The second is well
// below maxStreams, so that the user's own pages keep working.
const (
	maxControlRequests    = 8
	maxAllControlRequests = 32
)

// Codes of a refused request, for the computer that asked.
const (
	codeControlOff     = "control_off"
	codeControlRefused = "control_not_allowed"
	codeControlBusy    = "control_busy"
)

// ControlCaller is a computer that may use this one. ID is the website's.
type ControlCaller struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	// WithoutAsking: the user wants no question for each job of this computer.
	WithoutAsking bool `json:"withoutAsking,omitempty"`
	// Grant is another one each time the user allows the computer, or switches this on
	// here. What he agreed to before does not count for a new one.
	Grant string `json:"grant,omitempty"`
}

// Scope is ID together with the connection of this computer, see Config.Enrollment.
func (c ControlCaller) Scope(enrollment string) string { return enrollment + " " + c.ID }

// controlOnPath is a file that exists while the user lets other computers use this one.
// It names the connection it is for: after connecting anew it is off again. Its second
// line is new each time.
func controlOnPath(configPath string) string {
	return filepath.Join(filepath.Dir(configPath), "remote-control-on")
}

// ControlAllowed is false unless the user switched it on for the present connection.
func ControlAllowed(configPath string) bool {
	_, on := controlSwitch(configPath)
	return on
}

func controlSwitch(configPath string) (revision string, on bool) {
	config, err := LoadConfig(configPath)
	if err != nil {
		return "", false
	}
	allowed, err := os.ReadFile(controlOnPath(configPath))
	if err != nil {
		return "", false
	}
	enrollment, revision, _ := strings.Cut(strings.TrimSpace(string(allowed)), "\n")
	return revision, enrollment == config.Enrollment() && revision != ""
}

func forbidControl(configPath string) error {
	if err := fileinuse.Retry(func() error { return os.Remove(controlOnPath(configPath)) }); err != nil && !errors.Is(err, os.ErrNotExist) {
		return err
	}
	return nil
}

var errNoControlYet = errors.New("the website does not offer this yet. Nothing was changed")

// allowControl asks the website first: it offers this only with two-step sign-in, and
// what it does not offer cannot be switched on.
func allowControl(ctx context.Context, configPath string) error {
	config, err := LoadConfig(configPath)
	if err != nil {
		return err
	}
	_, status, body, err := askWebsite(ctx, configPath, config.Enrollment(), http.MethodGet, "/line/control", nil)
	if err != nil {
		return err
	}
	var answer struct {
		Available bool `json:"available"`
	}
	switch {
	case status == http.StatusUnauthorized || status == http.StatusGone:
		return errors.New("the website does not accept this computer's key")
	case status == http.StatusNotFound:
		return errNoControlYet
	case status != http.StatusOK || json.Unmarshal(body, &answer) != nil:
		return errors.New("the website could not answer; try again later")
	case !answer.Available:
		return errNoControlYet
	}
	return replacePrivateFile(controlOnPath(configPath), []byte(config.Enrollment()+"\n"+rand.Text()+"\n"))
}

// setCallers takes the website's list of who may use this computer, and ends what the
// others have open. Nobody may until there is a list.
func (l *line) setCallers(callers []ControlCaller) {
	allowed := make(map[string]ControlCaller, len(callers))
	for _, caller := range callers {
		if machineIDPattern.MatchString(caller.ID) {
			caller.Name = printable(caller.Name)
			if len(caller.Grant) > maxOwner {
				continue
			}
			allowed[caller.ID] = caller
		}
	}
	l.mu.Lock()
	l.callers = allowed
	l.mu.Unlock()
	l.endControl(func(caller ControlCaller) bool { _, ok := allowed[caller.ID]; return !ok }, codeControlRefused)
	l.tellCallers()
}

// tellCallers tells the machine who may ask now.
func (l *line) tellCallers() {
	l.controlMu.Lock()
	defer l.controlMu.Unlock()
	if l.controlEnded {
		return
	}
	revision, on := l.controlSwitch()
	l.mu.Lock()
	isKnown, list := l.callers != nil, []ControlCaller{}
	if on {
		for _, caller := range l.callers {
			caller.Grant += "/" + revision
			list = append(list, caller)
		}
	}
	l.mu.Unlock()
	if isKnown || !on {
		l.machine.SetControlCallers(l.enrollment, list)
	}
}

func (l *line) endControl(ends func(ControlCaller) bool, code string) {
	l.mu.Lock()
	var ended []*stream
	for _, s := range l.streams {
		if s.caller != nil && ends(*s.caller) {
			ended = append(ended, s)
		}
	}
	l.mu.Unlock()
	for _, s := range ended {
		l.failStream(s, code)
	}
}

// queueState sends all of it: the website takes a field that is left out for false.
func (l *line) queueState(piReady, terminalOn, controlOn bool) {
	l.queue(frame{T: "state", PiReady: boolPtr(piReady), Terminal: boolPtr(terminalOn), ControlOn: boolPtr(controlOn)})
}

// followControl tells the website when the user switches it here.
func (l *line) followControl(revision string, on bool) {
	ticker := time.NewTicker(configCheck)
	defer ticker.Stop()
	for {
		select {
		case <-l.ctx.Done():
			return
		case <-ticker.C:
		}
		nowRevision, now := l.controlSwitch()
		if !now || nowRevision != revision {
			l.endControl(func(ControlCaller) bool { return true }, codeControlOff)
		}
		if now != on || nowRevision != revision {
			revision, on = nowRevision, now
			l.tellCallers()
			l.queueState(l.machine.MachineInfo(l.ctx).PiReady, l.terminal && l.machine.TerminalsOn(), on)
		}
	}
}

func (l *line) followControlNews() {
	l.machine.FollowControlNews(l.ctx, l.enrollment, func(news ControlNews) {
		if _, refused := l.mayControl(news.Computer); refused == "" {
			l.queue(frame{T: "control-news", To: news.Computer, Number: news.Number, Session: news.SessionID, State: news.State})
		}
	})
}

// mayControl is asked when a request arrives and again right before it runs.
func (l *line) mayControl(id string) (caller ControlCaller, refused string) {
	revision, on := l.controlSwitch()
	if !on {
		return caller, codeControlOff
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	caller, ok := l.callers[id]
	if !ok {
		return caller, codeControlRefused
	}
	caller.Grant += "/" + revision
	return caller, ""
}

func (l *line) startControl(f frame) error {
	s, err := l.newStream(f)
	if err != nil {
		return err
	}
	caller, refused := l.mayControl(f.From)
	l.mu.Lock()
	open, own := 0, 0
	for _, other := range l.streams {
		if other.caller != nil {
			open++
			if other.caller.ID == f.From {
				own++
			}
		}
	}
	if refused == "" && (own >= maxControlRequests || open >= maxAllControlRequests) {
		refused = codeControlBusy
	}
	path, query, _ := strings.Cut(f.Path, "?")
	if refused == "" && (!strings.HasPrefix(path, "/") || strings.HasPrefix(path, "//")) {
		refused = machines.CodePathForbidden
	}
	if refused == "" {
		s.caller = &caller
	}
	l.mu.Unlock()
	if refused != "" {
		l.failStream(s, refused)
		return nil
	}
	go func() {
		defer s.cancel()
		s.serve(strings.ToUpper(f.Method), path, query, http.Header{}, "")
	}()
	return nil
}
