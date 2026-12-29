# Sequence Flow: Schedules

Schedules run pi automatically on a cadence (or on demand). When a schedule
fires it creates a **fresh pi session**, sends the schedule's instructions as the
first message, and lets pi run autonomously. Each firing is recorded so the
created sessions can be tagged, filtered, and surfaced in a run log — and so a
schedule-specific push notification can be sent when the run finishes.

Scheduling state lives in SQLite (`pi-web.sqlite`), not in pi's session files.
The `internal/schedules` package owns the store and the cron math; the firing
loop and the session-creating runner live in `internal/server` because they need
the chat workers and SSE broadcast.

## Data model (SQLite)

`schedules` — one row per definition:

| column | notes |
|--------|-------|
| `id` | UUID |
| `name`, `instructions` | required |
| `model_provider`, `model_id`, `thinking_level` | optional → pi defaults |
| `project_path` | optional → user home dir |
| `cron_expr` | empty = manual (Run-now only) |
| `timezone` | IANA name; empty = server local |
| `enabled` | bool |
| `last_run_at` | last fire time |

`schedule_runs` — one row per firing; also the **session → schedule mapping**:

| column | notes |
|--------|-------|
| `schedule_id` | FK |
| `session_id` | created session UUID (filled after resolve) |
| `session_file` | created `.jsonl` filename |
| `fired_at`, `status`, `error` | `running` \| `error` |

## Firing sequence

```
┌──────────┐   ┌──────────────┐   ┌──────────────┐   ┌────────────┐   ┌──────────┐
│ scheduler│   │ schedules    │   │   sessions   │   │  workers   │   │   push   │
│  (loop)  │   │  (store)     │   │ (create file)│   │ (manager)  │   │ (manager)│
└────┬─────┘   └──────┬───────┘   └──────┬───────┘   └─────┬──────┘   └────┬─────┘
     │                │                  │                 │               │
     │ every 30s: evaluateSchedules()    │                 │               │
     │── List() ─────▶│                  │                 │               │
     │◀── schedules ──│                  │                 │               │
     │                │                  │                 │               │
     │ for each enabled cron schedule:   │                 │               │
     │   next = NextFire(cron, tz, now)  │                 │               │
     │   (first sight only arms it —     │                 │               │
     │    missed past runs are skipped)  │                 │               │
     │                │                  │                 │               │
     │ when now >= next → fireSchedule() │                 │               │
     │── RecordRun(running) ────────────▶│                 │               │
     │── SetLastRun ────────────────────▶│                 │               │
     │── CreateSessionFile ───────────────────────────────▶│               │
     │   (project dir or home; header only, the model and  │               │
     │    thinking level are set on the worker below)      │               │
     │◀── filename ──────────────────────────────────────│               │
     │── ResolveByID ────────────────────────────────────▶│               │
     │◀── session UUID + path ───────────│                 │               │
     │── AttachSession(runID, uuid) ────▶│                 │               │
     │                │                  │                 │               │
     │── StartRun(uuid, path, …) ────────────────────────▶│               │
     │   (reserves the session: it reports running)       │               │
     │   Run now answers here                             │               │
     │── start() ────────────────────────────────────────▶│ starts pi, sets the
     │                │                  │                 │ model and thinking
     │                │                  │                 │ level, sends the
     │                │                  │                 │ instructions  │
     │                │                  │                 │─── pi runs ──▶│
     │── FailRun(runID, error), if it did not start       │               │
     │                │                  │                 │               │
     │  (file watcher sees the new .jsonl → broadcasts `new-session`)     │
     │                │                  │                 │               │
     │  [run completes; worker → idle]   │                 │               │
     │  recomputeAndBroadcastStatus: running → idle        │               │
     │  scheduleNameForSession(uuid)? ──▶│                 │               │
     │◀── name, true ────────────────────│                 │               │
     │── NotifyScheduleDone(name, uuid) ─────────────────────────────────▶│
     │                │                  │                 │   web push ──▶ browser
```

## Manual / Run-now

A schedule with an empty `cron_expr` never fires on the timer. Any schedule can
be fired immediately via `POST /api/schedule/run?id=<id>`, which takes the same
path (`beginScheduleRun`) and returns the created `sessionId`.

Starting pi takes seconds, so there are two ways to call it:

| Call | Answers | A failed start |
|---|---|---|
| With `background=1`, as the page does | Once the session exists | Shows in the session and the run log |
| Without, as `pi-web-ctl` and older hubs do | Once pi has the instructions | Is also the response, HTTP 500 |

A version that does not know `background` ignores it and answers late. The button
says "Starting…" and takes no second click until then, so nothing else differs.

## Runs that do not start

pi may be missing, refuse the model or the prompt, or not answer in time.
`workers.Manager.StartRun` keeps the session running until the error is in the run
log, so whoever sees it idle can also see why. `/api/worker-status` then has
`startError`, taken from the run log, and the session page shows it above the
composer. It is gone once the session has a message. The push notification says
"Scheduled run did not start".

Stopping the session while pi still starts ends the run the same way: pi never gets
the instructions.

## Missed runs

Schedules only fire while pi-web is running. On startup (and on first sight of
any schedule) the loop computes the next fire time from *now*, so occurrences
that elapsed while the process was down are **skipped** rather than replayed.

## HTTP endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/schedules` | list (with computed `nextRunAt`) |
| POST | `/api/schedules` | create |
| GET | `/api/schedule?id=` | read one |
| POST/PUT | `/api/schedule?id=` | update |
| DELETE | `/api/schedule?id=` | delete (and its runs) |
| POST | `/api/schedule/run?id=[&background=1]` | Run-now, see above |
| GET | `/api/schedule/runs?id=` | run log |

The `/schedules` page itself is the SPA shell (served by the catch-all index
route); the Svelte router renders `SchedulesPage.svelte`, which shows
`SchedulesPanel.svelte`. Settings → Schedules shows the same panel. With other
machines added it lists the schedules of all of them; each one is stored, run and
changed on its own machine. Create/update/delete
(and run-now) broadcast an SSE `schedules` event on `__all__` so an open
schedules page refetches. Agents can create schedules via `/skill:pi-web`
(`pi-web-ctl`); see [skills.md](./skills.md).

## Push notifications

Scheduled runs reuse the web-push subsystem. On the running→idle transition, `recomputeAndBroadcastStatus` checks
whether the session was schedule-created; if so it sends `NotifyScheduleDone`
(payload `type: "schedule-done"`) instead of the generic `session-done`. The
service worker (`internal/ui/embedded/assets/sw.js`) shows `schedule-done`
notifications **even when the app is foregrounded**, since a scheduled run is a
background event the user may not be watching. A hub sends the same for schedules on its
machines, with the machine's name; see [machines.md](../architecture/machines.md#notifications).

## Frontend frequency presets

The editor offers presets (hourly, daily, weekdays, weekly) plus a raw custom
cron field and a manual option. Presets compile to a standard 5-field cron
expression client-side (`web/src/index/schedules.js` `buildCron`), and
`parseCron` recovers the preset + fields when editing an existing schedule.
