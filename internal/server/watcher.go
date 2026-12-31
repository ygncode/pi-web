package server

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/fsnotify/fsnotify"
)

// watchFiles dispatches to fsnotify when available, falling back to polling.
// fsnotify gives ~ms-latency reloads; the poller is the safety net for
// platforms / filesystems where inotify or kqueue isn't available
// (e.g. some NFS mounts).
func (s *Server) watchFiles() {
	if err := s.watchFilesFsnotify(); err != nil {
		fmt.Fprintf(os.Stderr, "fsnotify unavailable, falling back to polling: %v\n", err)
		s.wg.Add(1)
		go func() {
			defer s.wg.Done()
			s.watchFilesPolling()
		}()
	}
}

func (s *Server) watchFilesPolling() {
	s.scanForChanges()
	ticker := time.NewTicker(1500 * time.Millisecond)
	defer ticker.Stop()
	for {
		select {
		case <-ticker.C:
			for _, id := range s.scanForChanges() {
				s.noteSessionChanged(id)
			}
		case <-s.stopCh:
			return
		}
	}
}

// scanForChanges returns the sessions created, written or removed since the
// previous scan (on the first scan, all of them).
func (s *Server) scanForChanges() []string {
	entries, err := os.ReadDir(s.sessionsDir)
	if err != nil {
		return nil
	}
	var changed []string
	seen := make(map[string]bool)
	for _, e := range entries {
		if !e.IsDir() {
			continue
		}
		subDir := filepath.Join(s.sessionsDir, e.Name())
		subs, err := os.ReadDir(subDir)
		if err != nil {
			continue
		}
		for _, f := range subs {
			if f.IsDir() || !strings.HasSuffix(f.Name(), ".jsonl") {
				continue
			}
			path := filepath.Join(subDir, f.Name())
			info, err := os.Stat(path)
			if err != nil {
				continue
			}
			seen[f.Name()] = true
			if s.recordModTime(f.Name(), info.ModTime(), info.Size()) {
				changed = append(changed, f.Name())
			}
		}
	}

	s.fileModMu.Lock()
	for id := range s.fileMod {
		if !seen[id] {
			delete(s.fileMod, id)
			delete(s.fileSize, id)
			changed = append(changed, id)
		}
	}
	s.fileModMu.Unlock()
	return changed
}

// fileStamp is a session file's modtime and size as pi-web last saw them.
type fileStamp struct {
	mod  time.Time
	size int64
}

// noteOwnWrite marks the session file's current modtime and size as pi-web's
// own append (rename, label, auto-title), so it is not mistaken for another
// process running the session. Call it right after the write. The one before is kept
// too: until the watcher has seen the new write, fileMod still has that one.
func (s *Server) noteOwnWrite(sessID, path string) {
	info, err := os.Stat(path)
	if err != nil {
		return
	}
	s.fileModMu.Lock()
	if s.ownWrite == nil {
		s.ownWrite = make(map[string][2]fileStamp)
	}
	s.ownWrite[sessID] = [2]fileStamp{{mod: info.ModTime(), size: info.Size()}, s.ownWrite[sessID][0]}
	s.fileModMu.Unlock()
}

// recordModTime updates the last-known modtime and size for a session file
// and broadcasts a reload if the file changed: a later modtime, or the same
// modtime with a different size. Two writes can share a modtime tick
// (coarse filesystem timestamps) yet land in separate debounce windows; the
// second would otherwise never reload. Shared between the polling and
// fsnotify paths so file-mod accounting stays consistent. Reports whether the
// file is new or changed.
func (s *Server) recordModTime(sessID string, mod time.Time, size int64) bool {
	s.fileModMu.Lock()
	lastMod, known := s.fileMod[sessID]
	lastSize, sizeKnown := s.fileSize[sessID]
	s.fileMod[sessID] = mod
	if s.fileSize == nil {
		s.fileSize = make(map[string]int64)
	}
	s.fileSize[sessID] = size
	s.fileModMu.Unlock()
	sameTickResize := sizeKnown && mod.Equal(lastMod) && size != lastSize
	changed := known && (mod.After(lastMod) || sameTickResize)
	if changed {
		s.broadcast(sessID, "reload")
		s.broadcast(globalSessID, "reload")
		// Only the regular server runs auto-title side effects. Development mode
		// still broadcasts reloads from the shared session files.
		if !s.disableBackgroundJobs {
			s.startTask(func(ctx context.Context) {
				s.maybeAutoTitleContext(ctx, sessID)
			})
		}
	}
	// Always recompute status for this session — the running state depends
	// on the live mtime regardless of whether reload was emitted (e.g. the
	// first observation of a brand-new session file).
	s.recomputeAndBroadcastStatus(sessID)
	return changed || !known
}

// watchFilesFsnotify uses kqueue/inotify to react to writes. Project subdirs
// are watched individually (kqueue isn't recursive) and new ones are added
// dynamically when they appear under sessionsDir.
//
// To avoid sending two reloads for one logical write (editors emit multiple
// Write events), reloads are debounced per file with a short timer.
func (s *Server) watchFilesFsnotify() error {
	w, err := fsnotify.NewWatcher()
	if err != nil {
		return err
	}

	if err := w.Add(s.sessionsDir); err != nil {
		_ = w.Close()
		return err
	}

	if entries, err := os.ReadDir(s.sessionsDir); err == nil {
		for _, e := range entries {
			if e.IsDir() {
				_ = w.Add(filepath.Join(s.sessionsDir, e.Name()))
			}
		}
	}

	s.scanForChanges()

	debouncers := newDebouncer(50 * time.Millisecond)
	debDone := make(chan struct{})
	go func() {
		debouncers.run(s)
		close(debDone)
	}()

	s.wg.Add(1)
	go func() {
		defer s.wg.Done()
		defer w.Close()
		defer func() {
			debouncers.stop()
			<-debDone
		}()
		for {
			select {
			case ev, ok := <-w.Events:
				if !ok {
					return
				}
				s.handleFsEvent(w, ev, debouncers)
			case err, ok := <-w.Errors:
				if !ok {
					return
				}
				fmt.Fprintf(os.Stderr, "fsnotify error: %v\n", err)
			case <-s.stopCh:
				return
			}
		}
	}()
	return nil
}

func (s *Server) handleFsEvent(w *fsnotify.Watcher, ev fsnotify.Event, deb *debouncer) {
	if ev.Op&fsnotify.Create != 0 {
		if info, err := os.Stat(ev.Name); err == nil && info.IsDir() {
			_ = w.Add(ev.Name)
			// pi creates a new project's directory and its first session file
			// back to back. A file created before the watch above was added
			// produced no Create event, so its next write would look like a
			// first observation (no reload, no auto-title). Treat files that
			// are already there as just created.
			if entries, err := os.ReadDir(ev.Name); err == nil {
				for _, e := range entries {
					if !e.IsDir() && strings.HasSuffix(e.Name(), ".jsonl") {
						s.noteSessionFileCreated(filepath.Join(ev.Name, e.Name()), deb)
					}
				}
			}
			return
		}
	}
	if !strings.HasSuffix(ev.Name, ".jsonl") {
		// A project folder moved away takes its sessions along without a
		// per-file event.
		if ev.Op&fsnotify.Rename != 0 && filepath.Dir(ev.Name) == filepath.Clean(s.sessionsDir) {
			s.sendSessionIndexEvent("reset")
		}
		return
	}
	if ev.Op&(fsnotify.Remove|fsnotify.Rename) != 0 {
		s.noteSessionChanged(filepath.Base(ev.Name))
	}
	if ev.Op&(fsnotify.Write|fsnotify.Create) == 0 {
		return
	}
	if ev.Op&fsnotify.Create != 0 {
		s.noteSessionFileCreated(ev.Name, deb)
		return
	}
	// Not through the debouncer: it waits for a pause, which a session that
	// writes constantly never gives it.
	s.noteSessionChanged(filepath.Base(ev.Name))
	deb.schedule(ev.Name)
}

func (s *Server) noteSessionFileCreated(path string, deb *debouncer) {
	s.broadcast(globalSessID, "new-session")
	s.noteSessionChanged(filepath.Base(path))
	// Mark newly-created session files as known before the debounced stat.
	// Otherwise a user can open a just-created empty session, send the first
	// chat before the create event is recorded, and the first write is treated
	// as an initial observation instead of a change, so the session page never
	// reloads with the new messages.
	s.fileModMu.Lock()
	if _, known := s.fileMod[filepath.Base(path)]; !known {
		s.fileMod[filepath.Base(path)] = time.Time{}
	}
	s.fileModMu.Unlock()
	deb.schedule(path)
}

type debouncer struct {
	delay  time.Duration
	mu     sync.Mutex
	timers map[string]*time.Timer
	stopCh chan struct{}
	wakeCh chan string
}

func newDebouncer(delay time.Duration) *debouncer {
	return &debouncer{
		delay:  delay,
		timers: make(map[string]*time.Timer),
		stopCh: make(chan struct{}),
		wakeCh: make(chan string, 16),
	}
}

func (d *debouncer) schedule(path string) {
	d.mu.Lock()
	defer d.mu.Unlock()
	if t, ok := d.timers[path]; ok {
		if t.Reset(d.delay) {
			// Timer was still pending; successfully rescheduled.
			return
		}
		// Timer already fired but hasn't been removed from the map yet
		// (the callback hasn't acquired d.mu yet). Remove it and fall
		// through to create a fresh timer so we don't double-fire.
		delete(d.timers, path)
	}
	d.timers[path] = time.AfterFunc(d.delay, func() {
		d.mu.Lock()
		delete(d.timers, path)
		d.mu.Unlock()
		select {
		case d.wakeCh <- path:
		case <-d.stopCh:
		}
	})
}

func (d *debouncer) run(s *Server) {
	for {
		select {
		case path := <-d.wakeCh:
			info, err := os.Stat(path)
			if err != nil {
				continue
			}
			s.recordModTime(filepath.Base(path), info.ModTime(), info.Size())
		case <-d.stopCh:
			return
		}
	}
}

func (d *debouncer) stop() {
	close(d.stopCh)
	d.mu.Lock()
	for _, t := range d.timers {
		t.Stop()
	}
	d.timers = nil
	d.mu.Unlock()
}
