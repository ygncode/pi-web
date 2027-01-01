package sessions

import (
	"bufio"
	"bytes"
	"crypto/rand"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"hash/fnv"
	"os"
	"path/filepath"
	"slices"
	"sort"
	"strconv"
	"strings"
	"time"
)

// Session JSONL is read line-by-line; a single line (e.g. a large assistant
// message or pasted blob) can be big, so the scanner starts with a 64KB buffer
// and grows up to maxScanLineBytes. The cap bounds memory against an
// attacker-controlled file with a pathologically long line.
const (
	scanInitialBufferBytes = 64 * 1024
	maxScanLineBytes       = 256 * 1024 * 1024
)

// Typed structs for ParseSummary — avoid map[string]any per line.
type summaryLine struct {
	Type      string      `json:"type"`
	Timestamp string      `json:"timestamp"`
	Name      string      `json:"name"`
	CWD       string      `json:"cwd"`
	ID        string      `json:"id"`
	Provider  string      `json:"provider"`
	ModelID   string      `json:"modelId"`
	AutoTitle bool        `json:"autoTitle"`
	Message   *summaryMsg `json:"message"`
}

type summaryMsg struct {
	Role     string          `json:"role"`
	Provider string          `json:"provider"`
	Model    string          `json:"model"`
	Content  json.RawMessage `json:"content"`
	Usage    summaryUsage    `json:"usage"`
}

type summaryUsage struct {
	TotalTokens float64     `json:"totalTokens"`
	Cost        summaryCost `json:"cost"`
}

type summaryCost struct {
	Total float64 `json:"total"`
}

type SessionSummary struct {
	ID                 string
	SessionUUID        string
	Filename           string
	Project            string
	LastActivity       string
	Name               string
	MessageCount       int
	TokenTotal         int
	CostTotal          float64
	Model              string
	ModelProvider      string
	ChatAvailable      bool
	ChatDisabledReason string
	// IsNamed is false when Name is the start of the first message, the file's name or one
	// that is marked as a title of pi-web. Only summaries have it.
	IsNamed bool `json:"-"`
	// ThinkingLevel is the last one set. Only parsed sessions have it, not summaries.
	ThinkingLevel string `json:"-"`
}

type Session struct {
	SessionSummary
	Header  map[string]any
	Entries []map[string]any
	// PrefixHashes[i] fingerprints the raw lines of Entries[0..i] (a chained
	// FNV-64a), so a client that holds the first n entries can prove they are
	// still the file's first n entries with one lookup. Nil when the session
	// was not parsed from a file.
	PrefixHashes []uint64
}

// emptyPrefixHash is the fingerprint of zero entries.
const emptyPrefixHash uint64 = 14695981039346656037 // FNV-64a offset basis

// chainPrefixHash extends the fingerprint of the entries before a line with
// that line's raw bytes.
func chainPrefixHash(prev uint64, line []byte) uint64 {
	h := fnv.New64a()
	var buf [8]byte
	binary.LittleEndian.PutUint64(buf[:], prev)
	h.Write(buf[:])
	h.Write(line)
	return h.Sum64()
}

// PrefixHash returns the fingerprint of Entries[:n] as a hex string, or ""
// when it is unknown (n out of range, or no hashes recorded).
func (s Session) PrefixHash(n int) string {
	if n < 0 || n > len(s.Entries) || len(s.PrefixHashes) != len(s.Entries) {
		return ""
	}
	h := emptyPrefixHash
	if n > 0 {
		h = s.PrefixHashes[n-1]
	}
	return strconv.FormatUint(h, 16)
}

func SortSummariesByActivity(s []SessionSummary) {
	type sortableSummary struct {
		summary  SessionSummary
		activity time.Time
		valid    bool
		index    int
	}

	items := make([]sortableSummary, len(s))
	for i := range s {
		activity, err := time.Parse(time.RFC3339, s[i].LastActivity)
		items[i] = sortableSummary{
			summary:  s[i],
			activity: activity,
			valid:    err == nil,
			index:    i,
		}
	}

	sort.Slice(items, func(i, j int) bool {
		if items[i].valid != items[j].valid {
			return items[i].valid
		}
		if !items[i].activity.Equal(items[j].activity) {
			return items[i].activity.After(items[j].activity)
		}
		return items[i].index < items[j].index
	})

	for i := range items {
		s[i] = items[i].summary
	}
}

// SortSummariesByProjectActivity makes project groups contiguous. Projects are
// ordered by their newest session activity; sessions within each project are
// ordered newest-first.
func SortSummariesByProjectActivity(s []SessionSummary) {
	type projectGroup struct {
		project string
		items   []SessionSummary
		latest  time.Time
		valid   bool
		index   int
	}

	groups := make([]*projectGroup, 0)
	byProject := make(map[string]*projectGroup)
	for _, summary := range s {
		project := summary.Project
		group := byProject[project]
		if group == nil {
			group = &projectGroup{project: project, index: len(groups)}
			byProject[project] = group
			groups = append(groups, group)
		}
		group.items = append(group.items, summary)
		if activity, err := time.Parse(time.RFC3339, summary.LastActivity); err == nil {
			if !group.valid || activity.After(group.latest) {
				group.latest = activity
				group.valid = true
			}
		}
	}

	for _, group := range groups {
		SortSummariesByActivity(group.items)
	}

	sort.Slice(groups, func(i, j int) bool {
		if groups[i].valid != groups[j].valid {
			return groups[i].valid
		}
		if !groups[i].latest.Equal(groups[j].latest) {
			return groups[i].latest.After(groups[j].latest)
		}
		return groups[i].index < groups[j].index
	})

	out := s[:0]
	for _, group := range groups {
		out = append(out, group.items...)
	}
}

const chatDisabledMissingCwd = "This session can be viewed, but chat is disabled because its working directory no longer exists."

func newSessionSummary(dirName, fileName string) SessionSummary {
	return SessionSummary{
		ID:            fileName,
		Filename:      fileName,
		Project:       cleanProjectName(dirName),
		ChatAvailable: true,
	}
}

// applySummaryContext finalizes the fields shared by ParseSummary and ParseFile
// after the scan: a LastActivity fallback to the file mtime, the session name
// precedence (session_info > header > first user message > filename), and the
// cwd-derived project / chat-availability. Kept in one place so the two parsers
// (typed vs map) can't drift on name resolution or the disabled-chat reason.
func applySummaryContext(s *SessionSummary, path, fileName, sessionInfoName, headerName, firstUserText, headerCwd string) {
	if s.LastActivity == "" {
		if info, err := os.Stat(path); err == nil {
			// As pi writes the times of entries. With whole seconds, a new session stood below
			// one that was active in the same second.
			s.LastActivity = info.ModTime().UTC().Format("2006-01-02T15:04:05.000Z")
		}
	}

	switch {
	case sessionInfoName != "":
		s.Name = sessionInfoName
	case headerName != "":
		s.Name = headerName
	case firstUserText != "":
		s.Name = truncate(firstUserText, 80)
	default:
		s.Name = fileName
	}

	if headerCwd != "" {
		s.Project = headerCwd
		s.checkFolder(headerCwd)
	}
}

// checkFolder sets whether chat is possible. The folder can come and go without a
// change of the session file.
func (s *SessionSummary) checkFolder(cwd string) {
	s.ChatAvailable, s.ChatDisabledReason = true, ""
	if cwd == "" {
		return
	}
	if _, err := os.Stat(cwd); err != nil {
		s.ChatAvailable, s.ChatDisabledReason = false, chatDisabledMissingCwd
	}
}

// ParseSummary streams path line-by-line, accumulating only the fields the
// index page needs. Lines are discarded after parsing — unlike ParseFile,
// the full conversation is not retained in memory.
func ParseSummary(path, dirName, fileName string) (SessionSummary, error) {
	summary, _, err := parsedSummary{}.update(path, dirName, fileName)
	return summary, err
}

// parsedSummary is what the read lines of a file add up to. It is a plain value: a
// copy can be updated while others still use the original.
type parsedSummary struct {
	read readPart

	sums                                                  SessionSummary
	headerName, sessionInfoName, firstUserText, headerCwd string
	sessionInfoAuto                                       bool
}

// update reads what is new in the file, or all of it when it was replaced.
func (known parsedSummary) update(path, dirName, fileName string) (SessionSummary, parsedSummary, error) {
	next, latest := known, known
	read, ok, err := readNewLines(path, known.read, func(line []byte, isWhole bool) {
		latest.add(line)
		if isWhole {
			next = latest
		}
	})
	if err != nil {
		return SessionSummary{}, parsedSummary{}, err
	}
	if !ok {
		return parsedSummary{}.update(path, dirName, fileName)
	}
	next.read = read

	s := latest.sums
	base := newSessionSummary(dirName, fileName)
	s.ID, s.Filename, s.Project, s.ChatAvailable = base.ID, base.Filename, base.Project, base.ChatAvailable
	applySummaryContext(&s, path, fileName, latest.sessionInfoName, latest.headerName, latest.firstUserText, latest.headerCwd)
	if latest.sessionInfoName != "" {
		s.IsNamed = !latest.sessionInfoAuto
	} else {
		s.IsNamed = latest.headerName != ""
	}
	return s, next, nil
}

func (p *parsedSummary) add(line []byte) {
	var raw summaryLine
	if err := json.Unmarshal(line, &raw); err != nil {
		return
	}
	s := &p.sums
	switch raw.Type {
	case "session":
		if raw.Name != "" {
			p.headerName = raw.Name
		}
		if raw.CWD != "" {
			p.headerCwd = raw.CWD
		}
		if raw.ID != "" {
			s.SessionUUID = raw.ID
		}
	case "session_info":
		if raw.Name != "" {
			p.sessionInfoName, p.sessionInfoAuto = raw.Name, raw.AutoTitle
		}
	case "message":
		if raw.Timestamp != "" {
			s.LastActivity = raw.Timestamp
		}
		if raw.Message == nil {
			return
		}
		msg := raw.Message
		s.MessageCount++
		s.TokenTotal += int(msg.Usage.TotalTokens)
		s.CostTotal += msg.Usage.Cost.Total
		if msg.Model != "" {
			s.Model = msg.Model
			s.ModelProvider = msg.Provider
		}
		if p.firstUserText == "" && msg.Role == "user" {
			p.firstUserText = withoutSenderMark(extractRawText(msg.Content))
		}
	case "model_change":
		if raw.Timestamp != "" {
			s.LastActivity = raw.Timestamp
		}
		if raw.ModelID != "" {
			s.Model = raw.ModelID
			s.ModelProvider = raw.Provider
		}
	default:
		if raw.Timestamp != "" {
			s.LastActivity = raw.Timestamp
		}
	}
}

// extractRawText pulls plain text from a json.RawMessage content value
// (string or content-block array). Used by ParseSummary.
func extractRawText(content json.RawMessage) string {
	if len(content) == 0 {
		return ""
	}
	if content[0] == '"' {
		var s string
		if json.Unmarshal(content, &s) == nil {
			return s
		}
	}
	if content[0] == '[' {
		var blocks []struct {
			Type string `json:"type"`
			Text string `json:"text"`
		}
		if json.Unmarshal(content, &blocks) == nil {
			var buf strings.Builder
			for _, b := range blocks {
				if b.Type == "text" && b.Text != "" {
					buf.WriteString(b.Text)
				}
			}
			return buf.String()
		}
	}
	return ""
}

func extractMessageText(content any) string {
	switch v := content.(type) {
	case string:
		return v
	case []any:
		var buf strings.Builder
		for _, item := range v {
			if block, ok := item.(map[string]any); ok {
				if t, _ := block["type"].(string); t == "text" {
					if txt, _ := block["text"].(string); txt != "" {
						buf.WriteString(txt)
					}
				}
			}
		}
		return buf.String()
	}
	return ""
}

func truncate(s string, n int) string {
	runes := []rune(s)
	if len(runes) <= n {
		return s
	}
	return string(runes[:n]) + "…"
}

var ErrEmptySessionName = errors.New("session name is empty")
var ErrSessionEntryNotFound = errors.New("session entry not found")

// RenameSession persists a user display-name change by appending a session_info
// entry. Parsers already treat the latest session_info.name as authoritative,
// so this preserves JSONL history instead of rewriting existing entries.
func RenameSession(path, name string, now func() time.Time) error {
	return appendSessionName(path, name, false, now)
}

// AutoTitleSession is like RenameSession but marks the entry as written by
// pi-web's auto-titler (autoTitle:true), so a later read can tell its own titles
// apart from a user's manual rename and re-title safely across restarts.
func AutoTitleSession(path, name string, now func() time.Time) error {
	return appendSessionName(path, name, true, now)
}

func loadEntriesFromFile(path string) ([]map[string]any, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	entries := make([]map[string]any, 0)
	scanner := bufio.NewScanner(f)
	scanner.Buffer(make([]byte, scanInitialBufferBytes), maxScanLineBytes)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" {
			continue
		}
		var entry map[string]any
		if err := json.Unmarshal([]byte(line), &entry); err != nil {
			continue
		}
		entries = append(entries, entry)
	}
	if err := scanner.Err(); err != nil {
		return nil, err
	}
	return entries, nil
}

// lastEntryID returns the id of the last entry that has one (the header, legacy id-less
// lines and those in skip are passed over), or "" when there is none.
func lastEntryID(entries []map[string]any, skip []string) string {
	for _, entry := range slices.Backward(entries) {
		if id, _ := entry["id"].(string); id != "" && entry["type"] != "session" && !slices.Contains(skip, id) {
			return id
		}
	}
	return ""
}

func LabelSessionEntry(path, targetID, label string, now func() time.Time) error {
	targetID = strings.TrimSpace(targetID)
	if targetID == "" {
		return ErrSessionEntryNotFound
	}
	label = strings.TrimSpace(label)
	if now == nil {
		now = time.Now
	}

	entries, err := loadEntriesFromFile(path)
	if err != nil {
		return err
	}
	if !slices.ContainsFunc(entries, func(entry map[string]any) bool { return entry["id"] == targetID }) {
		return ErrSessionEntryNotFound
	}
	return appendLinked(path, func() map[string]any {
		entry := map[string]any{
			"type":      "label",
			"timestamp": now().UTC().Format(time.RFC3339Nano),
			"targetId":  targetID,
		}
		if label != "" {
			entry["label"] = label
		}
		return entry
	})
}

func appendSessionName(path, name string, auto bool, now func() time.Time) error {
	name = strings.TrimSpace(name)
	if name == "" {
		return ErrEmptySessionName
	}
	if now == nil {
		now = time.Now
	}
	return appendLinked(path, func() map[string]any {
		entry := map[string]any{
			"type":      "session_info",
			"timestamp": now().UTC().Format(time.RFC3339),
			"name":      name,
		}
		if auto {
			entry["autoTitle"] = true
		}
		return entry
	})
}

const maxLinkAttempts = 5

// appendLinked writes an entry as the last line, linked to the entry before it. pi treats
// the last line with an id as the end of the conversation when it loads a session, and
// goes on from there; without a link it would load an empty one.
//
// pi can write an entry between the reading and the writing here. The link then passes
// over it, and pi would go on without it, so the entry is written once more.
func appendLinked(path string, newEntry func() map[string]any) error {
	var own []string
	for range maxLinkAttempts {
		entries, err := loadEntriesFromFile(path)
		if err != nil {
			return err
		}
		parentID := lastEntryID(entries, own)
		entry := newEntry()
		id, err := randomEntryID()
		if err != nil {
			return err
		}
		entry["id"], entry["parentId"] = id, nil
		if parentID != "" {
			entry["parentId"] = parentID
		}
		if err := appendLine(path, entry); err != nil {
			return err
		}
		own = append(own, id)

		entries, err = loadEntriesFromFile(path)
		if err != nil {
			return err
		}
		// Entries after it have their own link.
		at := slices.IndexFunc(entries, func(entry map[string]any) bool { return entry["id"] == id })
		if at < 0 || lastEntryID(entries[:at], own) == parentID {
			return nil
		}
	}
	return errors.New("pi keeps writing to the session")
}

func appendLine(path string, entry map[string]any) error {
	data, err := json.Marshal(entry)
	if err != nil {
		return err
	}
	f, err := os.OpenFile(path, os.O_WRONLY|os.O_APPEND, 0)
	if err != nil {
		return err
	}
	defer f.Close()
	_, err = f.Write(append(data, '\n'))
	return err
}

// ParseFile parses path in a single pass, collecting both the SessionSummary
// fields and the full Entries slice. This avoids the double-read that would
// result from calling ParseSummary followed by os.ReadFile.
func ParseFile(path, dirName, fileName string) (Session, error) {
	return new(parsedSession).update(path, dirName, fileName)
}

// parsedSession is what the read lines of a file add up to. Unlike parsedSummary it
// changes in place, so one update at a time. Sessions it returned before stay as they
// are: entries are only added behind theirs.
type parsedSession struct {
	read readPart

	sums                                                  SessionSummary
	header                                                map[string]any
	entries                                               []map[string]any
	prefixHashes                                          []uint64
	headerName, sessionInfoName, firstUserText, headerCwd string
	seenHeaders                                           []string
}

// update reads what is new in the file, or all of it when it was replaced.
func (p *parsedSession) update(path, dirName, fileName string) (Session, error) {
	var unfinished []byte
	read, ok, err := readNewLines(path, p.read, func(line []byte, isWhole bool) {
		if isWhole {
			p.add(line)
		} else {
			unfinished = bytes.Clone(line)
		}
	})
	if err != nil {
		*p = parsedSession{}
		return Session{}, err
	}
	if !ok {
		*p = parsedSession{}
		return p.update(path, dirName, fileName)
	}
	p.read = read

	// Clipped, so that nobody else writes where the next lines will go.
	latest := *p
	latest.entries = slices.Clip(latest.entries)
	latest.prefixHashes = slices.Clip(latest.prefixHashes)
	if unfinished != nil {
		// Shown when it is valid already, but read again next time.
		latest.add(unfinished)
	}
	s := latest.sums
	base := newSessionSummary(dirName, fileName)
	s.ID, s.Filename, s.Project, s.ChatAvailable = base.ID, base.Filename, base.Project, base.ChatAvailable
	applySummaryContext(&s, path, fileName, latest.sessionInfoName, latest.headerName, latest.firstUserText, latest.headerCwd)
	return Session{SessionSummary: s, Header: latest.header, Entries: latest.entries, PrefixHashes: latest.prefixHashes}, nil
}

func (p *parsedSession) add(line []byte) {
	var raw map[string]any
	if err := json.Unmarshal(line, &raw); err != nil {
		return
	}
	if raw["type"] == "session" {
		if key := sessionHeaderKey(raw); key != "" {
			if slices.Contains(p.seenHeaders, key) {
				return
			}
			p.seenHeaders = append(slices.Clip(p.seenHeaders), key)
		}
	}
	prefixHash := emptyPrefixHash
	if len(p.prefixHashes) > 0 {
		prefixHash = p.prefixHashes[len(p.prefixHashes)-1]
	}
	p.entries = append(p.entries, raw)
	p.prefixHashes = append(p.prefixHashes, chainPrefixHash(prefixHash, line))
	s := &p.sums
	switch raw["type"] {
	case "session":
		p.header = raw
		if n, _ := raw["name"].(string); n != "" {
			p.headerName = n
		}
		if cwd, _ := raw["cwd"].(string); cwd != "" {
			p.headerCwd = cwd
		}
		if sid, _ := raw["id"].(string); sid != "" {
			s.SessionUUID = sid
		}
	case "session_info":
		if n, _ := raw["name"].(string); n != "" {
			p.sessionInfoName = n
		}
	case "message":
		if ts, ok := raw["timestamp"].(string); ok {
			s.LastActivity = ts
		}
		msg, ok := raw["message"].(map[string]any)
		if !ok {
			return
		}
		s.MessageCount++
		if model, _ := msg["model"].(string); model != "" {
			s.Model = model
			s.ModelProvider, _ = msg["provider"].(string)
		}
		if usage, ok := msg["usage"].(map[string]any); ok {
			if t, ok := usage["totalTokens"].(float64); ok {
				s.TokenTotal += int(t)
			}
			if cost, ok := usage["cost"].(map[string]any); ok {
				if total, ok := cost["total"].(float64); ok {
					s.CostTotal += total
				}
			}
		}
		if p.firstUserText == "" {
			if role, _ := msg["role"].(string); role == "user" {
				p.firstUserText = withoutSenderMark(extractMessageText(msg["content"]))
			}
		}
	case "model_change":
		if ts, ok := raw["timestamp"].(string); ok {
			s.LastActivity = ts
		}
		if model, _ := raw["modelId"].(string); model != "" {
			s.Model = model
			s.ModelProvider, _ = raw["provider"].(string)
		}
	case "thinking_level_change":
		if ts, ok := raw["timestamp"].(string); ok {
			s.LastActivity = ts
		}
		if level, _ := raw["thinkingLevel"].(string); level != "" {
			s.ThinkingLevel = level
		}
	default:
		if ts, ok := raw["timestamp"].(string); ok {
			s.LastActivity = ts
		}
	}
}

func sessionHeaderKey(raw map[string]any) string {
	id, _ := raw["id"].(string)
	timestamp, _ := raw["timestamp"].(string)
	cwd, _ := raw["cwd"].(string)
	if id == "" || timestamp == "" {
		return ""
	}
	return id + "\x00" + timestamp + "\x00" + cwd
}

// cleanProjectName reverses EncodeProjectName for display purposes. The
// mapping is lossy, so this is only a fallback when a session has no cwd in
// its header (see applySummaryContext), which is authoritative.
func cleanProjectName(dirName string) string {
	s := strings.TrimPrefix(dirName, "--")
	s = strings.TrimSuffix(s, "--")
	if win, ok := decodeWindowsBody(s); ok {
		return win
	}
	return decodeProjectBody(s)
}

// decodeWindowsBody reverses the Windows body of EncodeProjectName: both :
// and \ became -, so a drive letter is always followed by two dashes.
// C--Users-me → C:\Users\me. Paths with literal hyphens decode wrongly, just
// like Unix paths; callers recover via the session-header cwd (see
// resolveLocation).
func decodeWindowsBody(s string) (string, bool) {
	if len(s) >= 3 && s[1] == '-' && s[2] == '-' &&
		(('A' <= s[0] && s[0] <= 'Z') || ('a' <= s[0] && s[0] <= 'z')) {
		return s[:1] + `:\` + strings.ReplaceAll(s[3:], "-", `\`), true
	}
	return "", false
}

// EncodeProjectName returns the session directory name pi itself uses for an
// absolute cwd, mirroring dist/core/session-manager.js:
//
//	`--${resolvedCwd.replace(/^[/\\]/, "").replace(/[/\\:]/g, "-")}--`
//
// One leading separator is stripped and every /, \ and : becomes -. Writing
// the same directory pi writes keeps current-project session discovery
// working for pi and for SDK clients that scan the sessions tree.
//
//	/home/neven/code/xyz.net → --home-neven-code-xyz.net--
//	C:\Users\me\proj        → --C--Users-me-proj--
//
// The mapping is lossy: a literal hyphen is indistinguishable from a
// separator, so it cannot be reversed exactly. The session header cwd is the
// source of truth for recovering a path (see resolveLocation).
func EncodeProjectName(path string) string {
	s := strings.TrimSpace(path)
	if len(s) > 0 && (s[0] == '/' || s[0] == '\\') {
		s = s[1:]
	}
	s = strings.NewReplacer("/", "-", `\`, "-", ":", "-").Replace(s)
	return "--" + s + "--"
}

// DecodeProjectName is the best-effort inverse of EncodeProjectName, used only
// when no session header cwd is available. It accepts every encoding pi-web has
// written: pi's native dash encoding and pi-web's older escape encoding
// (__ → _, _- → /). Native names are ambiguous, so the header cwd wins when it
// exists.
func DecodeProjectName(dirName string) string {
	s := strings.TrimPrefix(dirName, "--")
	s = strings.TrimSuffix(s, "--")
	if win, ok := decodeWindowsBody(s); ok {
		return win
	}
	s = decodeProjectBody(s)
	if s != "" && !strings.HasPrefix(s, "/") {
		s = "/" + s
	}
	return s
}

// decodeProjectBody decodes the content between the "--" wrappers. The old
// pi-web escape encoding is tried first when its markers are present; otherwise
// every - was a separator (pi's native encoding and the pre-escape legacy
// encoding, which are identical).
func decodeProjectBody(s string) string {
	if strings.Contains(s, "_-") || strings.Contains(s, "__") {
		// Escape-based encoding. Order: unescape / first, then _.
		s = strings.ReplaceAll(s, "_-", "/")
		s = strings.ReplaceAll(s, "__", "_")
		return s
	}
	return strings.ReplaceAll(s, "-", "/")
}

const maxRecentLocations = 10

type recentLocationDir struct {
	name    string
	modTime time.Time
}

func ListRecentLocations(sessionsDir string) ([]string, error) {
	entries, err := os.ReadDir(sessionsDir)
	if err != nil {
		return nil, err
	}
	dirs := make([]recentLocationDir, 0, len(entries))
	for _, e := range entries {
		if !e.IsDir() {
			continue
		}
		info, err := e.Info()
		if err != nil {
			continue
		}
		dirs = append(dirs, recentLocationDir{name: e.Name(), modTime: info.ModTime()})
	}
	sort.Slice(dirs, func(i, j int) bool {
		return dirs[i].modTime.After(dirs[j].modTime)
	})

	locations := make([]string, 0, maxRecentLocations)
	seen := make(map[string]bool)
	for _, dir := range dirs {
		loc := resolveLocation(sessionsDir, dir.name)
		if loc == "" || seen[loc] {
			continue
		}
		seen[loc] = true
		locations = append(locations, loc)
		if len(locations) == maxRecentLocations {
			break
		}
	}
	return locations, nil
}

// resolveLocation returns the project's absolute path for the given project
// directory name. The session header cwd is authoritative because
// EncodeProjectName is lossy (a literal hyphen looks like a separator). Only
// when the directory has no valid session header does it fall back to decoding
// the directory name.
func resolveLocation(sessionsDir, dirName string) string {
	if cwd := readSessionCWD(filepath.Join(sessionsDir, dirName)); cwd != "" {
		return cwd
	}
	return DecodeProjectName(dirName)
}

// readSessionCWD returns the cwd from the first valid session header found in
// any *.jsonl file in dir, or "" when none exists. The header cwd is the only
// lossless record of a project path, so it is preferred over decoding dir.
func readSessionCWD(dir string) string {
	matches, err := filepath.Glob(filepath.Join(dir, "*.jsonl"))
	if err != nil {
		return ""
	}
	for _, match := range matches {
		if cwd := sessionHeaderCWD(match); cwd != "" {
			return cwd
		}
	}
	return ""
}

func sessionHeaderCWD(path string) string {
	f, err := os.Open(path)
	if err != nil {
		return ""
	}
	defer f.Close()
	scanner := bufio.NewScanner(f)
	scanner.Buffer(make([]byte, scanInitialBufferBytes), maxScanLineBytes)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if len(line) == 0 {
			continue
		}
		var raw struct {
			Type string `json:"type"`
			CWD  string `json:"cwd"`
		}
		if err := json.Unmarshal([]byte(line), &raw); err != nil {
			continue
		}
		// Session headers belong at the start. Once the first parseable
		// record is not a valid header, the file has no usable header; a later
		// session-shaped line (e.g. a pasted transcript) must not win, and we
		// must not scan the rest of a potentially huge headerless file.
		if raw.Type == "session" && raw.CWD != "" {
			return raw.CWD
		}
		return ""
	}
	return ""
}

// CreateSessionFile writes a new session file holding only the header. It
// carries no model or thinking level: pi restores those from a session's
// entries only once the session has messages, so an empty session always
// starts on pi's defaults and anything else has to be set on its worker.
func CreateSessionFile(sessionsDir, path string) (string, error) {
	path = strings.TrimSpace(path)
	if path == "" {
		return "", errors.New("path is required")
	}
	if strings.HasPrefix(path, "~/") {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", err
		}
		path = filepath.Join(home, path[2:])
	}
	path = filepath.Clean(path)
	if !filepath.IsAbs(path) {
		return "", errors.New("path must be absolute")
	}
	if _, err := os.Stat(path); os.IsNotExist(err) {
		if err := os.MkdirAll(path, 0755); err != nil {
			return "", err
		}
	}

	projectDir := filepath.Join(sessionsDir, EncodeProjectName(path))
	rel, err := filepath.Rel(sessionsDir, projectDir)
	if err != nil || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
		return "", errors.New("invalid path")
	}
	if err := os.MkdirAll(projectDir, 0755); err != nil {
		return "", err
	}

	id, err := randomUUID()
	if err != nil {
		return "", err
	}
	now := time.Now().UTC()
	rfc3339 := now.Format(time.RFC3339Nano)
	filename := now.Format("2006-01-02T15-04-05.000Z") + "_" + id + ".jsonl"
	filePath := filepath.Join(projectDir, filename)

	header := map[string]any{
		"type":      "session",
		"version":   3,
		"id":        id,
		"timestamp": rfc3339,
		"cwd":       path,
	}
	data, err := json.Marshal(header)
	if err != nil {
		return "", err
	}
	if err := os.WriteFile(filePath, append(data, '\n'), 0644); err != nil {
		return "", err
	}
	return filename, nil
}

// ForkSessionFile creates a new session file by copying entries from sourcePath
// up to and including forkEntryID. The new session is placed in the same
// project directory as the source and includes a parentSession reference.
func ForkSessionFile(sessionsDir, sourcePath, forkEntryID string, now func() time.Time, written func(id, path string)) (string, error) {
	return createBranchSessionFile(sessionsDir, sourcePath, forkEntryID, now, written, true)
}

// CloneSessionFile creates a new session file by copying all entries on the
// active branch from sourcePath (from leafEntryID back to root). The new
// session is placed in the same project directory.
func CloneSessionFile(sessionsDir, sourcePath, leafEntryID string, now func() time.Time, written func(id, path string)) (string, error) {
	return createBranchSessionFile(sessionsDir, sourcePath, leafEntryID, now, written, false)
}

// createBranchSessionFile calls written with the complete file while it still has a
// temporary name. A watcher would see a large one long before it is complete.
func createBranchSessionFile(sessionsDir, sourcePath, targetEntryID string, now func() time.Time, written func(id, path string), isFork bool) (string, error) {
	if now == nil {
		now = time.Now
	}

	f, err := os.Open(sourcePath)
	if err != nil {
		return "", err
	}
	defer f.Close()

	var header map[string]any
	var entries []map[string]any
	seenSessionHeaders := make(map[string]bool)

	scanner := bufio.NewScanner(f)
	scanner.Buffer(make([]byte, scanInitialBufferBytes), maxScanLineBytes)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" {
			continue
		}
		var raw map[string]any
		if err := json.Unmarshal([]byte(line), &raw); err != nil {
			continue
		}
		if raw["type"] == "session" {
			key := sessionHeaderKey(raw)
			if key != "" && seenSessionHeaders[key] {
				continue
			}
			if key != "" {
				seenSessionHeaders[key] = true
			}
			header = raw
			continue
		}
		entries = append(entries, raw)
	}
	if err := scanner.Err(); err != nil {
		return "", err
	}

	cwd, _ := header["cwd"].(string)
	if cwd == "" {
		return "", errors.New("source session missing cwd")
	}

	// Build by-id map
	byID := make(map[string]map[string]any)
	for _, e := range entries {
		if id, ok := e["id"].(string); ok && id != "" {
			byID[id] = e
		}
	}

	// Walk from target back to root
	var pathEntries []map[string]any
	currentID := targetEntryID
	for currentID != "" {
		entry, ok := byID[currentID]
		if !ok {
			break
		}
		pathEntries = append(pathEntries, entry)
		parentID, _ := entry["parentId"].(string)
		if parentID == "" || parentID == currentID {
			break
		}
		currentID = parentID
	}

	if len(pathEntries) == 0 {
		return "", errors.New("target entry not found")
	}

	// Reverse to chronological order (root → target)
	for i, j := 0, len(pathEntries)-1; i < j; i, j = i+1, j-1 {
		pathEntries[i], pathEntries[j] = pathEntries[j], pathEntries[i]
	}

	projectDir := filepath.Join(sessionsDir, EncodeProjectName(cwd))
	if err := os.MkdirAll(projectDir, 0755); err != nil {
		return "", err
	}

	id, err := randomUUID()
	if err != nil {
		return "", err
	}
	timestamp := now().UTC().Format("2006-01-02T15-04-05.000Z")
	filename := timestamp + "_" + id + ".jsonl"
	filePath := filepath.Join(projectDir, filename)

	newHeader := map[string]any{
		"type":          "session",
		"version":       3,
		"id":            id,
		"timestamp":     now().UTC().Format(time.RFC3339Nano),
		"cwd":           cwd,
		"parentSession": sourcePath,
	}
	if isFork {
		newHeader["forkedFrom"] = targetEntryID
	}

	var fileData []byte
	hdata, err := json.Marshal(newHeader)
	if err != nil {
		return "", err
	}
	fileData = append(fileData, hdata...)
	fileData = append(fileData, '\n')

	for _, entry := range pathEntries {
		line, err := json.Marshal(entry)
		if err != nil {
			continue
		}
		fileData = append(fileData, line...)
		fileData = append(fileData, '\n')
	}

	temporaryPath := filePath + ".tmp"
	defer os.Remove(temporaryPath)
	if err := os.WriteFile(temporaryPath, fileData, 0644); err != nil {
		return "", err
	}
	written(filename, temporaryPath)
	if err := os.Rename(temporaryPath, filePath); err != nil {
		return "", err
	}
	return filename, nil
}

func randomUUID() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:16]), nil
}

func randomEntryID() (string, error) {
	b := make([]byte, 4)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return fmt.Sprintf("%x", b), nil
}
