# Open pi-web from another device

pi-web listens only on your own computer. To open it from somewhere else, use one of these:

| Way | Good for | HTTPS | Notifications on a phone |
|---|---|---|---|
| [Tailscale](#tailscale) (recommended) | Your own devices, anywhere | Yes | Yes |
| [Your home or office network](#your-local-network) | A quick look from the next room | No | No |
| [SSH tunnel](#ssh-tunnel) | A server you already reach over SSH | No | No |
| [The piremotecontrol website](#the-piremotecontrol-website) | Your own devices, without Tailscale | Yes | Yes. On an iPhone or iPad, [add the website to the home screen](phone.md#get-a-message-when-pi-is-done) first |

> Whoever can open pi-web can make pi run commands on that computer. Keep the token secret, and do not put pi-web on the public internet. [More about security](security.md)

## Tailscale

[Tailscale](https://tailscale.com) connects your devices in a private network. pi-web uses **Tailscale Serve** to get an HTTPS address there, which only devices in your network can open.

1. Install Tailscale on both devices and sign in.
2. In the [DNS settings of the admin console](https://login.tailscale.com/admin/dns), enable MagicDNS and HTTPS Certificates.
3. In pi, type `/pi-web restart`.
4. Type `/remote` for a code to scan, or `/pi-web status` for the address.
5. If the address does not open, run `tailscale serve status` in a terminal. It has to list port 31415. If it does not, one of the steps above is missing.

The address looks like `https://your-computer.your-network.ts.net:31415`. pi-web sets it up at every start, as long as Tailscale is running and a token is set. The installer creates a token for you.

**On macOS**, open the Tailscale app, approve what it asks for and sign in before you restart pi-web.

**On Linux**, `tailscale serve` can need permission. Give it to your user once:

```bash
sudo tailscale set --operator=$USER
```

**The address stays in Tailscale when pi-web stops.** To remove it, run `tailscale serve --https=31415 off`. pi-web adds it again at the next start with a token.

**The port is taken?** If Tailscale already serves something else on port 31415, pi-web leaves it alone and says so in its log. [Change the port of pi-web](configuration.md#change-the-port).

## Your local network

Start pi-web on the address your computer has in the network, with a token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Then open `http://192.168.1.50:31415` on the other device and enter the token.

- Without a token, pi-web refuses to start on such an address. `--insecure` turns that check off. Anyone in the network can then run commands on your computer, so use it only for tests. Open pi-web by the IP address, the computer's own name or its Tailscale name then. Without a token it refuses other names, such as `mini.lan`.
- The connection is not encrypted. Do this only in a network you trust.
- Stop the pi-web that runs in the background first, with `/pi-web stop`.

## SSH tunnel

If you can reach a computer over SSH, you need nothing else:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

While that connection is open, `http://127.0.0.1:31415` on your computer shows the pi-web of the server. If you run pi-web on both, use another first port, such as `-L 31500:127.0.0.1:31415`.

## The piremotecontrol website

You can use this computer from [app.piremotecontrol.com](https://app.piremotecontrol.com), without Tailscale and without an open port. pi-web opens the connection to the website itself. Without the steps below it never connects there.

**You need an account on the website. At the moment you get one only by invitation.**

> **Whoever can use your account there can use chat, shell commands, schedules and files on this computer, with your rights.** It is not a sandbox. They can also [start an update of pi-web](#update-pi-web-from-the-website) here.
>
> **The website can read what passes through it:** chats, answers, files and command output. It says that it stores none of that, but pi-web cannot check it. Connect a computer only if you trust the website. [What it stores](https://app.piremotecontrol.com/privacy)

1. On the website, open **Settings → Machines** and add a machine.
2. Run the command it shows in a terminal on this computer.

The website can also [change files](#change-files-through-the-website), [open a terminal](#open-a-terminal-through-the-website) and [update pi-web](#update-pi-web-from-the-website) on this computer. It has no previews.

These commands show which website may use this computer, and end the connection:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

If your pi-web is in `/usr/local/bin`, where the [install script](install.md#install-without-the-pi-package) put it before January 2027, write `pi-web` instead of `~/.pi/agent/bin/pi-web`.

`disconnect` names the key it removed. If it finds no key, or keys of several pi-webs, it removes nothing and says so. Then add `--agent-dir` and the agent folder of the pi-web you mean, for example `--agent-dir ~/.pi/agent`.

After you disconnect, remove the machine on the website too. Terminals opened through the website end, but answers, chat commands and schedules keep running. Stop those in pi-web.

On Windows, nobody has tried this yet.

### Change files through the website

In the **Files** tab of a session you can edit and save text files, create files and folders, rename them, and delete one file or one empty folder. **This happens on your computer. Deleting asks first and is permanent.** The website tells you so once in each browser before it offers any of this.

This needs beta.59 or newer on that computer. With an older pi-web the website shows the files, but no **Edit** or **Manage**, and does not say why.

**To turn it off for a computer,** open pi-web on that computer itself, not the website. Turn off **Allow editing in Files** in **Settings → Other machine options**. That also turns off changes in the Files tab there. The website shows whether it is on, but cannot change it.

> **This switch only prevents accidents.** Whoever can use your account can still have pi change files through chat.

- Files that usually hold keys, such as `.env`, the `.git` folder, and the sign-in files of pi and pi-web cannot be opened or changed in Files.
- If the file changed on the computer meanwhile, you are asked before your text replaces it.
- If the connection breaks while you save, the page says that the save could not be confirmed. Your text stays as a draft in that browser tab. If no answer comes after you create, rename or delete something, the page loads the folder again once. If that fails too, refresh the list when the connection is back.

### Open a terminal through the website

**The terminal is on by default for every connected computer, even one you connected before this update.** It opens a shell in the session folder with your user’s rights. Pi does not log it or apply its limits. Everything you type there, including passwords, passes through the website.

The website warns you the first time a terminal becomes available for a computer in that browser. Its command shows the usual pi package location on macOS and Linux, `~/.pi/agent/bin/pi-web`, not the path on your computer.

After updating, run `pi-web remote terminal off` on the connected computer, using the full path to the updated program. An older copy may come first on your path. When pi-web connects with the terminal on, its log on that computer prints the exact command. `remote connect` also prints it before connecting. This command is not available in beta.52 or beta.53.

Open website terminals end within a few seconds, even if pi-web cannot reach the website. The choice stays off after an update or if you reconnect using the same agent folder. It does not turn off terminals in your own pi-web. Turning off **Settings → Terminal** in that pi-web also turns off website terminals while the setting is off.

Turning off website terminals does not stop someone with access to your account from running commands through chat. Computers you haven’t connected are unaffected.

### Update pi-web from the website

**Settings → Machines** on the website shows when a connected computer can get a newer pi-web, and has a button to update it.

**Whoever is signed in to your account can start an update of every connected computer,** also of one you connected earlier. There is no setting that turns this off. If you do not want it, [disconnect the computer](#disconnect-a-computer).

**An update restarts pi-web.** That can stop answers that are running and end every open terminal, also those you opened in your own pi-web. Programs that pi started in the background, such as a dev server or a long build, can end too. The page warns you about that. If the computer has beta.60 or newer, **Update when they are finished** also waits for background jobs that are to wake pi when they finish. pi-web knows only those that an extension of pi reports, and only while pi is open for them, at most two hours after its last answer. It does not wait for other programs. [On Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), and [on a Mac](install.md#on-a-mac-they-go-on-too) from beta.65 on, sessions and terminals can go on during an update.

The website can only ask for an update. It cannot choose a version or a source. Your computer gets our newest published release itself, and checks that pi-web's own release process built it. If that check fails or cannot be made, nothing is installed. This does not limit somebody who has your account: they can run commands there through chat anyway.

This works from beta.58 on. Update an older pi-web on the computer itself first: [the usual way](install.md#update), or [with this command](#the-first-update-by-hand) if you set it up with the website's own.

1. On the website, open **Settings → Machines**. The first time in each browser, read the notice and confirm it. Before that there is no button.
2. Choose **Update** beside a computer, or **Update all**.
3. If answers are running or terminals are open there, the page names them. Choose what happens to them:
   - **Update when they are finished** is chosen at first. It waits until nothing runs, for up to 24 hours. **Do not update** ends the wait. So does a restart of pi-web, or an update you start on the computer itself.
   - **Stop them and update now** ends them.

Only what pi-web runs counts. A pi in a terminal of its own goes on, and the update does not wait for it.

**Update all** is there when more than one computer has an update. It updates one after the other. If one fails, or you close the page, the rest are not updated.

**If the new version does not start,** the computer goes back to the old one by itself after about two minutes, and the page says so. The website cannot start that version there again. Wait for the next release, or update on the computer itself.

- A version that starts and stops later is not taken back.
- If the computer goes off right after the restart and the new version does not start, nothing takes it back. [Install pi-web again](install.md) there.
- If going back fails, pi-web stays off, and the website shows the computer only as offline.
- Nobody has tried an update with this button on a Mac yet.

**Update automatically,** in the options of each computer in **Settings → Machines** (the arrow at the right), lets that computer update itself at night. On a computer with beta.64 or newer, it is on unless you switch it off. A notice says so, on the website or in pi-web on that computer, at least 24 hours before the first update. With beta.63, it is off until you switch it on. [When it updates, and what it says afterwards](install.md#update-automatically) is the same as in pi-web itself. We cannot switch it for you, and your account's record shows each change asked for here. If you disconnect a computer, the switch stays as it is: turn it off first, or in pi-web on that computer. An older pi-web has no such switch.

**The website cannot update these:**

| pi-web | What to do |
|---|---|
| On Windows, or with an `npmCommand` of your own in pi's settings | Run `/pi-web update` in pi there |
| Installed with the [script, without the pi package](install.md#install-without-the-pi-package) | Run the script again there. `/pi-web update` does not change this program |
| In another agent folder (`PI_CODING_AGENT_DIR`) | Update it [with the command for that](#the-first-update-by-hand) |
| npm was told not to run pi-web's installer (`allowScripts`) | Run `/pi-web update` in pi there, then `/pi-web install` |
| Not run by a service, for example started by hand | Update it on the computer itself |
| Kept at one version in pi's settings | Run `/pi-web update` in pi there once. After that it works from the website |

The website can try at most three times an hour on each computer. Tries that fail count too.

#### The first update by hand

How you update depends on how pi-web was installed on that computer:

- **With the [install script](install.md#install-without-the-pi-package), without the pi package:** run the script again, in the computer's own terminal or over ssh. The rest of this part is not for you.
- **With the pi package:** update it [the usual way](install.md#update).
- **With the website's setup command:** read on.

Earlier versions of the setup command installed only the program, without the pi package, so pi there may not know `/pi-web update`. Today's command adds the package. Wait until no answer is running and no terminal is open: this update stops them without asking. Then run this on the computer:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Use the computer's own terminal or ssh,** not a terminal or session of pi-web. There the update would stop itself halfway. If that happened, run the command again in a normal terminal.
- **If the second line still shows the old version,** npm 12 did not run the installer. Start pi in a terminal and type `/pi-web install`.
- **From beta.55 on,** you can use the update button in that computer's own pi-web instead. With an older version, pi-web can stay off after that button. On Linux, `systemctl --user start pi-remote-control.service` starts it again.
- **If you ran the setup command with `PI_CODING_AGENT_DIR`,** the program is in the `bin` folder of that folder. Use these commands instead, with the path of that folder, or you get a second pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

If that still shows the old version, start pi in the same terminal and type `/pi-web install`. Without `PI_WEB_INSTALL_DIR` it finds nothing to install.

Nobody has tried this first update on a Mac yet.

### Disconnect a computer

Remove the machine in **Settings → Machines** on the website. Or run this on the computer, and remove it on the website afterwards:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

If your pi-web is in `/usr/local/bin`, write `pi-web` instead of `~/.pi/agent/bin/pi-web`.

Disconnecting also drops an update that still waits, within seconds. If you remove the machine on the website while it is offline, that happens only when it connects again. An update that has begun goes on. [More about this command](#the-piremotecontrol-website)

## The access token

The token is in `~/.config/pi-web/env` as `PI_WEB_TOKEN`.

| In pi | What it does |
|---|---|
| `/pi-web token` | Shows the token |
| `/pi-web set-token NEW` | Changes it. Run `/pi-web restart` afterwards |

A browser asks for the token once and remembers it for 30 days. After you change it, every device has to enter the new one. That is also how you lock out a lost phone.

**Without a token, pi-web answers only on its own computer,** unless you use `--insecure`. It refuses everything that comes through Tailscale or a proxy, such as nginx or Caddy.

**A proxy of your own** has to pass on the address it was called by: the `Host` header, with the port. Otherwise pi-web may open, but it refuses the token you enter, messages, `!` commands, new sessions and changed settings. The model list and git can fail too.

Scripts can send the token as a header, `Authorization: Bearer TOKEN` or `X-Pi-Token: TOKEN`. For most scripts, [pi-web-ctl](pi-web-ctl.md) is easier.
