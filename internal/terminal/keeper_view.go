package terminal

import (
	"fmt"
	"os"
	"sync"
	"time"
)

const (
	// keeperRetry is how soon pi-web asks again, up to keeperMaxRetry.
	keeperRetry    = time.Second
	keeperMaxRetry = 30 * time.Second
)

// keeperView keeps the terminals of a Manager and the shells of its keeper the same: a
// shell that pi-web does not show would run on without anybody seeing it. While the
// terminal is on, pi-web takes it; while it is off, it ends.
type keeperView struct {
	manager *Manager
	client  *KeeperClient
	wake    chan struct{}
	stopped chan struct{}
	stop    func()
	// ended are shells that somebody ended here. The keeper may not know it yet.
	ended map[string]bool // guarded by manager.mu
}

// UseKeeper makes new terminals of this computer survive a restart of pi-web, and shows
// those again that went on without it. Call it only in the one pi-web of this agent folder,
// then SetOn, and before any page can connect TakeBack. The website's terminals stay
// children of pi-web: at each start it is not known yet whose account they are for.
func (m *Manager) UseKeeper(client *KeeperClient) {
	v := &keeperView{manager: m, client: client, wake: make(chan struct{}, 1), stopped: make(chan struct{}), ended: map[string]bool{}}
	v.stop = sync.OnceFunc(func() { close(v.stopped) })
	m.mu.Lock()
	m.keeper = v
	m.mu.Unlock()
}

// TakeBack shows the shells of the keeper. What it cannot do now it goes on trying.
func (m *Manager) TakeBack() error {
	m.mu.Lock()
	v := m.keeper
	m.mu.Unlock()
	_, err := v.compare()
	go v.follow()
	if err != nil {
		v.look()
	}
	return err
}

// look makes follow compare soon.
func (v *keeperView) look() {
	select {
	case v.wake <- struct{}{}:
	default:
	}
}

func (v *keeperView) follow() {
	var gone <-chan struct{} // of the connection that tells the keeper of pi-web
	leave := func() {}
	defer func() { leave() }()
	var again <-chan time.Time
	retry := keeperRetry
	v.look()
	for {
		select {
		case <-v.stopped:
			return
		case <-gone:
			gone, leave = nil, func() {}
		case <-v.wake:
		case <-again:
		}
		again = nil
		holds, err := v.compare()
		if err == nil && holds && gone == nil {
			gone, leave, err = v.client.stay()
			if err != nil {
				gone, leave = nil, func() {}
			}
		}
		if err != nil {
			fmt.Fprintf(os.Stderr, "terminal: the keeper: %v\n", err)
			again = time.After(retry)
			retry = min(2*retry, keeperMaxRetry)
			continue
		}
		retry = keeperRetry
	}
}

// compare returns whether there is a keeper. An error means that it has to be done again.
func (v *keeperView) compare() (isThere bool, err error) {
	m := v.manager
	kept, err := v.client.list()
	if isNotThere(err) {
		return false, nil
	}
	if err != nil {
		return true, err
	}
	var ending, taking []Kept
	m.mu.Lock()
	if m.closed || !m.isDecided {
		m.mu.Unlock()
		return true, nil
	}
	listed := map[string]bool{}
	for _, each := range kept {
		listed[each.ID] = true
		_, isStarting := m.starting[each.ID]
		switch {
		case !m.on || v.ended[each.ID] || each.Kind != keptOwn:
			ending = append(ending, each)
		case m.terminals[each.ID] == nil && !isStarting:
			taking = append(taking, each)
		}
	}
	for id := range v.ended {
		if !listed[id] {
			delete(v.ended, id)
		}
	}
	m.mu.Unlock()

	if len(ending) > 0 {
		ids := make([]string, len(ending))
		for i, each := range ending {
			ids[i] = each.ID
		}
		if err := v.client.end(ids...); err != nil {
			return true, err
		}
	}
	for _, each := range taking {
		if takeErr := v.take(each); takeErr != nil {
			err = takeErr
		}
	}
	return true, err
}

func (v *keeperView) take(kept Kept) error {
	m := v.manager
	sh, backlog, err := v.client.attach(kept.ID)
	if err != nil {
		return err
	}
	t := newTerminal(kept.Info, sh, kept.Cols, kept.Rows)
	// Before a page connects: it answers what programs ask, but not in old output.
	t.history.write(backlog)
	m.mu.Lock()
	isWanted := m.on && !m.closed && !v.ended[kept.ID] && m.terminals[kept.ID] == nil
	if isWanted {
		m.runLocked(t)
	}
	m.mu.Unlock()
	if !isWanted {
		// Turned off meanwhile: the next look ends it.
		v.look()
		return sh.Close()
	}
	m.onChange()
	return nil
}
