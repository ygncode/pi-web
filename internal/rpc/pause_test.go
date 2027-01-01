package rpc

import (
	"bytes"
	"strings"
	"sync"
	"testing"
	"time"

	"pi-web/internal/workers"
)

type sentLines struct {
	mu sync.Mutex
	bytes.Buffer
}

func (s *sentLines) Write(p []byte) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.Buffer.Write(p)
}
func (s *sentLines) Close() error { return nil }
func (s *sentLines) aborts() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return strings.Count(s.String(), `"type":"abort"`)
}

func TestARunIsPausedOnlyBetweenSteps(t *testing.T) {
	const (
		start    = `{"type":"agent_start"}`
		tool     = `{"type":"tool_execution_start","toolName":"bash"}`
		toolEnd  = `{"type":"tool_execution_end","toolName":"bash"}`
		stepEnd  = `{"type":"turn_end","message":{},"toolResults":[{"role":"toolResult"}]}`
		lastTurn = `{"type":"turn_end","message":{},"toolResults":[]}`
		settled  = `{"type":"agent_settled"}`
	)
	for name, tc := range map[string]struct {
		before, after []string
		goesOn        bool
		want          int
	}{
		"while it writes":                   {before: []string{start}, want: 1},
		"during a tool":                     {before: []string{start, tool}, want: 0},
		"after one of two tools":            {before: []string{start, tool, tool}, after: []string{toolEnd}, want: 0},
		"at the end of the step":            {before: []string{start, tool}, after: []string{toolEnd, stepEnd}, want: 1},
		"between two steps":                 {before: []string{start, tool, toolEnd, stepEnd}, want: 1},
		"it ends by itself":                 {before: []string{start, tool}, after: []string{toolEnd, lastTurn, settled}, want: 0},
		"it is idle":                        {before: []string{start, settled}, want: 0},
		"resumed before the step has ended": {before: []string{start, tool}, goesOn: true, after: []string{toolEnd, stepEnd}, want: 0},
	} {
		t.Run(name, func(t *testing.T) {
			sent := &sentLines{}
			w := &piRPCWorker{stdin: sent, pending: map[string]chan response{}, status: workers.WorkerStatus{State: workers.WorkerStateIdle}}
			for _, line := range tc.before {
				w.handleRPCLine(line)
			}
			w.StopWhenSafe(true)
			if tc.goesOn && w.StopWhenSafe(false) {
				t.Fatal("it says that it is stopping")
			}
			for _, line := range tc.after {
				w.handleRPCLine(line)
			}
			deadline := time.Now().Add(2 * time.Second)
			for sent.aborts() < tc.want && time.Now().Before(deadline) {
				time.Sleep(time.Millisecond)
			}
			time.Sleep(20 * time.Millisecond)
			if got := sent.aborts(); got != tc.want {
				t.Fatalf("%d aborts, want %d", got, tc.want)
			}
		})
	}
}
