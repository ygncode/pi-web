package server

import (
	"context"
	"encoding/json"
	"net/url"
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
// machines. It is connected to them only while a browser is subscribed.
func (s *Server) followMachineRuns(ctx context.Context) {
	var followers sync.WaitGroup
	defer followers.Wait()
	following := machineFollowers{}
	for {
		var list []machines.Machine
		var err error
		// Like the proxy, never use a stored token once the hub has none.
		if s.push.HasSubscriptions() && s.auth.Enabled() {
			list, err = s.machines.List()
		}
		if err == nil {
			following.update(ctx, list, func(ctx context.Context, machine machines.Machine) {
				followers.Go(func() {
					machines.Follow(ctx, machine, runEndsPath, runEndsMaxRetry, s.machineRunNotifier(ctx, machine.ID), func(bool) {})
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
	allowance, countedAt := float64(maxMachinePushes), since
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
		earned := max(0, now.Sub(countedAt)).Minutes() / machinePushInterval.Minutes()
		allowance, countedAt = min(allowance+earned, maxMachinePushes), now
		if allowance < 1 {
			return
		}
		// Looked up now, because it can have been renamed or removed since.
		machine, ok := s.machines.Lookup(machineID)
		if !ok || ctx.Err() != nil {
			return
		}
		allowance--
		end.Schedule = cleanScheduleName(end.Schedule)
		s.startTask(func(context.Context) { s.push.NotifyMachineDone(machine, end) })
	}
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
