// Package rpctest provides a real `pi` process for tests that must exercise
// what in-memory fakes cannot: pipes, process exit, and the time between
// killing a process and noticing that it is gone.
package rpctest

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

// fakePi answers pi's rpc protocol well enough for a worker to start and take
// prompts. On `compact` it stops answering anything, like a wedged pi, and
// stays alive until killed. Every prompt it receives is appended to
// $FAKE_PI_PROMPTS, one JSON command per line.
//
// Like a real pi with a tool shell or an MCP server running, it has a child
// process at that point. The child inherits pi's output pipes and outlives
// it, so killing pi does not close them: the worker cannot learn of the exit
// from the pipes for as long as the child lives (20 s here).
const fakePi = `#!/bin/sh
silent=0
while IFS= read -r line; do
  [ "$silent" = 1 ] && continue
  id=$(printf '%s' "$line" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
  type=$(printf '%s' "$line" | sed -n 's/.*"type":"\([^"]*\)".*/\1/p')
  case "$type" in
    compact)
      silent=1
      sleep 20 &
      ;;
    prompt)
      printf '%s\n' "$line" >> "$FAKE_PI_PROMPTS"
      printf '{"type":"response","id":"%s","command":"prompt","success":true,"data":{"disposition":"started"}}\n' "$id"
      printf '{"type":"agent_start"}\n{"type":"agent_settled"}\n'
      ;;
    get_state)
      printf '{"type":"response","id":"%s","command":"get_state","success":true,"data":{"model":{"id":"m","provider":"p"},"thinkingLevel":"off","isCompacting":false}}\n' "$id"
      ;;
    *)
      printf '{"type":"response","id":"%s","command":"%s","success":true,"data":{}}\n' "$id" "$type"
      ;;
  esac
done
`

// InstallWedgingPi puts a fake `pi` first on PATH for the rest of the test
// and returns a function that reports the prompts pi processes have received
// so far. Skips the test where a shell script cannot stand in for pi.
func InstallWedgingPi(t testing.TB) (prompts func() []string) {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("the fake pi is a shell script")
	}
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(fakePi), 0o755); err != nil {
		t.Fatal(err)
	}
	log := filepath.Join(dir, "prompts.jsonl")
	t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	t.Setenv("FAKE_PI_PROMPTS", log)
	return func() []string {
		data, err := os.ReadFile(log)
		if err != nil {
			return nil
		}
		return strings.Split(strings.TrimSpace(string(data)), "\n")
	}
}
