package remote

import (
	"context"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"time"

	"pi-web/internal/fileinuse"
	"pi-web/internal/machines"
)

// The other computers of the account may use this one through the website, unless its user
// switched that off here or there. Their requests are frames of their own ("control"),
// which a pi-web from before this ignores: as a "req" with one more field it would have
// run them as the user's own. See docs/architecture/machine-control.md.

// controlVersion is the form of these requests, in hello. 1 asked for each piece of work.
const controlVersion = 2

// How many of them may be open at once: of one computer, and of all. The second is well
// below maxStreams, so that the user's own pages keep working.
const (
	maxControlRequests    = 8
	maxAllControlRequests = 32
)

// Codes of a refused request, for the computer that asked.
const (
	codeControlOff  = "control_off"
	codeControlBusy = "control_busy"
)

// ControlCaller is a computer that uses this one. ID is the website's.
type ControlCaller struct {
	ID   string
	Name string
	// ByUser: that computer says that its user pressed this on a page. Only for an order
	// to a swarm.
	ByUser bool
}

// Scope is ID together with the connection of this computer, see Config.Enrollment.
func (c ControlCaller) Scope(enrollment string) string { return enrollment + " " + c.ID }

// controlOffPath is a file that exists while the user lets no other computer use this
// one. Like the one for the terminal it is not part of remote.json: it stays off when this
// computer is connected again.
func controlOffPath(configPath string) string {
	return filepath.Join(filepath.Dir(configPath), "remote-control-off")
}

// ControlAllowed is true unless the user switched it off, or that cannot be told.
func ControlAllowed(configPath string) bool {
	_, err := os.Lstat(controlOffPath(configPath))
	return errors.Is(err, os.ErrNotExist)
}

func allowControl(configPath string, allowed bool) error {
	path := controlOffPath(configPath)
	if !allowed {
		return replacePrivateFile(path, []byte("No other computer may use this one. To allow it: pi-web remote control on\n"))
	}
	if err := fileinuse.Retry(func() error { return os.Remove(path) }); err != nil && !errors.Is(err, os.ErrNotExist) {
		return err
	}
	return nil
}

func (l *line) endControl(code string) {
	l.mu.Lock()
	var ended []*stream
	for _, s := range l.streams {
		if s.caller != nil {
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

// followControl ends what is open when the user switches it off here, and tells the website.
// While it is on, it also passes on the news. Each time that begins, the machine tells
// those who may have missed something.
func (l *line) followControl(on bool) {
	stopNews := func() {}
	defer func() { stopNews() }()
	startNews := func() {
		ctx, cancel := context.WithCancel(l.ctx)
		stopNews = cancel
		l.workers.Go(func() { l.followControlNews(ctx) })
	}
	if on {
		startNews()
	}
	ticker := time.NewTicker(configCheck)
	defer ticker.Stop()
	for {
		select {
		case <-l.ctx.Done():
			return
		case <-ticker.C:
		}
		now := l.controlAllowed()
		if !now {
			l.endControl(codeControlOff)
		}
		if now != on {
			on = now
			l.queueState(l.machine.MachineInfo(l.ctx).PiReady, l.terminal && l.machine.TerminalsOn(), on)
			stopNews()
			if on { // after the state, or the website would still refuse who looks
				startNews()
			}
		}
	}
}

func (l *line) followControlNews(ctx context.Context) {
	l.machine.FollowControlNews(ctx, l.enrollment, func(news ControlNews) {
		if l.controlAllowed() {
			l.queue(frame{T: "control-news", To: news.Computer, Number: news.Number, Session: news.SessionID, State: news.State})
		}
	})
}

// startControl runs a request of another computer. Whether it may use this one is the
// website's word and the switch here; what it can ask is what a hub can.
func (l *line) startControl(f frame) error {
	s, err := l.newStream(f)
	if err != nil {
		return err
	}
	path, query, _ := strings.Cut(f.Path, "?")
	method := strings.ToUpper(f.Method)
	refused := ""
	switch {
	case !l.controlAllowed():
		refused = codeControlOff
	case !machineIDPattern.MatchString(f.From), !machines.OtherComputerMaySend(path, method):
		refused = machines.CodePathForbidden
	}
	// A computer that was added since the list came.
	if refused == "" && l.callers != nil && !slices.Contains(l.callers, f.From) {
		l.callers = append(slices.Clone(l.callers), f.From)
		l.machine.SetControlCallers(l.enrollment, l.callers)
	}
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
	if refused == "" {
		s.caller = &ControlCaller{ID: f.From, Name: printable(f.FromName), ByUser: f.ByUser && path == machines.PausePath}
	}
	l.mu.Unlock()
	if refused != "" {
		l.failStream(s, refused)
		if refused != codeControlBusy && machineIDPattern.MatchString(f.From) {
			l.workers.Go(func() {
				l.machine.NoteControlRefused(l.enrollment, ControlCaller{ID: f.From, Name: printable(f.FromName)})
			})
		}
		return nil
	}
	header := http.Header{}
	for name, value := range f.Headers {
		header.Set(name, value)
	}
	header = machines.PickRequestHeaders(path, method, header)
	go func() {
		defer s.cancel()
		s.serve(method, path, query, header, "")
	}()
	return nil
}
