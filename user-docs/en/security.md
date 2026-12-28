# Is pi-web safe to use?

pi-web runs on your computer and by default can be opened only there. The risk is in what it controls: **whoever can open your pi-web can tell pi to run commands and read files with your rights.** Treat its address and token like an SSH key.

## Who can open it

- pi-web listens on `127.0.0.1`, which only programs on the same computer can reach.
- With Tailscale and a token, devices in your Tailscale network can open it too, over HTTPS. Without a token pi-web does not publish an address there.
- On any other address it refuses to start without a token, unless you force it with `--insecure`.

The token is the only lock. There are no separate users: everyone with the token sees all sessions and can do everything. People who share a pi-web share the computer.

## How to keep it safe

- Do not put pi-web on the public internet: no port forwarding, no Tailscale Funnel, no public proxy. It was not built for that.
- Do not share the code or the link that `/remote` shows. They contain the token.
- Lost a device? Change the token with `/pi-web set-token`, restart pi-web, and remove the device from Tailscale.
- Add a machine under [Several machines](machines.md) only if you own it.
- A session can start and steer others, and its messages look like yours. Say what needs your approval. [One session manages others](manage-sessions.md#a-report-is-not-your-approval)
- To limit what pi can reach, run it with a user of its own, or in a container or virtual machine. pi has [a page about that](https://pi.dev/docs/latest/security).

## What leaves your computer

pi-web has no accounts, no analytics and no server of its own. These connections exist:

| To | What for |
|---|---|
| Your model provider | pi sends your messages and what it reads for them. If you choose a model for session titles, it gets the text it names a session after |
| npm, and GitHub for the release notes | pi-web asks for the newest version every six hours |
| GitHub | `gh` looks for the pull request of the branch you are on |
| Your browser's push service | Only with notifications turned on: a short "Response ready", encrypted, on its way to your device |
| Your other machines | Only those you added |

With a model that runs on your own computer, your messages do not leave it.

## What pi-web does to protect you

- It checks the token in constant time and keeps it in a cookie that scripts on the page cannot read.
- It rejects changes that come from other websites, also without a token.
- HTML files from a session are previewed in a sandbox. They cannot read pi-web or your token, and cannot load anything from the network. In Firefox, Safari and older versions of Chrome and Edge, a script in such a file can still send out what is in the file itself. Preview only files you trust.
- Another machine can send it data, but no pages or scripts.

## Report a problem

Please do not post security problems in public. Use [GitHub's private report](https://github.com/ygncode/pi-web/security/advisories/new).

The code is open under the MIT license, so you can check all of this [yourself](https://github.com/ygncode/pi-web).
