# Sequence Flow: Shell Commands (`!`)

`!command` in the composer runs a shell command in the session's project folder, on the session's machine. `!!command` does the same without showing the output to the model. pi's terminal has both, with the same meaning.

## What pi does

Checked against pi 1.11.0 (`dist/modes/rpc/rpc-mode.js`, `dist/core/agent-session.js`). `e2e/bash/run.mjs` repeats the check with the real pi.

- A `prompt` that starts with `!` is **text** to pi. Its terminal editor recognises commands; rpc clients use `{"type":"bash","command","excludeFromContext"?}`.
- It streams `bash_execution_update {id, delta}` and answers when the command is over: `output`, `exitCode`, `cancelled`, `truncated`, `fullOutputPath`. No `agent_start`, no `agent_settled`.
- It appends one `bashExecution` message. The model gets it with the **next prompt**, not at once. With `excludeFromContext` it never does.
- It may run beside a response. Its entry is then written when that response is over.
- pi would run several at once. Its terminal allows one.
- There is no input (stdin is closed) and no time limit. Output is cut to the last 2000 lines or 50 KB; the rest goes to a file in the temp folder.
- `abort_bash` kills the command with its children. `abort` does not. An `abort_bash` that comes before the command has started is ignored.
- `switch_session`, and the end of pi, kill it too.

## Rules pi-web enforces

| Rule | Why | Where |
|---|---|---|
| Only the composer turns text into a command | A queued message, schedule, question answer or script must not start running things it did not run before | `submitDraft` in `chat-submit.js`; `/api/chat` and the queue treat `!…` as text |
| The composer marks a command before it is sent | Nothing runs by surprise. "Send as message" is beside it | `bash-command.js`, `ChatComposer.svelte` |
| A message that comes back to the box (failed send, taken off the queue) stays a message, until the box is emptied or the user presses "Change to command" | He had already decided that it should not run | `isCommand` in `draft-store.js`, also on the device, `composer-send-state.js` |
| A command never waits in the queue | Whoever sent it may be gone when it would run | It runs beside a response, or is refused |
| One command per session | As in pi's terminal | `workers.Manager.StartBash` |
| Not while a terminal pi runs the session, or while it compacts | pi-web's entry would branch the session | `409` with `external` or `compacting` |
| A message does not wait for the end of a command, and does not end it. It only waits until pi has been given the command | A dev server never ends | The drainer goes on when only a command runs (`bashOnly`); `Prompt` does not reload the session then |
| Attachments are refused | A command cannot use them | `chat-submit.js` |

## Sequence

```
Browser                    Server                    workers.Manager        pi worker
  │ POST /api/bash            │                            │                    │
  │  {id, command,            │ StartBash ────────────────▶│ reserve session    │
  │   excludeFromContext}     │   409 bash | compacting | external              │
  │◀─ 202 {bash} ─────────────│ startTask: run ───────────▶│ workerFor (spawn)  │
  │                           │                            │ Bash ─────────────▶│ file changed? switch_session
  │                           │                            │                    │ bash
  │◀─ SSE bash [{output…}] ───│◀───────── at most every 200 ms ─────────────────│ bash_execution_update
  │ POST /api/bash/stop       │ StopBash ─────────────────▶│ cancel ───────────▶│ abort_bash, until the answer
  │◀─ SSE bash [], reload ────│◀── outcome ────────────────│◀── response ───────│ appends bashExecution
```

`POST /api/chat/cancel` stops the response, or the command when there is no response, like Escape in pi's terminal.

A Stop can reach the server before the command it is meant for. It names what has no answer yet (`unanswered=<id>`): the server refuses that if it arrives later (`409 {stopped: true}`), and stops it if it has started. The command goes back into the box with "Stopped before it started". The same holds for messages and `/compact` (`internal/server/stopped_sends.go`).

## State

`/api/worker-status` and the `bash` SSE event list the commands that are **not in the session file yet** (`workers.BashCommand`): the running one with the last 20 lines of its output, and those that finished during a response still going on. A command that pi could not run (`failed`), or that was stopped before pi had it (`not_started`), has no entry in the file; it is listed until the next command or message.

While only a command runs, `state` is `running` with `bashOnly: true`. `running` keeps the worker from being reaped, holds a terminal pi's input, and shows the session as busy in the sidebar and to updates. `bashOnly` tells the composer to send instead of queue, and to show no working preview. Compacting and `/reload` are refused meanwhile. When a command ends there is no "Response ready" notification or sound.

## Browser

| Where | What |
|---|---|
| `chat/bash-command.js` | `parseBashCommand`: pi's rule |
| `session/live/live-commands.svelte.js` | The server's list. A command that left it stays on the page until the reload brings its entry |
| `LiveCommands.svelte` | Shows the list under the conversation |
| `UserCommand.svelte` | One command, live or saved: the last 10 lines, the rest on request in a scrolling box, exit code, stop button |

## When something goes wrong

| What | Result |
|---|---|
| The command waits for input | It reads end-of-file at once, so most such commands end with an error |
| The command never ends | It runs until it is stopped. It survives closing the page, and a restart of pi-web where [a keeper](../architecture/running-sessions.md) holds pi |
| The answer to `/api/bash` gets lost | The browser compares its `id` with `lastBashId` in `/api/worker-status`. If it cannot tell, the command returns to the box with a warning that it may have run. It is never sent again by itself |
| The app is killed or reloaded before the answer | The command is kept on the device with its `id`. The next page asks for `lastBashId`: when it started, nothing comes back; otherwise it returns with the same warning, as a notice when other text is in the box too |
| The command leaves a process in the background (`sleep 1000 & echo x`) | The command ends at once, the process goes on, and Stop cannot reach it any more |
| The output never ends (`yes`) | Everything goes to the file in the temp folder: 373 MB after a few seconds in one test, while the memory of the pi process went from 143 to 665 MB. Stop then took 2 seconds |
| pi does not answer the stop within 5 s | `failed`. If pi answers nothing at all, its process is stopped too |
| pi-web stops | It closes pi's input, and pi kills the command |
| The machine runs an older pi-web | The hub gets a 404; the browser says that the machine needs an update, and the text stays in the composer |

## Security

`/api/bash` gives no power that `/api/chat` does not: whoever can send messages can already have pi run commands. It has the same token and origin checks, and is forwarded to other machines like chat. Output is shown as text, with terminal codes removed by pi.

---

**Tests:** `bash_test.go` in `internal/rpc`, `internal/workers` and `internal/server`, the Vitest files beside the browser modules, `e2e/tests/user-commands.spec.ts` (stub pi) and `machine-switch.spec.ts`. `e2e/bash/run.mjs` checks the real pi.
