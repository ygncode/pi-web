package server

import (
	"context"
	"encoding/json"
	"net/url"
	"slices"
	"strings"
	"sync"
	"time"
	"unicode"

	"pi-web/internal/machines"
)

const (
	runEndsPath = "/api/run-ends"
	// A machine that is off or too old is asked this often.
	runEndsMaxRetry = time.Minute
	// A machine can cause this many notifications at once, and then one more
	// per machinePushInterval.
	maxMachinePushes    = 20
	machinePushInterval = time.Minute

	maxSessionIDLength   = 255
	maxScheduleNameRunes = 100
)

// followMachineRuns sends a push for every run that finishes on one of the hub's
// machines, and looks at the sessions of swarms there. It is connected to all of them while
// a browser is subscribed, else only to those with such sessions.
func (s *Server) followMachineRuns(ctx context.Context) {
	var followers sync.WaitGroup
	defer followers.Wait()
	following := machineFollowers{}
	onWebsite := map[string]context.CancelFunc{}
	for {
		withSwarms := s.awayMachines()
		s.followWebsite(ctx, &followers, onWebsite, withSwarms)
		var list []machines.Machine
		var err error
		// Like the proxy, never use a stored token once the hub has none.
		if s.auth != nil && s.auth.Enabled() && s.machines != nil {
			hasPush := s.push != nil && s.push.HasSubscriptions()
			if hasPush || len(withSwarms) > 0 {
				list, err = s.machines.List()
			}
			list = slices.DeleteFunc(slices.Clone(list), func(machine machines.Machine) bool { return !hasPush && !withSwarms[machine.ID] })
		}
		if err == nil {
			following.update(ctx, list, func(ctx context.Context, machine machines.Machine) {
				followers.Go(func() {
					signs := make(chan struct{}, 1)
					s.awaySigns.Store(machine.ID, signs)
					look := func() { s.lookAtMachine(machine.ID) }
					followers.Go(func() { s.watchAway(ctx, machines.Remote{Machine: machine}, signs) })
					notify := s.machineRunNotifier(ctx, machine.ID)
					// Also when there is no connection: an old pi-web does not say when runs end.
					machines.Follow(ctx, machine, runEndsPath, runEndsMaxRetry, func(event machines.Event) {
						notify(event)
						look()
					}, func(bool) { look() })
				})
			})
		}
		select {
		case <-s.machinePushChange:
		case <-ctx.Done():
			return
		}
	}
}

// machinePushesChanged makes followMachineRuns look again at who is subscribed
// and which machines there are.
func (s *Server) machinePushesChanged() {
	select {
	case s.machinePushChange <- struct{}{}:
	default: // it will look anyway
	}
}

// machineRunNotifier handles the events of one machine. That machine is not
// trusted: it can say which of its sessions finished, and nothing else.
func (s *Server) machineRunNotifier(ctx context.Context, machineID string) func(machines.Event) {
	since := s.now().Round(0)
	var epoch string
	var seq int64
	return func(event machines.Event) {
		var end runEnd
		if event.Name != runEndEvent || json.Unmarshal([]byte(event.Data), &end) != nil || !validMachineSessionID(end.SessionID) {
			return
		}
		if end.Epoch == s.runEnds.epoch {
			return // this pi-web, added to its own list
		}
		if end.Epoch == epoch && end.Seq <= seq {
			return // sent again after a reconnect
		}
		epoch, seq = end.Epoch, end.Seq
		now := s.now().Round(0)
		if end.AgeMs < 0 || end.AgeMs > runEndMaxAge.Milliseconds() ||
			now.Add(-time.Duration(end.AgeMs)*time.Millisecond).Before(since) {
			return
		}
		// Looked up now, because it can have been renamed or removed since.
		machine, ok := s.machines.Lookup(machineID)
		if !ok || ctx.Err() != nil {
			return
		}
		if s.push == nil {
			return
		}
		if starter, err := s.swarms.AwayStartedBy(machineID, end.SessionID); err == nil && s.listedFrom(starter) != "" {
			return // the swarm tells, see watchAway
		}
		if !s.mayTell(machineID) {
			return
		}
		end.Schedule = cleanScheduleName(end.Schedule)
		s.startTask(func(context.Context) { s.push.NotifyMachineDone(machine, end) })
	}
}

// machineAllowance is how many notifications a machine can cause now.
type machineAllowance struct {
	left      float64
	countedAt time.Time
}

// mayTell takes one of them, for an ordinary push and for news of a swarm.
func (s *Server) mayTell(machineID string) bool {
	s.allowancesMu.Lock()
	defer s.allowancesMu.Unlock()
	now := s.now().Round(0)
	allowance, ok := s.allowances[machineID]
	if !ok {
		allowance = machineAllowance{maxMachinePushes, now}
	}
	earned := max(0, now.Sub(allowance.countedAt)).Minutes() / machinePushInterval.Minutes()
	allowance = machineAllowance{min(allowance.left+earned, maxMachinePushes), now}
	isAllowed := allowance.left >= 1
	if isAllowed {
		allowance.left--
	}
	if s.allowances == nil {
		s.allowances = make(map[string]machineAllowance)
	}
	s.allowances[machineID] = allowance
	return isAllowed
}

func validMachineSessionID(id string) bool {
	return strings.HasSuffix(id, ".jsonl") && len(id) <= maxSessionIDLength &&
		!strings.ContainsFunc(id, func(r rune) bool { return r == '/' || r == '\\' || !unicode.IsPrint(r) })
}

func cleanScheduleName(name string) string {
	printable := strings.Map(func(r rune) rune {
		const emojiJoiner = '\u200d'
		if unicode.IsPrint(r) || r == emojiJoiner {
			return r
		}
		return -1
	}, name)
	runes := []rune(strings.TrimSpace(printable))
	if len(runes) > maxScheduleNameRunes {
		return string(runes[:maxScheduleNameRunes-1]) + "…"
	}
	return string(runes)
}

// machineSessionURL is the hub's own page for a session on a machine.
func machineSessionURL(machineID, sessionID string) string {
	return "/m/" + machineID + "/session?id=" + url.QueryEscape(sessionID)
}
