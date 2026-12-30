# Switch between terminal and browser

pi-web and pi in the terminal use the same session files. You can start in one and continue in the other.

> Looking for a shell inside pi-web? See [Use a terminal in the browser](browser-terminal.md).

## From the terminal to the browser

Type one of these in pi:

| Command | What it does |
|---|---|
| `/web` | Opens this session in the browser. Over SSH it shows the address instead |
| `/remote` | Shows a code to scan, to open this session on [your phone](phone.md) |

Or open pi-web and choose the session in the sidebar. You see new messages from the terminal as they arrive.

## From the browser to the terminal

Choose **Resume via Terminal** in the session menu (**⋯**). It copies a command such as this one, with the ID of the session:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Run it on the computer that has the session, in the project folder.

## The same session in both

You can leave a session open in both places:

- When pi-web runs it, the terminal shows the answer above its input box while it is written. Afterwards the messages are part of the terminal session too.
- When the terminal runs it, pi-web shows the progress. A message you send from the browser waits in the queue until that run has finished.
- If you send a message in the terminal while pi-web is answering, pi keeps your text in the editor and asks you to wait. This way the two do not write over each other.

`/refresh` in pi loads messages from the browser by hand, if you ever need it.

To turn off the live answer in the terminal, use **Settings → Other machine options → Show pi-web runs live in the terminal**, or start pi with `--no-pi-web-live`.

## Manage pi-web from pi

`/pi-web` shows whether pi-web is running, and its addresses. It has these subcommands:

| Command | What it does |
|---|---|
| `/pi-web status` | Shows the status and the addresses, with the token |
| `/pi-web start`, `stop`, `restart` | Starts, stops or restarts pi-web |
| `/pi-web install` | Installs the program if npm did not, or if it is older than the package. [When you need it](install.md#with-npm-12) |
| `/pi-web update` | Installs the newest version and restarts, without asking first |
| `/pi-web uninstall` | Asks first, then removes pi-web. [What it keeps](install.md#uninstall) |
| `/pi-web token` | Shows the access token |
| `/pi-web set-token TOKEN` | Changes it, after a restart |
| `/pi-web version`, `path` | Shows the version, or where the program is |
| `/pi-web remote` | The same as `/remote` |
