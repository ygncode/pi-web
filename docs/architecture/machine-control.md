# One computer uses another

pi on one computer of a piremotecontrol account can use every other one through the website: read
sessions, start work, run commands, change files and settings. **On by default, without a question and
without a notice: decided by the maintainer on 2 January 2027.** Nothing of it works before the
website offers it.

Whoever can use one computer of the account therefore reaches all that are not switched off, with the rights of
their users. It is not a sandbox. What limits it: the switches, the limits of the website, the log, and removing a computer.

## Off

| Where | |
|---|---|
| On the computer | `pi-web remote control off` writes `remote-control-off` beside `remote.json`. It holds after an update and after connecting again. A file that cannot be looked at counts as off. The website cannot turn it on |
| On the website | One switch for each computer, Settings → Machines (`ServiceMachines.svelte`): `controlAllowed` in `GET /api/machines`, `POST /api/machines/control {id, allowed}`. The website refuses then, and tells this computer (`control-callers`) |

Either is enough. Off ends what is open, also answers and uploads: within 2 seconds here, at once on the website. It is
looked at when a request arrives and again right before it runs.

**What a computer set up here ends with its access** (`control_left.go`): when it is off here, when the computer is not in the website's list
any more, or when this one is connected anew. Otherwise it could switch itself on again.

| Left here | |
|---|---|
| Messages in the queue | Deleted, by their source `other-computer ID` |
| Schedules it made or changed | Switched off. Who saves one on a page makes it the user's own |
| Sessions it began, wrote to or ran a command in | The run is stopped and its pi ended. Only a message of the user starts it again, which makes it his |

`control_left` has the marks. A session gets its mark in the same step in which pi gets the work (`startFrom`), because the user can take the session over between two messages. What
cannot be marked is not sent. In the queue a message that may not go holds up none after it. A session with one passes it on to the sessions, schedules and messages that it makes through `pi-web-ctl`.
It is looked at every half second. After a start of pi-web, work of other computers waits until the website's list is there: a computer can have been
removed meanwhile. A schedule that was due runs once then. For 10 seconds nothing of that computer starts, also if it was switched on again meanwhile.
**Not ended:** what a command started outside pi-web, such as a process of its own or a cron job, and changed files.

## What another computer reaches

**The two lists in `internal/machines/proxy.go` are the border**, `forwardedPaths` and `hubOnlyPaths`, each with its methods, as for
[a hub](machines.md#backend), without `/events` (`OtherComputerMaySend`). Not what the skill does: `pi-web-ctl api` calls any address in them.
A third list, `leadOnlyPaths`, is for the pi-web of a swarm's lead itself: `/api/pause-session` and `/api/swarm-start`. The hub's proxy does not pass
them on, and `/api/ui/control` refuses them, or a program of a session could resume what the user paused.
The switch itself, `remote connect`, keys, tokens, this computer's machines, terminals and updates are in neither.

The requests run through the ordinary handlers with a mark of their own, `auth.WithOtherComputer`: **neither the user nor
the website.** A request never has that mark and the one of the website.

| Check | For another computer |
|---|---|
| `isByUser`, `isPerson` | No. Whether its user or pi sent something is not known |
| `messageSource` | `other-computer` and its id, so a change of theme or language from that run goes to no page (`errUIUnknown`) |
| `fromLocalCLI` | No |
| `/api/settings` | Refuses the settings of the terminal and of changing files |
| `/api/auto-update` | `on` works and is noted as `hub`. `read` and `told` are refused |
| `/api/restart` | 409 unless a service is known to start pi-web again |
| `/api/pause-session` | Only for a session of a swarm that is led from that computer (`isLedFrom`). A resume also needs its word that its user pressed it, `byUser`. That computer takes it from `fromBrowser` at the moment of the press and keeps it with the order, because an order can be sent much later |

**A new check of `FromRemoteLine` or `HubHeader` has to decide for this mark too.**

## On the line

| Frame | From | |
|---|---|---|
| `hello` with `control: 2` and `controlOn` | Computer | The form it knows, and the switch here |
| `state` with `controlOn` | Computer | After a change |
| `{t:"control", id, from, fromName, byUser, method, path, headers, body}` | Website | A request of the computer `from`. `byUser` is that computer's word, counts only for `/api/pause-session`, and is in the log as `resumed`. Missing means no. Answered with `res`, `end` or `fail` like a `req`, with the same flow control |
| `{t:"control-news", to, number, session, state}` | Computer | A run ended in a session that the computer `to` wrote to (`finished`), or `look` without a session: it may have missed something |
| `{t:"control-news", from, number, session, state}` | Website | The same for that computer. `from` is the id of the one where it happened |

| `{t:"control-callers", ids}` | Website | Who may use this computer, after `ready` and after each change |
| `{t:"renew-key", due}`, `{t:"new-key", hash, due}`, `{t:"key-renewed", hash}` | Website, computer, website | See [Keys](#keys-after-a-removal) |

`state` always has all its fields, because the website takes one that is missing for false. `fail` has `control_off`,
`machine_path_forbidden` or `control_busy` (8 open from one computer, 32 from all).

**It is a frame of its own, never a `req` with one more field.** A pi-web that does not know it drops it. It would have run such a
`req` as if the user had sent it from his browser. `control: 1` was a form that asked the user for each piece of work; the website
refuses it, and its tables are dropped at the start.

## Keys after a removal

A computer that used this one could have read its `remote.json`. When it is removed, the website asks the others for a new key
(`internal/remote/key.go`). This computer makes it, writes it to the file as `nextKey` and only then sends its hash. Until the website's word the old one stays. Asked again
with the same `due`, also on a later line, it sends the same one, because the website may still take it. It becomes `key` once the website says
so, or once it opened a line after the old one got a 401. `enrollment` keeps the name of the connection, so terminals, swarms and the log
go on. **Not renewed:** a token for pi-web that the user set himself. A computer that is off gets its new key when it connects.

## Using another one

`pi-web-ctl --machine NAME` looks among the added machines first, and only then asks for the computers of the website. From then on
it is a machine like any other: every command works. `url` is null.

**`server update` and `server check-update`** use the update button of the website, `/api/self-update` (`machines.SelfUpdatePath`), not
`/api/machines/update` or `/api/update`. That computer finds, checks and installs the newest release itself as a watched update,
with the same refusals (`websiteUpdateRefused`), the same 3 starts an hour and the same record (`run.Website`), so the page of the website
shows it too. Only `GET` and `POST {when: "now", stopSessions, endTerminals}`: no wait (`idle`) and no `DELETE`, which a computer that
asked would have to end. What runs there has to be agreed to as for a restart; terminals are named by their hash. The log has it as
`updated`. Only another computer may send it, never a hub (`otherComputerOnlyPaths`). An older pi-web there answers
`machine_path_forbidden`: it is updated on the website.

It asks the pi-web here (`/api/ui/control`, only with the private CLI key: no page, hub, website or other computer can use this
one as a step to a third), and that one the website, by HTTPS with this computer's key. Both take a line of JSON and then the body as it is:

| | |
|---|---|
| `GET /line/control` | `{available, computers, off}`, each `[{id, name}]`. Wakes no machine |
| `POST /line/control` | `{to, method, path, headers}`, a newline, the body. `to` is an id: a name can change |

What the other pi-web answered has the header `X-Pi-Control-Answer: 1`, and only that: nothing in between can pass for it.
The website's own refusals have a `code`; the texts for them are `controlProblems` in `control_ask.go`.

- **Nothing is sent twice.** When the answer to a change gets lost (`machine_unconfirmed`), `pi-web-ctl` says that it is not known whether it was done.
- **`--wait` asks nobody in a loop.** It waits here (`/api/ui/control/wait`) for `control-news`, and looks at the other computer only when there is some, when the own line was away, and once at the end of its time. News waits 10 minutes for a line.
- **News that got lost becomes one `look`.** A computer sends it to each one that wrote to a session here in the last 30 days or leads the swarm of one, when its line comes up and when it is switched on again, and instead of news that were too old or too many (50 at once, then one a minute: the website drops more without a word). The website sends one itself when its own switch is turned on again. So nobody needs a timer.
- **No restart there while this pi-web updates its machines.**

## The log

`internal/control`, table `control_log`: which computer, what kind, which session, when. Never text. One line for each computer, kind,
session and hour, with a count. The newest 1,000 of each computer and kind stay, so looking at much pushes nothing out. It is written before a
request is carried out, and **what cannot be logged is not done**. Sessions and schedules that were made have their id in it. Requests that are
refused here are in it too, as `refused`. `GET /api/control` shows it
to the user here and on the website, not to a hub or another computer. `control_users` has which computers wrote to a session.

A computer is known by the website's id **and** the enrollment of this one, so another website or account cannot speak for one of
before. Compare the two together. After this computer is connected anew, sessions that another one started before belong to no known computer: its orders for them are refused, and the user stops or resumes them here. Which computer asked is certain, as far as the website is.

## Tests

`TestPiWebCtlUsesAnotherComputerThroughTheWebsite` runs `pi-web-ctl`, two whole pi-webs and a small program in the place
of the website (`controlWebsite`), which is this contract as code.
