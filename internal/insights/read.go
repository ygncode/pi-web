// Package insights adds up what the session files say about the use of pi: tokens,
// cost and time per model, project and day. It only reads files of this computer.
package insights

import (
	"bufio"
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"time"

	"pi-web/internal/sessions"
)

const (
	// Every time zone is a whole number of quarters away from UTC.
	bucketLength = 15 * time.Minute
	// A longer step is a computer that slept or a tool that waited for somebody.
	longestStep = 30 * time.Minute
)

// A timestamp before pi existed is a broken line, and would stretch "all time".
var earliestUse = time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC)

type Model struct {
	Provider string `json:"provider"`
	Model    string `json:"model"`
}

type Use struct {
	Input      int64   `json:"input"`
	Output     int64   `json:"output"`
	CacheRead  int64   `json:"cacheRead"`
	CacheWrite int64   `json:"cacheWrite"`
	Cost       float64 `json:"cost"`
	// WorkSeconds is how long pi answered and ran tools, without the time it waited
	// for the user.
	WorkSeconds float64 `json:"workSeconds"`
}

func (u *Use) add(other Use) {
	u.Input += other.Input
	u.Output += other.Output
	u.CacheRead += other.CacheRead
	u.CacheWrite += other.CacheWrite
	u.Cost += other.Cost
	u.WorkSeconds += other.WorkSeconds
}

func (u Use) tokens() int64 { return u.Input + u.Output + u.CacheRead + u.CacheWrite }

// bucket is the use of one model in one quarter of an hour.
type bucket struct {
	At    int64 `json:"at"`    // start, Unix seconds
	Model int   `json:"model"` // index in sessionUse.Models
	Use
}

// sessionUse is what one session file adds up to. It is stored as JSON; raise
// formatVersion when it changes or is counted differently.
type sessionUse struct {
	Project string   `json:"project"`
	Models  []Model  `json:"models"`
	Buckets []bucket `json:"buckets"`
}

type usageFields struct {
	Input      float64 `json:"input"`
	Output     float64 `json:"output"`
	CacheRead  float64 `json:"cacheRead"`
	CacheWrite float64 `json:"cacheWrite"`
	Cost       struct {
		Total float64 `json:"total"`
	} `json:"cost"`
}

type sessionLine struct {
	Type          string       `json:"type"`
	Timestamp     time.Time    `json:"timestamp"`
	CWD           string       `json:"cwd"`
	ParentSession string       `json:"parentSession"`
	Provider      string       `json:"provider"`
	Model         string       `json:"model"`
	ModelID       string       `json:"modelId"`
	Usage         *usageFields `json:"usage"` // compaction, cache warming
	Message       struct {
		Role     string       `json:"role"`
		Provider string       `json:"provider"`
		Model    string       `json:"model"`
		Usage    *usageFields `json:"usage"`
	} `json:"message"`
}

func readSession(path string) (sessionUse, error) {
	f, err := os.Open(path)
	if err != nil {
		return sessionUse{}, err
	}
	defer f.Close()

	r := reader{
		use:     sessionUse{Project: sessions.DecodeProjectName(filepath.Base(filepath.Dir(path)))},
		buckets: map[bucketKey]int{},
	}
	lines := bufio.NewReaderSize(f, 256*1024)
	var long []byte
	for {
		part, err := lines.ReadSlice('\n')
		if errors.Is(err, bufio.ErrBufferFull) {
			long = append(long, part...)
			continue
		}
		line := part
		if len(long) > 0 {
			long = append(long, part...)
			line = long
		}
		r.add(bytes.TrimSpace(line))
		long = long[:0]
		if errors.Is(err, io.EOF) {
			return r.use, nil
		}
		if err != nil {
			return sessionUse{}, err
		}
	}
}

type bucketKey struct {
	at    int64
	model int
}

type reader struct {
	use         sessionUse
	buckets     map[bucketKey]int // index in use.Buckets
	model       Model
	copiedUntil time.Time // a fork begins with the messages of the session it came from
	lastMessage time.Time
}

func (r *reader) add(line []byte) {
	var raw sessionLine
	if len(line) == 0 || json.Unmarshal(line, &raw) != nil {
		return
	}
	if raw.Type == "session" {
		if raw.CWD != "" {
			r.use.Project = raw.CWD
		}
		if raw.ParentSession != "" {
			r.copiedUntil = raw.Timestamp
		}
		return
	}
	if raw.Type == "model_change" {
		r.model = Model{raw.Provider, raw.ModelID}
		return
	}
	if raw.Type == "custom_message" {
		// An extension starts a run with it, for example when a background job ends.
		r.lastMessage = raw.Timestamp
		return
	}
	usage, model := raw.Usage, Model{raw.Provider, raw.Model}
	if raw.Type == "message" {
		usage, model = raw.Message.Usage, Model{raw.Message.Provider, raw.Message.Model}
		if model.Model != "" {
			r.model = model
		}
	}
	if model.Model == "" {
		model = r.model
	}
	if raw.Timestamp.Before(r.copiedUntil) || raw.Timestamp.Before(earliestUse) {
		return
	}

	var use Use
	if usage != nil {
		use = Use{
			Input: int64(usage.Input), Output: int64(usage.Output),
			CacheRead: int64(usage.CacheRead), CacheWrite: int64(usage.CacheWrite),
			Cost: usage.Cost.Total,
		}
	}
	if raw.Type == "message" {
		role := raw.Message.Role
		step := raw.Timestamp.Sub(r.lastMessage)
		if (role == "assistant" || role == "toolResult") && !r.lastMessage.IsZero() && step > 0 {
			use.WorkSeconds = min(step, longestStep).Seconds()
		}
		r.lastMessage = raw.Timestamp
	}
	if use == (Use{}) {
		return
	}
	r.addUse(raw.Timestamp, model, use)
}

func (r *reader) addUse(at time.Time, model Model, use Use) {
	modelIndex := -1
	for i, known := range r.use.Models {
		if known == model {
			modelIndex = i
		}
	}
	if modelIndex < 0 {
		modelIndex = len(r.use.Models)
		r.use.Models = append(r.use.Models, model)
	}
	key := bucketKey{at.Truncate(bucketLength).Unix(), modelIndex}
	i, known := r.buckets[key]
	if !known {
		i = len(r.use.Buckets)
		r.buckets[key] = i
		r.use.Buckets = append(r.use.Buckets, bucket{At: key.at, Model: modelIndex})
	}
	r.use.Buckets[i].add(use)
}
