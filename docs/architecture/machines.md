# Several Machines

One pi-web (the **hub**) can use the sessions on your other machines. Each of
those runs a normal pi-web (a **remote**) and is reached over Tailscale.

```
Browser ──> hub ──> its own sessions
             └── /m/<id>/api/… ──> pi-web on that machine
```

Any pi-web becomes a hub when a machine is added to it. With none added it
behaves as if this feature did not exist.

## Rules

- **The browser only talks to the hub.** No CORS, and no remote token in the browser.
- **The hub serves its own frontend.** It never passes on a remote's HTML or JS.
- **No chaining.** A hub does not forward `/m/…`, so a remote's own machines stay out of reach.
- **Access is one-way.** Adding `pirc` to `mini` gives `pirc` nothing on `mini`.
- **Each machine owns its work:** pi, model login, repos, sessions, schedules and SQLite data stay there.
- **One machine per view.** A session page, the Settings page and the Schedules page belong to one machine for their whole life. Moving to another machine does not load the page again; it builds a new view. See [Moving between machines](#moving-between-machines).
- **Settings and Schedules cover every machine.** See [Settings and schedules](#settings-and-schedules).
- **Lists can cover every machine.** See [All machines](#all-machines). There, the same path or session id on two machines is two different things: always key by machine id plus path or id.

## URLs

| URL | Served by |
|---|---|
| `/session?id=…`, `/api/…`, `/events` | The hub, for its own sessions |
| `/m/<id>/session?id=…` and other pages | The hub's SPA shell |
| `/m/<id>/api/…`, `/m/<id>/events` | The machine, through the proxy |

`<id>` is lowercase letters, digits and hyphens, and never changes once created.

## Backend

`internal/machines/` holds the registry, the status check and the proxy.

**Registry.** `~/.pi/agent/pi-web/machines.json`, mode `0600`, with `id`, `name`,
`url` and `token` per machine. The API never returns a token. A URL must be
`https://` on a `.ts.net` host. Adding or changing a machine needs `PI_WEB_TOKEN`
on the hub. `PI_WEB_MACHINES_ALLOW_LOOPBACK=1` also accepts `http://127.0.0.1`
and exists only for tests.

**API.** All of these belong to the hub except `machine-info`, which every
pi-web answers about itself.

| Endpoint | Shape |
|---|---|
| `GET /api/machines` | `{self: {name}, machines: [{id, name, url, status, version}], workspace: {name}}` |
| `POST /api/machines` | `{id?, name?, url, token?}`. With `id` it updates; an omitted token is kept, unless the URL changes: that needs the token again (400) |
| `DELETE /api/machines?id=…` | `{ok: true}` |
| `POST /api/machines/test` | `{url, token}` → `{status, version, hostname}`. An empty token uses the saved one, only for exactly that machine's saved URL |
| `GET /api/machines/events?page=…` | SSE, see below |
| `GET`, `POST /api/machines/versions` | The version of this pi-web and every machine, see [Updates](#updates). `POST` looks for a new release first |
| `GET`, `POST /api/machines/update` | The current or last update, or start one, see [Updates](#updates) |
| `GET /api/machine-info` | `{apiVersion, version, hostname, piReady, headless}` |

**The workspace.** This pi-web is one workspace: it owns its machines, settings and themes,
and whoever may open it is the owner. Settings → Workspace (`WorkspaceSettings.svelte`) gives it a name, which the
machine menu then shows. It is stored in the `settings` table under `workspace:name`, but `/api/settings`
neither shows nor saves it. `GET /api/workspace` answers `{name}`, `POST {name}` saves it. A
headless pi-web has none of this, and neither a hub nor the website can ask for it.
The piremotecontrol website answers the same path with `use` as well
(`{machines: {used, max}, busyHours: {used, max}, resetsAt}`); the page then shows it, and the record
from `GET /api/workspace/record` (`{entries: [{id, at, what, detail}]}`).

| `status` | Meaning |
|---|---|
| `ready` | Usable |
| `offline` | No answer: off, not on Tailscale, or pi-web is stopped |
| `unauthorized` | It rejected the stored token |
| `outdated` | No `/api/machine-info`, or another `apiVersion` |
| `pi_not_ready` | Connected, but pi has no usable model there. Also shown briefly until pi first answers |

Raise `machines.APIVersion` when a hub can no longer work with older remotes.

`headless` is information only: older machines leave it out, and `apiVersion` did
not change for it.

**Merged events.** `GET /api/machines/events?page=<id>` (`machine_events.go`,
`machines/events.go`) is one SSE stream with the `__all__` events of the hub and
all its machines. `page` is the page's own machine, empty for the hub.

- Events of the page's own machine keep their names and data, as on `/events?id=__all__`.
- Events of the others arrive as `machine-event` with data `{machine, event, data}`.
  Only `status-snapshot`, `status-delta`, `session-index` and `inbox` are passed on.
- The hub adds `machine-event`s of its own: `event: "connection"` with data
  `{online}` says whether a machine's stream is up. A remote page's own machine
  gets them too.
- It follows the proxy's rules: the stored token, a re-checked URL, no redirects,
  and nothing from other machines when the hub has no token.
- A lost machine is retried after 1 second, then less often, up to every 10. One
  that says nothing for 60 seconds counts as lost. The others are not affected.
- Machines added, changed or removed are noticed within 2 seconds.

**Proxy.** It runs behind the hub's own auth and origin check, and then:

- forwards only listed paths. `/m/`, `/api/machines`, `/api/previews`, themes, sounds, push,
  version, update, restart, metrics, debug and [terminals](terminal.md) are refused. **A new machine-owned
  endpoint must be added to that list.** `/api/default-model` is on it. The same list says what a connected [website](remote-control.md) can reach.
- removes the browser's credentials and origin headers and any `token` query
  parameter, and adds the machine's token.
- drops `Set-Cookie`, refuses redirects, and sets `nosniff`.
- has a connect timeout but no overall one, because `/events` stays open.
- never retries a write, which could send a chat message twice.

Requests it cannot forward answer `{error, code}`:

| `code` | HTTP status |
|---|---|
| `machine_unknown` | 404 |
| `machine_path_forbidden` | 403 |
| `machine_offline` | 502 |
| `machine_unauthorized` | 502, so it isn't mistaken for an expired hub login |

## Updates

Settings → Machines and `pi-web-ctl server update --machine` update pi-web on every
machine. The hub runs the update as a background job (`server/machine_update.go`)
and calls each machine itself (`machines/update.go`).

**The proxy still refuses version, update and restart.** The job is narrower: it can
only install the latest release and restart, one machine at a time, after the checks
below. It also has to outlive the page, whose connection ends when the hub restarts.
It follows the proxy's rules: the stored token, a re-checked URL, no redirects, and a
write is never sent twice.

A machine needs no new code for this. The hub uses `/api/check-update`, `/api/update`,
`/api/restart`, `/api/version` and `/api/metrics`, which exist since beta.30. So it can
also update an `outdated` machine. **Keep these working for older hubs too.**

`/api/machines/versions` answers `{machines: [{id, name, current, latest, hasUpdate,
isDev, canRestart, runningSessions, openTerminals, backgroundJobs, error}]}`, this pi-web first with the id `''`.

- `canRestart` is whether [a service of pi-web](../sequence-flows/server-startup.md#install-and-update) runs that process. It is left out by versions up to beta.45, and when the service manager does not answer.
- `runningSessions` are the sessions a restart would stop: those pi-web runs itself, not those in a terminal.
- `openTerminals` are the [terminals](terminal.md) a restart would end, from `terminals` in `/api/metrics`. It is left out when the version there does not report them. No release has a terminal but no such report, so nothing is said about it.
- `backgroundJobs` is the number of [background jobs](../sequence-flows/chat.md#8-worker-lifecycle) that are to wake pi, from `background_jobs` in `/api/metrics`. A restart can end them. It is left out when none is known: also with an older version, or an extension that does not name them. The dialog names the number; nothing has to be agreed to.
- `error` is one of the results below. The version can be known all the same.

`POST /api/machines/update` takes `{machines: [{id, stopSessions, endTerminals}]}` and answers 202
with the run, or 409 with the current one: only one runs at a time, and the hub's own
`/api/update` and `/api/restart` are refused meanwhile. `stopSessions` are the running
sessions the user agreed to stop, `endTerminals` the open terminals.

For each machine, with this pi-web always last:

1. Check for a release. Stop here if it is up to date or a development build.
2. Compare the running sessions with `stopSessions`, and the open terminals with `endTerminals`.
3. Install.
4. Compare again, because an install can take minutes. A session or terminal nobody agreed to stop means no restart.
5. Restart, and wait up to 2 minutes for **another process** (PID or uptime) that reports the new version.

| `result` | Meaning | Next machine |
|---|---|---|
| `updated`, `up_to_date` | It runs the release | Yes |
| `restart_needed` | Installed. No service would start it again, so it was not restarted | Yes |
| `offline`, `unauthorized`, `unsupported`, `removed`, `dev_build`, `check_failed` | Nothing was installed. `unauthorized` can also come after the restart | No |
| `sessions_running`, `terminal_opened` | See step 2 and 4; `installed` tells them apart | No |
| `blocked` | Only for the hub itself: an earlier update is not finished, or left files that somebody has to look at. Nothing was changed; `error` names them | |
| `too_slow` | Only for the hub itself: downloading and checking the update took more than 5 minutes. It still runs the old version. Another machine says it in the `error` of `install_failed` | No |
| `install_failed`, `connection_lost`, `restart_failed` | It still runs the old version; `error` has its message | No |
| `not_restarted`, `no_return`, `old_version` | The restart did not lead to the new version | No |
| `rolled_back` | Only for the hub itself: the new version did not start, and the one from before is back. See [Watched updates](../sequence-flows/server-startup.md#watched-updates) | |
| `interrupted` | The hub stopped during this machine's update | No |
| `not_started` | An earlier machine failed | |

**The hub's own restart** ends the job. The run is therefore saved after every step, in
`~/.pi/agent/pi-web/machine-update.json` and without tokens. The next process compares
its version with the one expected and completes the record. The page polls until then
and reloads itself.

**Without a service** nothing starts pi-web again after `/api/restart`: the process
exits after 5 seconds and stays off. `app/service_status.go` compares the service's PID
with its own to find out. For versions that do not report it, the confirmation warns,
and the result is `no_return`.

**A session can still be stopped without a warning** when it starts between step 4 and
the restart, which is well under a second. Up to beta.45 `/api/metrics` also misses a
message whose pi process is still starting, which takes up to a few seconds: if step 4
falls in that time, the restart stops it. Those versions only report it in
`/api/worker-status`, one session at a time, which the hub does not ask for.

**While this pi-web restarts by itself** (`/api/restart`), no update can start, because
the process would end halfway.

## Notifications

A browser turns notifications on with one pi-web, the hub. It then gets one push for
every run that ends there **and on each of its machines**, also while no page is open.

```
machine ── GET /api/run-ends (SSE) ──> hub ── web push ──> the hub's subscribed browsers
```

**The machine** (`server/run_ends.go`) decides what counts, in the same place as for its
own notifications: not a manual compaction or a `!` shell command, and scheduled runs with
their name. A response that ends while a shell command still runs counts at once. It keeps
its last 100 ends of the last 5 minutes in memory and streams them as `run-end`:
`{epoch, seq, sessionId, schedule, neverStarted, ageMs}`. It tells only of its own runs, so
machines never chain. A headless machine does it too.

**The hub** (`server/machine_push.go`) holds one such stream per machine, only while at least
one browser is subscribed with it and it has a token. It is a stream of its own and not
`__all__`, which would send every change of every session list day and night. An idle one
costs a few small packets every 15 to 25 seconds: a comment, and the checks that the
connection is alive. A lost one is retried after 1 second, then less often, up to
every minute. After a pause longer than 60 seconds by the wall clock, which is how sleep
shows, the connection is dropped and opened again before anything on it is believed.

| Situation | Result |
|---|---|
| Connection lost, back within 5 minutes | The push comes late, once. Left out if the session works on another response by then |
| Connection lost for longer | No push |
| The run ended while the hub was off, or before the machine was added or notifications turned on | No push |
| The machine restarted | Runs it had not told of yet are forgotten |
| The machine is older than this stream | No push from it, until it is updated |
| The hub is older | It never asks |

`epoch` and `seq` tell a repeated end from a new one, and a pi-web that is in its own list
from a real machine.

**What a machine can cause.** It is trusted with less than the hub's own sessions. The hub
builds the link itself, `/m/<id>/session?id=…`, from a checked session id. The text is the
hub's, with the name the user gave the machine; only a schedule's name comes from the
machine, printable and at most 100 characters. It can cause 20 notifications at once and one
more per minute; the rest are dropped.

**The payload** has `machine` and `url` instead of `sessionId`, which means a session of the
hub. A service worker from before this existed therefore opens the app and not another
machine's session with the same id. If the machine is offline when the notification is
tapped, the page says so and opens the session once it is back.

**On screen.** A device shows no notification for the session its user is looking at, on that
machine: see [Done sound and notification](frontend.md#done-sound-and-notification).

**Doubles.** A browser that is also subscribed with the machine itself, or with a second hub
that has the same machine, gets one push from each. They are different websites to the
browser, and neither pi-web knows of the other's subscriptions.

## Inbox

No page shows it yet. Each machine keeps how the last run of each session ended
(`server/inbox.go`), so that a page can join the lists of all machines and "read" is the same on
every device. Nothing of it is kept on a hub or the website.

- It is written where a run's end is told to push and hubs (`notifyResponseDone`), one row per session, with one of these kinds. A run the user stopped, and a btw chat, have none.
  - `finished`, `failed`
  - `no_answer`: nothing, or an open tool call, after the last message, such as when pi ended in the middle
  - `not_started`: a schedule's run that did not start, or a message that pi did not get. That one is held in the session's queue
  - `stopped`: another session did it with `pi-web-ctl session cancel`. An older `pi-web-ctl` does not say so, and then it counts as the user's
  - `question`, see below
- An end counts only when pi wrote it after the run began (`noteRun`). Of a pi in a terminal only `finished`, `failed` and `question` are told: whether it ended without an answer or just thinks cannot be known.
- Runs that ended with pi-web are one entry for the whole restart, see below.
- `question` is a call of the question tool without an answer. A message that another session sent with `pi-web-ctl` does not count as one. A question in ordinary text is `finished`.
- An open question that was read becomes unread again when a later run of its session goes wrong.
- `GET /api/inbox` answers `{entries: [{id, sessionId, name, project, kind, entryId, text, schedule, endedAt, read, running}]}`, the newest first. `text` is one line of at most 200 characters, always to be shown as plain text.
- `POST /api/inbox` takes `{ids, read}`, at most 750 ids. Each end gets a new `id`, so an end that the user has not seen stays unread.
- The event `inbox` in `__all__` has `{unread, questions, cutOff}`, numbers only.
- Kept: 500 ends for 30 days, and the 200 newest questions without an age limit. Deleting a session deletes its row; an archived session is left out until it is back.
- An older machine answers 404, an older hub 403.

**Runs cut off by a restart** (`server/cut_off.go`). After a kill nothing can be written, so
each run of pi-web is in `inbox_runs` before pi gets its message, and is taken off when it has
ended. A pi-web that starts looks for runs of an earlier one, once that one and all its pis have
ended (`ownerlock`). A run whose answer is in the session gets its usual entry; the others are one
entry with `sessions`, no `sessionId`, and in `text` how pi-web ended:

| `kind` | `text` | |
|---|---|---|
| `restarted` | `user` | He restarted or updated it on a page of this pi-web or the website, which names the sessions first. News |
| `cut_off` | `request` | A restart or update asked for by `pi-web-ctl`, a hub or another program. Whether the user wanted it is not known |
| `cut_off` | `signal` | Stopped from outside: its service, Ctrl+C, the computer going off. By whom is not known |
| `cut_off` | `unknown` | Nothing was written: a crash, a kill, a power cut |

- `cut_off` needs the user: it has no age limit, and the 50 newest are kept. Where it is not certain that he did it, it is `cut_off`.
- A session leaves the entry when it works again, in pi-web or in a terminal whose pi has pi-web's extension. The entry goes with its last session. It starts nothing by itself; messages that waited in the queue are sent after a restart as before.
- A service often stops the pis together with pi-web, and pi-web can see that before its own signal. So an end without an answer waits 2 seconds for it (`isCutOff`). What it says is read before the wait, and it never replaces a later end.
- A pi that outlives its pi-web holds the lock. Nothing is said about its run until it has ended too. Not on Windows: there the lock belongs to pi-web alone, so such a run can be told as cut off while it goes on.
- `/api/restart` does not look at the sessions again. One that starts between the page's last look and the restart is `restarted` too, although the page did not name it.
- Not told: a run in a terminal, a btw chat, a compaction and a `!` command.

**A machine is not trusted with this:** the page must limit how many entries it takes from one, and cut `project`, which is the path as it is, show all of it as plain text, and build links itself. The text of a reply passes through the website when a page there asks for it, as an open session does.

## Frontend

`web/src/shared/machine.js` builds the URLs:

| Function | Use |
|---|---|
| `apiUrl(path, machineId)` | Data the machine owns: `/api/…`, `/events` |
| `pageUrl(path, machineId)` | Links to pages |
| `routePath(pathname)` | The app route behind `/m/<id>/…` |

`''` is the hub. **The machine is never optional**: without it both throw. A default
would send the action to whichever machine the user had moved to meanwhile.

Hub-owned calls keep plain URLs: `/api/machines`, `/api/previews`, themes, sounds, push, version,
update, restart and terminals. So the Version row of the session menu shows and updates the hub,
also on another machine's session page. Before an update its window warns like Settings:

- With machines added, it names the hub. With one machine there is no name.
- It counts the hub's running workers in `/api/metrics`, which is what `runningSessions` is made of. It does not ask `/api/machines/versions`, which waits for every machine. Nothing running: nothing is said. Count unknown: it says that the update stops whatever runs.
- It counts the hub's open [terminals](terminal.md) in the same way, from `/api/terminals`. Turned off counts as none.
- The button works once the count was read or failed. The count is read again when the button is pressed and before the restart. If a session or terminal is there that was not in the warning, or a count cannot be read any more, it stops there, says why and shows the new warning. Pressing again agrees to that one.
- After a successful install the window remembers the version until the page is loaded again. It keeps saying so when reopened, the button says "Restart", and the next press only restarts, unless a newer version is out by then.
- Without a service Settings only installs, but this window also restarts, so pi-web stays off. It therefore still shows the count, and warns with texts of its own: one for `canRestart: false`, one for when it is left out.

A forgotten `apiUrl()` does not fail. It silently uses the hub instead of the
machine on screen. `web/src/shared/machine-urls.test.js` guards against that: it
parses the live app and reports any machine-owned URL or page link that skips the
helpers, any that does not name its machine, and any hub-owned URL that uses them.
An endpoint it doesn't know counts as machine-owned.

`pi-web-ctl --machine` follows the same split; see
[skills.md](../sequence-flows/skills.md#another-machine).

### Moving between machines

The page is not loaded again, so its shell stays: header, sidebar, menus. Which
machine something belongs to has three answers (`web/src/shared/view-machine.svelte.js`):

| Function | Answer | Who uses it |
|---|---|---|
| `currentMachineId()` | The address bar. Changes first | The router |
| `pageMachineId()` | The machine the shell is on. Reactive | Sidebar, machine menu, ⌘K, Manage Projects |
| `viewMachine()` | The machine a view was built for. Never changes | Everything inside a session, Settings or Schedules page |

The outgoing session stays on screen for up to 300 ms after the address changed, and
its requests, timers and teardown run even later. They must not ask where the user is
now. So:

- A component inside a view calls `viewMachine()` once while it initialises. Helpers take `machineId` as an argument.
- After an `await`, a component that may be gone checks that before it touches the page, a shared store or the address. What it had started still finishes, on its own machine.
- Props are live: during teardown they already hold the next session's values. Copy what teardown needs.
- `machine-urls.test.js` lists the files that may use the first two functions.

`App.svelte` changes the machine in one step (`moveToMachine()`), before anything
renders: the shell's machine, the list of other machines, the `__all__` stream, and an
open confirmation is answered with no.

| State | Kept |
|---|---|
| Session list, running sessions, finished marks, open folders, last session | Per machine, for the life of the page: `machineSessions(id)` in `index/machine-sessions.svelte.js` |
| Session contents, prefetches, Settings cache | By machine id plus session id or name |
| Unsent text, images and quotes | By machine and session, on this device: `components/session/chat/draft-store.js`, see [Drafts](frontend.md#drafts) |
| Reading position in a session | By machine and session, in memory: `session/page/reading-position.js`. Nothing is kept at the bottom, so the page follows new messages |
| Scroll position of the sidebar lists | Per machine or project, while the sidebar is mounted: `shared/keep-scroll.svelte.js` |
| Session page | Rebuilt, keyed by machine and session id |
| Settings and Schedules page | Rebuilt per machine |

A machine that is removed, or gets another URL, may be a different computer. Its id's
generation goes up (`machine-generation.svelte.js`): lists, caches and prefetches of the
old one are dropped, also when they arrive late, and an open session page is built
again. Drafts stay when the URL changes and are deleted with a removed machine.

Choosing a machine opens the session last open there in this tab, else its newest. A
fresh start of the app returns to the machine of the session last used on the device; see
[Starting the app](frontend.md#starting-the-app).
Opening the machine menu loads the session list of every machine that can answer.
Pointing at a machine prefetches the session it will open. Pointing at a session
prefetches that session; on another machine only once the pointer rests or presses.

While a machine cannot be used, `MachineUnavailable` takes the place of the session. The
sidebar and machine menu stay usable, and the open session stays mounted but hidden, so
its draft survives. The Settings and Schedules pages are hidden in the same way. The page
asks again every 5 seconds. When the merged stream reports the machine online during a
check, it asks again: the first answer may be from before, so it can neither bring the
notice back nor take it away.

The machine button (`MachineSwitcher.svelte`) is only in the sidebar: in the bottom row of
every tab, in Projects beside the settings gear. Its menu opens upwards and is placed from
that row, so it never reaches past the sidebar. The header has
none, so the sidebar also appears when a session failed to load or takes over a second. Without a sidebar
there are other ways to another machine: the back link of Settings and Schedules, and
"Back to this machine" in `MachineUnavailable`.

⌘K lists the machines one can move to, so neither the page's own machine nor "All
machines". The first nine have a key, `⌘1` to `⌘9` (`Ctrl` elsewhere), and `⌘⇧K` opens Add
machine, both only while the palette is open:

- The number is the position in the list as shown, so it changes with the search and with the machine one is on. Holding `⌘` for 400 ms shows it in place of the status or numbers. The key clicks the row.
- **These are the browser's keys for its tabs.** Chromium and Firefox offer them to the page first, unlike `⌘T` or `⌘W`, and WebKit's source says the same for Safari. So the handler must call `preventDefault()`. That includes the repeats of a held key, which arrive after the palette is gone (`ignoreRepeatsOfHeldKey()`). A number without a machine is left to the browser.
- Emulated key presses never reach the browser's own shortcuts, so Playwright cannot show whether a new key is free.

A `ready` machine shows its CPU and memory use in place of "Ready", in ⌘K and in the
machine menu (`MachineUsage.svelte`), unless "Show CPU and memory use" is off:

- While the palette or menu is open and the tab visible, each such machine gets its own `GET /api/system-usage` through `apiUrl()`, all at the same time, and again 2 seconds after its answer.
- One that answers with an error, or not within 5 seconds, is not asked again until the palette or menu is opened again. That includes versions without this endpoint. It shows "Ready".
- Numbers go away after 4 seconds without new ones, and that machine is then not asked again either. Otherwise one that takes 3 seconds would switch between numbers and "Ready".
- Each open request holds one of the browser's six connections over plain HTTP (see [Event streams](#event-streams)). Several slow machines can therefore delay other requests of the page while the palette or menu is open. Closing it, or moving to a machine, cancels them.
- In a menu up to 340px wide, as in a narrow sidebar, they stand below the name.

The browser tab's title comes from `claimTitle()` (`shared/document-title.js`): the newest
view names the tab, and the notice about an unusable machine goes first.

The Files tab uses `/api/project-files` on the machine that owns the session. The hub forwards only GET and PUT for this endpoint and passes the save revision in `If-Match`. The remote resolves the session's working directory, checks its own editor switch, and reads or saves on its own disk. `/api/project-file-actions` similarly forwards only GET (entry metadata) and POST (create, rename or delete) to that machine.

### Settings and schedules

The hub's Settings page manages every machine. Who owns a setting decides where
it is shown and saved:

| Owner | Settings | Stored |
|---|---|---|
| Hub, one set for all machines | Theme, fonts, language, sounds, notifications, cat, greetings, display toggles, artifact filters | `/api/settings` on the hub |
| Each machine | Session titles, live terminal replies, btw chats in the sidebar | `/api/settings` on that machine |
| Each machine | Default model and thinking level | pi's `settings.json`, through `/api/default-model` |
| Each machine | MCP servers | pi's `mcp.json`, through `/api/mcp-servers` |
| Each machine | Schedules | That machine's SQLite, through `/api/schedules` |

A key in `/api/settings` belongs to the machine when its server acts on it;
`settings-store.js` has the list. Machine-owned values are also cached per machine
in localStorage (`settingStorageKey()`).

Two saves can overtake each other. Each carries `change: {page, number}`
(`settings-change.js`), and the server ignores one that is older than the last it saved
from that page for the same key. A machine with an older pi-web ignores the number and
keeps what arrives last. A failed save of the page's own settings
is sent again twice, as `{repeat: {settings, change}}`. The server takes a repeat only in
place of an older change of the same page, so it never undoes what another page, device or
`pi-web-ctl` saved meanwhile. An older pi-web refuses it.

- Per-machine sections have a machine chooser at the top. It starts on the page's own machine; another choice is kept in the URL (`?section=mcpServers&machine=pirc`, empty for the hub).
- `MachineSection.svelte` shows a section for one machine and is mounted again for another one, so nothing typed or loaded carries over. Another machine's values are never written to this page's cache.
- With one machine there is no chooser, group heading or machine label.
- API helpers for these sections take `machineId`.
- **A form never saves one machine's values on another.** Replies that arrive after switching machine are ignored.
- A machine that is not reachable shows its status in words and cannot be edited. The others still work.
- `/schedules` and Settings → Schedules both render `components/schedules/SchedulesPanel.svelte`, which lists every machine's schedules. Only the page's own machine sends live updates there; the others are loaded again every 30 seconds and when the page becomes visible.

### All machines

With at least one machine added, the machine menu starts with **All machines**. It
is on by default. The choice is kept per browser in localStorage
(`pi-web:v1:machines:all-view`). Choosing it keeps the page open; choosing a
machine turns it off and opens that machine, also without loading the page.

`web/src/index/other-machines.svelte.js` holds the state:

| Name | Meaning |
|---|---|
| `showsAllMachines()` | Whether lists cover every machine: the view is on and a machine has been added |
| `otherMachines.machines` | Every machine except the page's own: `{id, name, status, index, running, unseenDone}` |
| `startOtherMachines()` | Keeps that list current; `SessionLayout` runs it |

The lists themselves are in `machineSessions(id)`. With the view off, or without
machines, no lists are loaded from other machines.

| Place | While the view is on |
|---|---|
| Projects tab and archive | One collapsible group per machine. The one the tab was opened on comes first, and the order stays when the user moves |
| Sessions tab | The project picker lists every machine's projects |
| Manage Projects | A chooser picks the machine that is shown and changed |
| ⌘K | A typed query searches every machine; an empty one stays in the open project |

Actions on a row go to that row's machine, and a delete confirmation names it.
An offline machine keeps its
group, with its status in words.

### Event streams

Browsers allow six HTTP/1.1 connections per host across all tabs, and every event
stream holds one. A session page holds two, and one more while its btw window is
open. A Stop can therefore wait in the browser when several tabs are open; after 3 s the
page says that there is no answer yet, and drops the Stop when a newer response starts
(`waiting-stop.js`):

| Page | Stream for lists and status | Stream for the open session |
|---|---|---|
| View off, or no machines | `/events?id=__all__` of the page's machine | `/events?id=<session>` of the page's machine |
| View on | `/api/machines/events?page=<id>` | The same |

Settings and Schedules always use the plain `/events` stream, never one per machine.

The merged stream **replaces** the `__all__` stream; `streamAllMachines()` in
`app-events.js` swaps it. Never add another: two tabs would then hold all six
connections, and neither could load or send anything.

On a move, `streamMachine()` closes the old machine's `__all__` stream before the new
one opens. The outgoing page may still subscribe or reconnect; it gets no stream.

A page on another machine gets no settings or theme events from the hub. Instead,
`app-events.js` fetches the hub's settings and theme list whenever the page
becomes visible again, and applies them like a live event. A theme or language
changed elsewhere therefore shows on returning to the tab. If the CSS of an
existing theme is edited elsewhere, the page shows it after a reload.

Over plain HTTP a third session tab still stalls, on the hub's own pages too. The
Tailscale HTTPS URL uses HTTP/2, which does not have this limit.

## Headless

A machine that is only used through a hub does not need web pages. `--headless`
or `PI_WEB_HEADLESS=1` starts the same binary without them:

- Pages, the login form, themes, sounds and push notifications are not served. A hub still [notifies](#notifications) about its runs. Every other path answers 404 in plain text.
- It does not start without `PI_WEB_TOKEN`, and accepts the token only in a header (`Authorization: Bearer` or `X-Pi-Token`), as a hub sends it. Cookies and `?token=` are ignored.
- It is not a hub: `/m/…` and `/api/machines` answer 403.
- `/api/…` and `/events` work as before, with the same token. Schedules, session titles and everything else on the server keep running.
- Nothing changes on the hub: it always serves its own pages for `/m/<id>/…`.
- `/api/machine-info` reports `"headless": true`.

It removes a second place to sign in. pi's own terminal interface still works on
the machine. The state file has `headless` too, so `/pi-web status` and
`pi-web-ctl` do not print page URLs that lead nowhere.

## Security

Whoever controls a hub can run commands on every machine added to it, because pi
runs commands. Both sides therefore need a token, access is one-way, and the
token file is `0600`.

A remote is trusted with less. It can send data, which is rendered like local
session content, but not pages, scripts, cookies or redirects.

Removing a machine only deletes it from the hub's list. To revoke access, change
the token on that machine.

## Tests

- Go: next to the code in `internal/machines/` and `internal/server/`.
- Frontend: `machine-urls.test.js`, `machine-switch.test.js` and "moving between machines" in `App.test.js`.
- E2E: `machine-switch.spec.ts` moves between two machines that hold the same session id and path, with late replies, and `scratchpad-moves.spec.ts` types notes while moving. `machines.spec.ts` and `all-machines.spec.ts` run two real servers, and `one-machine.spec.ts` checks
  that nothing changes without machines. `machine-settings.spec.ts` covers settings and schedules per machine, and `headless.spec.ts` a remote without pages. `machine-push.spec.ts` covers notifications, and `machine-update.spec.ts` updates machines from Settings, and `e2e/machine-update/run.mjs` does it with real older releases. See [e2e-testing.md](../dev/e2e-testing.md#two-machines).
