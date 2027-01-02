# End-to-End Testing (Playwright)

The `e2e/` project drives a real browser against the **built** `pi-web` binary.
It complements the Vitest unit tests (`web/`) and Go tests (`internal/`) by
exercising whole flows — page rendering, SSE live-reload, settings persistence,
and chat — across desktop, mobile, and iPad viewports.

It is intentionally **not** part of `make test` / `make check`: it needs browser
binaries and a running server, so it runs as its own target and CI job.

## Quick start

```bash
make e2e-setup           # one-time: install deps + Playwright browsers
make e2e                 # build the binary, then run the whole suite

# or, from e2e/ directly (assumes ./pi-web is already built):
cd e2e
npx playwright test                                  # all projects
npx playwright test --project="Desktop Chrome"       # one project
npx playwright test tests/chat.spec.ts               # one spec
npx playwright test --ui                             # interactive debug UI
npx playwright show-report                           # open last HTML report
```

`make e2e` runs `make build` first because of `//go:embed web/dist` — the binary
embeds the frontend, so E2E always runs against freshly built assets.

## Watching tests run (headed mode)

Tests run headless by default. To watch a real browser and verify with your own
eyes before trusting the headless run:

```bash
cd e2e

# Open a visible browser. Pin to ONE project or every browser launches at once.
npx playwright test --headed --project="Desktop Chrome"

# One window at a time (don't stack 7 browsers), good for watching a full file.
npx playwright test --headed --project="Desktop Chrome" --workers=1

# Step through interactively: pick tests, watch, re-run, inspect the DOM.
npx playwright test --ui

# Pause on the first action and drive it manually (Playwright Inspector).
PWDEBUG=1 npx playwright test --project="Desktop Chrome" tests/chat.spec.ts
```

Tips for eyeballing:
- Always add `--project=...` in headed mode — otherwise all 7 browsers open together.
- `--workers=1` runs tests one at a time so windows don't stack up.
- `--ui` (the Playwright UI runner) is usually the nicest way to watch + re-run.
- To slow actions, set `use: { launchOptions: { slowMo: 500 } }` temporarily in
  `playwright.config.ts`, or use `PWDEBUG=1` to step manually.
- Headed vs. headless is just a flag — the same specs run both ways, so once it
  looks right headed, drop `--headed` to go back to fast/CI mode.

## Project matrix

Layout follows a **900px breakpoint**, not device type. Seven projects:

| Project | Engine | Viewport | Layout |
|---|---|---|---|
| Desktop Chrome | Chromium | 1280 | desktop |
| Desktop Firefox | Firefox | 1280 | desktop |
| Desktop Safari | WebKit | 1280 | desktop |
| Mobile Chrome (Pixel 5) | Chromium | 393 | mobile |
| Mobile Safari (iPhone 13) | WebKit | 390 | mobile |
| iPad (gen 7) | WebKit | 810 portrait | mobile |
| iPad landscape | WebKit | ~1080 | desktop |

These are Playwright **device emulation** (real viewport/touch/UA/DPR, desktop
engine binary), not real devices. `webkit` is the Safari *engine*, not literal
Safari.app — good enough for layout/touch regressions and runs on Linux CI.

Tests that depend on layout resolve it at runtime with `isMobileLayout(page)`
(checks `matchMedia('(max-width: 900px)')` **after navigation** — about:blank
does not reflect the project viewport) and `test.skip()` the half that doesn't
apply. iPad portrait exercises mobile, iPad landscape exercises desktop.

### Expected skips

Some tests intentionally use `test.skip()` guards rather than running redundant
or conflicting cases across every project:

- `left-side-width.spec.ts` drags the edge of the left sidebar on desktop layouts, and checks
  the width of the drawer on mobile layouts.
- `right-side-width.spec.ts` drags the edge of the right sidebar on desktop layouts; the
  mobile drawer has none.
- `mobile-layout.spec.ts` selects the mobile or desktop case for each project's
  active breakpoint.
- The server-side persistence case in `settings.spec.ts` runs only on Desktop
  Chrome because all projects share one global settings store.
- The user-theme case in `settings.spec.ts` runs only on Desktop Chrome. It and the
  custom-stylesheet case have their own server: the theme setting is server-wide, and
  open tabs follow it live.
- The "session display defaults" cases in `settings.spec.ts` run only on Desktop
  Chrome and on their own server: they switch the activity view off server-wide,
  and open pages follow that live.
- `session-sidebar.spec.ts` runs its active-session and running-status coverage
  only on Desktop Chrome; those behaviors are viewport-agnostic, while mobile
  drawer behavior is already covered by `mobile-layout.spec.ts`.
- `session-index.spec.ts` checks on desktop layouts that sessions and projects
  created outside the browser appear in the sidebar and ⌘K without list fetches.
  The fetch-counting case runs its own server.
- `diff.spec.ts` checks the diff renderer on Desktop Chrome only. `diff-files.spec.ts` goes
  through the changed files on every project; its back gesture and turned phone cases run on
  the phones, its comment case on Desktop Chrome.
- `session-outline.spec.ts` switches an open sidebar to the outline on desktop layouts:
  on mobile the open drawer covers the menu.
- `compact.spec.ts` runs on every project against the shared server: all its
  state is per session and each test writes its own session file. Its
  two-tab case opens the second tab in a second browser context, because two
  session pages in one context hold six event streams, which is every
  connection a browser allows to one HTTP/1.1 host.
- `chat-first.spec.ts` holds the requests that follow the opening of a long session, and
  checks what the page shows meanwhile: answers, a replaced file, links, notes and
  pictures. It runs on every project.
- `very-long-session.spec.ts` opens one unbroken conversation of 20,000 messages on
  every project: each browser engine has its own call stack limit.
- `session-sidebar-persist.spec.ts` checks that the left sidebar survives a
  session switch: same `#sidebar` node, no "Loading projects", expanded project
  and scroll kept, highlight and outline follow the new session. It runs that
  case on desktop layouts and the drawer-closing case on mobile layouts.

- `machines.spec.ts`, `all-machines.spec.ts` and `machine-switch.spec.ts` skip their
  checks that use a row menu on mobile layouts: the drawer has the same components.
  `machine-switch.spec.ts` also skips the btw window there.
- `activity.spec.ts` rotates only the iPads, which cross the breakpoint, tests the
  btw window on desktop layouts, and skips its keyboard case on Desktop Firefox.
- `composer-keyboard.spec.ts` skips Desktop Firefox: only iOS lays its keyboard
  over the page, and every iOS browser is WebKit.
- `open-focus.spec.ts` checks which element has the focus after a session opened. It
  runs on every project and starts its own servers, because the setting is
  server-wide and `/` opens the newest session.
- `session-rename.spec.ts` renames from the sidebar on every project, through the
  drawer on mobile layouts. Its on-screen keyboard case skips Desktop Firefox.
- `cat.spec.ts` runs on every project, on its own server per test. Answering
  `/api/settings` for one page is not enough to keep a setting there: any save on the
  shared server sends every open page the whole list.
- `start-logo.spec.ts` runs on every project, on its own server per test, because the theme
  and the language are server-wide.
- `sheet-close.spec.ts` checks the title and close-X of a sheet on mobile layouts,
  and the back link and small X of the dialog on desktop layouts.
- `version-mobile.spec.ts` checks the Version row and its window on mobile layouts, with
  made-up answers; `version.spec.ts` has the desktop window and, on every
  project, the warning about running sessions. The case with another
  machine runs on one project per layout.
- `terminal.spec.ts` starts its own server per test, with a real `/bin/sh`. The cases
  for the extra keys and the on-screen keyboard run on touch projects, the one with
  two window sizes on the others.
- `foreign-website.spec.ts` runs on every project, on its own servers. A second server is
  the other website, and a proxy stands in for DNS that points a website's name at pi-web.
- `drafts.spec.ts` tests the btw window and the sidebar's delete on desktop layouts.
- `sign-in.spec.ts` runs on every project, on its own server with a token, next to a
  second program on the same hostname that records the cookies it receives.
- `previews.spec.ts` starts a small app and its own pi-web, whose previews listen 5 to
  104 ports above it. It never uses Tailscale, because test servers run with `-host`.
- `session-delete-confirm.spec.ts` drives the sidebar row menu on desktop
  layouts only; the mobile drawer uses the same components.

Each intentional skip carries a reason string, visible with
`npx playwright test --reporter=list`. Any failure remains unexpected.

## How the server runs (scripted launch)

`global-setup.ts` (see `e2e/lib/server.ts`):

1. Ensures `./pi-web` exists (CI builds it first; locally `make build` if missing).
2. Creates a temp `PI_CODING_AGENT_DIR` and copies `e2e/fixtures/sessions/` into it.
3. Reserves a free port (`reservePort()`) and starts `pi-web -host 127.0.0.1` (the `-host` flag skips
   Tailscale auto-serve; auth is disabled).
4. Prepends `e2e/lib/stub-pi/` to `PATH` so chat spawns the stub, never real pi.
   Its `tailscale` keeps test servers away from the real one. It only answers
   `serve status --json`, with `STUB_TAILSCALE_SERVE`.
5. Writes `{ baseURL, sessionsDir, agentDir, pid }` to `e2e/.tmp/server.json`.

The base fixture in `e2e/lib/test.ts` reads that file to set each test's
`baseURL` and to expose `sessionsDir` to mutating specs. `global-teardown.ts`
kills the server and removes the temp dir.

Each run has one folder in the system's temp folder, `pi-web-e2e-run-<pid>-…`
(`e2e/lib/run-folder.ts`). `TMPDIR` points there, so use `tmpdir()` in specs and never
write `/tmp`: what tests, browsers and the stub leave there goes when the run ends, also
after a failure or Ctrl-C. A killed or terminated run cannot do that; the next run removes
its folder. Do not share the temp folder with a container that runs these tests too: each
side would take the other's run for a killed one.

### Killing the browser

`killableApp()` (`e2e/lib/killable-app.ts`) runs a browser of its own with a profile that
outlives it. `kill()` sends SIGKILL to its whole process group, so the page gets no last event
and the browser writes nothing more; `open()` then starts it again with the same
profile. `drafts.spec.ts` uses it. Closing a page or context is not the same: the page
still gets `pagehide`.

On Linux the profile is in `/dev/shm`, so that a slow disk cannot fail a test: WebKit
holds back every read of IndexedDB until the last write is synced to disk.

### Two machines

`e2e/lib/machines.ts` starts a hub and a remote for
[several machines](../architecture/machines.md), each with its own port, agent
dir, token and stub `pi`:

- `startTwoMachines(name, { hub, remote })` starts the pair; the callbacks seed
  each sessions dir before its server reads it. The hub gets
  `PI_WEB_MACHINES_ALLOW_LOOPBACK=1`, because the remote is on `127.0.0.1`. A third
  argument adds environment variables per server. `removeTwoMachines()` stops both.
- `addRemote()` adds the remote through the hub's API; `signIn()` gives the
  browser the hub's token. It never gets the remote's.
- `sessionFiles(server)` returns every session file with its content. Compare it
  before and after to prove that a server was not written to.
- To take a machine offline and back, use `stopServerAndWait()`, then
  `launchServer(agentDir, port, …)` with the same port. The port stays reserved
  meanwhile, for other workers and other runs on the computer too, and
  `launchServer` fails if it is in use anyway (`test-server.spec.ts`).

- `startRun()` starts a run on a server without a browser. Use `[[steps:N:MS]]` to
  see it as running: the server announces a run when the session file is written,
  and `[[slow:MS]]` writes nothing until it ends.
- `showOneMachine()` turns the "All machines" view off, which is on by default.
- `watchStreams()` and `openStreams()` list the event streams a page holds.
  `streamPeak()` returns the most it ever held at once, which shows a stream that
  was open too long during a switch.
- `watchReloads()` marks the page; the check it returns fails if the page was
  loaded again since.
- `hold(page, matches, what)` (`e2e/lib/hold.ts`) stops one request until the spec
  calls `release()`: after the server handled it (`"reply"`), before it leaves the
  browser (`"request"`), or to fail it (`"failure"`). Use it instead of a delay to
  let a reply arrive after a switch. The spec needs
  `test.use({ serviceWorkers: "block" })`: on WebKit the service worker hides
  requests from `page.route()`.

`machine-switch.spec.ts` covers moving between machines without a reload. Both
machines hold the same session: same id, project path and entry ids. A request sent
to the wrong machine therefore succeeds there instead of failing quietly, and
`guard(machine)` reports it: it compares every session file, the settings, queue,
notes, btw chat, archive and worker state of that server, and lists the writes the
page sent to it. Tests in "leaving the … for the …" run in both directions. A new
action that writes to a machine needs a test there: hold its reply, switch, release,
check `guard()`.

`machine-switch.spec.ts`, `machines.spec.ts` and `all-machines.spec.ts` start a new
pair for every test, because the tests stop servers and compare files. `all-machines.spec.ts` covers
the view of all machines at once. `machine-settings.spec.ts` checks that the
per-machine settings and schedules change only the chosen machine, by comparing the
files of both agent dirs. `headless.spec.ts` starts the remote with
`PI_WEB_HEADLESS=1` and uses it through the hub only. `session-links.spec.ts` opens the hub as
`localhost`, so that a link to `127.0.0.1` is another origin, as it is on another device. `one-machine.spec.ts` checks that pi-web is unchanged when no
machine has been added.

`machine-update.spec.ts` updates machines from Settings. The one test binary cannot come
back as a newer version, so its machines are `UpdatableMachine`s
(`e2e/lib/updatable-machine.ts`), which answer an update's requests and install nothing.

`machine-push.spec.ts` uses `PushService` (`e2e/lib/push-service.ts`), which stands in for a
browser's push service and reads what it is sent. Start the server that sends with its
`env`, so that it accepts the certificate. That works on Linux only, and needs `openssl`.
Never subscribe a real browser in a test. In the Desktop Safari project even `pushManager.getSubscription()` freezes the page for good, so replace it before a test turns notifications off (`notify-switch.spec.ts`). The case for what is on screen and the count hands each push to
the service worker itself, which Playwright can only do in Chromium.

The stub dir also has a `systemctl` and a `launchctl` that do nothing, and the stub `pi`
refuses `pi install`. A test server can therefore never update or restart the
developer's own pi-web.

## Fixtures (sanitized real sessions)

Read-only specs assert against committed fixtures in `e2e/fixtures/sessions/`,
derived from **real** pi sessions and scrubbed. Regenerate with:

```bash
cd e2e
node scripts/sanitize-session.mjs <path-to-real-session.jsonl> \
  --name demo.jsonl --cwd /home/user/demo-project
```

The script rewrites home paths/username, redacts secret-shaped strings and
emails, and neutralizes the cwd + encoded directory name, while preserving entry
structure so the viewer still renders faithfully. **Always eyeball the output
before committing** — automated redaction is a safety net, not a guarantee.

Mutating specs don't touch the committed fixtures: live-reload and chat each
create a uniquely-named session file (`e2e/lib/sessions.ts`) inside an
already-watched subdir, so the 7 parallel projects never collide.

## Killing the app

`killableApp()` (`e2e/lib/killable-app.ts`) starts a browser of its own whose profile stays
on disk, and kills it with SIGKILL. `reopen.spec.ts` uses it: closing a page would give the
browser time to save.

## The stub `pi`

Chat uses a `pi --mode rpc` worker (`internal/rpc`). CI has no real pi and no API
keys, so `e2e/lib/stub-pi/pi` answers the line-delimited JSON protocol:

- `switch_session` → remembers the session file path.
- `get_state` / `set_model` / `set_thinking_level` / `abort` → acknowledge.
- `get_available_models` → no models, as when pi has no provider login, or one when
  the server was started with `STUB_PI_MODELS=1`. Any other value is the id of the
  one model to offer, so that two machines can offer different ones.
- `prompt` → acks with `disposition` `started` (or `queued` for a steer), then
  appends a user turn + a deterministic
  `Stub reply: <prompt>` assistant turn to the session JSONL (like real pi owns
  the file) and emits `agent_start`, then `message_update` / `message_end` /
  `turn_end` / `agent_end`, followed by `agent_settled`. A prompt carrying
  images replies `Stub reply: <prompt> (images: <mime>/<bytes>, …)` so specs
  can assert exactly which images pi received.

As in pi since 0.86, `agent_end` carries the run's messages, the first one a system
message whose `content` is a string. pi-web also starts pi without a session, for a
title (`--model`, `--system-prompt`): `[[title:TEXT]]` in the user's message is then
the answer. Models of the provider `ext` come from an extension: without `--extension` the
stub exits like pi does for an unknown model. `title-model.spec.ts` uses both.

`STUB_PI_START` in a server's environment makes its stub slow to start: a number of
ms, or `held` until the spec calls `releaseStart(id)` (`e2e/lib/chat.ts`).
The stub writes down which messages and commands it was given, and in which order:
`receivedByPi(sessionsDir, id)`. The session file has another order, because pi writes a
command only when it has ended.
With `STUB_PI_OUTLIVES=held` the stub still runs after its pi-web has ended, until the spec calls `releaseEnd(id)`.
`set_model` with the id `missing-model` fails like an unknown model.
`schedule-run-now.spec.ts` uses both.

Markers in the prompt change the timing: `[[prepare:MS]]` is an extension that holds the message for MS ms before pi queues or starts it, `[[slow:MS]]` holds the run open,
`[[steps:N:MS]]` runs N agent-loop steps (each a finished text block + tool
result), and `[[textend:MS]]` sends `text_end`, keeps the message open MS ms,
then writes the entry and sends `message_end` (real pi's order when a tool call
follows the text; `live-incremental.spec.ts` uses it for the preview blink).

`[[stream:N:MS]]` streams an answer of N words, one every MS ms; `[[stream:N:MS:steps:K]]` does it K times with a tool result in between.

`[[tools:N:MS]]` makes a run of agent work without text in between: N times a
message with a thought and one tool call (bash, read and edit take turns), its
result MS ms later, then the reply. The message with the call is in the file
while the call runs, as in real pi, so `activity.spec.ts` sees the current step.
With `held`, each release finishes one call and starts the next. A steer sent
meanwhile is written after the current call's result, also as in real pi.
With `:image` at the end (`[[tools:2:held:image]]`), the read calls return an image.

Write `held` instead of the time (`[[slow:held]]`, `[[steps:3:held]]`,
`[[tools:3:held]]`, `[[textend:held]]`) and the run waits until the spec calls `releaseRun(id)`
(`e2e/lib/chat.ts`). Each call releases one stage, so assert on a stage before
releasing the next. Prefer this over a time whenever the test needs the run to
end or move on: it takes no longer than the test does, and a slow machine cannot
end the run early. A long time (`[[slow:30000]]`) is fine for a run the test
never waits for.

- `compact` → what real pi does (checked against pi 1.11): `compaction_start` /
  `compaction_end` events and **no** `agent_start`/`agent_settled`, the
  command answered only at the end, one `compaction` entry appended to the
  session file (`estimatedTokensAfter` only in the response and the event),
  `prompt` rejected meanwhile, a second `compact` cancelling the first, and
  `abort` cancelling it. pi's own error texts are used for failures.

- `bash` / `abort_bash` → **really runs the command**, in the session's folder, as real
  pi does (stdin closed, `bash_execution_update` events, one `bashExecution` entry,
  written after a response that is going on). Use harmless commands only.

`[[compact:…]]` markers change the next compaction. They are read from the
custom instructions, else from the newest marker anywhere in the session file,
so a spec can seed one in a user message and then use the plain button:
`[[compact:slow:MS]]`, `[[compact:held]]`, `[[compact:fail:TEXT]]`,
`[[compact:nothing]]`, `[[compact:hang]]` (answers nothing, not even `abort`),
`[[compact:deaf]]` (acknowledges `abort` but keeps compacting, like pi before
0.85.0) and `[[compact:crash]]` (exits mid-compaction). A prompt with
`[[autocompact]]` compacts by itself inside its run, with reason `threshold`,
as pi does when the context is nearly full; its answer then waits for
`releaseRun(id)`.

`held`, `deaf` and `autocompact` compactions do not end on a timer: they run
until the spec creates a release file (`releaseCompaction(id)` in
`compact.spec.ts`). A spec that asserts on the middle of a compaction should
use these, so that a slow machine cannot let the compaction finish before the
assertion runs.

Steers share the active run's settlement. Aborting cancels the pending reply
before settlement, so no delayed file writes or stream events outlive the run.

The browser surfaces the reply through the same fsnotify → SSE reload path as a
real session. To extend chat coverage, add command handling in the stub mirroring
the real protocol in `internal/rpc/client.go`.

Note: chat is disabled ("View only") when a session's `cwd` doesn't exist on
disk, so chat specs build sessions with a real temp `cwd` (`realWorkingDir()`).

## Compaction check (real pi)

The stub's `compact` is a description of pi's behaviour, and descriptions go
stale. `e2e/compaction/run.mjs` runs the same flow against the real `pi`, with
answers from pi-ai's faux provider (no API keys, no network). Like the
terminal handoff check it needs `pi` on PATH and is not part of the Playwright
suite or `make check`:

```bash
make build && node e2e/compaction/run.mjs   # --keep leaves the temp dir
```

It starts the built binary on a free port with a temp agent dir and its own
token, and checks over HTTP: a typed `/compact` compacts and never reaches the
model, `/api/compact` writes one `compaction` entry and reports pi's estimate,
a second request during a compaction is refused, a message sent during one is
delivered once afterwards, "already compacted" and "nothing to compact" are
classified, a compaction is refused during a run, and cancel stops one. It
never touches `~/.pi` or a running pi-web. Run it when pi's compaction or RPC
behaviour may have changed.

## Shell command check (real pi)

`e2e/bash/run.mjs` does the same for `!` commands: what the model gets to see, stopping,
input, long output, and that nothing is left running when pi-web stops. Run it when pi's
`bash` command may have changed: `make build && node e2e/bash/run.mjs`.

## Machine update check (real releases)

`e2e/machine-update/run.mjs` updates machines that run the released beta.44 and beta.45
binaries from this checkout's build, in a browser and with `pi-web-ctl`, including the
hub's own restart and machines without a service. Run it when the update requests or
`/api/version`, `/api/metrics`, `/api/update` or `/api/restart` change:

```bash
make build && node e2e/machine-update/run.mjs   # --shots DIR saves screenshots
```

Linux only; it needs `go`, `gh` and `openssl`. It installs nothing real: every server has
its own HOME, agent dir and PATH, on which `pi install` copies a binary and `systemctl`
asks the script. The release registry is a local server. The checks of a downloaded update
(`internal/app/checked_update.go`) are not part of it: `npmCommand` is set there, which
leaves them out. Not part of `make check` or CI.

## Automatic update check (real update)

`e2e/auto-update/run.sh` lets the program of this checkout update itself to npm's newest
release, in a container with a systemd of its own (rootless `podman`): nobody was told yet, off, too young a
release, a new version that does not start, and the update. npm, the signature check, the
service and the watcher are real; only the waits are shorter. Run it when
`auto_update.go`, `watch.go` or `checked_update.go` change:

```bash
make build && e2e/auto-update/run.sh v0.0.1-beta.60   # the name it gets: a release before the newest
e2e/auto-update/run.sh v0.0.1-beta.61 pi-remote              # the same with the other package
```

## Terminal handoff check (real pi + tmux)

`e2e/terminal-handoff/run.mjs` is a standalone end-to-end check for
[web → terminal streaming](../sequence-flows/web-to-terminal.md). It needs the
real `pi` and `tmux` on PATH, so it is not part of the Playwright suite or
`make check`:

```bash
make build && node e2e/terminal-handoff/run.mjs   # --keep leaves the temp dir
```

It runs the built binary on a free port with a temp agent dir and its own
token, real `pi --mode rpc` workers, and a real interactive `pi` in a detached
tmux session, with answers from pi-ai's faux provider. It never touches
`~/.pi` or a running pi-web.

## CI

A new push to a pull request cancels its older run. On `main` a running run is finished,
and of the merges that wait only the newest gets one. A push to `main` that is no merge of a
pull request always gets its own. Only the version commit of a release skips its tests when its
parent has a green full run, see [releasing.md](releasing.md).

**`main` runs every test in all seven setups. A pull request runs:**

- everything in Desktop Chrome and iPad landscape
- in Mobile Safari, the specs with tests that need the phone layout (`PHONE_SPECS`)
- the specs it changes, in all seven
- everything in all seven with the label `full-ci`, or when it changes the CI workflow, the
  Playwright config, the global setup or the Playwright version

So a pull request can break something that only `main` shows: in Firefox, in Mobile Chrome, or in
the phone layout. Use the label for changes to layout, touch, scrolling or `e2e/lib`. iPad landscape
is there because it has WebKit, touch and the desktop layout: of the failures from 27 to 30 December
2026, two that Desktop Chrome and Mobile Safari both passed showed there.

`e2e/scripts/ci-plan.mjs` decides this and writes one test list per shard. It uses the times of the
last full run to make the shards even. A spec stays in one piece per setup, because some run their
tests in order.

Three jobs in `.github/workflows/ci.yml` run the browser tests:

1. `E2E build` runs `make build` once and passes the binary and the plan on as artifacts. The run's
   summary says which setups it has.
2. `E2E shard N` runs its list with 4 workers in the Playwright container image, which has the
   browsers and their OS libraries. There are up to 12 shards, fewer for a pull request.
3. `E2E (Playwright)` succeeds only if every shard did and every planned test has a result: a
   failed, cancelled or skipped shard fails it. After a full run its summary also names the tests
   that pull requests do not run. It is the one status to look at. It merges the shard
   reports into one HTML report with traces, the `playwright-report` artifact
   (`trace: on-first-retry`), and its summary page lists every failed and flaky
   test. CI retries a failed test once, so look there for tests that only passed
   on the second try.

A pull request that changes only `docs/`, `user-docs/` or `README.md` does not run the
browser tests: jobs 2 and 3 are shown as skipped, not as passed, and the run's summary
says so. The two `Test` jobs (the halves of `make check`), `Test (Windows)` and `E2E build` always run. Nothing else is skipped by kind of
change: Go tests read files of `web/`, frontend tests read Go files, and the specs share a server,
so one that changes can disturb another.

`Test (race detector)` runs `go test -race ./...`, only on pushes to `main`. It
has a Go cache of its own, because the other jobs compile without `-race`. A race it
reports is a bug in the code or in the test: there is no retry.

The image tag is read from `@playwright/test` in `e2e/package-lock.json`, so the
browsers always match the installed Playwright version.

Standard runners come with different CPU models, and two runs of the same commit
can differ by a quarter in test time. The jobs print their CPU model; compare it
before you read a change in duration as a speed-up or a regression.

## Screen density

WebKit has no graphics card here and draws every pixel on the CPU, 4 to 9 times as many on
a Retina screen. Specs that check behaviour and not looks therefore use `lowDensityInWebKit`
(`e2e/lib/density.ts`) in `test.use()`: density 1 instead of 2 or 3 in the four WebKit
projects. Sizes in CSS pixels, layouts and touch stay the same. Chrome and Firefox do not
change; Mobile Chrome keeps 2.75.

**Every spec that is not in this list runs at the real density.** Keep it so for looks,
screenshots, pictures, sharpness, layout to the pixel, canvas and the terminal. A single test
of that kind in a listed spec gets `{ tag: REAL_DENSITY }`.

| Density 1 in WebKit | What it checks | Tests in it that keep the real density |
|---|---|---|
| `activity`, three groups: the line in the chat, the Steps panel, a live run | Words, states, opening and focus | Pictures, and the scroll position of the panel. All other groups too: ways to a hidden step, reading position, rotation, keyboard, buttons over text |
| `all-machines`, `machines` | Which machine is asked and changed | Fits a 320px and 390px phone |
| `artifacts` | List, filter, sandbox of the preview | A link in a preview scrolls |
| `compact` | States of a compaction | The popover and its button fit |
| `diff-explain` | What is sent, and when | |
| `drafts`, `reopen` | What is kept on the device | |
| `live-incremental` | What is fetched, and the same content after it | |
| `machine-settings`, `machine-update` | Which machine is changed | |
| `machine-switch` | Nothing crosses between machines | Scroll positions of the sidebar and of a long session |
| `open-focus` | Which element has the focus | |
| `schedule-run-now`, `scratchpad-moves`, `scratchpad-preview`, `session-links` | What is started, saved and opened | A link scrolls to its entry; the Edit button is large enough |
| `steer-queue` | Order and state of the queue | The panel is as wide as the composer |
| `user-commands` | What runs, and its states | No sideways scrolling, buttons large enough to tap |

## Back and forward in WebKit

When a test goes back right after the app moved to another page, WebKit sometimes puts the page
into a second process, and the page stands still: no timer, no frame, no request. Measured on
GitHub's computers in January 2027 with `open-focus.spec.ts`, Desktop Safari: 25 of 1,800 runs,
always with two page processes instead of one. Without the service worker it was 0 of 1,350, and
with 1.5 seconds before each step back or forward 0 of 900. A bare page with a small service
worker did not do it in 7,200 runs, so what of pi-web has a part in it is not known, and neither
is whether Safari on a Mac or iPhone does it. `swarm-machines.spec.ts` stood still in
the same way: 1 of 100 runs on a developer's computer, 0 of 100 without the service worker.

The log of every failed test says at its end whether the page still answers and draws. "The
page gives no answer" is this standstill, or a page that is busy for good.

So every spec that goes back or forward blocks it: `test.use({ serviceWorkers: "block" })`.

## Adding a test

1. Put the spec in `e2e/tests/*.spec.ts` and import `{ test, expect }` from
   `../lib/test` (not `@playwright/test` directly) so `baseURL`/`sessionsDir` are wired.
2. For layout-specific assertions, gate on `isMobileLayout(page)` after navigating.
3. On narrow viewports the scratchpad overlays the header/composer — call
   `collapseScratchpad(page)` before `goto` (see chat/mobile specs).
4. For anything that writes to a session, create a per-test file via
   `e2e/lib/sessions.ts`; never mutate the committed fixtures.
5. A file written by `writeSession` counts as **running** for about a second
   (the server's recent-activity window): its page then refetches and scrolls
   when it turns idle, and the server refuses to archive or delete it (409).
   Use `writeIdleSession` unless the test is about that running state.

6. A list that every client of a server shows (schedules, sidebar projects) changes
   when another test adds or removes a row. The rows below move, and a click whose press
   and release land on different elements is lost; a unique name does not help. Import
   `testWithOwnServer` from `../lib/test` instead of `test`: it has the same fixtures, on
   a server of its own per test.
7. Playwright cannot open an on-screen keyboard. `fakeVisualViewport(page)` (before
   `goto`) and `setVisualViewport(page, { height, offsetTop, scale })` from
   `e2e/lib/keyboard.ts` report one to the page the way iOS does, so the real
   handler runs. Setting `--viewport-height` by hand would skip it.

8. A new spec gets the real screen density of its device. See [Screen density](#screen-density)
   before you choose otherwise.

Keep this doc in sync when specs, fixtures, or the project matrix change.
