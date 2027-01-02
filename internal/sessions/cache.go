package sessions

import (
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"
)

// keepConversation is how long a parsed conversation stays in memory after its last use.
// It takes several times the space of its file. An open page of a running session asks
// again with every change; after a longer pause the file is parsed again.
const keepConversation = 5 * time.Minute

type cacheEntry struct {
	modTime time.Time
	size    int64
	dirName string
	summary SessionSummary
	parsed  parsedSummary
}

// sessionCacheEntry is keyed on modtime and size: two writes within one
// modtime tick (coarse filesystem timestamps) leave the modtime unchanged, and
// an append always changes the size, so a modtime-only key could serve a
// stale parse.
type sessionCacheEntry struct {
	mu      sync.Mutex // held while the file is read
	modTime time.Time
	size    int64
	session Session
	parsed  parsedSession
	unused  *time.Timer // frees session and parsed

	project string // of session; guarded by Cache.mu
}

type Cache struct {
	reading      sync.Mutex // held while LoadAll reads files; taken before mu
	mu           sync.Mutex
	entries      map[string]cacheEntry         // keyed by full file path
	pathIndex    map[string]string             // filename -> full file path
	sessionCache map[string]*sessionCacheEntry // path -> full parsed session
	titles       map[string]parsedTitles       // path -> auto-titler's inputs

	parses int // diagnostic: number of ParseSummary calls
	hits   int // diagnostic: number of cache hits
}

func NewCache() *Cache {
	return &Cache{
		entries:      make(map[string]cacheEntry),
		pathIndex:    make(map[string]string),
		sessionCache: make(map[string]*sessionCacheEntry),
		titles:       make(map[string]parsedTitles),
	}
}

// LoadAll returns summaries for every session under dir. Files whose modtime
// hasn't changed since the previous call are returned from the cache; files
// that are new or modified are re-parsed; files that have disappeared are
// evicted. It also maintains a path index for O(1) lookup by filename.
func (c *Cache) LoadAll(dir string) ([]SessionSummary, error) {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}

	// Collect all files to consider, along with their info, before locking.
	type fileRecord struct {
		path    string
		dirName string
		name    string
		modTime time.Time
		size    int64
	}
	var records []fileRecord
	for _, e := range entries {
		if !e.IsDir() {
			continue
		}
		subDir := filepath.Join(dir, e.Name())
		subs, err := os.ReadDir(subDir)
		if err != nil {
			continue
		}
		for _, f := range subs {
			if f.IsDir() || !strings.HasSuffix(f.Name(), ".jsonl") {
				continue
			}
			info, err := f.Info()
			if err != nil {
				continue
			}
			records = append(records, fileRecord{
				path:    filepath.Join(subDir, f.Name()),
				dirName: e.Name(),
				name:    f.Name(),
				modTime: info.ModTime(),
				size:    info.Size(),
			})
		}
	}

	c.mu.Lock()

	// Determine which files need parsing (new or modified).
	type parseWork struct {
		rec    fileRecord
		parsed parsedSummary
	}
	var toparse []parseWork
	seen := make(map[string]struct{}, len(records))
	cached := make([]SessionSummary, 0, len(records))

	for _, rec := range records {
		seen[rec.path] = struct{}{}
		ce, ok := c.entries[rec.path]
		if ok && ce.modTime.Equal(rec.modTime) && ce.size == rec.size && ce.dirName == rec.dirName {
			c.hits++
			cached = append(cached, ce.summary)
		} else {
			toparse = append(toparse, parseWork{rec, ce.parsed})
		}
	}

	// Evict files no longer present.
	for p := range c.entries {
		if _, ok := seen[p]; !ok {
			delete(c.entries, p)
			delete(c.pathIndex, filepath.Base(p))
			delete(c.sessionCache, p)
			delete(c.titles, p)
		}
	}

	c.mu.Unlock()

	if len(toparse) == 0 {
		SortSummariesByActivity(cached)
		return cached, nil
	}

	// After a start every open page asks at once, and all files are new. One of them
	// reads the files, the others wait and take what it found.
	c.reading.Lock()
	defer c.reading.Unlock()
	c.mu.Lock()
	toparse = slices.DeleteFunc(toparse, func(w parseWork) bool {
		ce, ok := c.entries[w.rec.path]
		if !ok || !ce.modTime.Equal(w.rec.modTime) || ce.size != w.rec.size || ce.dirName != w.rec.dirName {
			return false
		}
		c.hits++
		cached = append(cached, ce.summary)
		return true
	})
	c.mu.Unlock()

	// Parse files concurrently.
	type result struct {
		rec     fileRecord
		summary SessionSummary
		parsed  parsedSummary
		err     error
	}
	results := make([]result, len(toparse))
	var wg sync.WaitGroup
	// Use higher concurrency — SSDs handle many concurrent reads well.
	concurrency := len(toparse)
	if concurrency > 32 {
		concurrency = 32
	}
	if concurrency < 1 {
		concurrency = 1
	}
	sem := make(chan struct{}, concurrency)
	for i, w := range toparse {
		wg.Add(1)
		go func(i int, w parseWork) {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
			summary, parsed, err := w.parsed.update(w.rec.path, w.rec.dirName, w.rec.name)
			results[i] = result{rec: w.rec, summary: summary, parsed: parsed, err: err}
		}(i, w)
	}
	wg.Wait()

	c.mu.Lock()
	summaries := make([]SessionSummary, 0, len(records))
	summaries = append(summaries, cached...)
	for _, res := range results {
		if res.err != nil {
			continue
		}
		c.parses++
		c.entries[res.rec.path] = cacheEntry{
			modTime: res.rec.modTime,
			size:    res.rec.size,
			dirName: res.rec.dirName,
			summary: res.summary,
			parsed:  res.parsed,
		}
		c.pathIndex[res.rec.name] = res.rec.path
		summaries = append(summaries, res.summary)
	}
	// Rebuild pathIndex for all cached entries too (idempotent).
	for path, ce := range c.entries {
		name := filepath.Base(path)
		if _, exists := c.pathIndex[name]; !exists {
			c.pathIndex[name] = path
			_ = ce
		}
	}
	c.mu.Unlock()

	SortSummariesByActivity(summaries)
	return summaries, nil
}

// FindPath returns the full filesystem path for a session filename, using the
// in-memory path index built by LoadAll. Returns ("", false) if not found.
func (c *Cache) FindPath(name string) (string, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	p, ok := c.pathIndex[name]
	return p, ok
}

// ProjectForID returns the cached project path for a session without touching
// the filesystem. LoadAll and Resolve both populate the cache records it reads.
func (c *Cache) ProjectForID(name string) (string, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	path, ok := c.pathIndex[name]
	if !ok {
		return "", false
	}
	if entry, ok := c.entries[path]; ok {
		return entry.summary.Project, true
	}
	if entry, ok := c.sessionCache[path]; ok {
		return entry.project, entry.project != ""
	}
	return "", false
}

// free forgets the conversation, but not which project it belongs to. Sessions that were
// handed out before stay as they are.
func (e *sessionCacheEntry) free() {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.session, e.parsed = Session{}, parsedSession{}
}

// Resolve resolves a session by filename ID. It tries the in-memory path index
// first (O(1)) and falls back to a directory scan if the index is cold.
// Parsed sessions are cached by modtime so repeated reads of unchanged files
// skip disk I/O entirely, and only the new lines of a file that grew are parsed.
// Requests for the same session wait for one read.
func (c *Cache) Resolve(sessionsDir, id string) (ResolvedSession, error) {
	if id == "" || filepath.Base(id) != id || filepath.Ext(id) != ".jsonl" {
		return ResolvedSession{}, ErrInvalidSessionID
	}

	path, _, err := c.locate(sessionsDir, id)
	if err != nil {
		return ResolvedSession{}, err
	}

	c.mu.Lock()
	entry := c.sessionCache[path]
	if entry == nil {
		entry = &sessionCacheEntry{}
		c.sessionCache[path] = entry
	}
	c.mu.Unlock()

	entry.mu.Lock()
	defer entry.mu.Unlock()
	if entry.unused == nil {
		entry.unused = time.AfterFunc(keepConversation, entry.free)
	} else {
		defer entry.unused.Reset(keepConversation)
	}
	info, err := os.Stat(path)
	if err != nil {
		return ResolvedSession{}, err
	}
	if entry.session.ID != "" && entry.modTime.Equal(info.ModTime()) && entry.size == info.Size() {
		cwd, _ := entry.session.Header["cwd"].(string)
		entry.session.checkFolder(cwd)
		return ResolvedSession{Session: entry.session, Path: path}, nil
	}
	sess, err := entry.parsed.update(path, filepath.Base(filepath.Dir(path)), id)
	entry.session = sess
	if err != nil {
		return ResolvedSession{}, err
	}
	entry.modTime, entry.size = info.ModTime(), info.Size()
	c.mu.Lock()
	entry.project = sess.Project
	c.mu.Unlock()
	return ResolvedSession{Session: sess, Path: path}, nil
}

// TitleInputs is ReadTitleInputs for a file that is asked about after each change.
func (c *Cache) TitleInputs(path string) (TitleInputs, error) {
	c.mu.Lock()
	known := c.titles[path]
	c.mu.Unlock()
	inputs, parsed, err := known.update(path)
	if err != nil {
		return TitleInputs{}, err
	}
	c.mu.Lock()
	// Not for a session that was deleted meanwhile.
	if c.pathIndex[filepath.Base(path)] == path {
		c.titles[path] = parsed
	}
	c.mu.Unlock()
	return inputs, nil
}

// ResolveSummary is Resolve without the header and entries, for everything that only
// needs to know the session: it keeps no conversation in memory.
func (c *Cache) ResolveSummary(sessionsDir, id string) (ResolvedSession, error) {
	if id == "" || filepath.Base(id) != id || filepath.Ext(id) != ".jsonl" {
		return ResolvedSession{}, ErrInvalidSessionID
	}
	path, entry, err := c.summaryEntry(sessionsDir, id)
	if err != nil {
		return ResolvedSession{}, err
	}
	summary := entry.summary
	summary.checkFolder(entry.parsed.headerCwd)
	return ResolvedSession{Session: Session{SessionSummary: summary}, Path: path}, nil
}

// locate returns where the session is now. It finds the file again when it is no
// longer where it last was, and returns ErrSessionNotFound when it is gone.
func (c *Cache) locate(sessionsDir, id string) (string, os.FileInfo, error) {
	path, ok := c.FindPath(id)
	info, err := os.Stat(path)
	if ok && err == nil {
		return path, info, nil
	}
	c.Forget(id)
	if path, err = findPathByFilename(sessionsDir, id); err != nil {
		return "", nil, err
	}
	if info, err = os.Stat(path); err != nil {
		return "", nil, err
	}
	c.mu.Lock()
	c.pathIndex[id] = path
	c.mu.Unlock()
	return path, info, nil
}

// Summary returns the summary of one session, reading its file only when it
// changed, and then only the new lines.
func (c *Cache) Summary(sessionsDir, id string) (SessionSummary, error) {
	_, entry, err := c.summaryEntry(sessionsDir, id)
	return entry.summary, err
}

// summaryEntry returns the path together with what was read there: asked for later,
// the cache may have forgotten the session or found it somewhere else.
func (c *Cache) summaryEntry(sessionsDir, id string) (string, cacheEntry, error) {
	path, info, err := c.locate(sessionsDir, id)
	if err != nil {
		return "", cacheEntry{}, err
	}
	dirName := filepath.Base(filepath.Dir(path))

	c.mu.Lock()
	ce, hasCached := c.entries[path]
	c.mu.Unlock()
	if hasCached && ce.modTime.Equal(info.ModTime()) && ce.size == info.Size() {
		return path, ce, nil
	}

	summary, parsed, err := ce.parsed.update(path, dirName, id)
	if err != nil {
		return "", cacheEntry{}, err
	}
	entry := cacheEntry{modTime: info.ModTime(), size: info.Size(), dirName: dirName, summary: summary, parsed: parsed}
	c.mu.Lock()
	c.entries[path] = entry
	c.pathIndex[id] = path
	c.mu.Unlock()
	return path, entry, nil
}

// Forget drops every cached record for a session filename so a moved or
// deleted file is never served from memory again.
func (c *Cache) Forget(name string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if path, ok := c.pathIndex[name]; ok {
		delete(c.entries, path)
		delete(c.sessionCache, path)
		delete(c.titles, path)
	}
	delete(c.pathIndex, name)
}
