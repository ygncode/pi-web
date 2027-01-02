# Use a terminal in the browser

pi-web has a real terminal, below the chat. Use it to look at something yourself, start a dev server or type a password, without leaving the page.

> **Everyone who can use your pi-web can use the terminal,** with your rights on that computer. Limits you set up inside pi do not apply to it. [More about that](security.md#the-terminal-and-commands)

## Open it

- **On a computer or a tablet in landscape:** click the **>_** button at the top, or press `` Ctrl+` ``, also on a Mac.
- **On a phone or a tablet in portrait:** choose **Terminal** in the session menu (**⋯**). It fills the screen.

The first shell starts when you open the terminal, in the folder of the session. It is the shell you normally use, or PowerShell on Windows.

| To | Do this |
|---|---|
| Open another shell | Click **+**. Up to 8 can run at once |
| Make the panel higher | Drag its upper edge, or click **Full size** |
| Hide the panel | Click the arrow at the right, on a phone the **✕**. The shells keep running |
| End a shell | Click the trash can, or type `exit`. On a phone, **End terminal** is in the **⋯** menu |

Copy and paste work as in other terminals. On Linux and Windows, `Ctrl+C` copies if text is selected, and stops the program if not.

On a touch screen there are extra keys for Esc, Tab, Ctrl, Alt and the arrows, and buttons to copy and paste. The copy button shows the output as text, so that you can select a part of it.

## Show something to pi

pi does not see the terminal. To show it something, select the text and choose **Add to chat**. It is then in the message box as a quote, and you can write your question below it.

To run a single command and have the output in the chat, type [`!` and the command](chat.md#run-a-command-yourself) in the message box instead.

## How long a shell runs

A shell keeps running when you hide the panel, close the page or lose the connection. Come back later, also from another device, and it is still there with its latest output. All sessions in the same folder share their shells.

A shell ends when

- you end it, or type `exit`
- you turn the terminal off
- pi-web stops, restarts or updates, unless it is kept as described below

### On Linux, shells go on while pi-web restarts

From beta.63 on, your shells and the programs in them keep running while pi-web restarts, updates or crashes. The page connects to them again. This needs a pi-web that runs as a systemd service, as the installer sets it up.

- A shell that you opened with an older version still ends with the update to beta.63.
- `/pi-web stop` and uninstalling end all shells. They also end if pi-web stays away for 10 minutes, and when the computer restarts.
- In beta.63, the [update window](install.md#update) also counts shells that go on. From beta.64 on, it counts only those that will end.

**On a Mac,** shells go on too from beta.65 on, but not in every folder, such as Desktop or Documents. [What to know](install.md#on-a-mac-they-go-on-too)

On Windows and with a pi-web you started by hand, all shells end with pi-web.

## Turn it off

The terminal is on by default. No shell starts until somebody opens one. To turn it off, open **Settings → Terminal**. That also ends every open shell.

This is no lock: whoever can use your pi-web can turn it on again.

## Good to know

- In pi-web, the terminal runs only on the computer whose pi-web you opened. A session on [another machine](machines.md) has no terminal button there. The [piremotecontrol website](remote-access.md#open-a-terminal-through-the-website) has its own terminals for connected computers.
- What you do in the terminal is not saved in a session.
- pi in this terminal works as in any other. [Switch between terminal and browser](terminal.md)
