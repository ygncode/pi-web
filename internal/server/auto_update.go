package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"sync"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/schedules"
	"pi-web/internal/updater"
)

// Updates that this pi-web makes by itself, at night, once somebody has switched them
// on for this computer. The update itself is a run of machineUpdate, as one from
// Settings. See docs/architecture/auto-update.md.

const (
	// Of the computer's own time. The last update begins 15 minutes before the end.
	autoUpdateFrom  = 2 * time.Hour
	autoUpdateUntil = 5 * time.Hour
	autoUpdateLast  = autoUpdateUntil - 15*time.Minute

	// A release that is withdrawn within this time is installed by nobody by itself.
	autoUpdateReleaseAge = 12 * time.Hour
	autoUpdateIdle       = 30 * time.Minute
	// A schedule that is missed during a restart is skipped, so it goes first.
	autoUpdateScheduleGap = 15 * time.Minute

	autoUpdateTick = 5 * time.Second
	autoUpdateLook = 10 * time.Minute // how often it sees whether to update, and asks npm
	// How many nights it tries a release that could not be installed.
	autoUpdateNights = 3
)

type autoUpdates struct {
	mu   sync.Mutex // also for the file
	path string
	// busyAt is when something ran last. Before this pi-web started, that is unknown.
	busyAt   time.Time
	lookedAt time.Time
}

// autoUpdateFile is what is kept. A file that is missing or damaged means "off".
type autoUpdateFile struct {
	On        bool      `json:"on"`
	ChangedAt time.Time `json:"changedAt,omitzero"`
	ChangedBy string    `json:"changedBy,omitempty"`
	// Tried counts the nights on which a release was tried.
	Tried autoUpdateTries `json:"tried,omitzero"`
	// Last is the last update that did something or failed.
	Last *autoUpdateResult `json:"last,omitempty"`
}

type autoUpdateTries struct {
	Version string `json:"version"`
	Night   string `json:"night"`
	Nights  int    `json:"nights"`
}

type autoUpdateResult struct {
	At      time.Time `json:"at"` // when it began
	From    string    `json:"from,omitempty"`
	To      string    `json:"to,omitempty"`
	Version string    `json:"version,omitempty"`
	Result  string    `json:"result"`
	Error   string    `json:"error,omitempty"`
	// Read is set once somebody has closed the notice about it, in any browser.
	Read bool `json:"read,omitempty"`
}

const (
	changedHere      = "here"
	changedByWebsite = "website"
)

// autoUpdateUneventful are the results that nobody has to hear of: nothing was changed,
// and it is tried again.
var autoUpdateUneventful = map[string]bool{
	resultSessionsRunning: true, resultTerminalOpened: true, resultNotStarted: true,
	resultUpToDate: true, resultCheckFailed: true, resultDevBuild: true, resultUnsupported: true,
}

func (a *autoUpdates) read() autoUpdateFile {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.readLocked()
}

func (a *autoUpdates) readLocked() autoUpdateFile {
	var file autoUpdateFile
	data, err := os.ReadFile(a.path)
	if err == nil {
		err = json.Unmarshal(data, &file)
	}
	if err != nil {
		if !errors.Is(err, fs.ErrNotExist) {
			fmt.Fprintf(os.Stderr, "automatic updates are off, because %s cannot be read: %v\n", a.path, err)
		}
		return autoUpdateFile{}
	}
	return file
}

func (a *autoUpdates) change(edit func(file *autoUpdateFile)) error {
	a.mu.Lock()
	defer a.mu.Unlock()
	file := a.readLocked()
	edit(&file)
	data, err := json.MarshalIndent(file, "", "  ")
	if err != nil {
		return err
	}
	return writeFileWhole(a.path, data)
}

func (s *Server) followAutoUpdates(stop <-chan struct{}) {
	ticker := time.NewTicker(autoUpdateTick)
	defer ticker.Stop()
	for {
		select {
		case <-ticker.C:
			if s.mayUpdateItselfNow() {
				s.startTask(s.tryAutoUpdate)
			}
		case <-stop:
			return
		}
	}
}

func (s *Server) mayUpdateItselfNow() bool {
	now := s.now()
	// Always, so that the time without work is known when somebody switches it on.
	s.noteActivity(now)
	return isAutoUpdateTime(now) && !s.machineUpdate.busy() && s.autoUpdates.mayLook(now) &&
		s.autoUpdateStopped() == "" && s.autoUpdateProblem() == ""
}

// tryAutoUpdate asks npm, and updates when its newest release is one to install.
func (s *Server) tryAutoUpdate(ctx context.Context) {
	checkCtx, cancel := context.WithTimeout(ctx, 30*time.Second)
	info, err := s.updater.Check(checkCtx)
	cancel()
	if err == nil && s.mayInstallByItself(info, s.now()) {
		s.updateByItself(ctx, info.Latest)
	}
}

func isAutoUpdateTime(now time.Time) bool {
	hour, minute, _ := now.Clock()
	at := time.Duration(hour)*time.Hour + time.Duration(minute)*time.Minute
	return at >= autoUpdateFrom && at < autoUpdateLast
}

func (a *autoUpdates) mayLook(now time.Time) bool {
	a.mu.Lock()
	defer a.mu.Unlock()
	if !a.lookedAt.IsZero() && now.Sub(a.lookedAt) < autoUpdateLook {
		return false
	}
	a.lookedAt = now
	return true
}

func (s *Server) mayInstallByItself(info updater.Info, now time.Time) bool {
	if !info.HasUpdate || info.Withdrawn || info.ReleasedAt.IsZero() || now.Sub(info.ReleasedAt) < autoUpdateReleaseAge ||
		s.wasRefusedSince(info.Latest, time.Time{}) {
		return false
	}
	tried := s.autoUpdates.read().Tried
	return tried.Version != info.Latest || tried.Night != night(now) && tried.Nights < autoUpdateNights
}

func night(now time.Time) string { return now.Format(time.DateOnly) }

func (s *Server) updateByItself(ctx context.Context, version string) {
	now := s.now()
	var before autoUpdateTries
	// Written first: a pi-web that ends during the update must not try all night.
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		before = file.Tried
		if file.Tried.Version != version {
			file.Tried = autoUpdateTries{Version: version}
		}
		file.Tried.Night = night(now)
		file.Tried.Nights++
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "no automatic update, because it cannot be noted: %v\n", err)
		return
	}
	s.EndWebsiteUpdateWait()
	started, err := s.beginMachineUpdate(&machineUpdate{StartedAt: now, Automatic: true, Machines: []machineUpdateStatus{
		{State: updateWaiting, KeepJobs: true, Only: version},
	}})
	if err != nil {
		fmt.Fprintf(os.Stderr, "no automatic update, because it cannot be saved: %v\n", err)
	}
	if started {
		s.runMachineUpdate(ctx)
		if ctx.Err() != nil {
			return // the next process says how it went
		}
	}
	if !started || s.keepAutoUpdateResult() == "" {
		_ = s.autoUpdates.change(func(file *autoUpdateFile) { file.Tried = before })
	}
}

// keepAutoUpdateResult keeps how the last automatic update ended, because the record
// of an update is replaced by the next one. It returns the result, or nothing when
// nobody has to hear of it.
func (s *Server) keepAutoUpdateResult() string {
	run := s.machineUpdate.snapshot()
	if run == nil || !run.Automatic || run.FinishedAt.IsZero() || len(run.Machines) != 1 {
		return ""
	}
	status := run.Machines[0]
	if autoUpdateUneventful[status.Result] {
		return ""
	}
	last := autoUpdateResult{
		At: run.StartedAt, From: status.From, To: status.To, Version: status.Version, Result: status.Result, Error: status.Error,
	}
	if known := s.autoUpdates.read().Last; known != nil && known.At.Equal(last.At) && known.Result == last.Result {
		return last.Result
	}
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		// The same again, on another night, is no news.
		last.Read = file.Last != nil && file.Last.Read && file.Last.To == last.To && file.Last.Result == last.Result
		file.Last = &last
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "the result of the automatic update cannot be noted: %v\n", err)
	}
	return last.Result
}

// unreadAutoUpdate is what the pages still have to say, or nil. A failure is over
// once that version, or a newer one, runs all the same.
func (s *Server) unreadAutoUpdate(current string) *autoUpdateResult {
	last := s.autoUpdates.read().Last
	if last == nil || last.Read || last.Result != resultUpdated && last.To != "" && !updater.Newer(last.To, current) {
		return nil
	}
	return last
}

// autoUpdateStopped is why this pi-web may not update itself at this moment. It is
// asked before the download, and again right before the restart.
func (s *Server) autoUpdateStopped() string {
	if !s.autoUpdates.read().On {
		return resultNotStarted
	}
	now := s.now()
	s.noteActivity(now)
	s.autoUpdates.mu.Lock()
	idle := now.Sub(s.autoUpdates.busyAt)
	s.autoUpdates.mu.Unlock()
	if idle < autoUpdateIdle || s.isScheduleDue(now) {
		return resultSessionsRunning
	}
	return ""
}

// noteActivity keeps when something ran last: a run of pi-web or of pi in a terminal, a
// terminal, a background job. Session files tell of what came and went in between.
func (s *Server) noteActivity(now time.Time) {
	process, err := thisPiWeb{s}.Process(context.Background())
	busyAt := time.Time{}
	if err != nil || unconfirmed(process, &machineUpdateStatus{KeepJobs: true}) != "" {
		busyAt = now
	}
	s.lastKnownMu.Lock()
	if len(s.lastKnown) > 0 {
		busyAt = now
	}
	s.lastKnownMu.Unlock()
	s.fileModMu.RLock()
	for _, at := range s.fileMod {
		if at.After(busyAt) && !at.After(now) {
			busyAt = at
		}
	}
	s.fileModMu.RUnlock()
	s.autoUpdates.mu.Lock()
	defer s.autoUpdates.mu.Unlock()
	if busyAt.After(s.autoUpdates.busyAt) {
		s.autoUpdates.busyAt = busyAt
	}
}

func (s *Server) isScheduleDue(now time.Time) bool {
	list, err := s.schedules.List()
	if err != nil {
		return true
	}
	for _, schedule := range list {
		if !schedule.Enabled || schedule.IsManual() {
			continue
		}
		next, err := schedules.NextFire(schedule.CronExpr, schedule.Timezone, now)
		if err == nil && next.Sub(now) <= autoUpdateScheduleGap {
			return true
		}
	}
	return false
}

// autoUpdateProblem is why this pi-web can never update itself as it is, or empty.
func (s *Server) autoUpdateProblem() string {
	switch {
	case s.updater.Info().IsDev:
		return refusedDevBuild
	case s.installWatched == nil || s.watchedUpdateProblem == nil:
		return refusedUnsupported
	}
	return s.watchedUpdateProblem()
}

// autoUpdateStatus is all that the pages and the website get.
type autoUpdateStatus struct {
	On        bool      `json:"on"`
	ChangedAt time.Time `json:"changedAt,omitzero"`
	ChangedBy string    `json:"changedBy,omitempty"`
	// Problem is why it does nothing on this computer, also while it is on.
	Problem      string            `json:"problem,omitempty"`
	From         string            `json:"from"`
	Until        string            `json:"until"`
	ReleaseHours int               `json:"releaseHours"`
	IdleMinutes  int               `json:"idleMinutes"`
	Last         *autoUpdateResult `json:"last,omitempty"`
	// Unread is whether the pages still have to tell about Last.
	Unread bool `json:"unread"`
}

func (s *Server) handleGetAutoUpdate(w http.ResponseWriter, r *http.Request) {
	if r.URL.RawQuery != "" {
		writeJSONError(w, http.StatusBadRequest, "this request takes no parameters")
		return
	}
	s.writeAutoUpdate(w, r, 0)
}

func (s *Server) writeAutoUpdate(w http.ResponseWriter, r *http.Request, code int) {
	file := s.autoUpdates.read()
	status := autoUpdateStatus{
		On: file.On, ChangedAt: file.ChangedAt, ChangedBy: file.ChangedBy, Problem: s.autoUpdateProblem(),
		From: clockTime(autoUpdateFrom), Until: clockTime(autoUpdateUntil),
		ReleaseHours: int(autoUpdateReleaseAge.Hours()), IdleMinutes: int(autoUpdateIdle.Minutes()), Last: file.Last,
		Unread: s.unreadAutoUpdate(s.updater.Info().Current) != nil,
	}
	if status.Last != nil && auth.FromRemoteLine(r.Context()) {
		status.Last.Error = "" // the output of npm, with paths of this computer
	}
	writeJSON(w, code, status)
}

func clockTime(at time.Duration) string {
	return fmt.Sprintf("%02d:%02d", int(at.Hours()), int(at.Minutes())%60)
}

// handleChangeAutoUpdate switches it, with "on", or notes that somebody has read about
// the last update, with "read" as its "at".
func (s *Server) handleChangeAutoUpdate(w http.ResponseWriter, r *http.Request) {
	var input struct {
		On   *bool      `json:"on"`
		Read *time.Time `json:"read"`
	}
	if r.URL.RawQuery != "" {
		writeJSONError(w, http.StatusBadRequest, "this request takes no parameters")
		return
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<10))
	// Nothing may look accepted that is not, such as a version.
	decoder.DisallowUnknownFields()
	if decoder.Decode(&input) != nil || !errors.Is(decoder.Decode(&struct{}{}), io.EOF) || (input.On == nil) == (input.Read == nil) {
		writeJSONError(w, http.StatusBadRequest, "invalid request: send either on or read")
		return
	}
	if input.On != nil && *input.On {
		if problem := s.autoUpdateProblem(); problem != "" {
			writeJSON(w, http.StatusConflict, map[string]any{"error": "this pi-web cannot update itself: " + problem, "code": problem})
			return
		}
	}
	by := changedHere
	if auth.FromRemoteLine(r.Context()) {
		by = changedByWebsite
	}
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		switch {
		case input.Read != nil:
			if file.Last != nil && file.Last.At.Equal(*input.Read) {
				file.Last.Read = true
			}
		case file.On != *input.On:
			file.On, file.ChangedAt, file.ChangedBy = *input.On, s.now().UTC(), by
		}
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "automatic updates: %v\n", err)
		writeJSONError(w, http.StatusInternalServerError, "this could not be saved")
		return
	}
	s.writeAutoUpdate(w, r, 0)
}
