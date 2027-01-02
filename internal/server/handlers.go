package server

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/sessions"
	"pi-web/internal/ui"
	"pi-web/internal/workers"
)

func (s *Server) handleIndex(w http.ResponseWriter, r *http.Request) {
	// "/" is registered as a catch-all subtree, so it also matches any path
	// without a more specific route. Only the root is the index; anything else
	// is a genuine 404. Serving index HTML for e.g. a missing /static/assets/*.js
	// would surface in the browser as a "module script has MIME text/html" error.
	if r.URL.Path != "/" {
		if s.renderAppShell != nil && isSPABrowserPath(r) {
			s.handleAppShell(w, r, "")
			return
		}
		http.NotFound(w, r)
		return
	}
	// The browser opens the session last used on that device, which only it knows,
	// else the newest one, named here. Without any it shows the onboarding.
	bootstrap := ""
	if id := s.newestSessionID(); id != "" {
		raw, _ := json.Marshal(map[string]string{"id": id})
		bootstrap = base64.StdEncoding.EncodeToString(raw)
	}
	s.handleAppShell(w, r, bootstrap)
}

// newestSessionID is the most recently active session the sidebar would list,
// empty when there is none yet. The SPA applies the same rule to in-app
// navigation to "/".
func (s *Server) newestSessionID() string {
	summaries, err := s.loadSummaries()
	if err != nil {
		return ""
	}
	summaries = s.filterBtwSummaries(s.filterEnabledSummaries(summaries))
	if len(summaries) == 0 {
		return ""
	}
	sessions.SortSummariesByActivity(summaries)
	return summaries[0].ID
}

func isSPABrowserPath(r *http.Request) bool {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		return false
	}
	path := r.URL.Path
	if path == "" || path == "/" {
		return false
	}
	for _, prefix := range []string{
		"/api/",
		"/api",
		"/static/",
		"/sounds/",
		"/debug/",
	} {
		if path == prefix || strings.HasPrefix(path, prefix) {
			return false
		}
	}
	last := path[strings.LastIndex(path, "/")+1:]
	if strings.Contains(last, ".") {
		return false
	}
	return true
}

func (s *Server) handleSession(w http.ResponseWriter, r *http.Request) {
	// Embed the session payload so the SPA paints without round-trips to
	// /api/session and /api/scratchpad. Empty when the id is missing/unresolved;
	// the client then falls back to fetching (and shows a proper error).
	bootstrap := ""
	if id := r.URL.Query().Get("id"); id != "" {
		bootstrap = s.sessionBootstrap(id)
	}
	s.handleAppShell(w, r, bootstrap)
}

func (s *Server) handleApiForkSession(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct {
		EntryID string `json:"entryId"`
		// Guest: a session of a swarm on another computer starts this one.
		Guest *guest `json:"guest"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.EntryID == "" {
		writeJSONError(w, http.StatusBadRequest, "entryId is required")
		return
	}

	resolved, err := s.cache.Resolve(s.sessionsDir, r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}

	endStart, isAnswered := s.beginStart(w, r, body.Guest)
	if isAnswered {
		return
	}
	defer endStart()
	// Its last message is a copy, not a response that just became ready.
	id, _, ok := s.createSession(w, r, false, func() (string, error) {
		return sessions.ForkSessionFile(s.sessionsDir, resolved.Path, body.EntryID, s.now, s.noteOwnWrite)
	})
	if !ok {
		return
	}
	s.welcomeGuest(r, id, body.Guest)
	s.copyAutoTitles(resolved.Session.ID, id)

	if s.chatSender != nil {
		if resolved, err := s.resolveSummary(id); err == nil {
			s.startTask(func(ctx context.Context) {
				s.initializeNewSessionWorker(ctx, resolved.Session.ID, resolved.Path, initialSettings{})
			})
		}
	}

	writeJSON(w, 0, map[string]any{"ok": true, "id": id})
}

func (s *Server) handleApiCloneSession(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct {
		LeafID string `json:"leafId"`
		// Guest: a session of a swarm on another computer starts this one.
		Guest *guest `json:"guest"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}

	resolved, err := s.cache.Resolve(s.sessionsDir, r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}

	leafID := body.LeafID
	if leafID == "" {
		// Default to the last entry if no leaf was specified.
		if len(resolved.Session.Entries) > 0 {
			last := resolved.Session.Entries[len(resolved.Session.Entries)-1]
			if id, ok := last["id"].(string); ok {
				leafID = id
			}
		}
	}
	if leafID == "" {
		writeJSONError(w, http.StatusBadRequest, "no leaf entry available")
		return
	}

	endStart, isAnswered := s.beginStart(w, r, body.Guest)
	if isAnswered {
		return
	}
	defer endStart()
	// Its last message is a copy, not a response that just became ready.
	id, _, ok := s.createSession(w, r, false, func() (string, error) {
		return sessions.CloneSessionFile(s.sessionsDir, resolved.Path, leafID, s.now, s.noteOwnWrite)
	})
	if !ok {
		return
	}
	s.welcomeGuest(r, id, body.Guest)
	s.copyAutoTitles(resolved.Session.ID, id)

	if s.chatSender != nil {
		if resolved, err := s.resolveSummary(id); err == nil {
			s.startTask(func(ctx context.Context) {
				s.initializeNewSessionWorker(ctx, resolved.Session.ID, resolved.Path, initialSettings{})
			})
		}
	}

	writeJSON(w, 0, map[string]any{"ok": true, "id": id})
}

func (s *Server) handleApiSessions(w http.ResponseWriter, r *http.Request) {
	summaries, err := s.loadSummaries()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	s.reapOrphanedReviewComments(summaries)

	q := r.URL.Query()
	project := q.Get("project")
	if project != "" {
		filtered := make([]sessions.SessionSummary, 0, len(summaries))
		for _, sum := range summaries {
			if sum.Project == project {
				filtered = append(filtered, sum)
			}
		}
		summaries = filtered
	} else {
		summaries = s.filterEnabledSummaries(summaries)
	}
	summaries = s.filterBtwSummaries(summaries)

	if query := strings.TrimSpace(q.Get("q")); query != "" {
		summaries = filterSummariesByQuery(summaries, query)
	}

	sessions.SortSummariesByActivity(summaries)

	total := len(summaries)
	summaries = paginateSummaries(summaries, q.Get("offset"), q.Get("limit"))

	writeJSON(w, 0, map[string]any{"sessions": summaries, "total": total})
}

// filterSummariesByQuery keeps summaries whose name, project, model, or UUID
// contains query (case-insensitive). Mirrors the frontend sessionSearchText so
// the command palette and the browse feed match on the same fields.
func filterSummariesByQuery(summaries []sessions.SessionSummary, query string) []sessions.SessionSummary {
	q := strings.ToLower(query)
	out := make([]sessions.SessionSummary, 0, len(summaries))
	for _, sum := range summaries {
		model := sum.Model
		if sum.ModelProvider != "" && sum.Model != "" {
			model = sum.ModelProvider + "/" + sum.Model
		}
		haystack := strings.ToLower(strings.Join([]string{sum.Name, sum.Project, model, sum.SessionUUID}, " "))
		if strings.Contains(haystack, q) {
			out = append(out, sum)
		}
	}
	return out
}

// paginateSummaries returns summaries[offset:offset+limit] when limit parses as
// a positive int. A missing or invalid limit returns the full slice so existing
// callers keep receiving every session.
func paginateSummaries(summaries []sessions.SessionSummary, offsetStr, limitStr string) []sessions.SessionSummary {
	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit <= 0 {
		return summaries
	}
	offset, err := strconv.Atoi(offsetStr)
	if err != nil || offset < 0 {
		offset = 0
	}
	if offset >= len(summaries) {
		return []sessions.SessionSummary{}
	}
	end := offset + limit
	if end > len(summaries) {
		end = len(summaries)
	}
	return summaries[offset:end]
}

func (s *Server) handleApiSession(w http.ResponseWriter, r *http.Request) {
	resolved, err := s.cache.Resolve(s.sessionsDir, r.URL.Query().Get("id"))
	if resolveOrWriteError(w, err) {
		return
	}

	// Optional pagination: ?from=N&count=K returns entries[N:N+K]. Used by the
	// "Load earlier" affordance in the frontend for huge sessions whose tails
	// were the only thing embedded in the initial HTML render. Both params
	// must be present and parse as non-negative ints to enable windowing;
	// otherwise the full entries slice is returned for backwards compat.
	// Incremental live update: ?since=N&hash=H returns entries[N:] when the
	// file's first N entries still fingerprint to H, and {reset: true} when they
	// don't (file truncated, rewritten or replaced) so the client falls back to
	// a full reload. &outline=1 adds outline stubs for the returned entries.
	q := r.URL.Query()
	if sinceStr := q.Get("since"); sinceStr != "" {
		since, err := strconv.Atoi(sinceStr)
		if err != nil || since < 0 {
			writeJSONError(w, http.StatusBadRequest, "since must be a non-negative integer")
			return
		}
		writeSession(w, sessionSinceResponse(resolved.Session, since, q.Get("hash"), q.Get("outline") == "1"), q)
		return
	}

	// A page that loads the rest of a session it already shows names the entries it
	// holds: the first `until` of the file, with their fingerprint. Parts of a file
	// that was rewritten since then must not end up in one conversation.
	if untilStr := q.Get("until"); untilStr != "" {
		until, err := strconv.Atoi(untilStr)
		if err != nil || until < 0 {
			writeJSONError(w, http.StatusBadRequest, "until must be a non-negative integer")
			return
		}
		if hash := q.Get("hash"); hash == "" || resolved.Session.PrefixHash(until) != hash {
			writeJSON(w, 0, map[string]any{"reset": true, "total": len(resolved.Session.Entries)})
			return
		}
		if q.Get("outline") == "only" {
			writeJSON(w, 0, map[string]any{"outline": outlineEntries(resolved.Session.Entries[:until])})
			return
		}
	}

	entries := resolved.Session.Entries
	total := len(entries)
	from := 0
	fromStr := q.Get("from")
	countStr := q.Get("count")
	if fromStr != "" && countStr != "" {
		f, errF := strconv.Atoi(fromStr)
		c, errC := strconv.Atoi(countStr)
		if errF == nil && errC == nil && f >= 0 && c >= 0 {
			if f > total {
				f = total
			}
			end := f + c
			if end > total {
				end = total
			}
			entries = entries[f:end]
			from = f
		}
	} else if q.Get("paginate") == "1" && q.Get("outline") == "later" {
		writeSession(w, openingResponse(resolved.Session), q)
		return
	} else if q.Get("paginate") == "1" {
		entries, total, from = paginatedEntries(resolved.Session.Entries)
	}

	data := sessionResponseMap(resolved.Session, entries, total, from)
	if q.Get("paginate") == "1" && fromStr == "" && countStr == "" {
		attachOutline(data, resolved.Session.Entries, from)
	}
	writeSession(w, data, q)
}

// writeSession leaves the pictures of tool results out for ?images=later. A page
// gets them with their entry (?from=N&count=1) when it shows them.
func writeSession(w http.ResponseWriter, data map[string]any, q url.Values) {
	if entries, ok := data["entries"].([]map[string]any); ok && q.Get("images") == "later" {
		data["entries"] = withoutResultImages(entries)
	}
	writeJSON(w, 0, data)
}

// openingEntries is how much of a large session is sent before the page shows it.
const openingEntries = 40

// openingResponse is the smallest reply that shows the end of a session. In a
// large one, `tailFrom` is where the entries begin that the page loads next, without
// being asked (the same tail as in a paginated reply), and the outline is missing.
func openingResponse(session sessions.Session) map[string]any {
	_, total, tailFrom := paginatedEntries(session.Entries)
	from := tailFrom
	if tailFrom > 0 {
		from = max(tailFrom, total-openingEntries)
	}
	data := sessionResponseMap(session, session.Entries[from:], total, from)
	data["tailFrom"] = tailFrom
	return data
}

// paginatedEntries returns the tail window embedded on the initial session load
// for huge sessions (the ?paginate=1 API path). `total` is always the
// full count; `from` is the index the returned window starts at.
func paginatedEntries(entries []map[string]any) (out []map[string]any, total, from int) {
	total = len(entries)
	out = entries
	if total > ui.LargeSessionThreshold {
		from = total - ui.LargeSessionTailEntries
		if from < 0 {
			from = 0
		}
		out = entries[from:]
	}
	return out, total, from
}

// attachOutline adds a stub of every entry when the paginated load was cut
// (from > 0), so the browser's outline, filters and stats cover the whole
// session while only the tail is fully loaded.
func attachOutline(data map[string]any, allEntries []map[string]any, from int) {
	if from > 0 {
		data["outline"] = outlineEntries(allEntries)
	}
}

// sessionSinceResponse answers an incremental live update. It refuses (reset)
// whenever the client's view of entries[:since] can't be proven current: since
// past the end, a missing hash, or one that no longer matches the file's
// prefix (truncated, rewritten or replaced file).
func sessionSinceResponse(session sessions.Session, since int, hash string, withOutline bool) map[string]any {
	total := len(session.Entries)
	if since > total || hash == "" || session.PrefixHash(since) != hash {
		return map[string]any{"reset": true, "total": total, "from": since}
	}
	window := session.Entries[since:]
	data := sessionResponseMap(session, window, total, since)
	if withOutline {
		data["outline"] = outlineEntries(window)
	}
	return data
}

// sessionResponseMap is the JSON shape the SPA consumes for a session, shared by
// the /api/session endpoint and the bootstrap embedded in the page shell.
// Entries are stripped of fields the browser never reads (see browserEntries).
func sessionResponseMap(session sessions.Session, entries []map[string]any, total, from int) map[string]any {
	data := map[string]any{
		"header":             session.Header,
		"entries":            browserEntries(entries),
		"name":               session.Name,
		"total":              total,
		"from":               from,
		"hash":               session.PrefixHash(total),
		"chatAvailable":      session.ChatAvailable,
		"chatDisabledReason": session.ChatDisabledReason,
		"model":              session.Model,
		"modelProvider":      session.ModelProvider,
		"thinkingLevel":      session.ThinkingLevel,
	}
	if id := precedingRootedEntry(session.Entries[:from]); id != "" {
		data["precedingId"] = id
	}
	return data
}

// precedingRootedEntry is what the browser has to know of the entries it does not
// hold to connect the ones it does: pi starts a new root when it resumes a session,
// and the browser links it to the entry before it (stitchOrphanRoots in
// session-tree.js). It is empty when no conversation began yet.
func precedingRootedEntry(before []map[string]any) string {
	isConversation := func(entry map[string]any) bool {
		id, _ := entry["id"].(string)
		return id != "" && entry["type"] != "session" && entry["type"] != "label"
	}
	hasRoot := slices.ContainsFunc(before, func(entry map[string]any) bool {
		parent, _ := entry["parentId"].(string)
		return isConversation(entry) && (parent == "" || parent == entry["id"])
	})
	if !hasRoot {
		return ""
	}
	for _, entry := range slices.Backward(before) {
		if isConversation(entry) {
			return entry["id"].(string)
		}
	}
	return ""
}

// sessionBootstrap builds the base64 payload embedded in the session page shell
// so the SPA can render its first paint without round-trips to /api/session and
// /api/scratchpad. Returns "" when the id can't be resolved — the client then
// falls back to fetching, which surfaces a proper 404/error state.
func (s *Server) sessionBootstrap(id string) string {
	if s.cache == nil {
		return ""
	}
	resolved, err := s.cache.Resolve(s.sessionsDir, id)
	if err != nil {
		return ""
	}
	data := openingResponse(resolved.Session)
	data["entries"] = withoutResultImages(data["entries"].([]map[string]any))

	scratchpad := ""
	if cwd, _ := resolved.Session.Header["cwd"].(string); cwd != "" {
		if content, err := s.lookupScratchpad(cwd); err == nil {
			scratchpad = content
		}
	}

	raw, err := json.Marshal(map[string]any{"id": id, "data": data, "scratchpad": scratchpad})
	if err != nil {
		return ""
	}
	return base64.StdEncoding.EncodeToString(raw)
}

func (s *Server) handleNewSession(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct {
		Path            string `json:"path"`
		SourceSessionID string `json:"sourceSessionId"`
		// Swarm: only when the session that asks gets it below itself.
		Swarm bool `json:"swarm"`
		// NewSwarm: the session is to lead one. From a session it goes below that one.
		NewSwarm bool `json:"newSwarm"`
		// Guest: a session of a swarm on another computer starts this one.
		Guest *guest `json:"guest"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.Path == "" {
		writeJSONError(w, http.StatusBadRequest, "path is required")
		return
	}

	endStart, isAnswered := s.beginStart(w, r, body.Guest)
	if isAnswered {
		return
	}
	defer endStart()
	settings := s.initialSettingsFromSource(r.Context(), body.SourceSessionID)
	id, rules, ok := s.createSession(w, r, body.Swarm, func() (string, error) {
		return sessions.CreateSessionFile(s.sessionsDir, body.Path)
	})
	if !ok {
		return
	}
	s.welcomeGuest(r, id, body.Guest)
	if body.NewSwarm && s.swarms != nil && !s.isInSwarm(id) {
		if err := s.swarms.Begin(id); err != nil {
			writeJSONError(w, http.StatusInternalServerError, "the session was created, but not its swarm: "+err.Error())
			return
		}
		s.noteSessionChanged(id)
	}

	// Pre-initialize a worker so the session page can read default model and
	// thinking level immediately instead of waiting for the first chat message.
	// If the request came from an existing session page, copy that session's
	// current model and thinking level onto the new worker.
	if s.chatSender != nil {
		if resolved, err := s.resolveSummary(id); err == nil {
			s.startTask(func(ctx context.Context) {
				s.initializeNewSessionWorker(ctx, resolved.Session.ID, resolved.Path, settings)
			})
		}
	}

	answer := map[string]any{"ok": true, "id": id}
	if rules != "" {
		answer["swarmRules"] = rules
	}
	if body.NewSwarm {
		answer["swarm"] = true // an older pi-web does not say so
	}
	writeJSON(w, 0, answer)
}

func (s *Server) handleRenameSession(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct {
		Name string `json:"name"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	name := strings.TrimSpace(body.Name)
	if name == "" {
		writeJSONError(w, http.StatusBadRequest, "name is required")
		return
	}

	id := r.URL.Query().Get("id")
	resolved, err := s.resolveSummary(id)
	if resolveOrWriteError(w, err) {
		return
	}

	unlock := s.lockName(resolved.Session.ID)
	defer unlock()
	// First: pi can write the name after nameSession has given up.
	s.forgetAutoTitle(resolved.Session.ID, name)
	err = s.nameSession(resolved.Session.ID, name, func() error {
		return sessions.RenameSession(resolved.Path, name, s.now)
	})
	if err != nil {
		if errors.Is(err, sessions.ErrEmptySessionName) {
			writeJSONError(w, http.StatusBadRequest, "name is required")
			return
		}
		writeJSONError(w, http.StatusInternalServerError, workers.ForBrowser(err))
		return
	}
	s.noteOwnWrite(resolved.Session.ID, resolved.Path)
	if s.fileMod != nil {
		if info, err := os.Stat(resolved.Path); err == nil {
			s.recordModTime(resolved.Session.ID, info.ModTime(), info.Size())
		}
	}
	s.publishSession(resolved.Session.ID)
	s.broadcast(resolved.Session.ID, "reload")
	writeJSON(w, 0, map[string]any{"ok": true, "name": name})
}

func (s *Server) handleLabelSessionEntry(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct {
		EntryID string `json:"entryId"`
		Label   string `json:"label"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	entryID := strings.TrimSpace(body.EntryID)
	if entryID == "" {
		writeJSONError(w, http.StatusBadRequest, "entryId is required")
		return
	}

	id := r.URL.Query().Get("id")
	resolved, err := s.resolveSummary(id)
	if resolveOrWriteError(w, err) {
		return
	}

	label := strings.TrimSpace(body.Label)
	write := func() error { return sessions.LabelSessionEntry(resolved.Path, entryID, label, s.now) }
	if s.chatSender != nil {
		err = s.chatSender.WriteToSession(resolved.Session.ID, write)
	} else {
		err = write()
	}
	if errors.Is(err, workers.ErrWorkerBusy) {
		writeJSON(w, http.StatusConflict, map[string]any{"error": "pi is writing to this session; set the label once it has finished", "reason": compactBlockedRunning})
		return
	}
	if err != nil {
		if errors.Is(err, sessions.ErrSessionEntryNotFound) {
			writeJSONError(w, http.StatusNotFound, "entry not found")
			return
		}
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	s.noteOwnWrite(resolved.Session.ID, resolved.Path)
	if s.fileMod != nil {
		if info, err := os.Stat(resolved.Path); err == nil {
			s.recordModTime(resolved.Session.ID, info.ModTime(), info.Size())
		}
	}
	s.broadcast(resolved.Session.ID, "reload")
	writeJSON(w, 0, map[string]any{"ok": true, "entryId": entryID, "label": label})
}

func (s *Server) handleRecentLocations(w http.ResponseWriter, r *http.Request) {
	locations, err := sessions.ListRecentLocations(s.sessionsDir)
	if err != nil {
		locations = []string{}
	}
	writeJSON(w, 0, map[string]any{"locations": locations})
}

func (s *Server) handleAvailableModels(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	data, err := s.models(ctx, r.URL.Query().Get("refresh") == "1")
	if err != nil {
		if errors.Is(err, context.DeadlineExceeded) {
			writeJSONError(w, http.StatusGatewayTimeout, "timed out waiting for model list")
			return
		}
		writeJSONError(w, http.StatusInternalServerError, workers.ForBrowser(err))
		return
	}

	var payload struct {
		Models []map[string]any `json:"models"`
	}
	if err := json.Unmarshal(data, &payload); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "invalid model list payload: "+err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"models": payload.Models})
}

func isBrokenPipe(err error) bool {
	if err == nil {
		return false
	}
	msg := err.Error()
	return strings.Contains(msg, "broken pipe") || strings.Contains(msg, "connection reset by peer")
}

func (s *Server) handleCustomThemes(w http.ResponseWriter, r *http.Request) {
	path := filepath.Join(agentdir.WebDir(s.agentDir), "custom-themes.css")
	w.Header().Set("Content-Type", "text/css; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache, no-store, must-revalidate")
	if _, err := os.Stat(path); err == nil {
		http.ServeFile(w, r, path)
	} else {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("/* No custom themes configured */"))
	}
}
