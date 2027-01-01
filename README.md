<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043&cacheSeconds=86400)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb&cacheSeconds=86400)](LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

**English** · [Español](user-docs/readme/README.es.md) · [Français](user-docs/readme/README.fr.md) · [Deutsch](user-docs/readme/README.de.md) · [中文](user-docs/readme/README.zh.md) · [日本語](user-docs/readme/README.ja.md) · [Bahasa Indonesia](user-docs/readme/README.id.md) · [Bahasa Melayu](user-docs/readme/README.ms.md) · [Tiếng Việt](user-docs/readme/README.vi.md) · [ไทย](user-docs/readme/README.th.md) · [Filipino](user-docs/readme/README.fil.md) · [မြန်မာ](user-docs/readme/README.my.md) · [ភាសាខ្មែរ](user-docs/readme/README.km.md) · [ລາວ](user-docs/readme/README.lo.md)

</div>

pi-web is a web interface for [pi](https://pi.dev), the open-source coding agent. It runs on your computer, next to pi. Read, continue and start your pi sessions in the browser, on your phone, or on another computer.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="user-docs/assets/media/run-readme-light.webp" />
    <img src="user-docs/assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Website](https://ygncode.github.io/pi-web/)** · **[Documentation](https://ygncode.github.io/pi-web/guide)** · **[Telegram group](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web is in **beta**. Things change, and sometimes break.

## Install

On macOS and Linux, in a terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

On Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

It asks to install [pi](https://pi.dev) if that is missing. pi-web starts, and starts again at every login.

If you have pi, `pi install npm:@ygncode/pi-web@beta` does the same. **With npm 12,** then start pi and type `/pi-web install` once. Check with `npm -v`. [Why](user-docs/en/install.md#with-npm-12)

Open `http://127.0.0.1:31415`, or type `/web` in pi. It works on macOS, Linux and Windows. [Other ways to install](user-docs/en/install.md)

**On your phone:** connect both devices to [Tailscale](https://tailscale.com), type `/remote` in pi and scan the code. [Step by step](user-docs/en/phone.md)

> [!CAUTION]
> Whoever can open your pi-web can run commands on your computer. By default only the computer itself can. [Read about security](user-docs/en/security.md) before you change that.

## What it does

- **[Shows the answer first.](user-docs/en/follow-work.md)** Each run of agent work is one line. Open it to see every command, edit and thought.
- **[Works on your phone.](user-docs/en/phone.md)** Add it to the home screen and get a notification when pi is done, on any of your machines.
- **[Lets you change course.](user-docs/en/chat.md)** Queue the next message or steer while pi works. Add images and files, or run a command with `!`.
- **[Reviews code.](user-docs/en/review-changes.md)** Read the diff file by file and let a model explain it. Comment on lines, send the review to pi, then commit and open a pull request. Read the project's other files [beside the chat](user-docs/en/follow-work.md#look-through-the-files-of-a-project).
- **[Has a terminal.](user-docs/en/browser-terminal.md)** Open a shell in the folder of a session, also on your phone.
- **[Shows your app.](user-docs/en/preview.md)** Open a dev server on your computer from any of your devices.
- **[Connects your computers.](user-docs/en/machines.md)** The sessions of all your machines in one sidebar.
- **[Lets one session manage the others.](user-docs/en/manage-sessions.md)** Give it several jobs. It starts a session for each, checks the work and reports to you.
- **[Runs on a schedule.](user-docs/en/schedules.md)** Send a prompt every morning, or by a cron expression.
- **[Shares sessions with the terminal.](user-docs/en/terminal.md)** Start in one, continue in the other.
- **[Takes orders from pi.](user-docs/en/pi-web-ctl.md)** "Start a session in ~/blog", "switch to dark mode": just ask.
- **[Looks the way you like.](user-docs/en/customize.md)** Themes of your own, fonts, and 14 languages.

## Screenshots

Some pictures are from an earlier version and still show **Schedules** at the top of the page. It is in the session menu (**⋯**) now.

| All machines in one sidebar | Files pi made |
|---|---|
| ![The projects of two machines in one sidebar](user-docs/assets/media/machines-dark.webp) | ![The preview of an HTML page that pi made](user-docs/assets/media/artifacts-light.webp) |

![Three schedules with their next run](user-docs/assets/media/schedules-light.webp)

![pi-web on a phone: a chat, the steps of a run, and the list of projects](user-docs/assets/pi-web-mobile-screenshot.png)

## Commands in pi

| Command | What it does |
|---|---|
| `/web` | Opens the current session in the browser |
| `/remote` | Shows a code to open it on your phone |
| `/pi-web` | Shows the status. `/pi-web help` lists the subcommands: start, stop, restart, install, update, uninstall, token and more |
| `/refresh` | Loads messages from the browser into the terminal session |

## How it works

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** writes each session to a file in `~/.pi/agent/sessions/`. pi-web reads the same files, so the terminal and the browser show the same sessions.
- For each session you chat with in the browser, pi-web starts a **`pi --mode rpc`** process. An idle one ends after 10 minutes.
- **Tailscale Serve** gives pi-web an HTTPS address that only your own devices can open.

[Architecture](docs/architecture/README.md) · [Configuration](user-docs/en/configuration.md)

## Help

Start with [Troubleshooting](user-docs/en/troubleshooting.md). Ask in the [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), or [open an issue](https://github.com/ygncode/pi-web/issues).

If pi-web is useful to you, a star helps others find it, and a [sponsorship](https://github.com/sponsors/setkyar) or a [coffee](https://buymeacoffee.com/setkyar) helps to keep it going.

## Development

pi-web is at an early stage. Please [open an issue](CONTRIBUTING.md) before you write code.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Run your own build

To use the latest code before it's released, run this checkout's build as your main pi-web:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

It uses the same service, port, token and data as the normal install, so your Tailscale URL keeps working. The version shows as a dev build (for example `v0.0.1-beta.40-3-gabc1234`), and the in-app updater leaves dev builds alone. The first `make dev-install` keeps the release binary as `~/.pi/agent/bin/pi-web.release`. A later `pi install npm:@ygncode/pi-web@beta` (or `/pi-web update`) puts a release binary back; run `make dev-install` again to switch back to your build.

## License

[MIT](LICENSE). pi-web is a community project and not affiliated with pi.
