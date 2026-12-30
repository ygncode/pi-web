# Let pi control pi-web

pi can use pi-web for you. In any session, say what you want:

- "Start a session in ~/blog and ask it to draft this week's post."
- "Add a schedule at 2 am Singapore time that checks the backup."
- "Rename this session to inbox triage."
- "What is running on all my machines?"
- "How busy are my machines?"
- "Write this in the notes."

This works through a skill that comes with the [pi package](install.md). If pi does not think of it by itself, start your message with `/skill:pi-web`.

## The command line tool

The skill uses `pi-web-ctl`, and your own scripts can use it too. It needs Python 3 and a running pi-web. It is in `~/.pi/agent/bin`, which pi knows but your terminal may not. Add the folder for this terminal, or put the line in `~/.bashrc` or `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Then:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

The output is JSON, except where the help says otherwise.

### Sessions

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

You can name a session by its title or a part of it, by its ID or the first characters of the ID, or as `current` from inside pi. If several match, you get a list to choose from.

How sessions work together, and how one manages the others, has its own page: [One session manages others](manage-sessions.md).

`--wait` waits for the answer and prints it. `--queue` sends the message when the current run has ended.

### Schedules

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Settings, themes and notes

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Other machines

Add `--machine NAME` to run a command on one of [your other machines](machines.md). `--machine all` works for `session list` and `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` shows CPU, memory and free disk space. Give it the name of a machine, or `all`. Without a name it is this computer.

## What it asks before doing

Deleting a session, a project or a theme, removing a machine, and updating or restarting pi-web need `--yes`. Deleting a schedule or a comment does not. With `--machine`, an update is refused while sessions run or terminals are open there. It lists them, and you agree to each with `--stop-sessions` and `--end-terminals`. The skill tells pi to use it only after you have agreed to exactly that action.

pi can still do anything its tools allow. `--yes` protects against mistakes, not against someone with access to your computer.

## Any other endpoint

`pi-web-ctl api` calls the HTTP API directly, with your token:

```bash
pi-web-ctl api GET /api/version
```

The [list of endpoints](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) is part of the documentation for developers. It can change between versions.
