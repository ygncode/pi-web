package workers

import "errors"

// ErrCompacting means a manual compaction owns the session right now: a
// second compaction would cancel it inside pi, and pi rejects prompts until
// it finishes.
var ErrCompacting = errors.New("this session is compacting its context")

// ErrWorkerBusy refuses a compaction while a run is active. pi would abort
// the run to compact, leaving its queued steers behind.
var ErrWorkerBusy = errors.New("this session is running; compact it once the response has finished")

// ErrCompactionNotCancelled reports that pi acknowledged an abort but kept
// compacting. pi older than 0.85.0 cannot cancel a manual compaction.
var ErrCompactionNotCancelled = errors.New("this pi version cannot cancel a compaction (needs pi 0.85.0 or newer); it will finish on its own")

type CompactionState string

const (
	CompactionRunning   CompactionState = "running"
	CompactionDone      CompactionState = "done"
	CompactionFailed    CompactionState = "failed"
	CompactionCancelled CompactionState = "cancelled"
)

// CompactionKind says why a compaction failed, independent of pi's wording.
type CompactionKind string

const (
	CompactionNothingToCompact CompactionKind = "nothing_to_compact"
	CompactionAlreadyCompacted CompactionKind = "already_compacted"
	CompactionTimedOut         CompactionKind = "timed_out"
	// CompactionError is every failure pi-web does not recognise; Error then
	// carries the message as pi (or the failed step) reported it.
	CompactionError CompactionKind = "error"
)

// CompactionReasonManual is pi's reason for a compaction somebody asked for.
// The automatic ones are "threshold" and "overflow".
const CompactionReasonManual = "manual"

// Compaction is the session's latest compaction as pi-web saw it: the one in
// progress, or how the last one ended. Times are unix milliseconds.
type Compaction struct {
	State  CompactionState `json:"state"`
	Reason string          `json:"reason,omitempty"`
	Kind   CompactionKind  `json:"kind,omitempty"`
	Error  string          `json:"error,omitempty"`
	// TokensBefore and FirstKeptEntryID identify the compaction entry this
	// result belongs to; EstimatedTokensAfter is pi's estimate and is not
	// stored in the session file.
	TokensBefore         int    `json:"tokensBefore,omitempty"`
	EstimatedTokensAfter int    `json:"estimatedTokensAfter,omitempty"`
	FirstKeptEntryID     string `json:"firstKeptEntryId,omitempty"`
	StartedAt            int64  `json:"startedAt,omitempty"`
	FinishedAt           int64  `json:"finishedAt,omitempty"`
}
