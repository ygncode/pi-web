package server

import (
	"context"

	"pi-web/internal/machines"
)

// machineFollowers runs one follower per machine in the hub's list.
type machineFollowers map[string]followedMachine

type followedMachine struct {
	machines.Machine
	stop context.CancelFunc
}

// update starts followers for new machines and stops those of removed ones,
// whose ids it returns. A machine with another URL or token is followed anew.
func (f machineFollowers) update(ctx context.Context, list []machines.Machine, follow func(context.Context, machines.Machine)) (removed []string) {
	listed := map[string]bool{}
	for _, machine := range list {
		if listed[machine.ID] || !machines.ValidID(machine.ID) {
			continue
		}
		listed[machine.ID] = true
		current, known := f[machine.ID]
		if known && current.URL == machine.URL && current.Token == machine.Token {
			continue
		}
		if known {
			current.stop()
		}
		machineCtx, stop := context.WithCancel(ctx)
		f[machine.ID] = followedMachine{machine, stop}
		follow(machineCtx, machine)
	}
	for id, machine := range f {
		if !listed[id] {
			machine.stop()
			delete(f, id)
			removed = append(removed, id)
		}
	}
	return removed
}
