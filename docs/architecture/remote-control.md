# Remote control through the website

A pi-web can also be used from the piremotecontrol website. It then needs no open
port and no Tailscale: it opens one outgoing WebSocket, **the line**, and answers the
website's requests over it.

```
browser ──> website <──the line── pi-web ──> its own sessions
```

**Nothing here runs until the user connects this computer.** Without
`~/.pi/agent/pi-web/remote.json` pi-web only looks every 2 seconds whether that file
exists. It makes no connection, and its pages do not change.

## Connecting

`pi-web remote` (`internal/remote/command.go`):

| Command | Does |
|---|---|
| `connect --code-stdin` | Says what the website may do here, reads a one-time code, trades it for a key and writes `remote.json` |
| `connect --key-stdin` | The same with a key |
| `connect --code CODE` | As `--code-stdin`, but other users of the computer can see the code in the process list |
| `disconnect` | Removes `remote.json`. The website lists the machine until it is removed there. Work that is already running goes on |
| `status` | Which website `remote.json` names |

**Which folder.** The key belongs in the agent dir of the pi-web that shall connect. A shell
and a pi-web service can have different ones: the service gets `PI_CODING_AGENT_DIR` from
`~/.config/pi-web/env`. So `status` and `disconnect` look in the folder of the shell, that of
the env file and `~/.pi/agent`, and name what they found. `disconnect` fails when it removed
nothing, and with keys in several folders it removes none until `--agent-dir` says which.
`connect` uses the folder that is set; when both are and differ, it stops before the code is used.

`pi-web -remote-protocol` prints the protocol version. A setup script asks this first,
because a pi-web without this feature would start a server for `pi-web remote`.

**`remote.json`** has `url`, `machineId` and `key`. It is written in one step with mode
`0600`, and like an ssh key it is not used when others can read or write it. On Windows
this is not checked: there the file is only as private as its folder. The address
must be `https`; `http` works only for this computer itself, for tests.

The running pi-web notices a new, changed or removed file within 2 seconds. A disconnect
also ends a connection that is still being made. The file is checked again when a request
or subscription arrives, and once more right before the handler runs (`line.enrolled`).

**Uninstalling** (`uninstall.sh`, `uninstall.ps1`) removes the key, so that a later install
does not connect by itself. A key that another pi-web may use is never removed, and none is
left without a word:

| Key | |
|---|---|
| In the agent dir of the service (the env file's, else the default), and the service or the only pi-web installed is the one that goes | Removed |
| In `PI_CODING_AGENT_DIR` of the shell, and no other pi-web is installed | Removed |
| Another program runs on that agent dir, by the pid in its state file, or it cannot be told which | Kept, named with the command that removes it |
| In the default agent dir while the service uses another one | Kept and named |

A key in a folder that none of these name cannot be found. An install or update keeps the
key; an install that sets up the service says when that pi-web will connect. The Windows
scripts were tried only with PowerShell on Linux.

**Disconnecting stops new requests, not work that has started.** An answer of pi, a shell
command or a schedule that the website started belongs to pi-web and goes on until it ends
or is stopped there. The same holds when the machine is removed on the website or the
connection is lost.

## What the website may do

**Whoever can use the website account has this user's rights here**: chat, shell
commands, schedules and files. This is not a sandbox. `connect` says so.

Only `machines.ForwardedPath` decides which requests are accepted: the same list a hub
uses, see [the proxy](machines.md#backend). So the terminal, updates, restarts, machine
management, previews, push, themes, metrics and debugging are refused. `/api/settings`
refuses the terminal setting from the website: turning it off ends open terminals. **A path added to
`forwardedPaths` can be reached from the website too.** Headers go through the hub's
lists in both directions.

The requests run against the same handlers as those of the HTTP server, without a network
connection. They carry a mark in their context (`auth.WithRemoteLine`) that
`auth.Middleware` accepts instead of a token. It cannot come from the network.

## The line

`internal/remote/client.go`, `frames.go`, `stream.go` and `topics.go`.

- A text message is one JSON object or an array of them, at most 1 MiB. A binary message is a stream id and up to 64 KiB of a body.
- `hello` from the machine and `ready` from the website come first.
- `req`, `res`, `end`, `fail` and `cancel` carry requests. A body may have 512 KiB on the way; `credit` allows more.
- `sub` and `unsub` start and stop a topic of `/events`: a session or `__all__`. Without `sub` nothing about a session is sent. What still waits to be sent at `unsub` is dropped; a repeated `sub` keeps it.
- Live text travels as what is new (`full`, then `add`), for all topics together every 150 ms. Events of `__all__` go out together, at most every 5 seconds. An event too large for one message becomes `reload-topic`: the page loads it.
- Every 15 seconds one message of a topic asks whether a page is still there. Without an answer for 30 seconds the topic stops (`paused`).
- The machine sends a WebSocket ping every 30 seconds.

| End of the line | The machine then |
|---|---|
| Connection lost | Tries again after 1 second, then less often, up to every minute |
| 4001, the key is used by another connection | Waits a minute, and says so in the log |
| 4003, removed on the website | Removes `remote.json`, unless there is a newer one by now |
| 4004 or HTTP 403, account blocked | Keeps the key, tries every 10 minutes |
| 4008, protocol broken | Waits 5 minutes |
| 4010, version not supported | Tries every 10 minutes |
| HTTP 401, key not known | Keeps the key, tries every 10 minutes |

**Locks.** A topic's lock may be held while taking the line's, never the other way round.
The line stops topics only after it has released its own lock. Readers and writers of a
request wait for that request's context, so `cancel` ends them. The line does not wait
for a request handler that ignores its context.

## The frontend in service mode

The website serves the same frontend. `cmd/export-web` writes it to a folder after
`make build`, with `contract.json`: the proxy's rules and the hub's settings. Its shell
has `<meta name="pi-web-service" content="1">`, which pi-web's own pages never have.
`isServiceMode()` in `web/src/shared/line-events.js` reads it. In that mode:

- `LineEventSource` replaces `EventSource`: one WebSocket per machine, `/m/<id>/live`. It also produces what `/api/machines/events` would send.
- A page hidden for a minute gives up its session topics, after 5 minutes the socket. When it is shown again, the session loads what it missed.
- There is no "this machine": `GET /api/machines` answers `self: null`, and `/` opens the last machine, else the first one online.
- Settings → Machines is `ServiceMachines.svelte`. Previews, the terminal and CPU use are not shown.
- **A timer must not send a request while nothing runs.** The worker status is asked for when something happens, and every 10 seconds during a run.

## Tests

- `internal/remote/`: `remote_test.go` for the protocol, `lifecycle_test.go` for connecting, disconnecting and shutdown, against a website on this computer.
- `tests/install/uninstall_test.sh` and `inplace_test.sh`: what happens to `remote.json`.
- `line-events.test.js`, `worker-status.test.js` and `system-usage.test.js`: service mode.
- `one-machine.spec.ts`: nothing changes without a connection.
