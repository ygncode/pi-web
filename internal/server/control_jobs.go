package server

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"

	"pi-web/internal/auth"
	"pi-web/internal/chat"
	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/rpc"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

const (
	maxControlMessage = 64 << 10
	maxControlNumber  = 64
	maxControlEntries = 200
)

// controlCallers is the website's list of who may work here, while there is a line.
type controlCallers struct {
	mu         sync.Mutex
	enrollment string
	allowed    map[string]remote.ControlCaller // by Scope; nil while nobody knows
}

// SetControlCallers gets the list of the line with this enrollment: empty while the user
// has switched it off here, nil once the line is gone. What waits from a computer that
// is not in a list is deleted.
func (s *Server) SetControlCallers(enrollment string, callers []remote.ControlCaller) {
	var allowed map[string]remote.ControlCaller
	if callers != nil {
		allowed = make(map[string]remote.ControlCaller, len(callers))
		for _, caller := range callers {
			allowed[caller.Scope(enrollment)] = caller
		}
	}
	s.controlCallers.mu.Lock()
	s.controlCallers.enrollment, s.controlCallers.allowed = enrollment, allowed
	s.controlCallers.mu.Unlock()
	if allowed == nil {
		return
	}
	if err := s.control.Withdraw(func(caller control.Caller) bool {
		now, ok := allowed[caller.ID]
		return ok && now.Grant == caller.Grant
	}); err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	s.controlJobsChanged()
}

var errMayNotAskNow = errors.New("this computer may not work here at the moment: it is switched off, or the website cannot be asked")

// mayControlNow is asked again before a yes counts: the pair can have ended meanwhile.
func (s *Server) mayControlNow(caller control.Caller) error {
	if !remote.ControlAllowed(remote.ConfigPath(s.agentDir)) {
		return errMayNotAskNow
	}
	s.controlCallers.mu.Lock()
	defer s.controlCallers.mu.Unlock()
	if allowed, ok := s.controlCallers.allowed[caller.ID]; !ok || allowed.Grant != caller.Grant {
		return errMayNotAskNow
	}
	return nil
}

// ── What another computer asks ─────────────────────────────────────────────

type controlAsk struct {
	// Number is chosen by the one who asks: sent twice, it is one job.
	Number  string `json:"number"`
	Session string `json:"session"` // the name of the session there
	// To start one
	Project  string `json:"project"`
	Name     string `json:"name"`
	Model    string `json:"model"`
	Thinking string `json:"thinking"`
	// To write to one
	ID string `json:"id"`

	Message string `json:"message"`
}

func (s *Server) controlAsks(w http.ResponseWriter, r *http.Request, from control.Caller, withoutAsking bool, kind string) {
	var ask controlAsk
	if !decodeJSONBody(w, r, &ask) {
		return
	}
	job, err := newControlJob(ask, from, kind)
	if err != nil {
		writeJSONError(w, http.StatusBadRequest, err.Error())
		return
	}
	if kind == control.KindMessage {
		s.controlMessages.Lock()
		defer s.controlMessages.Unlock()
	}
	job, isNew, err := s.control.Ask(job, withoutAsking)
	switch {
	case errors.Is(err, control.ErrNotYours):
		s.noteControl(from, control.Refused, "")
		writeJSONError(w, http.StatusNotFound, err.Error())
		return
	case errors.Is(err, control.ErrTooManyWaiting), errors.Is(err, control.ErrTooMany), errors.Is(err, control.ErrOtherNumber):
		writeJSONError(w, http.StatusConflict, err.Error())
		return
	case err != nil:
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
		writeJSONError(w, http.StatusInternalServerError, "the request could not be kept; nothing was started")
		return
	}
	if isNew && job.State == control.Agreed {
		job = s.runControlJob(job, false)
	} else if isNew {
		s.noteControl(from, control.Asked, job.SessionID)
		s.controlJobsChanged()
		if !s.disableBackgroundJobs {
			s.startTask(func(context.Context) { s.push.NotifyControlJob(from.Name, kind) })
		}
		// The website tells the user when it sees this status, so only once for each job.
		writeJSON(w, http.StatusAccepted, answerTo(job))
		return
	}
	writeJSON(w, http.StatusOK, answerTo(job))
}

func newControlJob(ask controlAsk, from control.Caller, kind string) (control.Job, error) {
	job := control.Job{
		Caller: from, Number: ask.Number, Kind: kind, FromSession: sessions.PlainLine(ask.Session, maxControlName),
		// Here, so that the user sees on the card exactly what pi gets, by both ways.
		Message: sessions.WithoutRuleLines(strings.TrimSpace(strings.ReplaceAll(ask.Message, "\r\n", "\n"))),
	}
	if ask.Number == "" || len(ask.Number) > maxControlNumber {
		return job, errors.New("number is required, at most 64 characters")
	}
	if job.Message == "" {
		return job, errors.New("message is required")
	}
	if len(job.Message) > maxControlMessage {
		return job, errors.New("the message is too long: at most 64 KiB")
	}
	if hasLongGap(job.Message) {
		return job, errors.New("refused: the message has more than 10 empty lines in a row, and the user could miss what comes after them")
	}
	if hasHiddenText(job.Message) {
		return job, errors.New("refused: the message has characters that cannot be seen or that change the order of the text, and the user has to see what he agrees to")
	}
	if kind == control.KindMessage {
		if ask.ID == "" {
			return job, errors.New("id is required")
		}
		job.SessionID = ask.ID
	} else {
		project, err := controlProject(ask.Project)
		if err != nil {
			return job, err
		}
		job.Project, job.Title, job.Thinking = project, sessions.PlainLine(ask.Name, maxControlName), ask.Thinking
		if ask.Model != "" {
			provider, model, ok := strings.Cut(ask.Model, "/")
			if !ok || provider == "" || model == "" || len(ask.Model) > 200 || hasHiddenText(ask.Model) {
				return job, errors.New("model must be provider/id")
			}
			job.Provider, job.Model = provider, model
		}
		switch ask.Thinking {
		case "", "off", "minimal", "low", "medium", "high", "xhigh", "max":
		default:
			return job, errors.New("thinking is not a level")
		}
	}
	sum := sha256.Sum256(fmt.Appendf(nil, "%q", []string{
		kind, job.SessionID, job.Project, job.Title, job.Provider, job.Model, job.Thinking, job.Message,
	}))
	job.Digest = hex.EncodeToString(sum[:])
	return job, nil
}

// controlProject is the folder as the user will see it and pi will get it.
func controlProject(path string) (string, error) {
	path = strings.TrimSpace(path)
	if rest, ok := strings.CutPrefix(path, "~/"); ok {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", errors.New("project must be an absolute path")
		}
		path = filepath.Join(home, rest)
	}
	if !filepath.IsAbs(path) || len(path) > 1000 || hasHiddenText(path) || strings.ContainsAny(path, "\n\t") {
		return "", errors.New("project must be an absolute path on this computer")
	}
	return filepath.Clean(path), nil
}

const maxEmptyLines = 10

func hasLongGap(text string) bool {
	empty := 0
	for line := range strings.Lines(text) {
		if strings.TrimSpace(line) != "" {
			empty = 0
		} else if empty++; empty > maxEmptyLines {
			return true
		}
	}
	return false
}

// hasHiddenText finds what a page does not show and a model can read: control characters,
// those that change the direction of the text, private and unused ones, blanks that are no
// spaces, and joiners and emoji selectors where no letter or emoji needs them.
func hasHiddenText(text string) bool {
	var before rune // 0 where nothing can be joined
	for i, r := range text {
		switch {
		case r == '\u200c' || r == '\u200d':
			after, _ := utf8.DecodeRuneInString(text[i+utf8.RuneLen(r):])
			if !isJoined(before) || !isJoined(after) {
				return true
			}
			before = 0
		case r == '\ufe0e' || r == '\ufe0f':
			if !unicode.IsSymbol(before) && !unicode.IsDigit(before) && !unicode.IsPunct(before) {
				return true
			}
			before = r
		case r == '\n' || r == '\t' || unicode.Is(unicode.Zs, r):
			before = 0
		case !unicode.IsPrint(r), r == '\u2800', unicode.In(r, unicode.Variation_Selector, unicode.Other_Default_Ignorable_Code_Point):
			return true
		default:
			before = r
		}
	}
	return false
}

// isJoined: emoji, and the letters of scripts that are written with joiners.
func isJoined(r rune) bool {
	return r == '\ufe0e' || r == '\ufe0f' || unicode.Is(unicode.So, r) || unicode.Is(unicode.Sk, r) ||
		(unicode.IsLetter(r) || unicode.IsMark(r)) && !unicode.In(r, unicode.Latin, unicode.Greek, unicode.Cyrillic, unicode.Han)
}

type controlAnswer struct {
	Number    string        `json:"number"`
	State     control.State `json:"state"`
	SessionID string        `json:"sessionId,omitempty"`
	Problem   string        `json:"problem,omitempty"`
}

func answerTo(job control.Job) controlAnswer {
	return controlAnswer{Number: job.Number, State: job.State, SessionID: job.SessionID, Problem: job.Problem}
}

func (s *Server) controlJob(w http.ResponseWriter, r *http.Request, from control.Caller) {
	job, err := s.control.Get(from, r.URL.Query().Get("number"))
	if errors.Is(err, sql.ErrNoRows) {
		writeJSONError(w, http.StatusNotFound, "there is no such request")
		return
	}
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the request could not be read")
		return
	}
	writeJSON(w, 0, answerTo(job))
}

// ownControlSession returns the session of ?id= when from started it. What a computer may
// not see and what does not exist get the same answer.
func (s *Server) ownControlSession(w http.ResponseWriter, r *http.Request, from control.Caller, does control.Kind) (id string, ok bool) {
	id = r.URL.Query().Get("id")
	started, err := s.control.Started(from, id)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the session could not be looked up")
		return "", false
	}
	if !started {
		s.noteControl(from, control.Refused, "")
		writeJSONError(w, http.StatusNotFound, control.ErrNotYours.Error())
		return "", false
	}
	if !s.noteControl(from, does, id) {
		writeJSONError(w, http.StatusInternalServerError, "refused: it could not be written to the log of this computer")
		return "", false
	}
	return id, true
}

func (s *Server) controlReads(w http.ResponseWriter, r *http.Request, from control.Caller) {
	id, ok := s.ownControlSession(w, r, from, control.Looked)
	if !ok {
		return
	}
	resolved, err := s.cache.Resolve(s.sessionsDir, id)
	if resolveOrWriteError(w, err) {
		return
	}
	entries := resolved.Session.Entries
	answer := map[string]any{"id": id}
	if number := r.URL.Query().Get("number"); number != "" {
		job, err := s.control.Get(from, number)
		if err != nil || job.SessionID != id {
			writeJSONError(w, http.StatusNotFound, "there is no such request")
			return
		}
		entries, answer["arrived"] = sessions.AfterComputerMark(entries, controlMarkID(job))
	}
	last, err := strconv.Atoi(r.URL.Query().Get("last"))
	if err != nil || last < 0 || last > maxControlEntries {
		last = maxControlEntries
	}
	state := workers.WorkerStateIdle
	if s.computeRunningStatus(id) {
		state = workers.WorkerStateRunning
	}
	start := max(0, len(entries)-last)
	answer["state"], answer["from"], answer["total"], answer["entries"] = state, start, len(entries), append([]map[string]any{}, entries[start:]...)
	writeJSON(w, 0, answer)
}

func (s *Server) controlStops(w http.ResponseWriter, r *http.Request, from control.Caller) {
	id, ok := s.ownControlSession(w, r, from, control.Stopped)
	if !ok {
		return
	}
	// Only the id: the page's own parameters are not for another computer.
	stop := r.Clone(r.Context())
	stop.URL = &url.URL{Path: "/api/chat/cancel", RawQuery: url.Values{"id": {id}}.Encode()}
	s.cancelChat(w, stop, func(*http.Request) bool { return false })
}

// ── What the user answers ──────────────────────────────────────────────────

type controlJobView struct {
	ID          string    `json:"id"`
	Computer    string    `json:"computer"`
	FromSession string    `json:"fromSession,omitempty"`
	Kind        string    `json:"kind"`
	SessionID   string    `json:"sessionId,omitempty"`
	SessionName string    `json:"sessionName,omitempty"`
	Project     string    `json:"project,omitempty"`
	NewFolder   bool      `json:"newFolder,omitempty"`
	Name        string    `json:"name,omitempty"`
	Model       string    `json:"model,omitempty"`
	Thinking    string    `json:"thinking,omitempty"`
	Message     string    `json:"message"`
	CreatedAt   time.Time `json:"createdAt"`
}

// fromBrowser is for what only the user may do: a page of this pi-web, or of the website.
// Requests of other computers never get here, see ServeControl. A program of the user on
// this computer can pretend to be a page; it can run commands here anyway.
func (s *Server) fromBrowser(r *http.Request) bool {
	return r.Header.Get(machines.HubHeader) == "" && (auth.FromRemoteLine(r.Context()) || s.auth.FromOwnPage(r))
}

func (s *Server) handleControlJobs(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		s.listControlJobs(w)
	case http.MethodPost:
		s.answerControlJob(w, r)
	default:
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

// controlJobsToShow are those that the user can answer now.
func (s *Server) controlJobsToShow() ([]control.Job, error) {
	waiting, err := s.control.WaitingJobs()
	return slices.DeleteFunc(waiting, func(job control.Job) bool { return s.mayControlNow(job.Caller) != nil }), err
}

// controlJobsEvent tells the pages how many wait, so that none asks without a reason.
// It has no name and no text.
func (s *Server) controlJobsEvent() string {
	jobs, err := s.controlJobsToShow()
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
		return ""
	}
	msg, _ := formatSSEJSONEvent("control-jobs", map[string]int{"count": len(jobs)})
	return msg
}

func (s *Server) controlJobsChanged() {
	if msg := s.controlJobsEvent(); msg != "" {
		s.broadcast(globalSessID, msg)
	}
}

// writeControlJobs is for a page that has just connected, or missed something. Nothing
// is sent where the user has not switched it on.
func (s *Server) writeControlJobs(w http.ResponseWriter) {
	if !remote.ControlAllowed(remote.ConfigPath(s.agentDir)) {
		return
	}
	if msg := s.controlJobsEvent(); msg != "" {
		fmt.Fprint(w, msg+"\n\n")
	}
}

func (s *Server) listControlJobs(w http.ResponseWriter) {
	waiting, err := s.controlJobsToShow()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "the requests could not be read")
		return
	}
	list := make([]controlJobView, 0, len(waiting))
	for _, job := range waiting {
		view := controlJobView{
			ID: job.ID, Computer: job.Caller.Name, FromSession: job.FromSession, Kind: job.Kind, SessionID: job.SessionID,
			Project: job.Project, Name: job.Title, Thinking: job.Thinking, Message: job.Message, CreatedAt: job.CreatedAt,
		}
		if job.Provider != "" {
			view.Model = job.Provider + "/" + job.Model
		}
		if job.Kind == control.KindMessage {
			if resolved, err := s.resolveSummary(job.SessionID); err == nil {
				view.SessionName, view.Project = sessions.PlainLine(resolved.Session.Name, maxControlName), resolved.Session.Project
			}
		} else if _, err := os.Stat(job.Project); errors.Is(err, os.ErrNotExist) {
			view.NewFolder = true
		}
		list = append(list, view)
	}
	writeJSON(w, 0, map[string]any{"jobs": list})
}

func (s *Server) answerControlJob(w http.ResponseWriter, r *http.Request) {
	if !s.fromBrowser(r) {
		writeJSONError(w, http.StatusForbidden, "only the user can answer this, in the browser")
		return
	}
	var body struct {
		ID  string `json:"id"`
		Yes *bool  `json:"yes"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.ID == "" || body.Yes == nil {
		writeJSONError(w, http.StatusBadRequest, "id and yes are required")
		return
	}
	s.controlMessages.Lock()
	defer s.controlMessages.Unlock()
	job, err := s.control.Answer(body.ID, *body.Yes, func(job control.Job) error { return s.mayControlNow(job.Caller) })
	switch {
	case errors.Is(err, control.ErrNotWaiting), errors.Is(err, errMayNotAskNow):
		writeJSONError(w, http.StatusConflict, err.Error())
		return
	case err != nil:
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
		writeJSONError(w, http.StatusInternalServerError, "the answer could not be saved")
		return
	}
	if *body.Yes {
		job = s.runControlJob(job, true)
	} else {
		s.noteControl(job.Caller, control.Declined, job.SessionID)
	}
	s.controlJobsChanged()
	s.tellController(job)
	writeJSON(w, 0, answerTo(job))
}

// ── Running it ─────────────────────────────────────────────────────────────

// controlMarkID finds the message of a job in its session again, also when the same text
// was sent more than once.
func controlMarkID(job control.Job) string { return job.ID[:min(len(job.ID), 10)] }

// controlMark says who wrote a message. This computer writes it, so the name of the
// computer is certain; the session's is only what was said there. It also keeps the
// message from being a command.
func controlMark(job control.Job) string {
	plain := func(name string) string {
		return strings.TrimSpace(strings.Map(func(r rune) rune {
			if strings.ContainsRune(`"[]`, r) {
				return -1
			}
			return r
		}, sessions.PlainLine(name, maxControlName)))
	}
	mark := `[Sent from the computer "` + plain(job.Caller.Name) + `"`
	if from := plain(job.FromSession); from != "" {
		mark += `, by the session "` + from + `"`
	}
	return mark + " (" + controlMarkID(job) + ")]\n\n"
}

// stopControl is for a session that the user stops: the computer that started it has to
// ask again, and what it wrote and pi has not got yet is refused. Before the run ends,
// or the queue would send it.
func (s *Server) stopControl(sessionID string) {
	if s.control == nil || s.chatQueue == nil {
		return // a Server of a test, without a database
	}
	s.controlMessages.Lock()
	defer s.controlMessages.Unlock()
	if err := s.control.EndYes(sessionID); err != nil {
		fmt.Fprintf(os.Stderr, "control: %v\n", err)
	}
	stopped, err := s.control.StopQueued(sessionID, func(position int64) (bool, error) {
		_, taken, err := s.chatQueue.Take(sessionID, position)
		return taken, err
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "control: messages to the stopped %s: %v\n", sessionID, err)
	}
	for _, job := range stopped {
		s.noteControl(job.Caller, control.Declined, sessionID)
		s.tellController(job)
	}
	if len(stopped) > 0 {
		s.notifyQueueChanged(sessionID)
	}
}

// runControlJob gives an agreed job to pi, once. isYes: the user himself agreed to this one.
func (s *Server) runControlJob(job control.Job, isYes bool) control.Job {
	fail := func(err error, problem string) control.Job {
		fmt.Fprintf(os.Stderr, "control: %s: %v\n", problem, err)
		if err := s.control.Fail(job.ID, problem); err != nil {
			fmt.Fprintf(os.Stderr, "control: %v\n", err)
		}
		job.State, job.Problem = control.Failed, problem
		return job
	}
	message := controlMark(job) + job.Message
	if job.Kind == control.KindMessage {
		if !s.noteControl(job.Caller, control.Messaged, job.SessionID) {
			return fail(errors.New("no log"), "it could not be written to the log")
		}
		if _, err := s.resolveSummary(job.SessionID); err != nil {
			return fail(err, "the session is archived or deleted")
		}
		if err := s.control.Began(job, job.SessionID, isYes); err != nil {
			return fail(err, "it could not be saved")
		}
		// The queue sends it at once, or after the present run.
		item, err := s.chatQueue.Add(job.SessionID, message, message, nil, "")
		if err != nil {
			return fail(err, "the message could not be saved")
		}
		if err := s.control.Queued(job.ID, item.Position); err != nil {
			_ = s.chatQueue.Remove(job.SessionID, item.Position) // Stop could not find it
			return fail(err, "it could not be saved")
		}
		s.notifyQueueChanged(job.SessionID)
		job.State = control.Done
		return job
	}
	if s.chatSender == nil {
		return fail(errors.New("no pi"), "chat is not available")
	}
	id, err := sessions.CreateSessionFile(s.sessionsDir, job.Project)
	if err != nil {
		return fail(err, "the session could not be created in that folder")
	}
	// Through the cache, which the running status takes the project from.
	resolved, err := s.cache.Resolve(s.sessionsDir, id)
	if err != nil {
		return fail(err, "the session could not be created")
	}
	if !s.noteControl(job.Caller, control.Began, id) {
		return fail(errors.New("no log"), "it could not be written to the log")
	}
	if err := s.control.Began(job, id, isYes); err != nil {
		return fail(err, "it could not be saved")
	}
	job.SessionID, job.State = id, control.Done
	if job.Title != "" {
		if err := sessions.RenameSession(resolved.Path, job.Title, s.now); err != nil {
			fmt.Fprintf(os.Stderr, "control: name of %s: %v\n", id, err)
		}
	}
	start, err := s.chatSender.StartRun(id, resolved.Path, workers.NewRun{
		ModelProvider: job.Provider, ModelID: job.Model, ThinkingLevel: job.Thinking,
		Request: chat.Request{Message: message},
		Failed: func(err error) {
			_ = s.control.Fail(job.ID, "pi could not start: "+workers.ForBrowser(err))
			failed := job
			failed.State = control.Failed
			s.tellController(failed)
		},
	})
	if err != nil {
		return fail(err, "pi could not start")
	}
	s.recomputeAndBroadcastStatus(id)
	if !s.startTask(func(ctx context.Context) {
		if err := start(ctx); err != nil {
			fmt.Fprintf(os.Stderr, "control: start of %s: %v\n", id, err)
			// pi reports the end of a run only if it started one.
			s.BroadcastRunEvent(id, rpc.RunEvent{State: rpc.RunStateIdle})
		}
	}) {
		cancelled, cancel := context.WithCancel(context.Background())
		cancel()
		_ = start(cancelled)
		return fail(context.Canceled, "pi-web is ending")
	}
	return job
}
