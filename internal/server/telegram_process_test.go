package server

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"

	"pi-web/internal/rpc"
	"pi-web/internal/workers"
)

// slowPi takes a second to answer a prompt, and another to start when $SLOW_START is set.
// It notes what it gets.
const slowPi = `#!/bin/sh
[ -z "$SLOW_START" ] || sleep 1
while IFS= read -r line; do
  id=$(printf '%s' "$line" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
  type=$(printf '%s' "$line" | sed -n 's/.*"type":"\([^"]*\)".*/\1/p')
  printf '%s\n' "$type" >> "$SLOW_PI_LOG"
  case "$type" in
    prompt)
      sleep 1
      printf '{"type":"response","id":"%s","command":"prompt","success":true,"data":{"disposition":"started"}}\n' "$id"
      printf '{"type":"agent_start"}\n'
      ;;
    abort)
      printf '{"type":"response","id":"%s","command":"abort","success":true,"data":{}}\n{"type":"agent_settled"}\n' "$id"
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

// With the real workers: a message that pi has is not held back, also while pi has not
// answered it yet.
func TestStopFromTelegramReachesAPiThatAnswersLate(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("the fake pi is a shell script")
	}
	for name, tc := range map[string]struct {
		slowStart           string
		action              map[string]any
		hasPrompt, hasAbort bool
	}{
		"/stop, pi has it":             {"", nil, true, true},
		"switched off, pi has it":      {"", map[string]any{"action": "switch", "on": false}, true, false},
		"/stop, pi is starting":        {"1", nil, false, false},
		"switched off, pi is starting": {"1", map[string]any{"action": "switch", "on": false}, false, false},
	} {
		t.Run(name, func(t *testing.T) {
			dir := t.TempDir()
			if err := os.WriteFile(filepath.Join(dir, "pi"), []byte(slowPi), 0o755); err != nil {
				t.Fatal(err)
			}
			log := filepath.Join(dir, "log")
			t.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
			t.Setenv("SLOW_PI_LOG", log)
			t.Setenv("SLOW_START", tc.slowStart)
			got := func(what string) bool {
				data, _ := os.ReadFile(log)
				return strings.Contains("\n"+string(data), "\n"+what+"\n")
			}
			box := paired(t)
			box.s.Shutdown()
			var s *Server
			manager := workers.NewManagerWithTTL(func(sessionID, path string) (workers.ChatWorker, error) {
				return rpc.NewPiWorkerWithStream(path, rpc.WorkerSinks{Run: func(event rpc.RunEvent) { s.BroadcastRunEvent(sessionID, event) }})
			}, 0)
			t.Cleanup(func() { _ = manager.Close() })
			s, box.srv = box.serve(t, box.s.agentDir, manager)
			box.s = s
			s.StartBackgroundJobs()

			box.api.write(ownerID, "count to a million")
			isOnItsWay := func() bool { return s.telegram.session() != "" && s.computeRunningStatus(s.telegram.session()) }
			if tc.hasPrompt {
				isOnItsWay = func() bool { return got("prompt") }
			}
			waitTill(t, isOnItsWay, func() string { return "nothing began" })
			session := s.telegram.session()
			if tc.action == nil {
				box.api.write(ownerID, "/stop")
				waitTill(t, func() bool {
					s.telegram.talkMu.Lock()
					defer s.telegram.talkMu.Unlock()
					return s.telegram.talk.Stops > 0
				}, func() string { return "not stopped" })
			} else {
				box.must(t, tc.action)
			}
			if tc.hasAbort {
				waitTill(t, func() bool { return got("abort") }, func() string { return "pi was not stopped" })
			}
			waitTill(t, func() bool { return !s.queueDrainer.isDispatching(session) }, func() string { return "still on its way" })
			s.queueDrainer.kick(session)
			box.waitForQueue(t, session, 0)
			if got("prompt") != tc.hasPrompt || got("abort") && !tc.hasAbort && tc.hasPrompt {
				data, _ := os.ReadFile(log)
				t.Fatalf("pi got:\n%s", data)
			}
			if status := manager.Status(session); status.State == workers.WorkerStateError {
				t.Fatalf("%+v", status)
			}
			for _, text := range box.api.messages() {
				if strings.Contains(text, "pi is not working") {
					t.Fatal(text)
				}
			}
		})
	}
}
