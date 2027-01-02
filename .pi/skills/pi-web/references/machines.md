# Machines: list, usage, add, remove

Using a command on another machine is in [SKILL.md](../SKILL.md#machines).

## Which machines, and how busy

- On a computer connected to the piremotecontrol website, `machine list` also prints `website`: the `machines` of the user's account there, each with `name`, `state` (`ready`, `pi_not_ready`, `offline`, `unknown`) and `this`. Answer "which machines do I have?" with both lists; a computer can be in both. `--machine` works with the names in the first list, and with a name in `website` only once the user allowed it, see [website.md](website.md). If `website.error` is set, tell the user what it says.
- For "how busy are my machines?" use `machine usage all`. Memory and disk are in GiB; the disk is the one that holds pi's folder and sessions. A value that is missing could not be read: say so, never report it as 0. `errors` names the machines that did not answer, and `note` one whose pi-web is too old to tell everything: tell the user about both.
- `machine list --machine NAME` shows which machines that one uses. They cannot be reached or changed from here.

## Add, rename, remove

```bash
pi-web-ctl machine test NAME
pi-web-ctl machine add --url https://pirc.tailnet.ts.net [--name NAME] --token-file FILE   # `-` reads stdin
pi-web-ctl machine rename NAME NEWNAME
pi-web-ctl machine remove NAME --yes           # its sessions stay on it
```

A machine can run pi-web **headless** (`pi-web --headless`, or `PI_WEB_HEADLESS=1` in `~/.config/pi-web/env` and a restart): it has no web pages and is used only from another pi-web. `pi-web-ctl` works on it, but `url` is null there, it has no themes, and it cannot use other machines itself.

Add or remove a machine only when the user asked for it: adding one lets this pi-web run commands there. The token is that machine's `PI_WEB_TOKEN`. Have the user put it in a file; never ask for it in the chat, read it or print it. `machine add` saves the machine even when the check fails, so report the `status` it prints.
