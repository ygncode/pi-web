# Is pi-web safe to use?

pi-web runs on your computer and by default can be opened only there. The risk is in what it controls: **whoever can open your pi-web can tell pi to run commands and read files with your rights.** Treat its address and token like an SSH key.

## Who can open it

- pi-web listens on `127.0.0.1`, which only programs on the same computer can reach.
- With Tailscale and a token, devices in your Tailscale network can open it too, over HTTPS. Without a token pi-web does not publish an address there. If Tailscale still has the address from an earlier start, pi-web refuses everyone who comes from there.
- Behind a proxy of your own, pi-web needs a token.
- On any other address it refuses to start without a token, unless you force it with `--insecure`.

The token is the only lock. There are no separate users: everyone with the token sees all sessions and can do everything. People who share a pi-web share the computer.

Without a token, every user of the same computer can open pi-web and run commands as you. The installer sets a token. If you removed it and others use the computer, set one again.

## The terminal and commands

The [terminal](browser-terminal.md) is on by default, and [`!` in the message box](chat.md#run-a-command-yourself) runs a command. Both give nobody access who did not have it: whoever can open your pi-web could already ask pi to run something. But there are differences:

- **Limits you set up inside pi do not apply to the terminal,** such as an extension that blocks some commands. For `!`, an extension has to check commands you type yourself, not only the tools of pi.
- **No session records what happens in the terminal.** The output of `!` and `!!` is saved in the session file.
- pi and the model do not see the terminal. The model gets the output of `!` with your next message, but not that of `!!`.

You can turn the terminal off under **Settings → Terminal**. Whoever can use pi-web can turn it on again.

## How to keep it safe

- Do not put pi-web on the public internet: no port forwarding, no Tailscale Funnel, no public proxy. It was not built for that.
- Do not share the code or the link that `/remote` shows. They contain the token.
- Lost a device? Change the token with `/pi-web set-token`, restart pi-web, and remove the device from Tailscale.
- Unsent text and images are stored unencrypted in the browser you typed them in, for up to 30 days. Whoever can use that browser profile can read them. Empty the message box on a computer you share.
- Whoever can use your account on the [piremotecontrol website](remote-access.md#the-piremotecontrol-website) has your rights on every computer you connected to it, and can [start an update of pi-web](remote-access.md#update-pi-web-from-the-website) there. Protect that account like an SSH key.
- Add a machine under [Several machines](machines.md) only if you own it.
- A session can start and steer others, and its messages look like yours. Say what needs your approval. [One session manages others](manage-sessions.md#a-report-is-not-your-approval)
- To limit what pi can reach, run it with a user of its own, or in a container or virtual machine. pi has [a page about that](https://pi.dev/docs/latest/security).

## What leaves your computer

pi-web has no accounts, no analytics and no server of its own, unless you connect this computer to the [piremotecontrol website](remote-access.md#the-piremotecontrol-website). These connections exist:

| To | What for |
|---|---|
| Your model provider | pi sends your messages, what it reads for them, and the output of `!` commands. If you choose a model for session titles, it gets the message it names the session after. [Explain](review-changes.md#ask-for-an-explanation) in the diff sends the change or the marked lines and the file name, only when you press it |
| npm, and GitHub for the release notes | pi-web asks for the newest version every six hours |
| GitHub | `gh` looks for the pull request of the branch you are on |
| Your browser's push service | Only with notifications turned on: a short "Response ready", the name of the machine or schedule, and which session it is. All of it is encrypted on its way to your device |
| Your other machines | Only those you added |
| The piremotecontrol website | Only if you connected this computer: everything you see and do there |

With a model that runs on your own computer, your messages do not leave it.

**The piremotecontrol website can read what passes through it:** chats, answers, files and command output. It says that it stores none of that. pi-web cannot check it, so connect a computer only if you trust the website. What it does store is on [its privacy page](https://app.piremotecontrol.com/privacy).

**Explain does not look for secrets inside a file.** It refuses files with well-known names, such as `.env` or `id_rsa`. A password or key in an ordinary file is sent with the rest.

## What pi-web does to protect you

- It checks the token in constant time. The cookie that keeps your browser signed in does not contain the token, and scripts on the page cannot read it.
- Terminal access is limited to pi-web’s own pages, plus the [piremotecontrol website](remote-access.md#open-a-terminal-through-the-website) for computers you connected to it. The website's terminal shows only shells started through the website. That does not protect your other shells from someone who can use your account: chat runs commands with your user's rights.
- [Previews](preview.md) are off by default. pi-web removes its token and its cookie from everything that goes to the app. A bad page in an app could still sign you out of pi-web in Firefox.
- It refuses what other websites send, also without a token: changes, and reading sessions, files and live updates. A link on another website can still open a page of pi-web.
- Without a token it accepts only names it knows, also with `--insecure`. Otherwise a website could point a name of its own at your computer.
- The chat shows pictures, videos, web pages and Markdown documents from anywhere on the computer when pi makes or mentions them, because pi can read them anyway. Files with keys and sign-in data are not shown. Pictures from the web do not load by themselves.
- HTML files from a session are previewed as separate pages. They cannot read pi-web or your token. Their scripts run, can load things from the web, and can read files in the folder of the page and below it, except hidden files and files with sign-in data. In your home folder they get no data files at all. Such a page could send what it reads to the web. Preview only pages you trust.
- Looking at a project does not start programs that its git settings name. pi itself and the terminal use git as usual.
- The Files tab and the diff do not show the files in which pi and pi-web keep their own sign-in data, such as `auth.json` and the access token. This is no lock: whoever can use your pi-web can still read them through pi, a command or the terminal.
- Its log leaves out what pi and extensions say about an error, because that can contain a key. The browser shows it to you. Logs from beta.49 and older can still have such messages.
- Another machine can send it data, but no pages or scripts.

**One thing to know:** browsers send that cookie to every program on the same hostname, whatever its port. A bad program there can use it to get into pi-web. So open only programs you trust under pi-web's hostname. Previews are protected from this.

## Report a problem

Please do not post security problems in public. Use [GitHub's private report](https://github.com/ygncode/pi-web/security/advisories/new).

The code is open under the MIT license, so you can check all of this [yourself](https://github.com/ygncode/pi-web).
