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
| `terminal on`, `terminal off` | Lets the website open terminals here, or not. On unless the user turned it off; `off` holds when this computer is connected again |
| `disconnect` | Removes `remote.json`. The website lists the machine until it is removed there. Work that is already running goes on |
| `control on`, `control off` | Lets the other computers of the account [use this one](machine-control.md), or not. On unless the user turned it off; `off` holds when this computer is connected again |
| `status` | Which website `remote.json` names |

**Which folder.** The key belongs in the agent dir of the pi-web that shall connect. A shell
and a pi-web service can have different ones: the service gets `PI_CODING_AGENT_DIR` from
`~/.config/pi-web/env`. So `status`, `terminal` and `disconnect` look in the folder of the shell, that of
the env file and `~/.pi/agent`, and name what they found. `disconnect` fails when there
is no key, and with keys in several folders both change none until `--agent-dir` says which.
Without a key `terminal` uses the folder that `connect` would use, so that it can be turned off before connecting.
`connect` uses the folder that is set; when both are and differ, it stops before the code is used.

`pi-web -remote-protocol` prints the protocol version. A setup script asks this first,
because a pi-web without this feature would start a server for `pi-web remote`.

**`remote.json`** has `url`, `machineId` and `key`. After a [renewal](machine-control.md#keys-after-a-removal) also `enrollment`, and during one `nextKey`. It is written in one step with mode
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
connection is lost. Terminals are different, see [below](#terminals).

## What the website may do

**Whoever can use the website account has this user's rights here**: chat, shell
commands, schedules, files and a terminal. This is not a sandbox. `connect` says so.

Only `machines.ForwardedPath` decides which requests are accepted: the same list a hub
uses, see [the proxy](machines.md#backend), and the terminal [unless it is turned off](#terminals). So `/api/update`, `/api/restart`, machine
management, previews, push, themes, metrics and debugging are refused. `/api/settings`
refuses two settings from the website: the terminal, because turning it off ends open terminals, and the
Files switch, because it is what keeps the website from changing files. **A path added to
`forwardedPaths` can be reached from the website too.** Headers go through the hub's
lists in both directions.

**Files can be changed from the website** with the same checks as here: the Files switch of this
computer, the revision that was looked at, no sign-in files, and only inside the session's folder.
Three sides have to fit, and none of them looks at a version:

- The website says `files` in `ready` when it passes on the `If-Match` of a save. Without it this pi-web refuses every change and offers none.
- The preview has `websiteSaves` when it can be saved through the website. The page there shows Edit only then, because a pi-web before this sends a revision but cannot save.
- Manage is shown when the machine answers for the entry. Older ones refuse that.

A save whose text arrived only in part is refused. When an answer is lost, the page says that the
change could not be confirmed and keeps the draft; after a lost rename, delete or create it loads the
folder again and shows what is there now. Nothing is sent again by itself.

The page says once in each browser that files can be changed there, before it shows Edit or Manage.
**The Files switch prevents accidents, like the one for the terminal.** It is no protection from
somebody who has the account or controls the website: chat runs commands as the same user, and one of
them can change files or turn the switch on again.

The requests run against the same handlers as those of the HTTP server, without a network
connection. They carry a mark in their context (`auth.WithRemoteLine`) that
`auth.Middleware` accepts instead of a token. It cannot come from the network.

## What this computer may ask

`internal/remote/website.go`. With its key, and outside the line, this computer can ask the
website two things: `GET /line/ui/machines`, the names of the account's machines, whether each
is `ready`, `pi_not_ready` or `offline`, and which one is asking; and
[how the website looks](#how-the-website-looks).

- `GET /api/ui/machines` passes it on to `pi-web-ctl machine list`. It is not forwarded to a hub or the line. In addition to normal pi-web auth, it requires a loopback connection and the private CLI key. An SSH port forward or a proxy that appears to be loopback still cannot use the HTTP token alone.
- The regular server replaces `local-cli-key` beside its state file at startup, under the state lock. The file is accessible only to the user who runs pi-web (0600 on Unix; a private ACL on Windows). The CLI sends it in a header, with no proxy or redirect. It is never part of browser auth.
- pi-web asks only then, never by itself. It follows no redirect, and neither the key nor words of the website get into an answer or error.
- **pi can read the key in `remote.json`**, so what the website gives out for it, not this path, decides what pi can learn.
- The website answers 409 until its user has confirmed a notice (`MachineNamesNotice.svelte`), so that nobody who was connected before is surprised. `GET /api/machines` there has `namesNotice: true` meanwhile, and `POST /api/machines/names-told` confirms it. The notices of the website (`WebsiteNotices.svelte`) are shown one at a time. They float above the message box; in Settings they are part of the page, before the section and on a phone below the menu, because they would cover the buttons there.
- An older website answers 404. The list then has an `error` instead.
- `remote disconnect` deletes only the copy of the key on this computer. A copy somebody took works until the machine is removed on the website.

### How the website looks

`internal/remote/website_display.go`. `/line/ui/settings` and `/line/ui/themes`, GET and POST,
read and change the display settings of the account and the themes that pi made there. So
"use the dark theme" works for somebody who is on the website.

- The website decides alone what a key may do: a fixed list of settings and values, themes made of the colors in `ui.ThemeTokens` (`contract.json`) and never CSS, limits for each computer and each account. Themes and fonts the user added are neither shown nor changed. A theme's name can still carry a few words to other computers of the account.
- **On from the start, but 409 until the user has confirmed a notice for exactly this** (`displayNotice` in `GET /api/machines`, `POST /api/machines/display-told`). Who confirmed only the names is told again; the names go on working. `ServiceMachines.svelte` has a switch for each computer, in its options. A computer that was removed and added again is a new one and starts with it on; Add machine says so.
- `DisplayChanges.svelte` shows each change until it is closed, with Undo, from `/api/display-changes`. Its size is fixed. It has the colors of the built-in themes, which pi cannot change, and fixed ones in every other theme. After a change of the language it is in the language from before. So whatever pi changed, Undo stays readable.
- The website tells open pages `{t:"account"}` over their WebSocket. They then load settings, themes and changes again, as they do when they are shown or connect again.
- pi-web sends a change once. When there is no answer it says that the change may have been made. When the website refuses, nothing is changed here instead.

**Which pages are meant** (`internal/server/message_source.go`). `pi-web-ctl theme` and
`settings` change the pages from which the messages of the current run came: this pi-web's
or the website's.

- Each message gets a source from the way it arrived, never from its text: the line (with a hash of address, machine and key), a hub (`X-Pi-Web-Hub`), a page of this pi-web, or unknown: a schedule, the terminal, an older hub, `pi-web-ctl session send`, another program. It is saved with a queued message (`chat_queue_source`).
- A run has a source only while all its messages have the same one. A message from an extension, such as a chat bridge, takes it away.
- `pi-web-ctl` sends its process id. pi-web looks for the pi above it, and the program that pi started must be from the current run. A wrong id could only choose between two places that the same user may change anyway.
- Unknown is never taken for the website. On a connected computer the command then asks for `--ui this` or `--ui website`. Without a connection there is only this pi-web.
- The website is asked only while `remote.json` still is the connection the message came through.
- `/api/ui`, `/api/ui/settings` and `/api/ui/themes` need the private CLI key like `/api/ui/machines`, and are not forwarded.

## Updates

`internal/server/self_update.go`. A connected pi-web says `update: 1` in `hello`. The website may
then send `/api/self-update`, which nobody else can use, and which is not one of `forwardedPaths`:

| | |
|---|---|
| `GET` | Version, newest release, `refused` (why no update can start, or left out), running sessions, open terminals, the number of `backgroundJobs` (left out when none is known), the website's own `job` |
| `POST {when, stopSessions, endTerminals}` | `now`, with what the user agreed to end, or `idle`: once nothing runs that the restart would end, also no known background job, within 24 hours. A response or job that [goes on](running-sessions.md) is not waited for. A job counts only as long as its pi is open, so at most two hours after the last run of its session |
| `DELETE` | Ends a wait. An update that has begun goes on |

- **There is no field for a version, address, channel or command,** and an unknown field is refused. This computer finds, checks and installs the newest release itself, as a [watched update](../sequence-flows/server-startup.md#watched-updates). Where that does not work there is no update from the website; it never takes the way without the checks (`watchedUpdateProblem` in `internal/app/watch.go`).
- **The answer has a type of its own.** The stored update can name other machines and has the output of npm, so it is never passed on. Terminals are named by a hash. An update that was started here shows only as `refused: "busy"`.
- A release that did not start here before (`update-refused.json`) cannot be started from the website again, only here. At most 3 starts an hour, and a look for a release every 10 minutes. A start counts only once its record is saved; when that fails the answer is `not_saved`, and nothing was begun.
- A wait is only in memory. It ends with a restart, a disconnect, and an update or restart from here or from a hub, so the website cannot hold one off by waiting. Nothing is downloaded before the wait is over.
- **The form never changes.** An old website has to be able to update a new pi-web, and the other way round. Something new gets `update: 2` beside it.
- On the website, `service-updates.svelte.js` asks each machine once when Settings → Machines opens, and every 3 seconds only while an update goes on. "Update all" is done by the page: the next machine only when the one before is back.
- The website passes the number of `hello` on as `update` in `GET /api/machines`, 0 for a machine that did not say it. Without that field the page shows nothing about updates, so an older website stays as it was.
- [The switch for automatic updates](auto-update.md#apiauto-update) has a path and a number of its own, `/api/auto-update` and `autoUpdate: 1`.
- There is no switch for the updates that the website starts. It says so before the first update (`updates-told` in the browser), `connect` before it connects.

**What a taken-over website can do with it:** start an update to the newest published release when it likes, end sessions and terminals with it, also those of this computer, and show wrong versions. It cannot choose a release, go back to an old one, or name a source. Chat gives it more than that already.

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
| 4003 or HTTP 410, removed on the website | Removes `remote.json`, unless there is a newer one by now |
| 4004 or HTTP 403, account blocked | Keeps the key, tries every 10 minutes |
| 4008, protocol broken | Waits 5 minutes |
| 4010, version not supported | Tries every 10 minutes |
| HTTP 401, key not known | Keeps the key, tries every 10 minutes |

**Locks.** A topic's lock may be held while taking the line's, never the other way round.
The line stops topics only after it has released its own lock. Readers and writers of a
request wait for that request's context, so `cancel` ends them. The line does not wait
for a request handler that ignores its context.

## Terminals

`internal/remote/terminal.go`. **On for every connected computer, unless its user ran
`pi-web remote terminal off` there.** The setting for this computer's own terminal counts
too: while that is off, the website has none. No request or frame of the website changes
either of them.

**The choice is a file of its own,** `remote-terminal-off` beside `remote.json`. It exists while
the terminal is off, and holds after a restart, an update, a disconnect and connecting again.
When the switch files cannot be read, the terminal stays off and `pi-web remote terminal on`
reports an error. Turning it on moves the marker to `remote-terminal-revision` instead of
deleting it. The keeper uses its revision
along with the enrollment, so a shell revoked by off cannot return, even if both commands
ran while pi-web was down. The running pi-web notices a change as it notices a new key,
and connects again.

**Off prevents accidents. It is no protection from somebody who has the account or controls
the website:** chat runs commands as the same user, and one of them can turn it on again. Who
must not have a shell here must not be connected.

What a terminal adds to chat: no session records it, limits set inside pi do not apply, and
it is interactive. Passwords typed into it, such as for `sudo`, pass through the website.
`remote connect` says so before it sends anything, and the website in the details of "Add machine".
The website also says it once in each browser when a machine first reports a terminal
(`TerminalNotice.svelte`), unless those details were open while it was added. Computers that were
connected before get the terminal with an update.
The commands that pi-web prints have its own path (`ownCommand`): its folder is often not in
`PATH`, and an older pi-web there takes `remote` for nothing and starts a server.

- `/api/terminals` is accepted from the website only while it is on, and only with the browser that asks (`who`) and the end of its sign-in (`until`). `auth.WithWebsiteTerminal` carries it to the handler. The list, starting and ending cover only terminals started through the website, at most `terminal.WebsiteLimit`.
- `open` starts a view of one terminal, `msg` and binary frames carry it, `cancel` ends it. The view is a `terminal.Conn`, as a page's own WebSocket is.
- Output goes only to a view. A view whose page confirmed nothing for 45 seconds ends. The shell stays.
- All views together send 20 messages a second, with bursts. The rest waits in the terminal and leaves together.
- The website's shells end when their browser signs out (`signed-out`) or its sign-in runs out, when the terminal is turned off, when this computer is disconnected or connected anew, also while there is no line, when its account is blocked, and after 10 minutes without a line. Those of this computer stay.
- **A restart of pi-web** does not end them where [a keeper](terminal.md#terminals-of-the-website) holds them and the website says in `ready.terminals` which of the browsers that `hello.terminals` named are still signed in to this computer's account.

## The frontend in service mode

The website serves the same frontend. `cmd/export-web` writes it to a folder after
`make build`, with `contract.json`: the proxy's rules and the hub's settings. Its shell
has `<meta name="pi-web-service" content="1">`, which pi-web's own pages never have.
`isServiceMode()` in `web/src/shared/line-events.js` reads it. In that mode:

- `LineEventSource` replaces `EventSource`: one WebSocket per machine, `/m/<id>/live`. It also produces what `/api/machines/events` would send.
- A page hidden for a minute gives up its session topics, after 5 minutes the socket. When it is shown again, the session loads what it missed.
- There is no "this machine": `GET /api/machines` answers `self: null`, and `/` opens the last machine, else the first one online. `/settings` and `/schedules` may have no machine in the address, see [Settings and schedules](machines.md#settings-and-schedules).
- Settings → Machines is `ServiceMachines.svelte`: one row for each machine; its options are folded. Each machine is asked about automatic updates once when the list opens, because a failed one shows in the row, and again when its options are unfolded.
- "Add machine" is `AddServiceMachine.svelte`, in the sheet of `AddMachineSheet.svelte`. It shows the command at once. While it is open and the page is visible, it looks every 3 seconds whether the machine is connected, until the code runs out. With `commands: { unix, windows }` from the website it has a switch, set from the system of the browser; a website that sends only `command` gets none. The Windows line needs PowerShell, and the sheet says where it was not tried: change `service.windowsTried` when that changes. The code is kept in `addMachineSheet.offer` while the sheet is closed, because the website has only a few open at a time.
- Previews are not shown. A terminal is offered where the machine allows it; a page hidden for a minute closes its connection.
- The page before signing in is `signin.html`, see [the sign-in page](../dev/templates-vs-web.md#the-sign-in-page).
- Settings → Account is `AccountSettings.svelte`: the address, the signed-in browsers and signing out. It knows only the shape of the website's `/api/account`, `/api/account/sessions` and `/auth/signout`; a 401 leads to the website's `/signin`. A pi-web without the website shows `ThisPiWebSettings.svelte` in that place, from `/api/this-pi-web`.
- Two-step sign-in is `components/account/SecondFactor.svelte`, above the devices, because a long list would hide it. The devices wait up to a second for its first answer, so that no "Sign out" moves under the finger. It knows only the shape of `/api/account/second-factor…` and `/api/account/prove`, and shows nothing where the website answers 404 or `available: false`. The website decides everything: a change without a recent proof is answered with 403 `prove`, and the page asks for a code and then does the same change again. The key and the recovery codes are only in the open page. After a lost answer it asks what is so and never guesses.
- Starting over without the second step is a step of the sign-in page (`signin-website.js`, `/auth/start-over`), offered only where the website has it. While a deletion is asked, `deletion` in `GET /api/machines` puts `components/account/DeletionNotice.svelte` on every page: it gets smaller but does not close, because it is the one warning that whoever reads the mailbox cannot remove. Whether it can be stopped here (`firm`, `mine`) is decided by the website.
- **A timer must not send a request while nothing runs.** The worker status is asked for when something happens, and every 10 seconds during a run.
- CPU and memory of a machine are shown only in the machine menu and ⌘K, see [there](machines.md#moving-between-machines). One reading counts as about a second of live time.

**No constant traffic through the website, and no polling without an end.** Every message keeps
a machine's line awake, and that time counts against the account. Ask again and again only while
a run or an update goes on, or for live data while somebody looks at it: slowly, with an end,
and not after it was closed or while the page is hidden.

## Tests

- `internal/remote/`: `remote_test.go` for the protocol, `terminal_test.go` for terminals with a real shell, `lifecycle_test.go` for connecting, disconnecting and shutdown, against a website on this computer.
- `tests/install/uninstall_test.sh` and `inplace_test.sh`: what happens to `remote.json`.
- `website_display_test.go` and `internal/server/message_source_test.go`: which pages a change goes to.
- `line-events.test.js`, `worker-status.test.js` and `system-usage.test.js`: service mode.
- `one-machine.spec.ts`: nothing changes without a connection.
