# Fix common problems

Start with this command in pi. It shows whether pi-web is running, and its addresses:

```text
/pi-web status
```

The log often names the cause:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` and `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux, set up with the command of the [piremotecontrol website](remote-access.md#the-piremotecontrol-website) | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | None. Start `~/.pi/agent/bin/pi-web.exe` in a terminal to see the messages |

If pi or one of its extensions reports an error, the log says only what failed, not the message itself, because the message can contain a key. You find the message in the session in pi-web, or start pi in a terminal in the folder of the session.

## The page does not open

- **pi-web is not running:** type `/pi-web start`.
- **"sessions directory not found":** this is beta.59 or older, and pi has not saved a session on this computer yet. Update pi-web, or start `pi`, send a message, and start pi-web again.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** the folder in this setting does not exist. If the setting is right, start pi once with it, or make the folder. Otherwise correct it in `~/.config/pi-web/env`. Write the full path there, without `~`. Then start pi-web again.
- **The installer says "is installed, but it does not answer yet":** the program is there, but pi-web did not answer while the installer waited for it. Open the page once more. If it still does not open, look at the log above. On Windows, run the command that the installer shows: you then see the messages in that window.
- **The installer says "nothing starts it on this computer":** this Linux runs no systemd for your user. Start pi-web with the command that the installer shows. It does not start again at login.
- **Another program uses port 31415:** [change the port](configuration.md#change-the-port).

## It asks for a token

Type `/pi-web token` in pi and enter what it shows. The installer creates a token so that other devices can connect.

## "This pi-web runs without a token"

You opened pi-web through Tailscale or a proxy, but it has no token. In pi on that computer, type `/pi-web set-token` with a long random text of your own, and then `/pi-web restart`.

## "pi-web does not know this address"

pi-web runs without a token, and you opened it by a name it does not know, such as `mini.lan`. With `--insecure`, use the IP address of the computer. Without it, open `http://localhost:31415` on the computer itself. To use any name, set a token, as described above.

## Behind a proxy, messages are not sent

pi-web opens, but it refuses the token you enter, messages, `!` commands, new sessions and changed settings. The model list and git can fail too. Your proxy has to pass on the address it was called by: the `Host` header, with the port. In nginx, that is `proxy_set_header Host $http_host;`.

## A cat covers the page

That is the Cat Gatekeeper, which reminds you to take breaks and to sleep. pi keeps working. Turn it off or change the times under **Settings → Cat Gatekeeper**. The cat covers only sessions, so you can open `http://127.0.0.1:31415/settings?section=catGatekeeper` directly. Or run:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## My phone cannot open the address

1. Is Tailscale on and connected, on both devices?
2. Run `tailscale serve status` in a terminal on the computer. Does it list port 31415? If not, type `/pi-web restart` in pi and look again. The address in `/pi-web status` alone does not prove that it works.
3. Still not there? Check that MagicDNS and HTTPS are enabled in the [Tailscale settings](https://login.tailscale.com/admin/dns).
4. On Linux, run `sudo tailscale set --operator=$USER` once, and restart pi-web.
5. Is the computer awake?

## Notifications do not arrive

- Is **Settings → Notifications** on, and did you allow notifications in the browser?
- A phone needs the HTTPS address from Tailscale. On an iPhone or iPad, pi-web also has to be on the home screen.
- While you are looking at the session that finished, there is a sound but no notification. Anywhere else in pi-web you get the notification.
- A notification without a sound? There is at most one sound every 30 seconds.
- Nothing from another machine? Update pi-web there and on this one. If the connection was lost, a notification comes up to 5 minutes late. After that it is left out.

## "pi did not take the last message"

This line above the message box shows what pi said about the problem, for example that a login is missing. Solve that, then send the message again. The line goes away with the next message. Look through it before you post it: it can contain a key.

## A model is missing

If it works in pi in the terminal but not in pi-web, its login is probably a variable in `~/.zshrc` or `~/.bashrc`. A pi-web that starts at login does not read those files. Put the variable in `~/.config/pi-web/env` too, for example:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Then type `/pi-web restart` in pi. This stops the runs that pi-web started. If you change the variable later, change it in both places.

**If an extension of pi adds the model,** it can need a program, such as `claude`. pi-web has to find that program:

- From beta.64 on, pi-web also looks in `~/.local/bin`, and on Windows in `%APPDATA%\npm`. With an older version on Windows, `claude` can be missing for this reason. Update pi-web.
- If the program is in another folder, add that folder to `PATH` in `~/.config/pi-web/env`, and type `/pi-web restart` in pi.
- Check that you are logged in to the program. Then reload the list with the button at the top of the model menu.

## I can read a session but not write in it

The folder of the session no longer exists, so pi cannot work there. Create the folder again to continue the session.

## A session is missing

- Its project may be hidden: open **Manage Projects** and look at the filter.
- It may be in the **Archive** at the bottom of the sidebar.
- If you store sessions in another place, see [Environment file](configuration.md#environment-file).

## There is no terminal button

- It may be turned off under **Settings → Terminal**.
- A session on another machine has no terminal. Open the pi-web of that machine.
- On a phone, and on a tablet in portrait, it is in the session menu (**⋯**).

## The third tab does not load

Over `http://127.0.0.1`, a browser opens only a few connections at once, and every tab keeps some. Close a tab, or use the HTTPS address from Tailscale, which does not have this limit.

## pi-web is missing or old after installing

pi says "Installed", but there is no pi-web, or still the old version after an update. npm 12 does not run a package's installer until you approve it. Start pi in a terminal and type:

```text
/pi-web install
```

If that command is unknown, your package is beta.48 or older. [Use these commands instead](install.md#with-npm-12)

## An update fails with "this pi-web runs from"

pi-web can update only the program that came with the pi package. Yours was installed in another way, for example with the script for an installation without pi. Update it the same way: [run the script again](install.md#install-without-the-pi-package).

## The installation fails with ENOTEMPTY

npm left folders behind from an earlier try. Remove them and install again:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Something else

Let [an AI look at it](llm-debug.md), ask in the [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), or [open an issue](https://github.com/ygncode/pi-web/issues) with your version (`/pi-web version`), your system and the lines from the log. Logs from beta.49 and older can contain error messages with a key in them, so look through those first.
