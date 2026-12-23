package server

import (
	"testing"
	"time"
)

// A file is reported changed on a later modtime, or the same modtime with a
// different size: two writes inside one modtime tick that land in separate
// debounce windows must still produce a reload for the second one.
func TestRecordModTimeReloadDecision(t *testing.T) {
	t0 := time.Date(2026, 12, 23, 10, 0, 0, 0, time.UTC)
	tests := []struct {
		name       string
		known      bool
		knownSize  bool
		lastMod    time.Time
		lastSize   int64
		mod        time.Time
		size       int64
		wantReload bool
	}{
		{name: "later modtime", known: true, knownSize: true, lastMod: t0, lastSize: 10, mod: t0.Add(time.Millisecond), size: 10, wantReload: true},
		{name: "same tick, grew", known: true, knownSize: true, lastMod: t0, lastSize: 10, mod: t0, size: 25, wantReload: true},
		{name: "same tick, shrank", known: true, knownSize: true, lastMod: t0, lastSize: 25, mod: t0, size: 10, wantReload: true},
		{name: "same tick, same size (spurious event)", known: true, knownSize: true, lastMod: t0, lastSize: 10, mod: t0, size: 10, wantReload: false},
		{name: "older modtime, different size", known: true, knownSize: true, lastMod: t0, lastSize: 10, mod: t0.Add(-time.Second), size: 30, wantReload: false},
		{name: "first observation", known: false, mod: t0, size: 10, wantReload: false},
		{name: "known by modtime only (pre-size state)", known: true, knownSize: false, lastMod: t0, mod: t0, size: 10, wantReload: false},
		{name: "created (zero modtime), then written", known: true, knownSize: false, lastMod: time.Time{}, mod: t0, size: 10, wantReload: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := &Server{
				sessionsDir: t.TempDir(),
				fileMod:     map[string]time.Time{},
				fileSize:    map[string]int64{},
				clients:     make([]*sseClient, 0),
				lastKnown:   make(map[string]struct{}),
				now:         func() time.Time { return t0.Add(time.Hour) },
				// Auto-title is a background side effect of a reload; keep it off.
				disableBackgroundJobs: true,
			}
			if tt.known {
				s.fileMod["s.jsonl"] = tt.lastMod
			}
			if tt.knownSize {
				s.fileSize["s.jsonl"] = tt.lastSize
			}
			client := s.addClient("s.jsonl")
			defer s.removeClient(client)

			s.recordModTime("s.jsonl", tt.mod, tt.size)

			if got := drainBroadcast(t, client, 50*time.Millisecond); got != tt.wantReload {
				t.Fatalf("reload = %v, want %v", got, tt.wantReload)
			}
			if s.fileSize["s.jsonl"] != tt.size || !s.fileMod["s.jsonl"].Equal(tt.mod) {
				t.Errorf("recorded %v/%d, want %v/%d", s.fileMod["s.jsonl"], s.fileSize["s.jsonl"], tt.mod, tt.size)
			}
		})
	}
}

// Two writes in one modtime tick, observed separately (two debounce
// windows): both reload.
func TestRecordModTimeTwoWritesOneTick(t *testing.T) {
	t0 := time.Date(2026, 12, 23, 10, 0, 0, 0, time.UTC)
	s := &Server{
		sessionsDir:           t.TempDir(),
		fileMod:               map[string]time.Time{"s.jsonl": t0.Add(-time.Second)},
		fileSize:              map[string]int64{"s.jsonl": 100},
		clients:               make([]*sseClient, 0),
		lastKnown:             make(map[string]struct{}),
		now:                   func() time.Time { return t0.Add(time.Hour) },
		disableBackgroundJobs: true,
	}
	client := s.addClient("s.jsonl")
	defer s.removeClient(client)

	s.recordModTime("s.jsonl", t0, 150) // first write
	if !drainBroadcast(t, client, 50*time.Millisecond) {
		t.Fatal("first write: no reload")
	}
	// The SSE writer clears the coalescing flag once it sends the event
	// (events.go); a queued, unsent reload would absorb the second one.
	client.mu.Lock()
	delete(client.queued, "reload")
	client.mu.Unlock()
	s.recordModTime("s.jsonl", t0, 210) // second write, same tick
	if !drainBroadcast(t, client, 50*time.Millisecond) {
		t.Fatal("second write in the same modtime tick: no reload (page would stay one entry behind)")
	}
}
