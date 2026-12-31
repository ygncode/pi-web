package terminal

import (
	"slices"
	"sync"
	"time"
)

// Terminals of the piremotecontrol website survive a restart of pi-web only with a yes of
// the website: their browser is still signed in, to the account of this computer. Until
// then they wait: nobody sees them, neither their name nor their output, also not this
// computer's own pages. In doubt they end.

// keptForWebsite is guarded by Manager.mu.
type keptForWebsite struct {
	// offRevision comes from the settings database and survives pi-web's restart.
	offRevision int64
	// enrollment is the connection of this computer now, "" without one.
	enrollment string
	// isDecided: it is known whether there is one. Before that nothing ends.
	isDecided bool
	// mayReturn is from the start of pi-web until the website has answered once.
	mayReturn bool
	// changes counts each time that the website lost its terminals here. What was asked
	// from the keeper before that does not come back after it.
	changes int
	waiting map[string]Kept
	// confirms: the website says who is still signed in. An older one does not.
	confirms bool
	signIns  map[string]time.Time
}

func (k Kept) ownedInfo() Info {
	info := k.Info
	if k.Website != nil {
		info.Owner = k.Website.Owner
	}
	return info
}

// WebsiteConnects is called before each try to connect, with the name of the connection.
// Only at the first call, right after the start of pi-web, there can be shells that wait.
func (m *Manager) WebsiteConnects(enrollment string) {
	m.mu.Lock()
	k, keeper := &m.kept, m.keeper
	if !k.isDecided {
		k.isDecided, k.mayReturn = true, enrollment != ""
	} else if k.enrollment != enrollment {
		m.noneReturnsLocked()
	}
	k.enrollment = enrollment
	m.mu.Unlock()
	if keeper != nil {
		// Now, so that Owners can name them to the website.
		if _, err := keeper.compare(); err != nil {
			keeper.look()
		}
	}
}

// mayWaitLocked notes a shell of the website that this pi-web does not show, or says that
// it has to end.
func (m *Manager) mayWaitLocked(kept Kept) bool {
	k := &m.kept
	if !k.isDecided {
		return true
	}
	if !k.mayReturn || kept.Website.Enrollment != k.enrollment || kept.Website.Owner == "" || m.signedOut[kept.Website.Owner] {
		return false
	}
	if k.waiting == nil {
		k.waiting = map[string]Kept{}
	}
	k.waiting[kept.ID] = kept
	return true
}

func (m *Manager) noneReturnsLocked() {
	m.kept.isDecided, m.kept.mayReturn = true, false
	m.kept.changes++
	m.dropWaitingLocked(func(Kept) bool { return true })
}

func (m *Manager) dropWaitingLocked(which func(Kept) bool) {
	for id, kept := range m.kept.waiting {
		if which(kept) {
			delete(m.kept.waiting, id)
			m.keeper.ended[id] = true
		}
	}
}

// ConfirmWebsite is the website's answer each time that it is connected: owners are the
// browsers, of those that Owners named, that are still signed in. hasAnswer is false for an
// older website, or when it could not tell. Those that wait come back or end. When
// ConfirmWebsite returns they are in the list, because a page that does not find its
// terminal there takes it for ended.
func (m *Manager) ConfirmWebsite(owners []string, hasAnswer bool) {
	m.mu.Lock()
	k, keeper := &m.kept, m.keeper
	k.confirms, k.mayReturn = hasAnswer, false
	isSignedIn := func(owner string) bool { return hasAnswer && slices.Contains(owners, owner) && !m.signedOut[owner] }
	m.dropWaitingLocked(func(kept Kept) bool { return !isSignedIn(kept.Website.Owner) })
	returning, changes := k.waiting, k.changes
	k.waiting = nil
	for id, kept := range returning {
		m.starting[id] = kept.ownedInfo() // keeps its place, and compare away
	}
	var ending []*Terminal
	if hasAnswer {
		ending = m.takeLocked(func(t *Terminal) bool { return t.Owner != "" && !isSignedIn(t.Owner) })
	}
	m.mu.Unlock()
	m.endAll(ending)

	var taking sync.WaitGroup
	for id, kept := range returning {
		taking.Go(func() {
			owner := kept.Website.Owner
			// Again once pi-web has it: a sign-out can have come meanwhile.
			err := keeper.take(kept, func() bool { return m.on && !m.signedOut[owner] && m.kept.changes == changes })
			m.mu.Lock()
			defer m.mu.Unlock()
			delete(m.starting, id)
			if err != nil || m.terminals[id] == nil {
				keeper.ended[id] = true
			}
		})
	}
	taking.Wait()
	if keeper != nil {
		keeper.look()
	}
	m.WebsiteAnswered()
}

// websiteToKeep is what the keeper needs for a terminal of owner. isKept is false when it
// has to be a child of pi-web, because it could not come back.
func (m *Manager) websiteToKeep(owner string, offRevision int64) (website *KeptWebsite, isKept bool) {
	if owner == "" {
		return nil, true
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	signIn := time.Until(m.kept.signIns[owner])
	if m.kept.enrollment == "" || !m.kept.confirms || signIn <= 0 {
		return nil, false
	}
	return &KeptWebsite{Enrollment: m.kept.enrollment, Owner: owner, OffRevision: offRevision, KeptLeft: KeptLeft{LineLeft: keeperAlone, SignInLeft: signIn}}, true
}

// WebsiteAnswered is called whenever the website has just answered over the line. Without
// a line a sign-out cannot reach this computer, so the shells end some time after that.
func (m *Manager) WebsiteAnswered() {
	m.extend(func(*Terminal) bool { return true }, KeptLeft{LineLeft: keeperAlone})
}

// NoteWebsiteSignIn: the sign-in of owner ends at until, unless the browser renews it.
func (m *Manager) NoteWebsiteSignIn(owner string, until time.Time) {
	m.mu.Lock()
	if m.kept.signIns == nil {
		m.kept.signIns = map[string]time.Time{}
	}
	isNew := !m.kept.signIns[owner].Equal(until)
	m.kept.signIns[owner] = until
	m.mu.Unlock()
	if left := time.Until(until); isNew && left > 0 {
		m.extend(func(t *Terminal) bool { return t.Owner == owner }, KeptLeft{SignInLeft: left})
	}
}

func (m *Manager) extend(which func(*Terminal) bool, left KeptLeft) {
	m.mu.Lock()
	var shells []*keptShell
	for _, t := range m.terminals {
		if sh, isKept := t.shell.(*keptShell); isKept && t.Owner != "" && which(t) {
			shells = append(shells, sh)
		}
	}
	m.mu.Unlock()
	for _, sh := range shells {
		_ = sh.extend(left) // a broken connection ends it, see keeperView.compare
	}
}
