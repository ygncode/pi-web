# Let an AI fix your installation

If pi-web does not work, pi or another coding agent on that computer can often find out why. Give it this message:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

It has to be an agent that can run commands there, such as pi itself. A chat website can only guess.

## Notes for the agent

The user installed pi-web with `pi install npm:@ygncode/pi-web@beta`. That runs [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), or [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) on Windows, but **not with npm 12**, see below. Tell the user what is wrong and what you want to do about it, and wait for their agreement before you change anything. Never print the value of `PI_WEB_TOKEN` or of other variables in the environment file.

**What a working installation has**

- The program: `~/.pi/agent/bin/pi-web`, or `/usr/local/bin/pi-web` if the install script put it there before January 2027. `pi-web -version` prints its version.
- A state file while it runs: `~/.pi/agent/pi-web/pi-web-state.json`, with the port, the process ID and the Tailscale address.
- An answer on `http://127.0.0.1:31415`. HTTP 401 is fine: it means that a token is set. HTTP 403 with "runs without a token" on the Tailscale address means that `PI_WEB_TOKEN` is missing.
- The folder `~/.pi/agent/sessions`. From beta.60 on, pi-web creates it if it is missing; an older one exits with an error until pi has created it. If `PI_CODING_AGENT_DIR` is set, that folder has to exist: pi-web does not create it and exits with an error that names it.
- The environment file `~/.config/pi-web/env`, with `PI_WEB_TOKEN` and a `PATH` that contains `pi`.

**With npm 12, the program is missing or old**

Check `npm -v`. npm 12 does not run a package's installer until the user approves it, although pi says "Installed". Ask the user to type `/pi-web install` in pi in a terminal. It works from beta.49 on, does nothing in a browser session, and asks before it replaces an older program.

With a package of beta.48 or older, these commands approve that version and run its installer:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

They restart pi-web if it is running. For an installation with `pi install -l`, use the project's `.pi/npm` folder. All of this was tested on Linux only.

**How it is started**

| System | Started by | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | None |

**Checks, in this order**

1. Is the program there, and is it the version of the package? If not, check for npm 12.
2. Is the process running, and what are the last lines of the log?
3. Does the port belong to pi-web, or to another program?
4. Can the service find `pi`? Compare `PATH` in the environment file with `command -v pi`.
5. If only other devices cannot connect: does `tailscale status` work, does `tailscale serve status` list the port, and are MagicDNS and HTTPS enabled at `https://login.tailscale.com/admin/dns`? On Linux, `tailscale serve` can need `sudo tailscale set --operator=$USER`.
6. If a model is missing: is its login a variable that is only in the shell's own files? It then has to be in the environment file as well.

A restart of pi-web stops the runs it started. If you are one of them, tell the user to restart it with `/pi-web restart` instead.

[Fix common problems](troubleshooting.md) has the solutions, and [Options, variables and files](configuration.md) all paths.
