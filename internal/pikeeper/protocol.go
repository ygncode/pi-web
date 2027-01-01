// Package pikeeper is a small process that holds the pis of pi-web, so that they go on
// while pi-web restarts, and the client with which pi-web uses them. It passes lines on and
// keeps them until pi-web says that it needs them no more. It understands none of them:
// what they mean is for internal/rpc.
package pikeeper

import (
	"encoding/json"
	"io"
	"time"
)

// Protocol is in the name of the socket. A keeper goes on while it holds something, so an
// older one can serve a newer pi-web, and after a way back also the other way round: new
// fields are fine, everything else needs a new number.
const Protocol = 1

const (
	// alone is how long a pi goes on that no pi-web has, and the keeper without any pi-web.
	alone = 10 * time.Minute
	// empty is how long a keeper without pis waits. The next one is then of the version
	// that is installed by that time.
	empty = 10 * time.Second
	// firstWord is how long a connection may say nothing.
	firstWord = 5 * time.Second
	// endLimit is how long a pi may take to be gone once it was killed.
	endLimit = 5 * time.Second
	// lastWords is how long the output of a pi is still read after it is gone. A program
	// that it started can keep it open for as long as it runs.
	lastWords = time.Second / 2
)

// Limits of what lines take on the disk, of one pi and of all, and in the memory.
const (
	maxRecorded    = 128 << 20
	maxRecordedAll = 512 << 20
	maxWaiting     = 16 << 20
)

// request is the first message of a connection.
type request struct {
	// Op is "list", "start", "attach", "end", or "stay", which says that pi-web is there
	// until the connection ends.
	Op string
	ID string `json:",omitempty"` // for attach and end
	Start
}

// Start is what the keeper needs to start a pi.
type Start struct {
	SessionID   string   `json:",omitempty"`
	SessionPath string   `json:",omitempty"`
	Command     []string `json:",omitempty"`
	Dir         string   `json:",omitempty"`
	Env         []string `json:",omitempty"`
}

// Pi is one that the keeper holds.
type Pi struct {
	ID          string
	SessionID   string
	SessionPath string
	// Owner is the lock that this pi holds, see ownerlock.
	Owner     string
	PID       int
	StartedAt time.Time
}

type answer struct {
	Error string `json:",omitempty"`
	Pis   []Pi   `json:",omitempty"` // for list
	Pi    Pi     // for start and attach
	Handover
}

// Handover is what a pi-web gets of a pi that was started by an earlier one.
type Handover struct {
	// First and Last are the numbers of the lines that must follow: from the keeper's own
	// count, not from what it still has. Without one, First is Last + 1.
	First, Last uint64
	// Lines is how many do follow.
	Lines int
	// AreLost: lines are missing, also when there would be none since the last Drop.
	AreLost bool
	// Note is what the earlier pi-web left with its last Drop.
	Note json.RawMessage `json:",omitempty"`
	// Now is the time of the handover on the clock of Line.At, and NoteAt when the note came.
	Now, NoteAt time.Duration
}

// Line is one between pi-web and pi, without its line break. Number goes up by one with
// each in either direction, in the order in which the keeper passed them on. At is of
// boottime, so that nobody can make it longer by setting a clock.
type Line struct {
	Number uint64
	ToPi   bool `json:",omitempty"`
	At     time.Duration
	Text   string
}

// Exit is how a pi ended.
type Exit struct {
	Error  string // of its process, empty when it ended by itself without one
	Stderr string // the end of its error output
}

// fromKeeper and toKeeper are the messages after the answer to start and attach.
type fromKeeper struct {
	Line *Line `json:",omitempty"`
	Exit *Exit `json:",omitempty"`
}

type toKeeper struct {
	Text *string `json:",omitempty"` // a line for pi
	// Drop: the lines up to this number are needed no more. Note replaces the one before.
	// Session is the fileID of the session that pi-web saw then: it can arrive late.
	Drop    uint64          `json:",omitempty"`
	Session string          `json:",omitempty"`
	Note    json.RawMessage `json:",omitempty"`
}

func encode(value any) []byte {
	var out writeBuffer
	encoder := json.NewEncoder(&out)
	encoder.SetEscapeHTML(false)
	if err := encoder.Encode(value); err != nil {
		panic(err) // none of these types can fail
	}
	return out
}

type writeBuffer []byte

func (b *writeBuffer) Write(p []byte) (int, error) {
	*b = append(*b, p...)
	return len(p), nil
}

func send(w io.Writer, value any) error {
	_, err := w.Write(encode(value))
	return err
}
