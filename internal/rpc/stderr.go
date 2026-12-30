package rpc

import (
	"strings"
	"sync"
	"time"
)

const (
	// stderrDelay is how long cmd.Wait still reads pi's error output after pi has
	// exited. A program that pi started can keep it open for as long as it runs.
	stderrDelay = 500 * time.Millisecond
	// exitLimit is how long a pi that closed its output may take to exit. It can
	// say nothing any more, except on its error output.
	exitLimit = 2 * time.Second
)

// stderrText is pi's error output, which can be read while pi still writes it.
type stderrText struct {
	mu   sync.Mutex
	text strings.Builder
}

func (s *stderrText) Write(p []byte) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.text.Write(p)
}

func (s *stderrText) String() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.text.String()
}
