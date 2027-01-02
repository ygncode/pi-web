package server

import (
	"cmp"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/schedules"
	"pi-web/internal/updater"
	"pi-web/internal/workers"
)

// Updates that this pi-web makes by itself, at night, unless somebody has switched them
// off for this computer. The update itself is a run of machineUpdate, as one from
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

	// Between telling that it is on by default and the first update: time to switch it off.
	autoUpdateToldBefore = 24 * time.Hour

	autoUpdateTick = 5 * time.Second
	autoUpdateLook = 10 * time.Minute // how often it sees whether to update, and asks npm
	// How often it tries one release, each time perhaps with the whole download.
	autoUpdateNights        = 3
	autoUpdateTriesPerNight = 3
)

type autoUpdates struct {
	mu   sync.Mutex // also for the file
	path string
	// busyAt is when something ran last. Before this pi-web started, that is unknown.
	busyAt   time.Time
	lookedAt time.Time
}

// autoUpdateFile is what is kept. Without a file nobody has chosen, and it is on. A
// damaged one means off.
type autoUpdateFile struct {
	// On is what somebody chose. beta.63, which was off by default, wrote the file only
	// after a choice, and reads only this: so it is false as long as nobody chose.
	On bool `json:"on"`
	// ByDefault: nobody has chosen, so it is on.
	ByDefault bool `json:"byDefault,omitempty"`
	// ToldBy is who first said that the notice about that was on a screen: changedHere or
	// changedByWebsite. ToldRead is set once it was closed.
	ToldBy   string `json:"toldBy,omitempty"`
	ToldRead bool   `json:"toldRead,omitempty"`
	// ToldAt is when npm was asked first after that, by npm's clock: that of this
	// computer can be wrong, and be put right later.
	ToldAt    time.Time `json:"toldAt,omitzero"`
	ChangedAt time.Time `json:"changedAt,omitzero"`
	ChangedBy string    `json:"changedBy,omitempty"`
	// Tried counts how often the newest release was tried.
	Tried autoUpdateTries `json:"tried,omitzero"`
	// Last is the last update that did something or failed.
	Last *autoUpdateResult `json:"last,omitempty"`
}

// wasTold: nobody's computer changes by itself before its owner was told. How long ago
// that has to be is for isToldLongEnough.
func (f autoUpdateFile) wasTold() bool { return f.On || f.ByDefault && f.ToldBy != "" }

func (f autoUpdateFile) isToldLongEnough(npmNow time.Time) bool {
	return f.On || f.ByDefault && !f.ToldAt.IsZero() && npmNow.Sub(f.ToldAt) >= autoUpdateToldBefore
}

type autoUpdateTries struct {
	Version string `json:"version"`
	Night   string `json:"night"`
	Tries   int    `json:"tries"` // in that night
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
	changedByHub     = "hub"
)

// autoUpdateAgain are the results after which it is tried again in the same night. They
// are told only when it is the last night for that release.
var autoUpdateAgain = map[string]bool{
	resultSessionsRunning: true, resultTerminalOpened: true, resultOtherRelease: true, resultCheckFailed: true,
}

// autoUpdateSilent are those that nobody has to hear of: it was switched off, or the
// release was withdrawn.
var autoUpdateSilent = map[string]bool{
	resultNotStarted: true, resultUpToDate: true, resultDevBuild: true, resultUnsupported: true,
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
	if errors.Is(err, fs.ErrNotExist) {
		// A link to nothing is a file that cannot be read.
		if _, linkErr := os.Lstat(a.path); errors.Is(linkErr, fs.ErrNotExist) {
			return autoUpdateFile{ByDefault: true}
		}
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "automatic updates are off, because %s cannot be read: %v\n", a.path, err)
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
	if err != nil {
		return
	}
	s.noteToldAt(info.AskedAt)
	if s.autoUpdates.read().isToldLongEnough(info.AskedAt) && s.mayInstallByItself(info, s.now()) {
		s.updateByItself(ctx, SettledRelease{info.Latest, info.AskedAt.Add(-autoUpdateReleaseAge)})
	}
}

// askWhenTold begins the 24 hours at once. Without an answer the next night does it.
func (s *Server) askWhenTold(ctx context.Context) {
	ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()
	if info, err := s.updater.Check(ctx); err == nil {
		s.noteToldAt(info.AskedAt)
	}
}

func (s *Server) noteToldAt(npmNow time.Time) {
	needsTime := func(file autoUpdateFile) bool { return file.ByDefault && file.ToldBy != "" && file.ToldAt.IsZero() }
	if npmNow.IsZero() || !needsTime(s.autoUpdates.read()) {
		return
	}
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		if needsTime(*file) {
			file.ToldAt = npmNow.UTC()
		}
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "automatic updates: %v\n", err)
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
	if !info.HasUpdate || !isSettled(info) || s.wasRefusedSince(info.Latest, time.Time{}) {
		return false
	}
	tried := s.autoUpdates.read().Tried
	switch {
	case tried.Version != info.Latest:
		return true
	case tried.Night == night(now):
		return tried.Tries < autoUpdateTriesPerNight
	}
	return tried.Nights < autoUpdateNights
}

// isSettled is whether a release is out for long enough and was not withdrawn.
func isSettled(info updater.Info) bool {
	return !info.Withdrawn && !info.ReleasedAt.IsZero() && info.AskedAt.Sub(info.ReleasedAt) >= autoUpdateReleaseAge
}

func night(now time.Time) string { return now.Format(time.DateOnly) }

func (s *Server) updateByItself(ctx context.Context, release SettledRelease) {
	now := s.now()
	// Written first, and never taken back: whatever becomes of it, a try is a try.
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		if file.Tried.Version != release.Version {
			file.Tried = autoUpdateTries{Version: release.Version}
		}
		if file.Tried.Night != night(now) {
			file.Tried.Night, file.Tried.Tries = night(now), 0
			file.Tried.Nights++
		}
		file.Tried.Tries++
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "no automatic update, because it cannot be noted: %v\n", err)
		return
	}
	s.EndWebsiteUpdateWait()
	started, err := s.beginMachineUpdate(&machineUpdate{StartedAt: now, Automatic: true, Machines: []machineUpdateStatus{
		{State: updateWaiting, KeepJobs: true, Only: release.Version, Before: release.Before},
	}})
	if err != nil {
		fmt.Fprintf(os.Stderr, "no automatic update, because it cannot be saved: %v\n", err)
	}
	if !started {
		return
	}
	s.runMachineUpdate(ctx)
	if ctx.Err() == nil { // else the next process says how it went
		s.keepAutoUpdateResult()
	}
}

// keepAutoUpdateResult keeps how the last automatic update ended, because the record
// of an update is replaced by the next one.
func (s *Server) keepAutoUpdateResult() {
	run := s.machineUpdate.snapshot()
	if run == nil || !run.Automatic || run.FinishedAt.IsZero() || len(run.Machines) != 1 || autoUpdateSilent[run.Machines[0].Result] {
		return
	}
	status := run.Machines[0]
	last := autoUpdateResult{
		At: run.StartedAt, From: status.From, To: cmp.Or(status.To, status.Only), Version: status.Version, Result: status.Result, Error: status.Error,
	}
	known := s.autoUpdates.read()
	if known.Last != nil && known.Last.At.Equal(last.At) && known.Last.Result == last.Result {
		return
	}
	isAgain := autoUpdateAgain[status.Result]
	if isAgain && (known.Tried.Version != status.Only || known.Tried.Nights < autoUpdateNights) {
		return // told once this release is given up
	}
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		if !isAgain && file.Tried.Version == status.Only {
			file.Tried.Tries = autoUpdateTriesPerNight // not again in this night
		}
		// The same again, on another night, is no news.
		last.Read = file.Last != nil && file.Last.Read && file.Last.To == last.To && file.Last.Result == last.Result
		file.Last = &last
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "the result of the automatic update cannot be noted: %v\n", err)
	}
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

// autoUpdateDefault is the notice that it is on although nobody chose that.
type autoUpdateDefault struct {
	From  string `json:"from"`
	Until string `json:"until"`
}

// tellsDefault is whether the notice about the default is still to be shown. What became of
// the first update after it takes its place for good: "the first update comes" is over then.
// An older result can be there too: uninstall.sh leaves the record that it is taken from.
func (f autoUpdateFile) tellsDefault() bool {
	hasUpdatedSince := f.Last != nil && !f.ToldAt.IsZero() && f.Last.At.After(f.ToldAt)
	return f.ByDefault && !f.ToldRead && !hasUpdatedSince
}

// untoldAutoUpdate is that notice until somebody has closed it or chosen, or nil. Where
// updates do not work there is nothing to tell.
func (s *Server) untoldAutoUpdate() *autoUpdateDefault {
	file := s.autoUpdates.read()
	if !file.tellsDefault() || s.autoUpdateProblem() != "" {
		return nil
	}
	return &autoUpdateDefault{From: clockTime(autoUpdateFrom), Until: clockTime(autoUpdateUntil)}
}

// autoUpdateWithdrawn looks at npm once more after the download, which can take minutes.
// It returns why this version may not be installed any more, or nothing.
func (s *Server) autoUpdateWithdrawn(ctx context.Context, version string) string {
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	info, err := s.updater.Check(ctx)
	switch {
	case err != nil:
		return resultCheckFailed
	case strings.TrimPrefix(info.Latest, "v") != strings.TrimPrefix(version, "v"), !isSettled(info):
		return resultNotStarted
	}
	return ""
}

// autoUpdateStopped is why this pi-web may not update itself at this moment. It is
// asked before the download, and again right before the restart.
func (s *Server) autoUpdateStopped() string {
	now := s.now()
	if !s.autoUpdates.read().wasTold() {
		return resultNotStarted
	}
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
	// Also what goes on while pi-web restarts: Process names only what a restart ends.
	for _, worker := range s.workerSnapshots() {
		if worker.State == workers.WorkerStateRunning || worker.BackgroundJobs > 0 {
			busyAt = now
		}
	}
	// All of them: also in one that outlives pi-web, a command may be running.
	if s.terminals != nil && len(s.terminals.List("")) > 0 {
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
	On bool `json:"on"`
	// ByDefault: on, and nobody chose it. Tell is set while the notice about that is
	// still to be shown.
	ByDefault bool      `json:"byDefault,omitempty"`
	Tell      bool      `json:"tell,omitempty"`
	ToldAt    time.Time `json:"toldAt,omitzero"`
	ToldBy    string    `json:"toldBy,omitempty"`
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
	// Updating is while an automatic update is not at its end, so Last can still change.
	Updating bool `json:"updating,omitempty"`
}

func (s *Server) handleGetAutoUpdate(w http.ResponseWriter, r *http.Request) {
	if r.URL.RawQuery != "" {
		writeJSONError(w, http.StatusBadRequest, "this request takes no parameters")
		return
	}
	s.writeAutoUpdate(w, r, 0)
}

func (s *Server) writeAutoUpdate(w http.ResponseWriter, r *http.Request, code int) {
	file, problem := s.autoUpdates.read(), s.autoUpdateProblem()
	// Where it cannot work, it is not on by itself either.
	byDefault := file.ByDefault && problem == ""
	status := autoUpdateStatus{
		On: file.On || byDefault, ByDefault: byDefault, Tell: byDefault && file.tellsDefault(),
		ChangedAt: file.ChangedAt, ChangedBy: file.ChangedBy, Problem: problem,
		From: clockTime(autoUpdateFrom), Until: clockTime(autoUpdateUntil),
		ReleaseHours: int(autoUpdateReleaseAge.Hours()), IdleMinutes: int(autoUpdateIdle.Minutes()), Last: file.Last,
		Unread: s.unreadAutoUpdate(s.updater.Info().Current) != nil,
	}
	if byDefault {
		status.ToldAt, status.ToldBy = file.ToldAt, file.ToldBy
	}
	if run := s.machineUpdate.snapshot(); run != nil {
		status.Updating = run.Automatic && run.FinishedAt.IsZero()
	}
	if _, isOther := auth.FromOtherComputer(r.Context()); status.Last != nil && (isOther || auth.FromRemoteLine(r.Context())) {
		status.Last.Error = "" // the output of npm, with paths of this computer
	}
	writeJSON(w, code, status)
}

func clockTime(at time.Duration) string {
	return fmt.Sprintf("%02d:%02d", int(at.Hours()), int(at.Minutes())%60)
}

const (
	toldShown  = "shown"
	toldClosed = "closed"
)

// handleChangeAutoUpdate switches it, with "on", or notes that somebody has read about
// the last update, with "read" as its "at", or about the default, with "told".
func (s *Server) handleChangeAutoUpdate(w http.ResponseWriter, r *http.Request) {
	var input struct {
		On   *bool      `json:"on"`
		Read *time.Time `json:"read"`
		Told *string    `json:"told"`
	}
	if r.URL.RawQuery != "" {
		writeJSONError(w, http.StatusBadRequest, "this request takes no parameters")
		return
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<10))
	// Nothing may look accepted that is not, such as a version.
	decoder.DisallowUnknownFields()
	isValid := decoder.Decode(&input) == nil && errors.Is(decoder.Decode(&struct{}{}), io.EOF)
	given := 0
	for _, isGiven := range []bool{input.On != nil, input.Read != nil, input.Told != nil} {
		if isGiven {
			given++
		}
	}
	if !isValid || given != 1 || input.Told != nil && *input.Told != toldShown && *input.Told != toldClosed {
		writeJSONError(w, http.StatusBadRequest, "invalid request: send on, read or told")
		return
	}
	// Only a page of this pi-web can have shown it, and the first update waits for that.
	_, isOther := auth.FromOtherComputer(r.Context())
	if input.On == nil && (isOther || r.Header.Get(machines.HubHeader) != "") {
		writeJSONError(w, http.StatusForbidden, "only the pages of this pi-web can say that something was read")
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
	} else if isOther || r.Header.Get(machines.HubHeader) != "" {
		by = changedByHub
	}
	isFirstTold := false
	err := s.autoUpdates.change(func(file *autoUpdateFile) {
		switch {
		case input.Read != nil:
			if file.Last != nil && file.Last.At.Equal(*input.Read) {
				file.Last.Read = true
			}
		case input.Told != nil:
			if !file.ByDefault {
				return
			}
			if file.ToldBy == "" {
				file.ToldBy, isFirstTold = by, true
			}
			file.ToldRead = file.ToldRead || *input.Told == toldClosed
		case file.On != *input.On || file.ByDefault:
			file.On, file.ByDefault, file.ChangedAt, file.ChangedBy = *input.On, false, s.now().UTC(), by
		}
	})
	if err != nil {
		fmt.Fprintf(os.Stderr, "automatic updates: %v\n", err)
		writeJSONError(w, http.StatusInternalServerError, "this could not be saved")
		return
	}
	if isFirstTold {
		s.startTask(s.askWhenTold)
	}
	s.writeAutoUpdate(w, r, 0)
}
