# Use pi on several machines

One pi-web can show and continue the pi sessions on your other computers, for example a desktop and a home server. You open pi-web on one machine, and it connects to the others over Tailscale.

[![In one sidebar with two machines, a session on the second machine is opened and answers a question](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Each machine keeps its own sessions, files, tools and model login. Nothing is copied between them.

> **Anyone who can use this pi-web can run commands on every machine you add to it.** Add only machines you own, and keep both tokens secret. Access goes one way: a machine you add cannot use this one.

## Add a machine

**On the machine you want to add:**

1. Install pi and log in to a model provider.
2. Install Tailscale and join the same network.
3. [Install pi-web](install.md).
4. In pi, type `/pi-web status` for its address and `/pi-web token` for its token. Use the `remote:` address, without `?token=` and what follows. It looks like `https://machine.tailnet.ts.net:31415`.

**On the machine you open pi-web on:**

1. Open **Settings → Machines** and choose **Add machine**.
2. Enter the address and the token of the other machine.
3. Choose **Test connection**, then save.

This pi-web needs a token of its own. The installer creates one. If `/pi-web token` shows none, set it with `/pi-web set-token TOKEN` and then run `/pi-web restart`.

## Switch between machines

There is now a machine button at the bottom of the sidebar, in all three tabs.

![The machine menu at the bottom of the sidebar, with "All machines", this machine and one connected machine](../assets/media/machines-dark.webp)

- **All machines** shows the projects and sessions of every machine in one sidebar, and `⌘K` searches all of them.
- Choose one machine to see only that one. The browser remembers your choice.
- **With the keyboard:** open `⌘K`, hold `⌘` to see a number beside each machine, and press it, for example `⌘1`. On Windows and Linux, use `Ctrl`.
- **To find one that is not busy:** the menu and `⌘K` show how much CPU and memory each machine uses. A machine that does not answer in time shows **Ready** instead. On the [piremotecontrol website](remote-access.md#the-piremotecontrol-website) the numbers end after about a minute; open the list again to see new ones. To hide the numbers, turn off **Settings → Session Display → Show CPU and memory use**.

**Ask pi how busy your machines are.** It tells you the CPU, memory and free disk space of this computer and of every machine you added to this pi-web. The disk is the one with pi's folder and your sessions. A machine that does not answer is named. One with an older pi-web shows only the percentages until you update it. Machines that are only on the [piremotecontrol website](remote-access.md#the-piremotecontrol-website) are not included. This needs the [skill](pi-web-ctl.md) that comes with the pi package.

The message box says which machine a session runs on. From beta.65 on, click the name there to see the CPU and memory of that machine. Its files, git, notes, models and MCP servers are those of that machine.

You can open sessions of different machines in different tabs. Use the Tailscale address for that: over `http://127.0.0.1`, a browser may stop loading at the third tab.

A session can also start and check sessions on your other machines. [One session manages others](manage-sessions.md#on-your-other-machines)

The [terminal](browser-terminal.md) and [previews](preview.md) work only on the machine whose pi-web you opened. To run a command on another one, type [`!` and the command](chat.md#run-a-command-yourself) in one of its sessions.

## Notifications

Turn on [notifications](phone.md#get-a-message-when-pi-is-done) once, on the pi-web you use. You then also get one when a session finishes on another machine, with the name of that machine. A tap opens the session there. When several finish, the notification [counts them](phone.md#get-a-message-when-pi-is-done).

- Both machines need beta.50 or newer.
- If the connection to the machine was lost, the notification can come up to 5 minutes late. After that it is left out.
- If a device gets every notification twice, you also turned them on at the other machine's own address. Turn them off there.

## Settings

**Settings** in the pi-web you open covers all machines:

- **One setting for all:** theme, fonts, language, notifications and what sessions show.
- **One per machine:** default model, MCP servers, schedules, session titles, the model that explains a diff and a few more. Choose the machine at the top of the section.

You cannot change the settings of a machine that is offline.

## Machine status

| Status | What to do |
|---|---|
| Ready | Nothing |
| Offline | Check that the machine is on, connected to Tailscale and running pi-web. The others keep working |
| Token rejected | Its token has changed. Edit the machine and enter the new one |
| Needs a pi-web update | Update it, see below |
| pi has no usable model | Log in to a model provider in pi on that machine |

## Update pi-web on your machines

**Settings → Machines** shows the version of each machine. **Check for updates** looks for a new one, **Update** updates one machine, and **Update all** every machine that needs it. You can close the page meanwhile.

- pi-web restarts on each machine. That **stops the runs it started there and ends its open [terminals](browser-terminal.md)**. You see how many before you confirm. [On Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), and [on a Mac](install.md#on-a-mac-they-go-on-too) from beta.65 on, sessions and terminals can go on; those are not counted here.
- Programs that pi started in the background, such as a dev server or a long build, can end too. From beta.60 on, you see how many background jobs are to wake pi when they finish. pi-web knows only those that an extension of pi reports, so other programs can end without being named.
- If another session or terminal starts in the meantime, pi-web does not restart, so that it is not stopped. Update again later.
- **Update all** does the machine you are on last. If one update fails, it stops there and shows why.
- Machines that are offline, reject their token or run a development build are left out.
- If you started pi-web by hand on a machine, restart it there yourself after the update.

## Turn off the pages of a machine

A machine that you use only through another pi-web does not need pages of its own. In **headless** mode it keeps working for your main pi-web, but its own address shows no pages and no login.

1. Add the machine to your main pi-web first, and check that it is **Ready**.
2. On that machine, add this line to `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Type `/pi-web restart` in pi there. This stops the runs pi-web started on it.

To undo it, remove the line and restart again. While your main pi-web is off, you cannot reach a headless machine from a browser. pi in its terminal still works.

## Remove a machine

**Remove** in **Settings → Machines** takes a machine off the list. Its sessions stay on it.

The other machine does not know that it was removed. If you lost the computer you added it to, change the token on the machines it could reach, and restart pi-web there. The tokens you enter are stored in `~/.pi/agent/pi-web/machines.json`, which only your user can read.
