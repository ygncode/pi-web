package server

import (
	"cmp"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"sync"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/provenance"
	"pi-web/internal/updater"
	"pi-web/internal/workers"
)

const (
	defaultMachineReturnLimit = 2 * time.Minute
	defaultMachineReturnPoll  = 1500 * time.Millisecond
)

// Steps of one machine's update.
const (
	updateWaiting    = "waiting"
	updateChecking   = "checking"
	updateInstalling = "installing"
	updateRestarting = "restarting"
	updateDone       = "done"
)

// How one machine's update ended.
const (
	resultUpdated       = "updated"
	resultUpToDate      = "up_to_date"
	resultRestartNeeded = "restart_needed" // installed; no service would start it again

	resultOffline         = "offline"
	resultUnauthorized    = "unauthorized"
	resultUnsupported     = "unsupported"
	resultRemoved         = "removed"
	resultDevBuild        = "dev_build"
	resultCheckFailed     = "check_failed"
	resultSessionsRunning = "sessions_running" // not confirmed; see Installed
	resultTerminalOpened  = "terminal_opened"  // likewise
	resultInstallFailed   = "install_failed"
	resultConnectionLost  = "connection_lost"
	resultRestartFailed   = "restart_failed"
	resultNotRestarted    = "not_restarted"
	resultNoReturn        = "no_return"
	resultOldVersion      = "old_version"
	resultRolledBack      = "rolled_back" // the new version did not start, the old one is back
	resultInterrupted     = "interrupted"
	resultBlocked         = "blocked"  // see ErrUpdateBlocked
	resultTooSlow         = "too_slow" // see ErrUpdateTooSlow
	resultNotStarted      = "not_started"
	resultOtherRelease    = "other_release" // see ErrOtherRelease
)

// updateContinues lists the results after which the next machine is updated.
var updateContinues = map[string]bool{
	resultUpdated: true, resultUpToDate: true, resultRestartNeeded: true,
}

// machineUpdate is one run over one or more machines. It is stored, because
// updating this pi-web ends the process that runs it.
type machineUpdate struct {
	StartedAt  time.Time             `json:"startedAt"`
	FinishedAt time.Time             `json:"finishedAt,omitzero"`
	Machines   []machineUpdateStatus `json:"machines"`
	// Website is set when the piremotecontrol website asked for it, see
	// self_update.go. It is then about this pi-web alone.
	Website bool `json:"website,omitempty"`
	// Automatic is set when this pi-web began it by itself, see auto_update.go. It is
	// then about this pi-web alone.
	Automatic bool `json:"automatic,omitempty"`
}

type machineUpdateStatus struct {
	ID     string `json:"id"` // empty for this pi-web
	Name   string `json:"name"`
	State  string `json:"state"`
	Result string `json:"result,omitempty"`
	From   string `json:"from,omitempty"`
	To     string `json:"to,omitempty"`
	// Version is what the machine reported after its restart.
	Version   string `json:"version,omitempty"`
	Installed bool   `json:"installed,omitempty"`
	Error     string `json:"error,omitempty"`
	// StopSessions are the running sessions the user agreed to stop.
	StopSessions []string `json:"stopSessions,omitempty"`
	// EndTerminals are the open terminals the user agreed to end.
	EndTerminals []string `json:"endTerminals,omitempty"`
	// KeepJobs: the user asked to wait until nothing runs, so background jobs count too.
	KeepJobs bool `json:"keepJobs,omitempty"`
	// Only is the one release that may be installed. Empty: the newest.
	Only string `json:"only,omitempty"`
	// Before belongs to Only, see SettledRelease.
	Before time.Time `json:"before,omitzero"`
}

// machineUpdateState holds the current or last run.
type machineUpdateState struct {
	mu   sync.Mutex
	run  *machineUpdate
	path string // empty: kept in memory only
	// restarting is set while this pi-web restarts on its own, not for a run.
	restarting bool
	// How long a machine may take to come back, and how often it is asked.
	returnLimit time.Duration
	returnPoll  time.Duration
}

func (u *machineUpdateState) active() bool {
	u.mu.Lock()
	defer u.mu.Unlock()
	return u.run != nil && u.run.FinishedAt.IsZero()
}

// busy is also true while pi-web restarts by itself.
func (u *machineUpdateState) busy() bool {
	u.mu.Lock()
	defer u.mu.Unlock()
	return u.restarting || u.run != nil && u.run.FinishedAt.IsZero()
}

// beginRestart refuses a restart that would end a run halfway, and keeps a run
// from starting in a process that is about to end.
func (u *machineUpdateState) beginRestart() bool {
	u.mu.Lock()
	defer u.mu.Unlock()
	if u.run != nil && u.run.FinishedAt.IsZero() {
		return false
	}
	u.restarting = true
	return true
}

func (u *machineUpdateState) restartFailed() {
	u.mu.Lock()
	defer u.mu.Unlock()
	u.restarting = false
}

func (u *machineUpdateState) snapshot() *machineUpdate {
	u.mu.Lock()
	defer u.mu.Unlock()
	if u.run == nil {
		return nil
	}
	run := *u.run
	run.Machines = slices.Clone(run.Machines)
	return &run
}

// begin makes run the current one unless another is active or pi-web restarts.
func (u *machineUpdateState) begin(run *machineUpdate) (started bool, err error) {
	u.mu.Lock()
	defer u.mu.Unlock()
	if u.restarting || u.run != nil && u.run.FinishedAt.IsZero() {
		return false, nil
	}
	previous := u.run
	u.run = run
	if err := u.saveLocked(); err != nil {
		u.run = previous
		return false, err
	}
	return true, nil
}

func (u *machineUpdateState) change(edit func(run *machineUpdate)) error {
	u.mu.Lock()
	defer u.mu.Unlock()
	edit(u.run)
	return u.saveLocked()
}

func (u *machineUpdateState) saveLocked() error {
	if u.path == "" {
		return nil
	}
	data, err := json.Marshal(u.run)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(u.path), 0o755); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(filepath.Dir(u.path), ".machine-update-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	err = os.Rename(tmp.Name(), u.path)
	// Windows does not replace a file while another program, such as a virus scanner, reads it.
	for tries := 0; err != nil && runtime.GOOS == "windows" && tries < 10; tries++ {
		time.Sleep(20 * time.Millisecond)
		err = os.Rename(tmp.Name(), u.path)
	}
	return err
}

// ResumeMachineUpdate completes the record of an update that restarted this
// pi-web. Call it once nothing else can be running on the same files.
//
// problem is what went wrong with the files of an update, or nil. The update then
// says so, whatever it said before.
//
// waitUntilFinal returns once nobody takes this version back any more, or with its
// context. Until then the update is still restarting: a page that has read a result asks
// no more. Nil: this version stays.
func (s *Server) ResumeMachineUpdate(problem error, waitUntilFinal func(context.Context)) {
	if s.machineUpdate.path == "" {
		return
	}
	current := ""
	if s.updater != nil {
		current = s.updater.Info().Current
	}
	isOpen := s.machineUpdate.resume(current, s.now(), s.wasRefusedSince, waitUntilFinal == nil)
	if problem != nil {
		s.machineUpdate.reportProblem(problem, s.now())
	} else if isOpen {
		s.startTask(func(ctx context.Context) {
			waitUntilFinal(ctx)
			if ctx.Err() == nil { // else the next process says how it went
				s.machineUpdate.resume(current, s.now(), s.wasRefusedSince, true)
				s.keepAutoUpdateResult()
			}
		})
	}
	s.keepAutoUpdateResult()
}

// resume loads the last run. One that was still going ended with the previous
// process: either this pi-web restarted to finish its own update, or something
// else stopped it. isOpen is when this is the new version and not final yet.
func (u *machineUpdateState) resume(currentVersion string, now time.Time, wasRefusedSince func(string, time.Time) bool, isFinal bool) (isOpen bool) {
	u.mu.Lock()
	defer u.mu.Unlock()
	if u.run == nil { // else the file can be gone since
		data, err := os.ReadFile(u.path)
		if err != nil {
			return false
		}
		var saved machineUpdate
		if json.Unmarshal(data, &saved) != nil {
			return false
		}
		u.run = &saved
	}
	run := u.run
	if !run.FinishedAt.IsZero() {
		// The new version can have written that it runs, and then not have answered.
		for i := range run.Machines {
			status := &run.Machines[i]
			if status.ID == "" && status.Result == resultUpdated && updater.Newer(status.To, currentVersion) && wasRefusedSince(status.To, run.StartedAt) {
				status.Version, status.Result = currentVersion, resultRolledBack
				_ = u.saveLocked()
			}
		}
		return false
	}
	for i := range run.Machines {
		status := &run.Machines[i]
		switch {
		case status.State == updateDone:
			continue
		case status.State == updateWaiting:
			status.Result = resultNotStarted
		case status.ID == "" && status.State == updateRestarting && !isFinal && !updater.Newer(status.To, currentVersion):
			return true // the hub is the last one
		case status.ID == "" && status.State == updateRestarting:
			status.Version = currentVersion
			status.Result = resultUpdated
			if updater.Newer(status.To, currentVersion) {
				status.Result = resultOldVersion
				if wasRefusedSince(status.To, run.StartedAt) {
					status.Result = resultRolledBack
				}
			}
		default:
			status.Result = resultInterrupted
		}
		status.State = updateDone
	}
	run.FinishedAt = now
	_ = u.saveLocked()
	return false
}

// reportProblem shows a problem of this pi-web where its updates are shown.
func (u *machineUpdateState) reportProblem(problem error, now time.Time) {
	u.mu.Lock()
	defer u.mu.Unlock()
	if u.run == nil {
		u.run = &machineUpdate{StartedAt: now}
	}
	i := slices.IndexFunc(u.run.Machines, func(m machineUpdateStatus) bool { return m.ID == "" })
	if i < 0 {
		u.run.Machines = append(u.run.Machines, machineUpdateStatus{})
		i = len(u.run.Machines) - 1
	}
	status := &u.run.Machines[i]
	status.State, status.Result, status.Error = updateDone, resultInterrupted, problem.Error()
	u.run.FinishedAt = now
	_ = u.saveLocked()
}

// updateTarget is a pi-web that can be updated: a machine, or this one.
type updateTarget interface {
	Version(ctx context.Context) (machines.Release, error)
	CheckUpdate(ctx context.Context) (machines.Release, error)
	Process(ctx context.Context) (machines.Process, error)
	Install(ctx context.Context) error
	Restart(ctx context.Context) error
}

// thisPiWeb is the hub as an updateTarget.
type thisPiWeb struct{ s *Server }

func (t thisPiWeb) Version(context.Context) (machines.Release, error) {
	if t.s.updater == nil {
		return machines.Release{}, machines.ErrUnsupported
	}
	return t.release(t.s.updater.Info()), nil
}

func (t thisPiWeb) CheckUpdate(ctx context.Context) (machines.Release, error) {
	if t.s.updater == nil {
		return machines.Release{}, machines.ErrUnsupported
	}
	info, err := t.s.updater.Check(ctx)
	if err != nil {
		return machines.Release{}, machines.NewRefusedError("could not check for updates: " + err.Error())
	}
	return t.release(info), nil
}

func (t thisPiWeb) release(info updater.Info) machines.Release {
	return machines.Release{
		Current: info.Current, Latest: info.Latest, HasUpdate: info.HasUpdate, IsDev: info.IsDev,
		CanRestart: t.s.restartable(), Package: info.Package,
	}
}

func (t thisPiWeb) Process(context.Context) (machines.Process, error) {
	process := machines.Process{PID: os.Getpid(), Uptime: t.s.now().Sub(t.s.metrics.startedAt).Seconds(), Terminals: t.s.terminalsEndingWithPiWeb()}
	for _, worker := range t.s.workerSnapshots() {
		if worker.SurvivesRestart {
			continue
		}
		process.BackgroundJobs += worker.BackgroundJobs
		if worker.State == workers.WorkerStateRunning {
			process.RunningSessions = append(process.RunningSessions, worker.SessionID)
		}
	}
	return process, nil
}

func (t thisPiWeb) Install(ctx context.Context) error {
	if t.s.runInstall == nil {
		return machines.ErrUnsupported
	}
	if err := t.s.installUpdate(ctx); errors.Is(err, ErrUpdateTooSlow) {
		return err
	} else if err != nil {
		return machines.NewRefusedError(err.Error())
	}
	return nil
}

func (t thisPiWeb) Restart(context.Context) error {
	if t.s.runRestart == nil {
		return machines.ErrUnsupported
	}
	if err := t.s.runRestart(); err != nil {
		return machines.NewRefusedError(err.Error())
	}
	return nil
}

// reachableMachines is empty without a token on this pi-web: a machine list
// from before the token was removed must not give access to those machines.
func (s *Server) reachableMachines() ([]machines.Machine, error) {
	if !s.auth.Enabled() {
		return nil, nil
	}
	return s.machines.List()
}

// machineVersion is a machine in GET /api/machines/versions.
type machineVersion struct {
	ID   string `json:"id"` // empty for this pi-web
	Name string `json:"name"`
	machines.Release
	// RunningSessions are the sessions a restart would stop.
	RunningSessions []string `json:"runningSessions"`
	// OpenTerminals are the terminals a restart would end. Left out when the
	// version there does not say.
	OpenTerminals []string `json:"openTerminals,omitzero"`
	// BackgroundJobs can end with a restart. Left out when none is known.
	BackgroundJobs int `json:"backgroundJobs,omitempty"`
	// Error is a result code. Current can be known all the same.
	Error string `json:"error,omitempty"`
}

// handleMachineVersions reports the version of this pi-web and every machine.
// POST looks for a new release first.
func (s *Server) handleMachineVersions(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodPost {
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	list, err := s.reachableMachines()
	if err != nil {
		writeMachineError(w, err)
		return
	}
	versions := make([]machineVersion, len(list)+1)
	var asked sync.WaitGroup
	ask := func(i int, id, name string, target updateTarget) {
		asked.Go(func() {
			versions[i] = readMachineVersion(r.Context(), target, r.Method == http.MethodPost)
			versions[i].ID, versions[i].Name = id, name
		})
	}
	ask(0, "", s.machineName(r.Context()), thisPiWeb{s})
	for i, machine := range list {
		ask(i+1, machine.ID, machine.Name, machines.Remote{Machine: machine})
	}
	asked.Wait()

	// Every machine looks for releases on its own schedule. What this pi-web
	// found also counts for the others, but not the other way round. Only for the same
	// npm package: a release can be out for one and not yet for the other.
	latest := versions[0].Latest
	ownPackage := cmp.Or(versions[0].Package, provenance.PiWeb)
	for i := range versions {
		version := &versions[i]
		if cmp.Or(version.Package, provenance.PiWeb) == ownPackage && version.Current != "" && !version.IsDev && updater.Newer(latest, version.Current) {
			version.HasUpdate = true
			if !updater.Newer(version.Latest, latest) {
				version.Latest = latest
			}
		}
	}
	writeJSON(w, 0, map[string]any{"machines": versions})
}

func readMachineVersion(ctx context.Context, target updateTarget, checkNow bool) machineVersion {
	version := machineVersion{RunningSessions: []string{}}
	checkError := ""
	var err error
	if checkNow {
		version.Release, err = target.CheckUpdate(ctx)
		var refused machines.RefusedError
		if errors.As(err, &refused) {
			checkError = resultCheckFailed
		}
	}
	if !checkNow || checkError != "" {
		version.Release, err = target.Version(ctx)
	}
	if err == nil {
		var process machines.Process
		if process, err = target.Process(ctx); process.RunningSessions != nil {
			version.RunningSessions = process.RunningSessions
		}
		version.OpenTerminals = process.Terminals
		version.BackgroundJobs = process.BackgroundJobs
	}
	if err != nil {
		version.Error = updateErrorResult(err, resultOffline)
	} else {
		version.Error = checkError
	}
	return version
}

// updateErrorResult names a failed request. refused is used when the machine
// answered with an error of its own.
func updateErrorResult(err error, refused string) string {
	switch {
	case errors.Is(err, machines.ErrOffline):
		return resultOffline
	case errors.Is(err, machines.ErrUnauthorized):
		return resultUnauthorized
	case errors.Is(err, machines.ErrUnsupported):
		return resultUnsupported
	case errors.Is(err, ErrUpdateTooSlow):
		return resultTooSlow
	}
	return refused
}

// handleMachineUpdate starts an update of the listed machines (POST) and
// reports the current or last one (GET).
func (s *Server) handleMachineUpdate(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		writeJSON(w, 0, map[string]any{"update": s.machineUpdate.snapshot()})
	case http.MethodPost:
		s.startMachineUpdate(w, r)
	default:
		w.Header().Set("Allow", "GET, POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (s *Server) startMachineUpdate(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Machines []struct {
			ID           *string  `json:"id"`
			StopSessions []string `json:"stopSessions"`
			EndTerminals []string `json:"endTerminals"`
		} `json:"machines"`
	}
	if !decodeJSONBody(w, r, &input) {
		return
	}
	list, err := s.reachableMachines()
	if err != nil {
		writeMachineError(w, err)
		return
	}
	names := map[string]string{"": s.machineName(r.Context())}
	for _, machine := range list {
		names[machine.ID] = machine.Name
	}
	run := &machineUpdate{StartedAt: s.now()}
	for _, machine := range input.Machines {
		// A missing id must not mean this pi-web by accident.
		if machine.ID == nil {
			writeJSONError(w, http.StatusBadRequest, "every machine needs an id; it is empty for this pi-web")
			return
		}
		name, known := names[*machine.ID]
		if !known {
			writeMachineError(w, machines.ErrUnknownMachine)
			return
		}
		if slices.ContainsFunc(run.Machines, func(m machineUpdateStatus) bool { return m.ID == *machine.ID }) {
			writeJSONError(w, http.StatusBadRequest, "a machine is listed twice")
			return
		}
		run.Machines = append(run.Machines, machineUpdateStatus{
			ID: *machine.ID, Name: name, State: updateWaiting,
			StopSessions: machine.StopSessions, EndTerminals: machine.EndTerminals,
		})
	}
	if len(run.Machines) == 0 {
		writeJSONError(w, http.StatusBadRequest, "name at least one machine")
		return
	}
	// This pi-web goes last: its restart ends the run.
	slices.SortStableFunc(run.Machines, func(a, b machineUpdateStatus) int {
		switch {
		case a.ID != "" && b.ID == "":
			return -1
		case a.ID == "" && b.ID != "":
			return 1
		}
		return 0
	})

	s.EndWebsiteUpdateWait()
	started, err := s.beginMachineUpdate(run)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "could not save the update: "+err.Error())
		return
	}
	if !started {
		s.writeUpdateConflict(w)
		return
	}
	snapshot := s.machineUpdate.snapshot()
	if !s.startTask(s.runMachineUpdate) {
		writeJSONError(w, http.StatusServiceUnavailable, "pi-web is shutting down")
		return
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"update": snapshot})
}

// beginMachineUpdate makes run the current one, unless another update is going on.
func (s *Server) beginMachineUpdate(run *machineUpdate) (started bool, err error) {
	// An update started from the version window ends in a restart of its own.
	if !s.updateMu.TryLock() {
		return false, nil
	}
	defer s.updateMu.Unlock()
	return s.machineUpdate.begin(run)
}

func (s *Server) writeUpdateConflict(w http.ResponseWriter) {
	writeJSON(w, http.StatusConflict, map[string]any{
		"error": "an update is already running, or this pi-web is restarting", "update": s.machineUpdate.snapshot(),
	})
}

// runMachineUpdate updates one machine after the other. It returns early when
// this pi-web stops; the next process then completes the record in resume.
func (s *Server) runMachineUpdate(ctx context.Context) {
	failed := false
	run := s.machineUpdate.snapshot()
	for i, machine := range run.Machines {
		status := machine
		if failed {
			status.Result = resultNotStarted
		} else {
			s.updateMachine(ctx, &status, run, func() error {
				return s.machineUpdate.change(func(run *machineUpdate) { run.Machines[i] = status })
			})
			if ctx.Err() != nil || status.Result == "" {
				return
			}
			failed = !updateContinues[status.Result]
		}
		status.State = updateDone
		_ = s.machineUpdate.change(func(run *machineUpdate) { run.Machines[i] = status })
	}
	_ = s.machineUpdate.change(func(run *machineUpdate) { run.FinishedAt = s.now() })
}

// updateMachine sets status.Result, or leaves it empty when this pi-web is about
// to restart into its new version. save publishes status after each step.
func (s *Server) updateMachine(ctx context.Context, status *machineUpdateStatus, run *machineUpdate, save func() error) {
	fail := func(err error, refused string) {
		status.Result = updateErrorResult(err, refused)
		var message machines.RefusedError
		if errors.As(err, &message) {
			status.Error = string(message)
		}
	}
	isThis := status.ID == ""
	var target updateTarget = thisPiWeb{s}
	if !isThis {
		machine, known := s.machines.Lookup(status.ID)
		if !known {
			status.Result = resultRemoved
			return
		}
		target = machines.Remote{Machine: machine}
	}

	status.State = updateChecking
	_ = save()
	release, err := target.CheckUpdate(ctx)
	if err != nil {
		fail(err, resultCheckFailed)
		return
	}
	status.From, status.To = release.Current, release.Latest
	switch {
	case release.IsDev:
		status.Result = resultDevBuild
		return
	case !release.HasUpdate:
		status.Result = resultUpToDate
		return
	case status.Only != "" && release.Latest != status.Only:
		status.Result = resultNotStarted
		return
	}
	process, err := target.Process(ctx)
	if err != nil {
		fail(err, resultOffline)
		return
	}
	if status.Result = unconfirmed(process, status); status.Result != "" {
		return
	}

	watched := isThis && s.installWatched != nil && s.canInstallWatched() && release.CanRestart != nil && *release.CanRestart
	if (run.Website || run.Automatic) && !watched {
		// Never the way without the checks and without the way back.
		status.Result = resultUnsupported
		return
	}
	status.State = updateInstalling
	_ = save()
	if watched {
		s.updateThisWatched(ctx, status, run, save)
		return
	}
	if err := target.Install(ctx); err != nil {
		if fail(err, resultInstallFailed); status.Result == resultOffline {
			status.Result = resultConnectionLost
		}
		return
	}
	status.Installed = true
	if release.CanRestart != nil && !*release.CanRestart {
		status.Result = resultRestartNeeded
		return
	}

	// The install can take minutes, so look again at what the restart stops.
	process, err = target.Process(ctx)
	if err != nil {
		if fail(err, resultConnectionLost); status.Result == resultOffline {
			status.Result = resultConnectionLost
		}
		return
	}
	if status.Result = unconfirmed(process, status); status.Result != "" {
		return
	}
	status.State = updateRestarting
	if err := save(); err != nil && isThis {
		// Without the record nobody could tell how the update went.
		status.Result, status.Error = resultRestartFailed, err.Error()
		return
	}
	err = target.Restart(ctx)
	if isThis && err == nil {
		return
	}
	// A lost answer does not say whether the restart began, so only an answer
	// that refuses it is a failure.
	if err != nil && (isThis || !errors.Is(err, machines.ErrOffline)) {
		fail(err, resultRestartFailed)
		return
	}
	status.Result, status.Version = s.awaitMachine(ctx, target, process, status.To)
}

// updateThisWatched leaves status.Result empty when this pi-web is about to end.
func (s *Server) updateThisWatched(ctx context.Context, status *machineUpdateStatus, run *machineUpdate, save func() error) {
	s.updateMu.Lock()
	defer s.updateMu.Unlock()
	refused := ""
	err := s.installWatched(ctx, SettledRelease{status.Only, status.Before}, func(version string) error {
		// npm can have a newer one by now than the check found.
		status.To = version
		if (run.Website || run.Automatic) && s.wasRefusedSince(version, time.Time{}) {
			return errors.New("this version did not start here before")
		}
		if run.Automatic {
			if refused = s.autoUpdateWithdrawn(ctx, version); refused == "" {
				refused = s.autoUpdateStopped() // last, because the look at npm takes time
			}
			if refused != "" {
				return errors.New("this pi-web may not update itself any more")
			}
		}
		// The install can take minutes, so look again at what the restart stops.
		process, err := thisPiWeb{s}.Process(ctx)
		if err != nil {
			return err
		}
		if refused = unconfirmed(process, status); refused != "" {
			return errors.New("something started during the update")
		}
		status.State = updateRestarting
		// Without the record nobody could tell how the update went.
		return save()
	})
	if err == nil {
		return
	}
	if status.Result = refused; refused != "" && !errors.Is(err, ErrGoingBackFailed) {
		return
	}
	status.Result, status.Error = resultInstallFailed, err.Error()
	switch {
	case errors.Is(err, ErrUpdatePending):
		status.Result, status.Installed = resultNotRestarted, true
	case errors.Is(err, ErrOtherRelease):
		status.Result, status.Error = resultOtherRelease, ""
	case errors.Is(err, ErrUpdateBlocked):
		status.Result = resultBlocked
	case errors.Is(err, ErrUpdateTooSlow):
		status.Result, status.Error = resultTooSlow, "" // the result says it all
	}
}

// unconfirmed names what a restart would stop although the user did not agree to
// it, or is empty.
func unconfirmed(process machines.Process, status *machineUpdateStatus) string {
	switch {
	case hasOther(process.RunningSessions, status.StopSessions), status.KeepJobs && process.BackgroundJobs > 0:
		return resultSessionsRunning
	case hasOther(process.Terminals, status.EndTerminals):
		return resultTerminalOpened
	}
	return ""
}

func hasOther(running, confirmed []string) bool {
	return slices.ContainsFunc(running, func(id string) bool { return !slices.Contains(confirmed, id) })
}

// awaitMachine waits until a new process answers and checks its version.
func (s *Server) awaitMachine(ctx context.Context, target updateTarget, before machines.Process, want string) (result, version string) {
	result = resultNoReturn
	deadline := time.Now().Add(s.machineUpdate.returnLimit)
	for time.Now().Before(deadline) {
		select {
		case <-ctx.Done():
			return result, ""
		case <-time.After(s.machineUpdate.returnPoll):
		}
		process, err := target.Process(ctx)
		if errors.Is(err, machines.ErrUnauthorized) {
			return resultUnauthorized, ""
		}
		if err != nil {
			result = resultNoReturn
			continue
		}
		if !before.ReplacedBy(process) {
			result = resultNotRestarted
			continue
		}
		release, err := target.Version(ctx)
		if err != nil {
			result = resultNoReturn
			continue
		}
		if updater.Newer(want, release.Current) {
			return resultOldVersion, release.Current
		}
		return resultUpdated, release.Current
	}
	return result, ""
}
