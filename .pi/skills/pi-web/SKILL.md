---
name: pi-web
description: Control pi-web from a session through its local API. Use when the user wants to list, find, read, create, rename, fork, clone, archive, delete, share or export sessions; send a prompt to another session or start one in another project; add, hide or remove projects; create or manage schedules, cron jobs and reminders; read or write the project notes (scratchpad); change pi-web settings such as theme, language, fonts or notifications; switch a session's model or thinking level; manage the chat queue, annotations or diff review comments; or check, update or restart pi-web. Slash command /skill:pi-web.
---

# pi-web

`pi-web-ctl` calls the running pi-web server's HTTP API. Use it for everything pi-web does; never write its SQLite database or session files yourself.

```bash
pi-web-ctl <group> <action> [options]
pi-web-ctl <group> --help            # every action of a group
pi-web-ctl <group> <action> --help   # every option of an action
```

If `pi-web-ctl` is not on `PATH`, run `python3 scripts/pi_web.py` from this skill's directory (Windows: `py -3`). Output is JSON unless noted. If pi-web is not running the CLI says so; the user starts it with `/pi-web start`.

## Naming a session

Wherever a command takes `SESSION`, pass one of:

- `current`: the session you are running in
- a name, or part of one (`"auth refactor"`)
- a UUID, or its first 4+ characters
- the full `.jsonl` id that `session list` prints

Several matches are an error that lists the candidates; pick one by UUID. Sessions in projects hidden from the sidebar are found only by their full `.jsonl` id (`session list --project PATH` shows them).

## Sessions

```bash
pi-web-ctl session list [--project PATH] [--query TEXT] [--limit 20]
pi-web-ctl session get SESSION                 # name, project, model, run state, URL
pi-web-ctl session read SESSION [--last 20] [--all] [--tools]   # transcript as text
pi-web-ctl session new [--project PATH] [--name NAME] [--model provider/id] [--thinking LEVEL] [--message TEXT]
pi-web-ctl session rename SESSION "New name"
pi-web-ctl session send SESSION --message TEXT [--image FILE] [--wait] [--queue]
pi-web-ctl session status SESSION              # running or idle, model, thinking level
pi-web-ctl session cancel SESSION              # stop the running turn
pi-web-ctl session model SESSION provider/id   # ids come from `pi-web-ctl models list`
pi-web-ctl session thinking SESSION LEVEL      # off, minimal, low, medium, high, xhigh
pi-web-ctl session fork SESSION --entry ENTRY_ID
pi-web-ctl session clone SESSION
pi-web-ctl session archive|unarchive SESSION
pi-web-ctl session delete SESSION --yes        # permanent
pi-web-ctl session share SESSION               # secret GitHub gist, needs `gh` logged in
pi-web-ctl session export SESSION --output FILE.html
pi-web-ctl session download SESSION --output FILE.jsonl
```

- `--project` defaults to the current directory. `session new` creates the directory if it does not exist.
- `session new --message` starts the session working at once and returns; follow it with `session status` or `session read`.
- `session send --wait` blocks until the run ends and prints its reply (`--timeout` seconds, default 600). Without `--wait` it returns as soon as the prompt is accepted.
- A prompt sent to another session starts with none of this conversation. Write it to stand alone. For long prompts use `--message-file FILE` (`-` reads stdin).
- `session send --queue` (same as `queue add`) holds the message until the session's current run ends.
- Never use `session send current --wait`: it would wait for your own turn. To leave yourself a follow-up, use `--queue`.
- Entry ids for `fork`, `label` and annotations come from `session read SESSION --json`.
- Also: `session commands`, `label`, `git`, `diff`, `rename-branch`, `files`.

## Projects and the archive

```bash
pi-web-ctl project list [--filtered]     # path, enabled, session count, running sessions
pi-web-ctl project add PATH              # show a directory in the sidebar before it has sessions
pi-web-ctl project enable|disable PATH   # show or hide it in the sidebar
pi-web-ctl project remove PATH           # forget it; its sessions stay on disk
pi-web-ctl project filter on|off         # whether hidden projects are filtered at all
pi-web-ctl project archive|unarchive PATH
pi-web-ctl project delete PATH --yes     # deletes every session of the project
pi-web-ctl archive list
```

A project is a directory. "Add a project" means `project add`; to also start working there, follow with `session new --project PATH`.

## Schedules

```bash
pi-web-ctl schedule list
pi-web-ctl schedule create --name NAME --instructions TEXT --daily --hour 2 --timezone sg
pi-web-ctl schedule get|enable|disable|delete|run|runs NAME_OR_ID
pi-web-ctl schedule update NAME_OR_ID [--paused] [any create flag]
```

- Cadence: `--daily`, `--hourly`, `--weekdays`, `--weekly --weekday mon`, `--every-hours N`, `--manual`, or `--cron "0 2 * * *"`, with `--hour` and `--minute`. Prefer the flags over raw cron.
- `--timezone` takes an IANA name or an alias (`sg`, `jst`, `utc`, `pt`, `et`, `ct`, `london`).
- `--project` defaults to the current directory; `--model provider/id` and `--thinking` are optional; `--name` defaults to the first line of the instructions.
- Each run starts a **new empty session**, so `--instructions` must be a standalone prompt, never "continue what we were doing".
- A clear time, timezone and cadence ("2am sg daily"): create it. A vague time ("tomorrow morning") or a missing timezone: ask first.
- After creating, tell the user the name, cadence, timezone, next run and project. Schedules only fire while pi-web is running.

## Notes (scratchpad)

One markdown note per project, shown in the right sidebar.

```bash
pi-web-ctl notes read [--project PATH]
pi-web-ctl notes append --text TEXT [--project PATH]
pi-web-ctl notes replace --text TEXT [--project PATH]
```

Append by default. Replace only when the user asks for a rewrite or to clear the notes. These are not transcript annotations.

## Settings

```bash
pi-web-ctl settings get [NAME]
pi-web-ctl settings set NAME VALUE    # e.g. theme dark, language ja, auto-title off
```

Names: theme, language, font-ui, font-content, font-code, font-ui-size, font-content-size, spinner, layout, home-view (`list` or `session`), notify-on-done, done-sound, auto-title, auto-title-mode, auto-title-model, artifacts, artifacts-include, thinking, tools, tool-outputs, terminal-live, show-btw, cat, cat-focus, cat-break, bedtime, wakeup, sleep-min. Booleans take on/off. Changes apply to open pi-web tabs at once. Report the new value.

## Everything else

```bash
pi-web-ctl queue list|pause|resume SESSION
pi-web-ctl queue remove|take SESSION POSITION
pi-web-ctl annotation list|add|delete SESSION ...   # highlights and comments on a transcript
pi-web-ctl review list|add|delete SESSION ...       # comments on the session's git diff
pi-web-ctl btw get|new [--parent SESSION]           # side chats
pi-web-ctl models list
pi-web-ctl server status|version|metrics|sounds|check-update
pi-web-ctl server update --yes
pi-web-ctl server restart --yes
pi-web-ctl api METHOD /path?query [--json BODY]     # any endpoint without a command
```

## Rules

- `session delete`, `project delete`, `server update` and `server restart` refuse to run without `--yes`. Pass it only after the user has confirmed that exact action. Restarting pi-web stops every run pi-web started, possibly including this session's.
- Do not cancel, rename, archive or send prompts to sessions the user did not point you at.
- After a change, say what changed. For a new session, give its name and URL.
