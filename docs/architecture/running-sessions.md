# Sessions that run on while pi-web restarts

Where a service of systemd or launchd runs pi-web, also one without pages (`--headless`), each `pi --mode rpc` belongs to a small process of its own, the keeper of pis. A response, a tool call, a shell command of the user or a compaction goes on while pi-web restarts, updates or crashes, and the next pi-web takes it over.

```
pi-web.service            rpc.piRPCWorker ── internal/rpc/kept.go, rebuild.go
                                                  │ $XDG_RUNTIME_DIR/pi-web-keeper/…-pi-1.sock
pi-web-keeper-….service   internal/pikeeper ──pipes──> pis, and the lines of each
```

It is another process than [the keeper of terminals](terminal.md#the-keeper), so that a fault in one does not end what the other holds. Unit, start, end after 10 seconds without a pi, and `/pi-web stop` are the same.

- **It understands no line.** It passes them on and keeps them. What they mean is for `internal/rpc`.
- **No keeper:** pi is then a child of pi-web and ends with it, as before there was one. So on Windows, a Linux without a systemd user session, a pi-web started by hand and the development server. A keeper that is there already is asked in any case: it can have pis of an earlier pi-web. Only when no keeper runs and none can be started: one that is there and does not answer may hold a pi of the session, so the message then fails with an error.

- **On macOS not in a folder that needs the user's consent,** as for [terminals](terminal.md#the-keeper). What counts is where pi works, its session file and the agent folder. A pi of the session that a keeper still has ends first.

## The lines

The keeper numbers every line in both directions, writes it down, and only then passes it on (`heldPi.give`, `wrote`). So a line that pi may have is never missing. The next pi-web gets them with the first and the last number **from the keeper's own count** and rebuilds what it must know (`rebuildFrom` in `internal/rpc/rebuild.go`). Where a line is missing, nothing is guessed and nothing sent again: the session shows as running, and messages get their warning.

| | |
|---|---|
| **They hold the user's text** | They are in a file that never has a name (`O_TMPFILE`; elsewhere deleted at once): no path leads Files, a preview or the website to it, and it is gone with the keeper. Never in a log or an error. **A program of the same user can reach it, through the socket or `/proc`.** It can read the sessions anyway |
| **Limits** | 128 MB for one pi, 512 MB for all, because the next pi-web has to read them. Over that, or when they cannot be written, they are lost, which the next pi-web is told (`AreLost`) |
| **When they go** | When pi-web says so (`dropLines`): pi is idle, nothing is unanswered, and the outcome of every message is saved. With pi. And when the session file is deleted, moved or written anew: the keeper holds it open and compares it, because the copies of a session that is put back under the same name count from 1 again |
| **The note** | With that, pi-web leaves what the lines said and is still true: background jobs, status lines, and how long pi has been idle, measured on a clock that nobody can set. In memory only |

## Messages on their way

A message has a copy on disk until pi has written it, see [chat.md](../sequence-flows/chat.md). **Each pi in the keeper has an owner lock of its own**, and the copy goes over to it right before pi gets the message (`giveCopy`). So:

- While pi lives, nobody settles the copy but the pi-web that has the pi, also not the development server.
- When pi has ended, its lock is free at once, but pi-web leaves the copy alone until the worker has told what became of it (`HoldOwner`, `ReleaseOwner`).
- A copy that did not go over yet was never given to a pi, and comes back to the user.

## The end of a pi-web and the start of the next

- **A stop lets go first** (`Manager.Leave`), before anything else ends: a cancelled task would stop the command it waits for. Every pi with something to do goes on: a response, a command, a compaction, an unanswered message or a background job. The others end with pi-web. Until pi-web is gone these sessions still report running, nothing new is sent to them, and pi-web does not write to their files. A queued message whose turn comes now keeps its place for the next pi-web.
- **A start takes over** (`Server.TakeOverPis`) before the queue, the schedules and the first request. A pi without anything to do ends, so the next one has the new extension. One whose session is gone ends too. The start waits 10 seconds at most, because the watcher of an update would take a slow start for a version that does not run; a session that takes longer waits by itself. One that the keeper does not hand over is tried again for a minute, and only then ended.
- **While the keeper does not answer, no session gets a new pi** (`takeOverPis` in `internal/app/pis.go`), for a minute at most.
- **One pi for one session:** a start ends an older pi of the session first.
- **The old connection ends for good** when the next pi-web gets the lines: nothing that the old one sent reaches pi afterwards, and what pi writes at that moment comes once.
- **A pi that ends while it is taken over** gives all its lines and its exit to whoever is taking it, or says that lines are missing. Only one that is ended on purpose loses its lines at once.
- **A pi that does not read holds nobody up:** letting go waits a second for a line that is under way. The keeper drops half a line, and the next pi-web sees that it is missing.
- **10 minutes** without a pi-web, and pis end, also with a job.

## A pi in a terminal meanwhile

The extension asks pi-web whether it runs a session before a pi in a terminal writes to it. While pi-web is down nobody answers, and a pi can still go on. So the keeper then writes `pi-web/running/<session>` every 3 seconds (`internal/pikeeper/sign.go`), until a pi-web has the pi again or it is gone. A sign counts for 10 seconds, so one that is left behind holds nobody up. The terminal gives the text back and says why; another pi-web, such as the development server, queues the message. An idle pi that only waits for a background job can have no sign, because pi-web had said that its lines are not needed: it writes when the job ends.

## What an update says

The question before an update names only what ends, and the website's "when nothing runs" waits only for that. An [automatic update](auto-update.md) waits for everything that runs, also for what goes on. `survives_restart` in `/api/metrics` says of each session whether it goes on, also to a hub and to the piremotecontrol website. An older hub does not know the word and names them all the same.

## Going back to a version from before this

The watcher of an update goes back when the new version does not say that it serves. Until it has said so, it starts no pi (`holdUntilFinal`), not for a waiting message or a schedule either, so none is left. **By hand, run `/pi-web stop` first:** an older version does not know the keeper and would start a second pi for a session that still runs, for up to 10 minutes.
