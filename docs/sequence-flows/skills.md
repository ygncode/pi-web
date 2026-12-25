# Sequence Flow: the pi-web skill

pi-web ships one pi skill, `pi-web`, under `.pi/skills/pi-web/`. It does not
write `pi-web.sqlite` or session files itself. Its CLI (`pi-web-ctl`, source
`.pi/skills/pi-web/scripts/pi_web.py`) discovers the running server and calls
the existing HTTP APIs, so anything a browser can do, a session can do.

`pi install` copies `.pi/skills/pi-web/scripts/pi_web.py` to `~/.pi/agent/bin/pi-web-ctl`
so the agent can invoke it from any project directory.

## Discover → auth → API → SSE

```
Agent (pi session)
     │
     │  pi-web-ctl schedule create …
     ▼
Read ~/.pi/agent/pi-web/pi-web-state.json   (regular file, not *-dev.json)
     │
     ├── port → http://127.0.0.1:{port}     (always loopback)
     └── PI_WEB_TOKEN / ~/.config/pi-web/env
              │
              ▼
     X-Pi-Token header   (never ?token= — that 302s past the handler)
              │
              ▼
     POST /api/schedules
              │
              ▼
     SSE event: schedules on __all__
              │
              ▼
     /schedules page silent-refetches /api/schedules
```

## Command groups

| Group | API |
|---|---|
| `session` | `/api/sessions`, `/api/session`, `/api/session/raw`, `/api/new-session`, `/api/rename-session`, `/api/label-session`, `/api/fork-session`, `/api/clone-session`, `/api/chat`, `/api/chat/cancel`, `/api/compact`, `/api/worker-status`, `/api/set-model`, `/api/set-thinking-level`, `/api/commands`, `/api/archive`, `/share`, `/api/git/*`, `/api/files` |
| `queue` | `/api/chat/queue`, `/api/chat/queue/take` |
| `project` | `/api/projects`, `/api/recent-locations`, `/api/archive` |
| `archive` | `/api/archive` |
| `schedule` | `/api/schedules`, `/api/schedule`, `/api/schedule/run`, `/api/schedule/runs` |
| `notes` | `/api/scratchpad` |
| `settings` | `/api/settings` |
| `theme` | `/api/themes`, `/api/settings` (to switch) |
| `annotation` | `/api/annotations` |
| `review` | `/api/diff/reviews` |
| `btw` | `/api/btw`, `/api/btw/new` |
| `models` | `/api/models` |
| `server` | `/api/version`, `/api/check-update`, `/api/update`, `/api/restart`, `/api/metrics`, `/api/sounds` |
| `api` | any path, for endpoints without a command |

Not wrapped: `/events` (SSE stream), `/api/push/*` (needs a browser push
subscription), `/api/extension-status/dismiss` and `/api/debug/pprof/*`. `api`
still reaches the JSON ones.

## Naming a session

The API identifies a session by its `.jsonl` filename. The CLI also accepts
`current` (the basename of `PI_SESSION_FILE`, which pi sets for the session's
tools), a UUID or its first characters, and a name. Anything that is not a
`.jsonl` id is looked up through `/api/sessions?q=`; exact UUID and name
matches win over partial ones, and several matches are an error listing the
candidates. Archived sessions are looked up in `/api/archive`.

## Sending a prompt and waiting

`session send` posts the same multipart form the composer does (`message`,
`images`) to `/api/chat`, which answers 202 as soon as the prompt is handed to
the worker. With `--wait` the CLI records the entry count first, then polls
`/api/worker-status` and the entry count once a second until the session is
idle and has grown, and prints the last assistant text of the new entries.
`--queue` posts to `/api/chat/queue` instead.

## Guard rails

`session delete`, `project delete`, `server update` and `server restart` exit
with an error unless `--yes` is passed; the skill tells the agent to pass it
only after the user confirmed.

## Tests

- `.pi/skills/pi-web/scripts/test_pi_web.py` (`make pi-web-ctl-test`): unit
  tests with a fake `urlopen`.
- `internal/server/pi_web_ctl_test.go`: runs the real CLI against a real
  `Server` behind `httptest`, so a handler that changes its request or
  response shape fails there. Skipped when `python3` is missing.

If the server is down the CLI exits with “pi-web is not running. Start it with
`/pi-web start`.” Schedules cannot fire unless the server is up anyway.
