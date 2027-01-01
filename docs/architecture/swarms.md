# Swarms

A session and everything it starts is a swarm. Its first session is the lead; each session is a node (`internal/swarms`). Nobody has to create one: when a program that a session's pi runs asks for a new session, that session goes below the one that asked. `pi-web-ctl session new` is such a program.

## What is stored

Two tables in pi-web's SQLite: `swarms` (the limit) and `swarm_nodes` (session, parent, level). So the tree is the same after a stop, a crash or an update. **Whether a session runs is not stored:** that is asked where it is true, see [running sessions](running-sessions.md).

- A place is reserved before the session file is written and given back when that fails. Places that a pi-web left reserved when it ended are given back at the next start.
- An archived session stays in its swarm and takes up no place. A deleted one is forgotten; what it started goes to its parent.
- The level is stored, not counted, so deleting the lead gives nobody more room.

## Who asks

`callingSession` in `internal/server/swarm.go` takes the process that opened the connection, as the system reports it, and goes up to the pi above it. **Nothing in the request is believed**, so a session can add only below itself: there is no field for a parent or a swarm.

| The request comes from | The new session |
|---|---|
| A program below a pi of this pi-web | Goes below that pi's session, or is refused |
| A page of pi-web | Is in no swarm |
| Another web page | Is not created: `auth.Wrap` refuses a foreign `Origin` |
| The piremotecontrol website, a hub, a proxy | Is in no swarm |
| A pi in a terminal, or a program whose pi has ended | Is in no swarm |

Looking up the process takes about 0.1 s on a computer with 900 processes, so it is not done for pages, and not while no pi runs.

**The limits stop a session that starts too much. They are not a lock:** a program runs with the user's rights and can claim to be a page, start pi itself or detach from it.

## Limits

20 sessions in a swarm, the lead included, and 2 levels below the lead. `Reserve` checks and takes the place under one lock, so that many requests at once cannot pass it. New sessions, forks and clones go through it (`createSession`). The answer is `409` with `reason: swarm_limit` and a sentence for the agent.

## Questions

A session asks with the question tool (`pi-ask.ts`), which ends its run. The answer is an ordinary message, `"Question" = "Answer"`, so it never starts a command. `reason` and `recommended` are optional.

- `GET /api/swarm?id=` has the open question of each idle session. `sessions.OpenQuestion` reads the last 1 MB of its file, from the end up the open branch to the last message of the user. Nothing is stored; the server remembers a file's answer until the file changes.
- The texts are a model's: cut, on one line, without control and direction characters, shown as plain text.
- `SwarmQuestions.svelte` shows those of every session below the open one, above its message box. It is loaded only for a session that started others, and asks once when a run below it starts or ends. It does not ask in a loop.
- Before it sends, it looks whether the question is still open. Two devices that answer in the same moment can still both send.
- Not there yet: undo, a question that goes to the parent first, and questions of a computer that is off.

## In the sidebar

`/api/session-index` and its `session-index` events give each row `startedBy`, so the tree needs no request of its own. `SessionIndex.swarmsIn(project)` builds it. The Projects tab shows a lead where its most recent session would be. Below it are the sessions that run, are open or have a result nobody has seen; the rest is behind one row, "N done". A session in another project than its lead is in both. The Sessions tab stays a plain list by time.
