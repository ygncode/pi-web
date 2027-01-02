# The piremotecontrol website

## Connecting this computer

A pi-web can also be used from the piremotecontrol website, through one connection it opens itself (no Tailscale, no open port). It is set up on this computer with a one-time code from the website (Settings → Machines → Add machine):

```bash
pi-web remote status                    # which website may use this computer
pi-web remote connect --code-stdin      # asks for the code; what the website's setup command runs
pi-web remote control on|off            # let the other computers of the account use this one; on unless turned off
pi-web remote terminal on|off           # let the website open a terminal here; on unless turned off
pi-web remote disconnect                # forget the website here
```

- Connect or disconnect only when the user asked for it: whoever can use the website account can then use chat, shell commands, schedules and files here, with the user's rights. It is not a sandbox; say so before connecting. The key is in `~/.pi/agent/pi-web/remote.json` (mode 0600); never read or print it.
- A connected website can also open a terminal here: a real shell with the user's rights. No session records it, limits set inside pi do not apply, and passwords typed into it pass through the website. Say so before connecting, and that `pi-web remote terminal off` turns it off, also before the first connection. `off` ends the terminals the website opened and holds until the user wants it on; never run `on` unless the user asked for exactly that.
- The running pi-web notices `connect` and `disconnect` within seconds; no restart. Removing the machine on the website disconnects it at once and deletes the key here. The other way round the website still lists the machine until it is removed there; uninstalling pi-web deletes the key too. Disconnecting does not stop work that is already running, such as an answer, a shell command or a schedule. It ends terminals that the website opened.
- On the website, theme, language and fonts are settings of the account, not of this computer. `pi-web-ctl settings` and `theme` change the pages the user is using, see [Which pages](#which-pages-settings-and-themes-change).

## Computers reached through the website

The other computers of the same piremotecontrol account work with `--machine NAME` too, with every command, unless their user switched it off there (`pi-web remote control off`) or on the website (Settings → Machines). The website does not offer it yet: the error says what is missing. Pass it on, and never switch it on yourself.

- `server update` works as the update button on the website: that computer checks and installs the release itself, and refuses where the button would (it says why). `check-update` says what runs there. An older pi-web there cannot be updated this way: the user does it on the website. `url` is null. `settings set terminal` is refused there.
- "Not known whether this was done": do not repeat it. Look there first.
- Use `--wait` instead of asking for the status again and again: every request counts against the user's live time.
- Each request is in the log of that computer, and it says which computer sent it.

## Which pages settings and themes change

The user can be in the pi-web of this computer or on the piremotecontrol website, and each has its own theme, language, fonts and display settings. `settings` and `theme` find out from where the message of this run came and act there; when it is the website, the answer has `"ui": "website"`. Always tell the user where you changed it.

- `--ui this|website|auto` chooses (after `settings` or `theme`, or at the end). When the command says it is not known, use `--ui` if the user named the place, else ask. Never try the other one because the first was refused.
- On the website pi may change: theme, language, font-ui, font-content, font-code (`mono`, `system`, `sans`, `serif`), font-ui-size and font-content-size (8 to 32), spinner, activity, thinking, tools, tool-outputs, cat, greetings, system-usage and touch-focus. It works from the start, once the user has confirmed a notice on the website. The user can turn it off there for each computer (Settings → Machines), sees each change and can undo it.
- Settings of this computer (auto-title, terminal, files-edit and others that each machine has) are always changed here.
- It is refused with a reason: the notice is not confirmed yet, it is turned off, a limit is reached (30 changes a day for each computer), or it is not something pi may change. Pass the reason on; do not repeat the command. When the website did not answer, look with `get` first: the change may have been made.
- A theme there is only colors: one rule `[data-theme="NAME"] { … }` with the tokens in [themes.md](themes.md), each `#rgb` or `#rrggbb` (or with alpha). At most 10 themes made by pi. The user's own themes and fonts are not shown and cannot be changed or chosen from here.
