# Installation & Usage

## Features

### Remote control

- Continue any session from the browser with text or image attachments
- Steer a running response with a follow-up, or queue messages to send when it finishes
- `/` palette for prompt templates and skills, `@` autocomplete for files and folders in the project
- Start a brand-new session against any project path, right from the web UI
- In-browser model switching and thinking-level selector, per session
- Per-session worker status (idle / running / error) with auto-recovery on crash
- Multiple sessions run in parallel — kick off work in one, watch another stream
- Schedules that run a prompt on a timer (`/schedules`), each run in a new session
- Floating btw side chats for quick questions next to a session
- Review the uncommitted git diff, comment on lines, and send the review to pi
- `PI_WEB_TOKEN` for safe LAN exposure — required by default for any explicit non-loopback bind

### Reading sessions

- Browse sessions by project, search by name, and navigate the full message tree
- Rename sessions, and archive or delete sessions or whole projects, from the sidebar
- Automatic session titles
- Artifacts tab for files the agent wrote and larger code blocks; notes and annotations in the same sidebar
- Activity view: each run of thoughts and tool calls is one line in the chat; click it to see the steps. Turn it off under **Settings → Session Display**
- Live incremental updates while pi is still running (via fsnotify; ~ms latency)
- Follow mode for tailing active sessions
- Deep links to individual messages
- Per-session token, cost, and model usage
- Sound, browser, and (over HTTPS) push notifications when a response is ready
- Download a session as JSONL
- `/web`, `/remote`, `/refresh`, and `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi commands for opening sessions, remote QR, session sync, and managing the server and its token
- `/skill:pi-web` (`pi-web-ctl`) so a session can drive pi-web in natural language: create, rename and message sessions, add projects, and manage schedules, the project scratchpad and settings

## Requirements

- [Go](https://go.dev) 1.25+ (only for building from source)
- `pi` on your `PATH` for browser chat/model switching
- Optional: `gh` to show and open pull requests
- On Windows: pi needs a bash shell for its shell tool — [Git for Windows](https://git-scm.com/download/win) is enough (see pi's Windows docs)

## Install

### Pi package (recommended)

```bash
pi install npm:@ygncode/pi-web@beta
```

This single command:
- Installs the npm pi package under pi's package directory
- Runs the package `postinstall` script (`install.sh`, or `install.ps1` on Windows)
- Downloads the matching pi-web binary for your package version and platform from GitHub Releases
- Installs it to `~/.pi/agent/bin/pi-web` (`pi-web.exe` on Windows)
- Sets up auto-start on login (launchd on macOS, systemd on Linux, a Run-key launcher on Windows)
- Registers the `/web`, `/remote`, `/refresh`, and `/pi-web` pi commands (run `/pi-web help` for its subcommands, including `token` and `set-token`)

Session auto-titling is built into pi-web (not the extension) and configured on the `/settings` page. It's on by default: pi-web names sessions automatically using a free built-in word heuristic (no AI), re-titling on every new message. You can switch to titling once per session, and/or pick a model to write smarter titles instead of the heuristic.

On Linux, auto-start is configured as a user systemd service at `~/.config/systemd/user/pi-web.service`. The installer rewrites its `ExecStart` to the actual installed binary path. If Tailscale is available at runtime, pi-web publishes the localhost server with Tailscale Serve HTTPS. If user systemd is unavailable, run it manually with `~/.pi/agent/bin/pi-web -o`.

To install only for a specific project (shared with your team via `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Then restart pi (or run `/reload`), and use `/web`, `/pi-web`, `/remote`, `/refresh`. Manage your access token with `/pi-web token` and `/pi-web set-token`.

If npm aborts with `ENOTEMPTY` while renaming `@ygncode/pi-web`, remove npm's stale hidden backup directories and reinstall the beta channel:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Quick install (no build tools needed)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

This downloads the latest pi-web binary, installs it to `/usr/local/bin` (`~/.pi/agent/bin` on Windows), and sets up auto-start on login. No Go, Node, or pi required.

### Download binary

Pre-built binaries are attached to each [GitHub Release](https://github.com/ygncode/pi-web/releases).

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Then move it to your PATH:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Build from source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

The frontend bundle is embedded by `web/assets_embed.go`, so `go build` needs
`web/dist` to exist first. `make build` does both steps in order; if you build
by hand, run `npm --prefix web install && npm --prefix web run build` before
`go build ./cmd/pi-web`.

### Develop alongside an installed instance

Leave the installed instance running on port `31415`, then start the source
checkout in development mode:

```bash
make dev
```

Open `http://127.0.0.1:31416`. `make dev` sets the internal `PI_WEB_DEV=1`
development environment, so the source checkout shares sessions, settings, and
SQLite data with the installed instance while keeping a separate development
runtime lock and state file. Regular installed and manually launched instances
are unchanged and retain the original single-instance behavior.

To prevent duplicate autonomous work, development mode does not run the
schedule loop, chat-queue drainer, auto-titling, or push notifications. Direct
requests made through the development UI still work. Do not drive the same
chat session from both instances at once; each process has its own RPC worker
manager.

`make dev` requires [Air](https://github.com/air-verse/air) for Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` is development harness plumbing, not a supported production
multi-instance mode.

## Uninstall

```bash
pi remove npm:@ygncode/pi-web@beta
```

This runs the package `preuninstall` script (`uninstall.sh`, or `uninstall.ps1`
on Windows), which stops the running instance and removes:

- the pi-web binary (`~/.pi/agent/bin/pi-web`, or `/usr/local/bin/pi-web` for standalone installs)
- the version file (`~/.pi/agent/pi-web-version`)
- the runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- the auto-start config (launchd plist on macOS, systemd user service on Linux, Run-key entry + launcher scripts on Windows)

Your data is preserved so a later reinstall picks up where you left off:
`~/.pi/agent/pi-web.sqlite`, your session files under `~/.pi/agent/sessions/`,
and `~/.config/pi-web/env` (including `PI_WEB_TOKEN`). Remove those manually if you want a clean slate.

## Usage

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

By default, pi-web binds to `127.0.0.1`. If Tailscale is running with MagicDNS **and `PI_WEB_TOKEN` is set**, pi-web also runs `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` and prints the HTTPS tailnet URL. Without a token, pi-web stays loopback-only and skips Tailscale Serve, so tailnet peers cannot reach the agent unauthenticated. Any explicit non-loopback bind also requires `PI_WEB_TOKEN` to be set; pass `--insecure` to override for local testing.

## Remote Access

Leave pi-web listening locally, then use the printed Tailscale HTTPS URL from your phone or laptop on the tailnet.

On macOS, install and open Tailscale interactively, approve the administrator prompt, and sign in. Then run `/pi-web restart`, followed by `/remote`.

On Linux, allow your user to manage Tailscale before installing/running pi-web, otherwise `tailscale serve` may require sudo and auto-start can fail:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> By default, pi-web refuses to bind to a non-loopback address unless `PI_WEB_TOKEN` is set — anyone who can reach the bound address could otherwise view sessions and send instructions to pi. To override this guard for local-network testing, pass `--insecure`. **Don't use `--insecure` on Tailscale or any address reachable from outside your machine.**
>
> Clients can pass the token via the `Authorization: Bearer <token>` header, the `X-Pi-Token` header, or once via `?token=<token>` (or the login prompt). When the token arrives through the query string, pi-web sets a `pi_token` cookie and redirects to the same URL with the token stripped, so it does not linger in the address bar or browser history. Prefer the header form for scripts and automation.

## Use Your Other Machines

One pi-web can show and continue the pi sessions on your other machines, for example a desktop and a home server. You open pi-web on one machine, and it connects to the others over Tailscale. Each machine keeps its own sessions, repos, tools and model login.

> **Security:** anyone who can use this pi-web can run commands on every machine you add to it. Only add machines you own, keep both tokens secret, and add them to a pi-web you trust as much as the machines themselves. Access is one-way: the machine you add cannot use this one.

**On each machine you want to add:**

1. Install pi and log in to a model provider.
2. Install Tailscale and join the same tailnet.
3. Install pi-web. It must be a version that has **Settings → Machines**.
4. Find its URL with `/pi-web status` and its token with `/pi-web token`, both from inside pi. Use the `remote:` URL, and leave out `?token=` and everything after it. It should look like `https://machine.tailnet.ts.net:31415`.

**On the machine you open pi-web on:**

1. Make sure it has a token too. pi-web refuses to add machines without one. If `/pi-web token` shows none, set one with `/pi-web set-token <token>`, then run `/pi-web restart`. Restarting stops any sessions that are running.
2. Open **Settings → Machines** and choose **Add machine**.
3. Enter the Tailscale URL and the other machine's token, choose **Test connection**, then save.

There is now a machine button at the bottom of the sidebar, beside the settings gear in the Projects tab. While the sidebar is closed, the button is in the header. It starts on **All machines**, which shows everything in one place:

- The sidebar lists every machine's projects and sessions, grouped by machine.
- **Manage Projects** has a **Machine** menu to choose which machine you are changing.
- Search (`⌘K`) finds sessions on every machine once you type.

The bar below the message box shows how much CPU and memory the session's machine is using. You can turn it off under **Settings → Session Display**.

To see one machine at a time, choose it from the machine button. pi-web remembers your choice in this browser.

Each session still runs on its own machine, and the message box shows which one. The session's files, git, notes, models and MCP servers belong to that machine, and so do its schedules. Your theme, fonts, language and sounds stay the same on all of them. You can have sessions from different machines open in different tabs. To keep several session tabs open at once, use the Tailscale HTTPS URL: over `http://127.0.0.1` a third one can stop loading.

### Settings for several machines

**Settings** on the pi-web you open manages all of your machines.

- **One set for all machines:** theme, fonts, language, sounds, notifications and what sessions show. Change it once and it applies to every machine's sessions.
- **Separate for each machine:** default model, MCP servers, schedules, session titles and a few other options. Choose a machine at the top of the section, then change its settings. **Schedules** lists all machines at once.

The **Schedules** page lists the schedules of every machine. Each one runs on the machine it belongs to, and only while pi-web is running there.

You cannot change a machine's settings while it is offline. The others keep working.

### Machine status

| Status | What to do |
|---|---|
| Ready | Nothing |
| Offline | The other machines keep working. Check that the machine is on, connected to Tailscale and running pi-web |
| Token rejected | Its token has changed. Edit the machine and enter the new one |
| Needs a pi-web update | Update it from here, see below |
| pi has no usable model | Log in to a model provider in pi on that machine |

### Update pi-web on your machines

**Settings → Machines** shows the version of every machine, including the one you are on. **Check for updates** looks for a new release. **Update** updates one machine, and **Update all** updates every machine that needs it. You can close the page meanwhile.

- pi-web restarts on each machine after its update. **This stops the sessions pi-web is running there**, and pi-web lists how many before you confirm. If another session starts there before the restart, pi-web does not restart: the machine keeps running the old version, and you can update it again later. A message sent in the last seconds before a restart can still be lost, so avoid starting work on a machine while it updates.
- **Update all** updates the other machines first and the one you are on last. If one fails, it stops there and shows what went wrong.
- Machines that are off, reject their token or run a development build are left out.
- If you started pi-web by hand on a machine, nothing can start it again after the update. pi-web then installs the update and asks you to restart it there. Version beta.45 and older cannot detect this: pi-web stops there, and you have to start it again.

You can also ask pi, for example "update pi-web on all my machines".

Removing a machine only takes it off the list; its sessions stay where they are. To revoke access, for example after losing a laptop, change `PI_WEB_TOKEN` on the machines that were added to it, then restart pi-web on each of them.

The tokens you enter are stored in `~/.pi/agent/pi-web/machines.json`, readable only by your user.

### Headless: a machine without its own web pages

If you only use a machine through another pi-web, you can turn off its own web pages. This is called headless mode. It is the same pi-web: sessions, schedules and settings work as before, but only from the pi-web the machine is added to. The machine's own address shows no pages and no login form.

Add the machine to your main pi-web first and check that its status is **Ready**.

**Turn it on.** On the machine that should have no pages:

1. Add this line to `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Run `/pi-web restart` in pi. This stops the sessions that are running on that machine.

**Turn it off.** Remove the line, then run `/pi-web restart` again.

If you start pi-web by hand, use `pi-web --headless` instead. Headless mode needs a token: pi-web does not start without one.

> While a machine is headless and your main pi-web is off, you cannot reach that machine from a browser. You can still use pi in its terminal.

## Browser Chat

Open a session page and use the composer at the bottom to continue that exact session.

- `Enter` sends, `Shift+Enter` inserts a newline
- Paste images directly into the composer, or pick them with the attach button
- The model picker and thinking-level selector live in the composer toolbar — changes apply to the underlying pi worker immediately
- While pi is working, `Enter` queues a message until the run ends and `Ctrl+Enter` (or `⌘Enter`) steers the current response. On a phone, queue the message and tap the arrow on its row to steer. The stop button cancels the run
- Type `/` at the start of a message for prompt templates and skills, or `@` anywhere for a file or folder path
- Each active session gets its own dedicated `pi --mode rpc` worker, so different sessions don't block each other

## Auto-Start on Login

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> For the service to start at boot (before login), use a system service instead:
> copy `init/pi-web.service` to `/etc/systemd/system/` and use `sudo systemctl`.

### Windows

The installer configures this automatically, without needing admin rights: a
`pi-web` entry under `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
launches `~/.config/pi-web/pi-web-start.vbs` at login, which starts the binary
hidden (no console window) after loading `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

To manage it by hand:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

There is no service supervision on Windows: if pi-web crashes it stays down
until the next login (launchd/systemd restart it automatically on the other
platforms).

## Troubleshooting

### A provider works in the terminal, but its models are missing in pi-web

The provider probably gets its login from a variable you set in `~/.zshrc` or `~/.bashrc`. The pi-web that starts at login does not read those files. Put the variable in `~/.config/pi-web/env` as well.

For example, if Claude Code logs in with `CLAUDE_CODE_OAUTH_TOKEN`:

1. Add this line to `~/.config/pi-web/env`, without `export` and without quotes:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Run `/pi-web restart` in pi. This stops the sessions that pi-web is running.

The models then appear in the model picker. If you change the token later, change it in this file too, and restart again.

On macOS this needs a version newer than beta.45. If you start pi-web by hand on macOS or Linux, it does not read this file: it uses the variables of the terminal you start it from.
