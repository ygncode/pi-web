package server

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"slices"
	"sync"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/updater"
)

// /api/self-update lets the piremotecontrol website start an update of this pi-web.
// The website says only that, and which running sessions and terminals its user
// agreed to stop. This pi-web finds, checks and installs the release by itself. See
// docs/architecture/remote-control.md, "Updates".

// Why the website can start no update here.
const (
	refusedDevBuild    = "dev_build"
	refusedNoUpdate    = "up_to_date"
	refusedDidNotStart = "did_not_start" // this release was tried and went back
	refusedTooOften    = "too_often"
	refusedBusy        = "busy" // another update runs, or pi-web restarts
	refusedUnsupported = "unsupported"
	refusedEnded       = "ended"     // the line or the wait that asked is gone
	refusedNotSaved    = "not_saved" // its record could not be written, so nothing began
)

// resultNotIdle: something ran the whole time, so the update never began.
const resultNotIdle = "not_idle"

const (
	websiteStartsPerHour  = 3
	websiteCheckInterval  = 10 * time.Minute
	websiteCheckTimeout   = 8 * time.Second
	websiteIdleWaitLimit  = 24 * time.Hour
	maxSelfUpdateRequest  = 64 << 10
	whenNow, whenFinished = "now", "idle"
)

// websiteUpdates is what the website asked for. The update itself is a run of
// machineUpdate, as one from Settings.
type websiteUpdates struct {
	mu     sync.Mutex
	wait   *websiteWait
	starts []time.Time
	// unused is a wait that ended without an update, until the next request.
	unused *selfUpdateJob

	checkMu   sync.Mutex
	checkedAt time.Time

	// How often it looks whether something runs, and for how long nothing has to: the
	// next waiting message starts a moment after a response.
	poll, settle time.Duration
}

type websiteWait struct {
	cancel context.CancelFunc
	since  time.Time
}

// selfUpdateStatus is all that the website gets. The stored run is never passed on:
// it can name other machines and has the output of npm.
type selfUpdateStatus struct {
	Version   string `json:"version"`
	Latest    string `json:"latest"`
	HasUpdate bool   `json:"hasUpdate"`
	// Refused is why no update can be started now, or empty.
	Refused         string              `json:"refused,omitempty"`
	RunningSessions []selfUpdateSession `json:"runningSessions"`
	// OpenTerminals are hashes: the website must not learn the id of a terminal that
	// was not started through it.
	OpenTerminals []string `json:"openTerminals"`
	// BackgroundJobs is only their number. Left out when none is known.
	BackgroundJobs int            `json:"backgroundJobs,omitempty"`
	Job            *selfUpdateJob `json:"job,omitempty"`
}

type selfUpdateSession struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

type selfUpdateJob struct {
	State      string    `json:"state"` // waiting, checking, installing, restarting or done
	Result     string    `json:"result,omitempty"`
	From       string    `json:"from,omitempty"`
	To         string    `json:"to,omitempty"`
	Version    string    `json:"version,omitempty"`
	StartedAt  time.Time `json:"startedAt"`
	FinishedAt time.Time `json:"finishedAt,omitzero"`
}

func (s *Server) handleSelfUpdate(w http.ResponseWriter, r *http.Request) {
	_, isOther := auth.FromOtherComputer(r.Context())
	if !isOther && !auth.FromRemoteLine(r.Context()) {
		writeJSONError(w, http.StatusForbidden, "this is only for the website that this computer is connected to")
		return
	}
	// Another computer of the account, such as `pi-web-ctl server update --machine`: only
	// what the website's button does at once, with the same checks. internal/remote
	// refuses DELETE, and no wait is left that it would have to end.
	if isOther && r.Method == http.MethodDelete {
		writeJSONError(w, http.StatusForbidden, "another computer may not do that here")
		return
	}
	if r.URL.RawQuery != "" {
		writeJSONError(w, http.StatusBadRequest, "this request takes no parameters")
		return
	}
	switch r.Method {
	case http.MethodGet:
		s.lookForReleaseNowAndThen(r.Context())
		writeJSON(w, 0, s.selfUpdateStatus())
	case http.MethodPost:
		s.startSelfUpdate(w, r)
	case http.MethodDelete:
		s.EndWebsiteUpdateWait()
		writeJSON(w, 0, s.selfUpdateStatus())
	default:
		w.Header().Set("Allow", "GET, POST, DELETE")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (s *Server) selfUpdateStatus() selfUpdateStatus {
	info := s.updater.Info()
	process, _ := thisPiWeb{s}.Process(context.Background())
	status := selfUpdateStatus{
		Version: info.Current, Latest: info.Latest, HasUpdate: info.HasUpdate,
		Refused:         s.websiteUpdateRefused(info),
		RunningSessions: []selfUpdateSession{}, OpenTerminals: []string{},
		BackgroundJobs: process.BackgroundJobs,
		Job:            s.websiteJob(),
	}
	for _, id := range process.RunningSessions {
		session := selfUpdateSession{ID: id}
		if found, err := s.cache.Summary(s.sessionsDir, id); err == nil {
			session.Name = found.Name
		}
		status.RunningSessions = append(status.RunningSessions, session)
	}
	for _, id := range process.Terminals {
		status.OpenTerminals = append(status.OpenTerminals, terminalHash(id))
	}
	return status
}

func terminalHash(id string) string {
	sum := sha256.Sum256([]byte("pi-web self-update terminal " + id))
	return hex.EncodeToString(sum[:16])
}

// websiteUpdateRefused is the only place that decides whether the website may start
// an update.
func (s *Server) websiteUpdateRefused(info updater.Info) string {
	if info.IsDev {
		return refusedDevBuild
	}
	if s.installWatched == nil || s.watchedUpdateProblem == nil {
		return refusedUnsupported
	}
	if problem := s.watchedUpdateProblem(); problem != "" {
		return problem
	}
	if !info.HasUpdate {
		return refusedNoUpdate
	}
	if s.wasRefusedSince(info.Latest, time.Time{}) {
		return refusedDidNotStart
	}
	if s.machineUpdate.busy() {
		return refusedBusy
	}
	if !s.websiteUpdates.mayStart(s.now()) {
		return refusedTooOften
	}
	return ""
}

// websiteJob is what became of the website's last request. An update that somebody
// started here is not its business.
func (s *Server) websiteJob() *selfUpdateJob {
	run := s.machineUpdate.snapshot()
	var job *selfUpdateJob
	if run != nil && run.Website && len(run.Machines) == 1 {
		status := run.Machines[0]
		job = &selfUpdateJob{
			State: status.State, Result: status.Result, From: status.From, To: status.To, Version: status.Version,
			StartedAt: run.StartedAt, FinishedAt: run.FinishedAt,
		}
		if job.State == updateWaiting {
			job.State = updateChecking
		}
		if run.FinishedAt.IsZero() {
			return job
		}
	}
	s.websiteUpdates.mu.Lock()
	defer s.websiteUpdates.mu.Unlock()
	if wait := s.websiteUpdates.wait; wait != nil {
		return &selfUpdateJob{State: updateWaiting, StartedAt: wait.since}
	}
	if s.websiteUpdates.unused != nil {
		return s.websiteUpdates.unused
	}
	return job
}

// lookForReleaseNowAndThen does not let the website make this computer ask npm all
// the time. A check that failed counts too.
func (s *Server) lookForReleaseNowAndThen(ctx context.Context) {
	u := &s.websiteUpdates
	u.checkMu.Lock()
	defer u.checkMu.Unlock()
	if s.now().Sub(u.checkedAt) < websiteCheckInterval {
		return
	}
	ctx, cancel := context.WithTimeout(ctx, websiteCheckTimeout)
	defer cancel()
	_, _ = s.updater.Check(ctx)
	u.checkedAt = s.now()
}

func (s *Server) startSelfUpdate(w http.ResponseWriter, r *http.Request) {
	var input struct {
		When         string   `json:"when"`
		StopSessions []string `json:"stopSessions"`
		EndTerminals []string `json:"endTerminals"`
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxSelfUpdateRequest))
	// Nothing may look accepted that is not: there is no way to name a version, an
	// address or a command here.
	decoder.DisallowUnknownFields()
	if decoder.Decode(&input) != nil || !errors.Is(decoder.Decode(&struct{}{}), io.EOF) ||
		input.When != whenNow && input.When != whenFinished ||
		input.When == whenFinished && len(input.StopSessions)+len(input.EndTerminals) > 0 {
		writeJSONError(w, http.StatusBadRequest, "invalid request")
		return
	}
	if _, isOther := auth.FromOtherComputer(r.Context()); isOther && input.When != whenNow {
		writeJSONError(w, http.StatusBadRequest, "another computer can only update this one now, with what the user agreed to end")
		return
	}
	s.lookForReleaseNowAndThen(r.Context())
	if refused := s.websiteUpdateRefused(s.updater.Info()); refused != "" {
		s.refuseSelfUpdate(w, refused)
		return
	}
	if input.When == whenFinished {
		if !s.waitForWebsiteUpdate(r.Context()) {
			s.refuseSelfUpdate(w, refusedBusy)
			return
		}
		writeJSON(w, http.StatusAccepted, s.selfUpdateStatus())
		return
	}

	s.EndWebsiteUpdateWait()
	process, _ := thisPiWeb{s}.Process(r.Context())
	status := machineUpdateStatus{StopSessions: input.StopSessions}
	for _, id := range process.Terminals {
		if slices.Contains(input.EndTerminals, terminalHash(id)) {
			status.EndTerminals = append(status.EndTerminals, id)
		}
	}
	if result := unconfirmed(process, &status); result != "" {
		s.refuseSelfUpdate(w, result)
		return
	}
	if refused := s.beginWebsiteUpdate(r.Context(), status); refused != "" {
		s.refuseSelfUpdate(w, refused)
		return
	}
	answer := s.selfUpdateStatus()
	if !s.startTask(s.runMachineUpdate) {
		s.refuseSelfUpdate(w, refusedBusy)
		return
	}
	writeJSON(w, http.StatusAccepted, answer)
}

func (s *Server) refuseSelfUpdate(w http.ResponseWriter, code string) {
	writeJSON(w, http.StatusConflict, struct {
		Error string `json:"error"`
		Code  string `json:"code"`
		selfUpdateStatus
	}{"the update was not started", code, s.selfUpdateStatus()})
}

// beginWebsiteUpdate records an update of this pi-web alone. It returns why not.
// asked ends with what asked for it: the request, and so the line, or the wait.
func (s *Server) beginWebsiteUpdate(asked context.Context, status machineUpdateStatus) (refused string) {
	at := s.now()
	if refused := s.websiteUpdates.start(asked, at); refused != "" {
		return refused
	}
	status.ID, status.Name, status.State = "", "", updateWaiting
	run := &machineUpdate{StartedAt: at, Website: true, Machines: []machineUpdateStatus{status}}
	started, err := s.beginMachineUpdate(run)
	if err == nil && started {
		return ""
	}
	s.websiteUpdates.takeBack(at)
	if err != nil {
		fmt.Fprintf(os.Stderr, "the update that the website asked for was not started: %v\n", err)
		return refusedNotSaved
	}
	return refusedBusy
}

// takeBack does not count a start that came to nothing.
func (u *websiteUpdates) takeBack(at time.Time) {
	u.mu.Lock()
	defer u.mu.Unlock()
	if i := slices.IndexFunc(u.starts, at.Equal); i >= 0 {
		u.starts = slices.Delete(u.starts, i, i+1)
	}
}

func (u *websiteUpdates) mayStart(now time.Time) bool {
	u.mu.Lock()
	defer u.mu.Unlock()
	return u.mayStartLocked(now)
}

func (u *websiteUpdates) mayStartLocked(now time.Time) bool {
	u.starts = slices.DeleteFunc(u.starts, func(at time.Time) bool { return now.Sub(at) >= time.Hour })
	return len(u.starts) < websiteStartsPerHour
}

// start counts every start, because each can download the release again.
//
// asked is looked at under the lock with which EndWebsiteUpdateWait ends a wait, and
// a line is cancelled before that is called. So once it returns, nothing starts that
// was asked for before.
func (u *websiteUpdates) start(asked context.Context, now time.Time) (refused string) {
	u.mu.Lock()
	defer u.mu.Unlock()
	if asked.Err() != nil {
		return refusedEnded
	}
	if !u.mayStartLocked(now) {
		return refusedTooOften
	}
	u.starts = append(u.starts, now)
	u.unused = nil
	return ""
}

// replaceWait ends the wait there is and sets another in one step, so that there is
// never one that nobody can end. It does nothing when the line of asked is gone.
func (u *websiteUpdates) replaceWait(asked context.Context, wait *websiteWait) bool {
	u.mu.Lock()
	defer u.mu.Unlock()
	if asked.Err() != nil {
		return false
	}
	u.endWaitLocked()
	u.wait = wait
	return true
}

func (u *websiteUpdates) endWaitLocked() {
	if u.wait != nil {
		u.wait.cancel()
		u.wait = nil
	}
	u.unused = nil
}

// EndWebsiteUpdateWait ends a wait that the website started. An update that has
// begun goes on. An update from here or from another pi-web calls it too, so that
// the website cannot hold one off by waiting.
func (s *Server) EndWebsiteUpdateWait() {
	s.websiteUpdates.mu.Lock()
	defer s.websiteUpdates.mu.Unlock()
	s.websiteUpdates.endWaitLocked()
}

// waitForWebsiteUpdate updates once nothing runs. It is only in memory: a restart of
// pi-web ends it. Nothing is downloaded before.
func (s *Server) waitForWebsiteUpdate(asked context.Context) (started bool) {
	waitCtx, cancel := context.WithCancel(context.Background())
	wait := &websiteWait{cancel: cancel, since: s.now()}
	u := &s.websiteUpdates
	if !u.replaceWait(asked, wait) {
		cancel()
		return false
	}
	end := func(result string) {
		cancel()
		u.mu.Lock()
		defer u.mu.Unlock()
		if u.wait != wait {
			return // ended by somebody, or replaced by a newer one
		}
		u.wait = nil
		if result != "" {
			u.unused = &selfUpdateJob{State: updateDone, Result: result, StartedAt: wait.since, FinishedAt: s.now()}
		}
	}
	started = s.startTask(func(ctx context.Context) {
		result := ""
		defer func() { end(result) }()
		idleSince := time.Time{}
		for {
			select {
			case <-ctx.Done():
				return
			case <-waitCtx.Done():
				return
			case <-time.After(u.poll):
			}
			if s.now().Sub(wait.since) > websiteIdleWaitLimit {
				result = resultNotIdle
				return
			}
			process, err := thisPiWeb{s}.Process(ctx)
			if err != nil || unconfirmed(process, &machineUpdateStatus{KeepJobs: true}) != "" {
				idleSince = time.Time{}
				continue
			}
			if idleSince.IsZero() {
				idleSince = s.now()
			}
			if s.now().Sub(idleSince) < u.settle {
				continue
			}
			switch refused := s.websiteUpdateRefused(s.updater.Info()); refused {
			case "":
			case refusedTooOften:
				continue
			default:
				result = refused
				return
			}
			if refused := s.beginWebsiteUpdate(waitCtx, machineUpdateStatus{KeepJobs: true}); refused != "" {
				result = refused
				return
			}
			s.runMachineUpdate(ctx)
			run := s.machineUpdate.snapshot()
			if !startedMeanwhile(run) {
				return
			}
			// Something started during the update, which went back. Wait for that too.
			idleSince = time.Time{}
		}
	})
	if !started {
		end("")
	}
	return started
}

func startedMeanwhile(run *machineUpdate) bool {
	if run == nil || !run.Website || len(run.Machines) != 1 {
		return false
	}
	result := run.Machines[0].Result
	return result == resultSessionsRunning || result == resultTerminalOpened
}
