# Let one session manage the others

A pi session can start other sessions, give them work, read what they did and send them messages. So you can talk to one session, and it looks after the rest.

[![One session starts two others in their own folders. Both report back, and the first session checks their work](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Every session it starts is a normal one. You can open it in the sidebar, follow the work and write to it yourself.

**From beta.64 on, these sessions belong together.** In the **Projects** tab, the sessions that one has started are below it. Those with nothing to do are behind one line, such as **3 idle**. pi-web calls such a group a swarm, and the session at the top its lead.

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
- **The report:** what its last answer has to say. From beta.64 on, pi-web sends that answer to the managing session by itself, so do not ask for a message too

You do not have to write this yourself. Ask the managing session to include it.

## Answer their questions

From beta.64 on, when one of these sessions asks you something, the question is a card above the message box of the session that started it, and of the lead. Choose an answer or write your own. You do not have to open the other session. **pi recommends** marks the option pi would take.

## How reports come back

- **By itself, from beta.64 on.** When a session ends its run, its last answer goes to the session that started it, also when the run failed. The managing session can finish its turn meanwhile; the report starts a new one.
- **The managing session waits.** It sends a message and stays busy until the answer is there. This is good for a short question.
- **The session sends a message.** This is the way with an older pi-web, for a session that runs in a terminal, and between sessions that did not start each other. It needs the ID of the other session.

Some runs are not reported: one that ends with a question, because you are asked instead, one that you started in that session yourself, and one whose answer the managing session has waited for.

Every report makes the managing session run once, which costs tokens. To turn reports off for one swarm, open the menu beside its lead in the sidebar and choose **Reports to the lead…**.

**After 30 runs started by reports, they wait for you.** The chat of the lead then says so. Press **Go on**, or write a message in any session of the swarm.

**Messages that a session sends itself** arrive at a busy session in one of two ways. Automatic reports always wait for the end of its run.

| Sent | What a busy session does with it |
|---|---|
| Normally | Gets it during the current run, after the commands it is running now. It can change what the session does next |
| With `--queue` | Gets it when the current run has ended |

A report sent this way should use `--queue`, so that it does not interrupt. If the busy session runs in a terminal, or is compacting its context, both kinds wait. An idle session starts working on either at once.

## What you are told

Sessions of a swarm are quiet: no sound and no notification each time one of them finishes. pi-web tells you when

- one of them asks you something
- reports wait for you, after 30 runs
- the whole swarm is done
- it stopped because of an error

A session that you wrote to yourself tells you as usual. On the [piremotecontrol website](remote-access.md#the-piremotecontrol-website), these notifications all say **Response ready** for now.

## On your other machines

With [several machines](machines.md), a session can start and manage sessions on all of them:

> Start a session on homelab that checks why the backup was slow.

Access goes one way: a session on the other machine cannot send its report back, and it does not belong to the swarm. The managing session has to look there itself, or wait for the answer.

## Before you start ten of them

- **Cost:** every session uses your model and its limits, and every report starts another turn in the managing session. Use it for jobs that are worth it.
- **Load:** every working session is a process of its own, with its own tests and builds. Two or three at a time are plenty for most laptops.
- **Limits:** from beta.64 on, a swarm has at most 20 sessions, the lead included, and two levels below the lead. Archived sessions do not count. This keeps a session from starting too many by mistake. It is no lock.
- **Files:** two sessions that change code in the same folder overwrite each other's work. Ask for a git worktree and a branch for each. Sessions that only read can share a folder.
- **Endless talk:** two sessions that send each other messages can go on for a long time. The limit of 30 runs is only for reports that come by themselves.

## A report is not your approval

A message that a session sends to another one starts with a line that names the sender, and the chat shows **Sent by the session** with its name. A message without it is no proof that you wrote it: a program can leave the line out. So:

- Say in your order what needs a yes from you: merging, publishing, deleting, spending money.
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

Send a message, or wait for an answer. The last command leaves a message for when the run has ended:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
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

`pi-web-ctl swarm status` shows the sessions of a swarm and how many it may have. `pi-web-ctl swarm reports off` turns its reports off.

`project list` names the running sessions of each project under `runningSessionIds`. A running session cannot be archived. Deleting needs `--yes`, and pi asks you first.

### Names and IDs

- `current` is the session that runs the command. pi tells its commands which one that is, in the variable `PI_SESSION_FILE`. In a plain terminal there is no current session.
- For another session, `current` would mean that other one. If a session has to send its report itself, as with an older pi-web, its order needs the ID of the managing session: `basename "$PI_SESSION_FILE"` prints it.
- A name or part of it works too, as long as only one session matches. The full ID, which ends in `.jsonl`, always works. For a session in a project that you have hidden from the sidebar, it is the only way.

### On another machine

Add `--machine`, and give the whole path of the folder there:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
