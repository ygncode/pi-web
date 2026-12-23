package rpc

// RunEvent tells live viewers outside the browser (a terminal pi with the
// pi-web extension) that a pi-web run started, moved to a tool, or settled.
// The browser learns the same thing from status polling, but the terminal
// needs it on the per-session SSE topic to know when to show and clear its
// live panel and when to reload the session from disk.
type RunEvent struct {
	State string `json:"state"` // "running" or "idle"
	Tool  string `json:"tool,omitempty"`
}

const (
	RunStateRunning = "running"
	RunStateIdle    = "idle"
)

type RunEventSink func(RunEvent)
