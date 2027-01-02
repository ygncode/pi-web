# Sequence Flow: the pi-web skill

pi-web ships one pi skill, `pi-web`, under `.pi/skills/pi-web/`. It does not
write `pi-web.sqlite` or session files itself. Its CLI (`pi-web-ctl`, source
`.pi/skills/pi-web/scripts/pi_web.py`) discovers the running server and calls
the existing HTTP APIs, so anything a browser can do, a session can do.

pi reads all of `SKILL.md` whenever it uses the skill, so that file has what most tasks need and
**every rule that prevents harm**. Topics that few tasks need are in `references/`, one link away: nothing makes
pi read a second file. A new topic file also goes into `tests/release/build-remote-package.test.mjs`.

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
| `session` | `/api/sessions`, `/api/session`, `/api/session/raw`, `/api/new-session`, `/api/rename-session`, `/api/label-session`, `/api/fork-session`, `/api/clone-session`, `/api/chat`, `/api/chat/cancel`, `/api/compact`, `/api/worker-status`, `/api/set-model`, `/api/set-thinking-level`, `/api/commands`, `/api/archive`, `/api/git/*`, `/api/files` |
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
| `default-model` | `/api/default-model` |
| `machine` | `/api/machines`, `/api/machines/test`, `/api/machine-info`, `/api/ui/machines`, `/api/system-usage` |
| `server` | `/api/version`, `/api/check-update`, `/api/update`, `/api/restart`, `/api/machines/versions`, `/api/machines/update`, `/api/metrics`, `/api/sounds` |
| `api` | any path, for endpoints without a command |

Not wrapped: `/events` and `/api/run-ends` (SSE streams), `/api/push/*` (needs a browser push
subscription), `/api/extension-status/dismiss` and `/api/debug/pprof/*`. `api`
still reaches the JSON ones.

## Another machine

`--machine NAME` runs a command on a machine added to this pi-web (see
[machines.md](../architecture/machines.md)). It is accepted before the group,
after it and after the action.

```
pi-web-ctl session list --machine pirc
     │
     ├── GET /api/machines                  name or id → id, and its status
     └── GET /m/pirc/api/sessions           this pi-web's token; the proxy adds pirc's
```

- `select_machine()` picks the machine, and `Client.route()` is the only place
  that adds `/m/<id>`. A command passes plain `/api/…` paths and works on every
  machine. Printed session URLs go through `route()` too.
- The machine's id or name matches in any case. This computer's own name and
  `this` stay local. A machine that is offline, outdated or rejects its token is
  refused before the command runs.
- `--machine all` is for `session list` and `project list`. Each machine is asked
  for its first `offset + limit` items; the CLI merges, sorts and cuts them. A
  machine that fails is named in `errors` instead of failing the command.
- `server update` and `server check-update` with `--machine NAME` or `all` do not go
  through `/m/<id>`: this pi-web does the update, see
  [Updates](../architecture/machines.md#updates). `select_machine()` only passes on
  which machines are meant, so an `outdated` one works too. Running sessions are an
  error that lists their ids; `--stop-sessions ID,ID` agrees to stop exactly those.
  The command follows the update, also while this pi-web restarts, prints every
  machine's result and exits 1 if one failed. `server update-status` prints the last
  one, for when the restart ended the session that ran the command.
- `theme`, other `server` commands, `machine` and the settings of this pi-web refuse another
  machine. `MACHINE_SETTING_KEYS` lists the settings a machine owns; a unit test
  compares it with `web/src/shared/settings-store.js`.
- This computer's session, working directory and home mean nothing there, so
  `current` is refused, and `--project` is required and must be absolute.
  `session new`, `btw new` and `project add` also accept `~/…`, which the machine
  expands.
- Without `--machine`, nothing asks for the machine list. A pi-web without
  `/api/machines` answers 404, reported as needing a newer pi-web.

`machine list` also prints the machines of the piremotecontrol account as `website`, when
this computer is connected to one. They are only names: `--machine` does not reach them.
On a headless pi-web, which has no `/api/machines`, the first list is this computer alone.
Only the request for the website list needs [the private CLI key](../architecture/remote-control.md#what-this-computer-may-ask).

`machine usage all` asks every machine at the same time, each for at most 5 seconds, and names
those that do not answer in `errors`. For this computer alone it does not ask for the machine
list, because that waits for the others.

`machine add` reads the token from a file or stdin, never from an argument, and
no command prints one.

## Naming a session

The API identifies a session by its `.jsonl` filename. The CLI also accepts
`current` (the basename of `PI_SESSION_FILE`, which pi sets for the session's
tools), a UUID or its first characters, and a name. Anything that is not a
`.jsonl` id is looked up through `/api/sessions?q=`; exact UUID and name
matches win over partial ones, and several matches are an error listing the
candidates. Archived sessions are looked up in `/api/archive`.

## Session links

`session_url()` prints the Tailscale address from the state file (`tailscaleUrl`),
which works on the user's other devices and in a terminal, and the loopback one
without it. Requests always go to loopback. pi-web opens both forms in place, see
[Links to sessions in messages](../architecture/frontend.md#links-to-sessions-in-messages).

## Sending a prompt and waiting

`session send` posts the same multipart form the composer does (`message`,
`images`) to `/api/chat`, which answers 202 as soon as the prompt is handed to
the worker. With `--wait` the CLI records the entry count first, then polls
`/api/worker-status` and the entry count once a second until the session is
idle and has grown, and prints the last assistant text of the new entries.
`--queue` posts to `/api/chat/queue` instead.

**Messages from a session.** Inside a session (`PI_SESSION_FILE` is set) the CLI puts a line
before the message: `[Sent by the session "NAME" (UUID)]`. pi reads it as
text, and the page shows it as a label (`session-sender.js`). Titles leave it out
(`internal/sessions/sender.go`). `session new --message` and `queue add` do the same. The CLI and
not the server writes it, so it also works with the queue and with other machines, whatever
their version.

- A skill gets the line after its arguments, or pi would not see the command.
- `/compact`, `/reload` and commands of extensions go without it: they run a program and their arguments must not change. What counts as one is decided exactly as the server and pi do; anything else is text for the model.
- Prompt templates are refused with an error: pi would make the line one of their arguments, or drop it.
- The line says who sent the message and nothing about its content. When the user takes such a message from the queue into the composer, or copies it, the line stays behind: he sends it himself then.
- **It prevents mix-ups and proves nothing.** Any program with the user's rights can call `/api/chat` itself, leave the line out, or name another session. An older `pi-web-ctl` writes none. So a message without it is no proof that the user wrote it. Instructions of a schedule have no line either.

## Guard rails

`session delete`, `project delete`, `theme remove`, `machine remove`,
`server update` and `server restart` exit
with an error unless `--yes` is passed; the skill tells the agent to pass it
only after the user confirmed.
This guards against mistakes only: a program can call the API itself.

## Tests

- `.pi/skills/pi-web/scripts/test_pi_web.py` (`make pi-web-ctl-test`): unit
  tests with a fake `urlopen`.
- `internal/server/pi_web_ctl_test.go`: runs the real CLI against a real
  `Server` behind `httptest`, so a handler that changes its request or
  response shape fails there. `TestPiWebCtlOnAnotherMachine` does the same with a
  hub and a second server. Skipped when `python3` is missing.

If the server is down the CLI exits with “pi-web is not running. Start it with
`/pi-web start`.” Schedules cannot fire unless the server is up anyway.
