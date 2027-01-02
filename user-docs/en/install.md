# Install pi-web

One line installs what is missing: pi, pi-web and its commands in pi. It asks before it installs pi, and pi's own installer can bring Node.js.

On macOS and Linux, in a terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

On Windows, in PowerShell, not as administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Then open `http://127.0.0.1:31415`. If pi is new on this computer, it needs a model once: open a new terminal, run `pi`, type `/login` and choose a provider.

- If a new Linux has no `curl`, install that first, for example with `sudo apt install curl`.
- On Windows it also offers Git for Windows, which pi needs for shell commands.
- We tried this on fresh test computers with Linux, macOS (Apple silicon), Windows Server 2025 and Windows 11 on ARM. We have not tried Windows 10, or Windows without administrator rights.

### With pi

If you have pi already, this is the same on all systems:

```bash
pi install npm:@ygncode/pi-web@beta
```

Then open `http://127.0.0.1:31415`, or type `/web` in pi.

### With npm 12

Check your version with `npm -v`. With npm 12, `pi install` needs one more step: start pi in a terminal and type this once.

```text
/pi-web install
```

npm 12 does not run a package's installer until you approve it. So pi says "Installed", but the pi-web program is still missing. pi tells you so when it starts.

**Updates:** from beta.49 on, the update button and `/pi-web update` need nothing extra. The old program is still there after

- an update from beta.48 or older
- `pi update` or `pi install`

Then start pi again and type `/pi-web install`. It asks first, because it restarts pi-web and stops the runs it started.

If `/pi-web install` is unknown, your package is beta.48 or older. These commands install its program:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

If you installed with `-l`, use the project's `.pi/npm` folder instead.

We have tested this on Linux only.

## What you need

- **[pi](https://pi.dev)**, version 0.80.5 or newer, logged in to a model provider. The line for a new computer can install it.
- **macOS, Linux or Windows**, on an Intel/AMD or ARM processor.
- **On Windows**, a bash shell for pi, for example from [Git for Windows](https://git-scm.com/download/win).
- **Optional:** [Tailscale](https://tailscale.com) to open pi-web on other devices, and the GitHub CLI `gh` to see and open pull requests.

## What the command does

With npm 12, the first three points happen only after [`/pi-web install`](#with-npm-12).

- It downloads the pi-web program for your computer into `~/.pi/agent/bin`.
- It creates an access token in `~/.config/pi-web/env`, unless you already have one.
- It starts pi-web, and starts it again at every login.
- It adds the commands `/web`, `/remote`, `/refresh` and `/pi-web` to pi. In a pi that is already open, run `/reload` to get them.

### Install for one project

With `-l`, pi records the package in `.pi/settings.json` of the current project, so that others who use the project get it too:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Install without the pi package

Until the beginning of January 2027, the line for a new computer installed only the program: into `/usr/local/bin`, or `~/.pi/agent/bin` on Windows. The commands in pi were not included. Now it puts the program into `~/.pi/agent/bin` and adds the pi package. Only if pi is missing and you do not let it install pi, you get the program alone.

If you have pi-web in `/usr/local/bin`, [the same line](#install-pi-web) updates it there, without the commands in pi. To get them, wait until nothing is running, remove the program and then run [the line](#install-pi-web) again:

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

pi-web then starts from `~/.pi/agent/bin`. Your sessions, settings and token stay. Do the same if you have run `pi install` beside the old program: otherwise there are two, and the line updates only the old one.

## Download the program yourself

Every [release on GitHub](https://github.com/ygncode/pi-web/releases) has these files:

| Computer | File |
|---|---|
| Mac with Apple silicon | `pi-web-darwin-arm64` |
| Mac with Intel | `pi-web-darwin-amd64` |
| Linux, Intel or AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel or AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

On macOS and Linux, make the file executable and start it:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` opens the browser. A pi-web you start this way does not start again at login; see [Start at login](#start-at-login).

## Build from source

You need [Go](https://go.dev) 1.26 or newer, and Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Use `make build`, not `go build` alone: the web pages are built first and become part of the program. To run your build in place of the installed one, see [Run your own build](https://github.com/ygncode/pi-web#run-your-own-build).

## Update

pi-web looks for a new version every six hours. When there is one, **Version** in the session menu (**⋯**) shows it, with a button to update and restart. In pi, `/pi-web update` does the same, but it does not ask first.

**With npm 12,** an update from beta.48 or older leaves the old program in place. [What to do](#with-npm-12)

This works for a pi-web that you installed through pi. If you used the [script without the pi package](#install-without-the-pi-package), run the script again. If you downloaded or built the program yourself, do that again.

An update restarts pi-web. That stops the runs pi-web started and ends the open [terminals](browser-terminal.md), except [on Linux](#on-linux-sessions-go-on-while-pi-web-restarts) and [on a Mac](#on-a-mac-they-go-on-too), where they can go on. The sessions themselves are kept. Programs that pi started in the background can end too. The window says how many runs and terminals there are before you press the button, and how many background jobs it knows of. If a new run or terminal starts meanwhile, pi-web does not restart and asks again.

If you started pi-web by hand on macOS or Linux, it can stay off after the update until you start it again. The window warns you.

**Version** always updates the pi-web you opened, also while you look at a session on another machine. With several machines, update all of them from **Settings → Machines**. [How that works](machines.md#update-pi-web-on-your-machines) Computers you connected to the piremotecontrol website can also be [updated from there](remote-access.md#update-pi-web-from-the-website).

### On Linux, sessions go on while pi-web restarts

From beta.64 on, running answers, tool calls and `!` commands go on while pi-web restarts, updates or crashes, and so do background jobs of a session. The page shows them again afterwards. This needs a pi-web that runs as a systemd service, as the installer sets it up. [Terminals do the same](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- The update to beta.64 itself still stops running sessions, because the older version does it. Terminals you opened in beta.63 go on.
- The window before an update names only what will end.
- `/pi-web stop` and uninstalling end everything. It also ends if pi-web stays away for 10 minutes, and when the computer restarts.
- Before you install an older version by hand, type `/pi-web stop`. Otherwise two pi can work on one session.

On Windows and with a pi-web you started by hand, everything ends with pi-web.

### On a Mac, they go on too

From beta.65 on, running sessions and open terminals also go on while pi-web restarts, updates or crashes on a Mac. The points above about the 10 minutes, `/pi-web stop`, uninstalling and older versions are the same there.

- **The update to beta.65 itself still ends them once.** The window names them first.
- **Not in some folders:** in Desktop, Documents, Downloads, iCloud Drive, the folders of other clouds and on other disks, they end with pi-web as before. macOS protects these folders, and your permission for pi-web may not count for what goes on without it. The window before an update names what will end.
- If a session in another folder opens something in such a folder after a restart, macOS can refuse it or ask you.
- We have not tried a Mac that sleeps meanwhile, or one that really asks for that permission.

### Update automatically

pi-web updates itself at night. This is **on** unless you switch it off, for each computer by itself: **Settings → Machines → Update automatically**, or `pi-web-ctl server auto-update off`. Once switched off, it stays off.

**You are told before the first update.** A notice in pi-web says it once, with a button to switch it off. The first update comes at least 24 hours after you saw it. A computer whose pi-web nobody opens does not update itself.

It updates only when all of this is true:

- It is between 02:00 and 05:00 on that computer, and the computer is on.
- For 30 minutes nothing has run: no session, no terminal, no background job that pi-web knows of. No [schedule](schedules.md) is due soon either.
- The new version has been out for 12 hours. If it turns out to be broken in that time, we can still withdraw it.

The next time you open pi-web, it says once which version it has now, or what went wrong. If the new version does not start, the old one comes back, and pi-web does not try that version again by itself. If it cannot be installed, for example without a network, pi-web tries it on three nights at most. The same if something starts to run on the computer each time.

This does not work on Windows, if you started pi-web by hand, if pi's settings keep pi-web at one version, or if pi uses another package manager than npm. The switch then says why.

## Start at login

The installer sets this up:

| System | How it starts |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | An entry in the registry's Run key, which starts pi-web without a window |

On macOS and Linux it also starts again after a crash. On Windows it does not. On all three, a new pi session starts pi-web if it is not running.

`/pi-web start`, `/pi-web stop` and `/pi-web restart` work on all three. After a stop, pi-web stays off until the next login or until you start pi again. On Linux you can also use systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

A Linux user service starts when you log in. To have pi-web running from boot, for example on a server, allow your services to run without a login:

```bash
sudo loginctl enable-linger $USER
```

## Use your other machines

One pi-web can show and continue the pi sessions on your other computers. This has its own page: [Several machines](machines.md).

## Uninstall

Type this in pi, in a terminal:

```text
/pi-web uninstall
```

It asks first. Then it stops pi-web, the runs it started and its open terminals, and removes the program, the start at login and the pi package. Restart pi afterwards, so that its pi-web commands go away too.

- From beta.64 on, you can also do this in a terminal of pi-web. That terminal ends as the last step. With beta.63 on Linux, use another terminal: there, uninstalling stops halfway.
- `pi remove` alone leaves pi-web running, because npm no longer runs a package's own uninstall script.
- If you used Tailscale, also remove the address: `tailscale serve --https=31415 off`.
- If you used the [piremotecontrol website](remote-access.md#the-piremotecontrol-website), uninstalling removes its key here. If another pi-web on this computer may use the key, it stays, and the uninstaller says where it is and how to remove it. Remove the computer on the website too, in **Settings → Machines**.

### With beta.48 or older

These versions do not have `/pi-web uninstall`. Run their uninstall script yourself, and then remove the package.

macOS and Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Without the pi package

If you [installed without the pi package](#install-without-the-pi-package) on macOS or Linux, run this:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Your data

Your data stays in every case: the sessions in `~/.pi/agent/sessions`, the database `~/.pi/agent/pi-web.sqlite` and the token in `~/.config/pi-web/env`. Delete those by hand if you no longer want them.
