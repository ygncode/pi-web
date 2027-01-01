# Options, variables and files

Most things are set on the Settings page. This page lists what is set outside of it.

## Command line

```bash
~/.pi/agent/bin/pi-web [options]
```

| Option | Default | What it does |
|---|---|---|
| `-p PORT` | `31415` | The port to listen on |
| `-host ADDRESS` | `127.0.0.1` | The address to listen on. Anything but this computer needs a token |
| `-o` | | Opens the browser |
| `-headless` | | Serves no web pages, only what [another pi-web](machines.md#turn-off-the-pages-of-a-machine) needs |
| `-insecure` | | Allows another address without a token. **Dangerous**, for tests only. Works only with IP addresses and [names of this computer](remote-access.md#your-local-network) |
| `-version` | | Prints the version |

Only one pi-web runs at a time. With `-host`, pi-web does not set up Tailscale.

[Previews](preview.md) use the ports from 31420 to 31519. With another port for pi-web, they start 5 above it.

### Change the port

The pi-web that starts at login has its port in the file that starts it.

**Linux:** run `systemctl --user edit pi-web.service`, enter these lines and save. Then type `/pi-web restart` in pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** change `31415` in `~/Library/LaunchAgents/com.pi-web.plist`, then type `/pi-web restart`. A new installation sets it back.

**Windows:** there is no setting for this yet.

## Environment file

pi-web reads `~/.config/pi-web/env` when it starts at login, and passes the variables on to pi. The [terminal](browser-terminal.md) gets them too, except the token. Each line is `NAME=value`, without `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

After a change, type `/pi-web restart` in pi. A pi-web that you start by hand on macOS or Linux does not read this file. It has the variables of the terminal you start it from.

| Variable | What it does |
|---|---|
| `PI_WEB_TOKEN` | The access token. Without it pi-web answers only on this computer, and refuses what comes through Tailscale or a proxy |
| `PI_WEB_HEADLESS` | `1` is the same as `-headless` |
| `PI_CODING_AGENT_DIR` | Where pi keeps its data, if not in `~/.pi/agent` |
| `PATH` | Where to find `pi`, `git`, `gh` and programs that extensions of pi need. The installer saves the one you had. From beta.64 on, pi-web also looks in `~/.local/bin`, and on Windows in `%APPDATA%\npm` |

pi-web looks for sessions in the `sessions` folder of pi's data folder. If you moved only the sessions, with `PI_CODING_AGENT_SESSION_DIR` or `--session-dir`, pi-web does not find them.

For the installer, `PI_WEB_INSTALL_DIR` sets the folder the program goes to.

## Files

| Path | What is in it |
|---|---|
| `~/.pi/agent/sessions/` | Your sessions. pi writes them; pi-web adds names and labels |
| `~/.pi/agent/archives/` | Archived sessions |
| `~/.pi/agent/pi-web.sqlite` | Settings, schedules, notes, annotations and queued messages |
| `~/.pi/agent/pi-web/themes/` | Your themes |
| `~/.pi/agent/pi-web/machines.json` | Your other machines and their tokens |
| `~/.pi/agent/pi-web/session-key` | The key that keeps your browsers signed in. Without it, all have to sign in again |
| `~/.pi/agent/pi-web/remote.json` | The key for the [piremotecontrol website](remote-access.md#the-piremotecontrol-website), if you connected this computer. Keep it secret |
| `~/.pi/agent/pi-web/previews.json` | Your [previews](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | The port and address of the running pi-web |
| `~/.pi/agent/bin/pi-web` | The program |
| `~/.config/pi-web/env` | The variables above |

For a backup, copy `~/.pi/agent` and `~/.config/pi-web`. They contain your tokens and logins, so keep the copy safe.

## Limits

| What | Limit |
|---|---|
| One image | 10 MB |
| One message with its images | 32 MB |
| Images waiting in the queue of a session | About 48 MB |
| Unsent messages kept in a browser | The 50 newest, for up to 30 days |
| Terminals open at once | 8 |
| One file in the [Files tab](follow-work.md#look-through-the-files-of-a-project) | 1 MB of text |
| One request to [explain a diff](review-changes.md#ask-for-an-explanation) | About 24 KB |
| Idle pi process of a session | Ends after 10 minutes, and starts again with the next message |
