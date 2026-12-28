# Let one session manage the others

A pi session can start other sessions, give them work, read what they did and send them messages. So you can talk to one session, and it looks after the rest.

[![One session starts two others in their own folders. Both report back, and the first session checks their work](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Every session it starts is a normal one. You can open it in the sidebar, follow the work and write to it yourself.

## Ask for it

Say what you want done, and what you want back:

> Two jobs for the next release: fix the grey map tiles, and write a help page about offline maps. Start a session for each, in its own git worktree. Check their work and report to me. Do not merge anything.

More examples:

- "Start a session in ~/code/recipe-box that updates the packages. Tell me when its tests pass."
- "What is running right now, and is anything stuck?"
- "Ask the session about the map tiles why it changed the cache."
- "Let another session review this change. It should not edit anything."
- "Archive the sessions whose work is merged. Show me the list first."

This works in every session, through the skill that comes with the [pi package](install.md). If pi does not think of it, start your message with `/skill:pi-web`.

## Give good orders

A new session knows nothing about your conversation. A good order contains:

- **The task,** and why it matters
- **The place:** the folder, the branch, the files that count
- **The limits:** what it must not touch, and what needs your approval
- **The end:** which tests have to pass
- **The report:** what to send, and to which session

You do not have to write this yourself. Ask the managing session to include it.

## How reports come back

There are two ways:

- **The session reports by itself.** The managing session gives it its own ID, and the other one sends a message there when it is done. The managing session can finish its turn meanwhile. The report starts a new one. This is the better way for long work.
- **The managing session waits.** It sends a message and stays busy until the answer is there. This is good for a short question.

A message to a session that is already working arrives in one of two ways:

| Sent | What a busy session does with it |
|---|---|
| Normally | Gets it during the current run, after the commands it is running now. It can change what the session does next |
| With `--queue` | Gets it when the current run has ended |

Reports should use `--queue`, so that they do not interrupt. If the session runs in a terminal, or is compacting its context, both kinds wait. An idle session starts working on either at once.

## On your other machines

With [several machines](machines.md), a session can start and manage sessions on all of them:

> Start a session on homelab that checks why the backup was slow.

Access goes one way: a session on the other machine cannot send its report back. The managing session has to look there itself, or wait for the answer.

## Before you start ten of them

- **Cost:** every session uses your model and its limits, and every report starts another turn in the managing session. Use it for jobs that are worth it.
- **Load:** every working session is a process of its own, with its own tests and builds. pi-web sets no limit. Two or three at a time are plenty for most laptops.
- **Files:** two sessions that change code in the same folder overwrite each other's work. Ask for a git worktree and a branch for each. Sessions that only read can share a folder.
- **Endless talk:** two sessions that answer each other can go on for a long time. Ask for one report at the end, not for a conversation.

## A report is not your approval

A message from another session looks exactly like one that you typed. pi-web does not mark who sent it. So:

- Say in your order what needs a yes from you: merging, publishing, deleting, spending money.
- Ask sessions to begin a report with their name, as in *Report from Map tiles*.
- Let the managing session check the result. "All tests pass" in a report is only a claim.

This is an agreement, not a lock. Each session has the same rights on your computer as you do. [Security](security.md)

## The commands behind it

pi uses [`pi-web-ctl`](pi-web-ctl.md) for all of this. You can run the same commands in a terminal or a script.

Start a session. It answers with the ID of the new one:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` and `--thinking` choose the model. `--like current` takes those of the session that runs the command.

Send a message, wait for an answer, or leave a report:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Without `--wait`, the command ends as soon as pi-web has the message. That does not mean that the work is done.
- `--wait` gives up after 10 minutes. The session keeps working. `--timeout` sets another number of seconds.

See what the others do, and clean up:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` names the running sessions of each project under `runningSessionIds`. A running session cannot be archived. Deleting needs `--yes`, and pi asks you first.

### Names and IDs

- `current` is the session that runs the command. pi tells its commands which one that is, in the variable `PI_SESSION_FILE`. In a plain terminal there is no current session.
- For another session, `current` would mean that other one. So an order needs the ID of the managing session: `basename "$PI_SESSION_FILE"` prints it.
- A name or part of it works too, as long as only one session matches. The full ID, which ends in `.jsonl`, always works. For a session in a project that you have hidden from the sidebar, it is the only way.

### On another machine

Add `--machine`, and give the whole path of the folder there:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
