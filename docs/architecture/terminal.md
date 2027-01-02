# Terminal

A real shell in the browser, below the chat or in a full-screen sheet on the mobile
layout. It is on by default and can be turned off in Settings → Terminal
(`pi-web:v1:terminal:enabled`). No shell starts until somebody opens one.

```
TerminalView.svelte ──WebSocket──> terminal.Manager ──pty / ConPTY──> shell
 xterm.js, keys                     newest output, size
```

## Rules

- **A shell belongs to the server, not to a page.** Hiding the panel, leaving the session or losing the network does not end it. It ends with `exit`, "End terminal", turning the setting off, or when pi-web stops, unless [a keeper](#the-keeper) holds it. The update window says how many a restart ends. Jobs started with `nohup` or `setsid` survive "End terminal", as in other terminals; a service manager stops them with pi-web, and with a keeper 10 minutes after it.
- **pi does not see it.** Text gets into a session only when the user selects it and presses "Add to chat", which adds a quote to the message box.
- **This computer only.** The machine proxy does not forward `/api/terminals`, and the page offers no terminal on another machine's session. The piremotecontrol website may use terminals that were started through it, unless the user turned that off on this computer, see [remote-control.md](remote-control.md#terminals). A headless pi-web has no terminal.
- Terminals are listed by folder: the sessions of one project share them. At most `terminal.Limit` (8) run at once.

## The keeper

Where a service of systemd or launchd runs pi-web, the shells belong to a small process of their own, the keeper. They go on while pi-web restarts, updates or crashes, and the page connects to the same terminal again.

```
pi-web.service            terminal.Manager ── kept_shell.go, keeper_view.go
                                                  │ $XDG_RUNTIME_DIR/pi-web-keeper/….sock
pi-web-keeper-….service   keeper.go ──pty──> shells, newest 1 MiB of output of each
```

- **It passes bytes on and knows nothing of pages, limits or settings.** That stays in pi-web. One connection belongs to one shell.
- **Start:** with the first terminal, through `systemd-run --user`, because systemd ends every process of a service with it (`launchKeeper` in `internal/app/keeper.go`). It runs from a file name of its own, which is deleted again: `install.sh` ends every process that has pi-web's path in its command.
- **On macOS** it is a process with a session of its own (`startDetached`), not a LaunchAgent: launchd ends only the process group of a service. It gets none of pi-web's own variables, such as its token. Its socket is in `getconf DARWIN_USER_DIR`, in a folder that only this user can enter; macOS deletes old files from `$TMPDIR`. While macOS does not name that folder, pi-web asks again and starts no pi: a keeper may run there (`socketFinder`). What a shell left behind there does not end with the keeper, so it does not wait for that.
- **End:** 10 seconds after its last shell, so that the next one is of the installed version. It waits for what a shell left behind in its unit, such as a `nohup` job, which would end with it.
- **10 minutes:** a shell that no pi-web shows ends after that time, also while others are shown, and without any pi-web everything does. So `systemctl --user stop pi-web` does not end them at once. **`/pi-web stop`, `/pi-web uninstall` and `uninstall.sh` do:** after pi-web they end the keeper, whose command ends with this agent folder. That of another pi-web goes on. An uninstall ends them as its last step, because it can itself run in such a terminal: `uninstall.sh` after everything is removed, `/pi-web uninstall` after the package too (`PI_WEB_TERMINALS_LATER`).
- **No shell that nobody sees.** pi-web compares its terminals with the shells of the keeper (`keeperView.compare`): at its start, after each start and end, when a connection breaks, and again until the keeper answers. One that it does not show comes back while the terminal is on, and ends while it is off. A shell whose start pi-web gave up ends too.
- **At its start** pi-web first reads the setting, then takes the shells with everything they wrote, before a page can connect. Turned off meanwhile ends them. Only the regular pi-web that has the state file's lock does this. When it stops it lets go, without telling the pages of an end.
- **On macOS, nothing is kept in Desktop, Documents, Downloads, iCloud Drive, another cloud's folder or on another volume** (`mayKeepIn` in `internal/app/protected_folder.go`). macOS asks the user before a program may read there. Once the pi-web that started a keeper is gone, macOS takes the keeper for a program of its own, so that consent may not count for it. Such a terminal ends with pi-web, and the question before an update names it. A kept one that goes into such a folder later can be refused, or make macOS ask.
- **No keeper, no harm:** the terminal is then a child of pi-web, ends with it, and the log says so. That is so on Windows, on a Linux without a systemd user session (no `XDG_RUNTIME_DIR`), for a pi-web started by hand, and for terminals of a piremotecontrol website that does not say who is still signed in.
- If the keeper itself ends, its terminals end. One that hangs cannot be asked to end them: `systemctl --user stop 'pi-web-keeper-*'`, on macOS `pkill -a -f 'pi-web-keeper-[^ ]* keep '`.
- **Its protocol must stay compatible.** A keeper of the version before can still hold shells after an update, and after going back (`terminal.KeeperProtocol`). What cannot stay compatible needs a new number, and pi-web then has to know both. A shell of a kind that pi-web does not know ends (`Kept.Kind`).

**Whoever reaches the socket has a shell as this user.** It is in the folder that systemd makes for this user alone, not in the agent folder: people share that with containers, and a shared folder brings its sockets along, also a read-only one. The keeper asks for no password, so **a program of the same user, also one that pi runs, can read and type in a kept terminal,** also one after `sudo`. Such a program can already read pi-web's token and open a terminal with it. The shell's environment, which can have keys, goes over the socket and is in no argument and no file.

### Terminals of the website

`kept_website.go`. A shell that was started through the piremotecontrol website must never reach another account. So after a restart of pi-web it **waits until the website says yes, and in doubt it ends.**

| Moment | What happens |
|---|---|
| Started | The keeper keeps with it for whom it is (the browser's `who`), and a hash of the connection: address, computer and key (`Config.Enrollment`). No key |
| pi-web starts | Another connection, none, or a terminal that is turned off: the shell ends at once, before there is a line |
| Until `ready` | It waits. Nobody sees it, neither its name nor its output, also not this computer's own pages. It keeps its place in the limits, and `hello` names its browser |
| `ready` names its browser in `terminals` | It is back, and in the list before pi-web handles the next frame. **On the website only that browser sees it from then on** |
| `ready` does not name it, or has no `terminals` | It ends |
| Signed out, or the terminal turned off (also if it is on again by then), meanwhile, also while pi-web gets it from the keeper | It ends |
| Its start is still under way when the line that asked for it ends | It ends. `hello` could not name it, and the next line can belong to somebody else |
| The line comes back without a restart | Every shell of the website that `ready` does not name ends. An older website says nothing, and they go on as before there was a keeper |

- **It ends 10 minutes after the website last answered, and with the sign-in of its browser.** Without a line a sign-out cannot reach this computer. The keeper sees to it by itself, also while pi-web is down, hangs or starts again and again. pi-web tells it only how much time is left: after `ready` and after each answered ping.
- **Turning terminals off stays final across a restart,** even if they are turned back on before the keeper hears about it, **as long as `pi-web.sqlite` is not set back.** The off setting and its new revision are saved together. In a running pi-web an older settings revision can still turn terminals off, but it cannot turn them back on or lower the known revision. A kept shell, local or website, must match the revision before it can be restored or named in `hello`. A keeper from before it could save that revision does not get new local shells after the first off; they stay children of pi-web until the keeper is replaced.
- **`pi-web.sqlite` set back to an older copy, or deleted,** has an older revision again:
  - A shell from before an off that the keeper has not heard of can match again, and comes back after a restart. One of the website still needs its enrollment and the website's yes. So a restart alone is not enough: end pi-web and its keeper with `/pi-web stop` first, not with `systemctl`, then set the file back and start pi-web.
  - Set back while pi-web runs, Settings can save "on" without turning terminals on, until pi-web restarts or the saved revision catches up.
- The [website-only switch](remote-control.md#terminals) also has its own revision, recorded in the terminal's enrollment. It does not affect local shells.
- **Two clocks,** and the first that says so counts: `CLOCK_BOOTTIME`, which also runs while the computer sleeps and cannot be set, and the wall clock. The keeper looks before it passes on input or output. An end that has come is final.
- With a website that does not send `terminals`, such a shell is a child of pi-web as before, and the question before an update names it.
- **People who use pi as the same user of one computer are not kept apart by this:** a program in one session can reach the keeper. `who` protects the pages only.

## API

| Endpoint | Shape |
|---|---|
| `GET /api/terminals` | `{terminals: [{id, number, dir, started}], limit}` |
| `POST /api/terminals` | `{sessionId, cols, rows}` → the terminal. The folder is the session's; a client cannot choose another |
| `DELETE /api/terminals?id=…` | Hangs up, and kills after 2 seconds what is left in front |
| `GET /api/terminals/socket?id=…&viewer=…&cols=…&rows=…` | WebSocket |
| `terminals` event on `/events?id=__all__` | The list changed |

Errors are `{error, code}` with `code` `off` (403), `limit`, `folder` (409) or `unknown` (404).

**Socket.** Binary messages are output and keystrokes. The rest is JSON:

| From the server | Meaning |
|---|---|
| `replay` | Clear the screen; the kept output follows |
| `live` | The kept output is complete |
| `size` | The terminal's size, and whether this page set it (`active`) |
| `exit` | The shell ended. `stopped`: from outside. `early`: it failed right after it started |
| `pong` | Answer to `ping` |

| From the page | Meaning |
|---|---|
| `ack` | This many bytes are on screen |
| `resize` | The page's size; it counts only while the page is `active` |
| `claim` | Make this page the active one |
| `ping` | Checks a connection that may be dead, for example after a phone woke up |

- The server keeps the newest 1 MiB of output, plus the terminal modes that older output switched on. At most 512 KiB may be unconfirmed. A page that falls behind further gets a `replay` instead of all it missed.
- The page that typed last sets the size for everyone. Only that page answers a program's questions (cursor position, colors), and none does during a replay: an answer would arrive as typed text.
- Keystrokes made while the connection is lost are dropped.
- A page that reconnects uses the same `viewer`, which replaces its old connection.

## Security

There is no token requirement of its own. The shell gives the power that asking pi
already gives, with two differences: limits set up inside pi do not apply, and no
session records it.

- **Every endpoint checks where a request comes from** with `auth.FromOwnPage` (for the website's line: a mark that cannot come from the network): the Origin must be exactly this address: scheme, host and port. It is checked before anything starts, and a missing or `null` Origin is refused. `auth.Wrap` refuses other websites too, but accepts requests without an Origin, which scripts send.
- **DNS rebinding:** without a token, the Host must be `localhost`, an IP address, the configured host or this computer's name, also with `--insecure`.
- **HTTPS is recognised by `X-Forwarded-Proto`**, which Tailscale Serve sends. Behind another HTTPS proxy that leaves it out, the terminal refuses.
- The session cookie goes to every program on the same hostname. A page of such a program is refused by its Origin, but the program itself can use the cookie outside a browser, see [backend.md](backend.md#auth-flow).
- `GET /api/terminals` accepts a missing Origin, because browsers send none there. The Host check applies.
- While the setting is off the server refuses, whatever the page does. Defaults are never stored, so a stored `false` is somebody's choice. It is stored in `pi-web.sqlite`: if that file is deleted or loses its settings, the terminal is on again after the next start. If the setting cannot be read, the terminal stays as it was, and off after a start.
- The setting is no protection from people who can use pi-web: they can turn it on again.
- The shell's environment has no `PI_WEB_TOKEN`. It has every other variable of pi-web, also API keys from `~/.config/pi-web/env`, as the commands that pi runs do.
- Escape sequences cannot read or write the clipboard, and a link from a program asks before it opens.

## Shells

`shell_unix.go` starts `$SHELL` as a login shell, because a service has a shorter
`PATH`. `shell_windows.go` starts PowerShell, else `cmd`. Closing the ConPTY ends
every program in it.

## Frontend

| File | Role |
|---|---|
| `session/terminal/terminal-panel.svelte.js` | Whether it is on and open. Stays open from one session to the next |
| `components/session/TerminalPanel.svelte` | Tabs, height, extra keys, text view, errors. In the full-screen sheet its bar is the sheet's header, and End is in the ⋯ menu, away from Close |
| `components/session/TerminalView.svelte` | One terminal on screen |
| `session/terminal/terminal-connection.js` | The WebSocket, reconnecting |
| `session/terminal/terminal-theme.js` | Colors and font from the theme's CSS variables |
| `session/terminal/xterm.js` | xterm.js, loaded with `import()` on first use |

- xterm.js cannot be selected or scrolled by touch. "Copy" shows the output as text; `scrollByTouch` scrolls.
- A panel that stayed open in a project without a terminal offers one but does not start it.
- With an on-screen keyboard on an iPad in landscape, the panel or the chat takes the whole column, whichever has the focus.

## Tests

`internal/terminal/` (`keeper_test.go` with real shells and a pi-web that is cut off), `internal/server/terminals_test.go` (also a real shell, and on
Windows CI), `internal/auth/own_page_test.go`, `web/src/session/terminal/` and
`e2e/tests/terminal.spec.ts`. macOS is compiled but has no automated run.
