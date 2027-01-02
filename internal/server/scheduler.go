package server

import (
	"context"
	"errors"
	"fmt"
	"os"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/control"
	"pi-web/internal/rpc"
	"pi-web/internal/schedules"
	"pi-web/internal/sessions"
	"pi-web/internal/workers"
)

// scheduleTickInterval is how often the scheduler re-evaluates due schedules.
// Cron is minute-resolution, so a sub-minute tick keeps firing within a few
// seconds of the target time.
const scheduleTickInterval = 30 * time.Second

// scheduleState tracks, per schedule, the next time it should fire and the
// cron/timezone signature it was computed from (so edits force a recompute).
type scheduleState struct {
	next time.Time
	sig  string
}

func scheduleSig(sc schedules.Schedule) string {
	return sc.CronExpr + "|" + sc.Timezone
}

// runScheduler ticks until stopped, firing any schedule whose next occurrence
// has arrived. Missed occurrences (while the process was down) are skipped:
// a schedule's first evaluation computes its next fire from now, never the past.
func (s *Server) runScheduler(stop <-chan struct{}, interval time.Duration) {
	state := make(map[string]scheduleState)
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	for {
		s.evaluateSchedules(state)
		select {
		case <-ticker.C:
		case <-stop:
			return
		}
	}
}

func (s *Server) evaluateSchedules(state map[string]scheduleState) {
	if s.schedules == nil {
		return
	}
	list, err := s.schedules.List()
	if err != nil {
		fmt.Fprintf(os.Stderr, "scheduler: list schedules: %v\n", err)
		return
	}
	now := s.now()
	seen := make(map[string]bool, len(list))
	for _, sc := range list {
		seen[sc.ID] = true
		if !sc.Enabled || sc.IsManual() {
			delete(state, sc.ID)
			continue
		}
		sig := scheduleSig(sc)
		st, ok := state[sc.ID]
		if !ok || st.sig != sig {
			next, err := schedules.NextFire(sc.CronExpr, sc.Timezone, now)
			if err != nil {
				fmt.Fprintf(os.Stderr, "scheduler: %q invalid cron %q: %v\n", sc.Name, sc.CronExpr, err)
				delete(state, sc.ID)
				continue
			}
			state[sc.ID] = scheduleState{next: next, sig: sig}
			continue
		}
		if now.Before(st.next) {
			continue
		}
		if !s.mayRunLeft(s.leftBy(control.LeftSchedule, sc.ID)) {
			continue // it waits for the website's list, or endLeft switches it off
		}
		sc := sc
		s.startTask(func(ctx context.Context) {
			if _, err := s.fireSchedule(ctx, sc); err != nil && !errors.Is(err, context.Canceled) {
				fmt.Fprintf(os.Stderr, "scheduler: fire %q: %v\n", sc.Name, err)
			}
		})
		next, err := schedules.NextFire(sc.CronExpr, sc.Timezone, now)
		if err != nil {
			delete(state, sc.ID)
			continue
		}
		state[sc.ID] = scheduleState{next: next, sig: sig}
	}
	for id := range state {
		if !seen[id] {
			delete(state, id)
		}
	}
}

// scheduleNameForSession reports whether a session was created by a schedule,
// returning the schedule's name. Used to route schedule-specific notifications.
func (s *Server) scheduleNameForSession(sessionID string) (string, bool) {
	if s.schedules == nil {
		return "", false
	}
	return s.schedules.ScheduleNameForSession(sessionID)
}

// scheduleStartError is why the scheduled run that created the session never
// started. Empty once the session has a message: it was used after all.
func (s *Server) scheduleStartError(sessionID string) string {
	if s.schedules == nil {
		return ""
	}
	message := s.schedules.RunErrorForSession(sessionID)
	if message == "" {
		return ""
	}
	resolved, err := s.resolveSummary(sessionID)
	if err != nil || resolved.Session.MessageCount > 0 {
		return ""
	}
	return message
}

// fireSchedule fires the schedule and waits until pi has its instructions.
func (s *Server) fireSchedule(ctx context.Context, sc schedules.Schedule) (string, error) {
	sessionID, start, err := s.beginScheduleRun(sc)
	if err != nil {
		return sessionID, err
	}
	return sessionID, start(ctx)
}

// beginScheduleRun records the run and creates its session, which reports
// running from here on. start, to be called exactly once, starts pi and sends
// the instructions, which takes seconds. Its error is in the run log too.
func (s *Server) beginScheduleRun(sc schedules.Schedule) (sessionID string, start func(context.Context) error, err error) {
	if s.schedules == nil {
		return "", nil, errors.New("schedules unavailable")
	}
	fired := s.now().UTC()
	runID, err := s.schedules.RecordRun(schedules.Run{
		ScheduleID: sc.ID,
		FiredAt:    fired.Format(time.RFC3339),
		Status:     schedules.RunStatusRunning,
	})
	if err != nil {
		return "", nil, fmt.Errorf("record run: %w", err)
	}
	failed := func(err error) {
		// The run log is for the user's browser, like the session next to it.
		message := workers.ForBrowser(err)
		switch {
		case errors.Is(err, context.DeadlineExceeded):
			message = "pi did not answer in time"
		case errors.Is(err, context.Canceled):
			message = "pi-web was stopped before pi had started"
		}
		if err := s.schedules.FailRun(runID, message); err != nil {
			fmt.Fprintf(os.Stderr, "scheduler: record failed run of %q: %v\n", sc.Name, err)
		}
	}
	defer func() {
		if err != nil {
			failed(err)
		}
	}()
	_ = s.schedules.SetLastRun(sc.ID, fired)

	path := strings.TrimSpace(sc.ProjectPath)
	if path == "" {
		if path, err = os.UserHomeDir(); err != nil {
			return "", nil, err
		}
	}
	filename, err := sessions.CreateSessionFile(s.sessionsDir, path)
	if err != nil {
		return "", nil, fmt.Errorf("create session: %w", err)
	}
	// Through the cache, which the running status takes the project from.
	resolved, err := s.resolveSummary(filename)
	if err != nil {
		return "", nil, fmt.Errorf("resolve session: %w", err)
	}
	sessionID = resolved.Session.ID
	callerID, err := s.leftBy(control.LeftSchedule, sc.ID)
	if err != nil {
		return "", nil, err
	}
	if callerID != "" {
		if err := s.control.Leave(control.Left{Kind: control.LeftSession, ID: sessionID, CallerID: callerID}); err != nil {
			return "", nil, err
		}
	}
	if err := s.schedules.AttachSession(runID, sessionID, filename); err != nil {
		fmt.Fprintf(os.Stderr, "scheduler: attach session: %v\n", err)
	}

	if s.chatSender == nil {
		return sessionID, nil, errors.New("chat unavailable")
	}
	startRun, err := s.chatSender.StartRun(sessionID, resolved.Path, workers.NewRun{
		ModelProvider: sc.ModelProvider,
		ModelID:       sc.ModelID,
		ThinkingLevel: sc.ThinkingLevel,
		Request:       chat.Request{Message: sessions.WithoutRuleLines(sc.Instructions)},
		Failed:        failed,
	})
	if err != nil {
		return sessionID, nil, err
	}
	s.recomputeAndBroadcastStatus(sessionID)
	return sessionID, func(ctx context.Context) error {
		err := startRun(ctx)
		if err != nil {
			// pi reports the end of a run only if it started one.
			s.BroadcastRunEvent(sessionID, rpc.RunEvent{State: rpc.RunStateIdle})
		}
		return err
	}, nil
}
