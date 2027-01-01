# One computer works on another

A session on one computer of a piremotecontrol account may ask another one for work, through
the website. **Off everywhere** until the user of the target switches it on. The website does not
offer it yet, and until it does `pi-web remote control on` refuses.

Whoever may start a session on a computer can run commands there as its user. The short list
below stops accidents and reading everything at once. It is not a sandbox.

## What must be true

| | Where | Code |
|---|---|---|
| Control is on here | `remote-control-on` beside `remote.json`, with the enrollment it is for. Connecting anew or disconnecting turns it off | `internal/remote/control.go` |
| This pair is allowed, in this direction | The website's list, which it sends down the line (`callers`). Until there is a list, nobody may | `line.setCallers` |
| The request is on the short list | `Server.ServeControl` | `internal/server/control.go` |

`pi-web remote control on` asks the website first (`GET /line/control` must say
`{"available":true}`), so nobody can switch it on before the website offers it. `off` asks nobody.

The switch and the list are looked at when a request arrives and again right before it runs.
When one of them changes, what is open is cut: within 2 seconds for the switch, at once for the list.

## The switches

`MachineControl.svelte`, in the options of a computer in Settings → Machines of the website. It knows only the
shape of two requests, and shows nothing where the website answers 404 or `available: false`:

| | |
|---|---|
| `GET /api/machines/control` | `{available, secondFactor, pairs: [{from, to, withoutAsking}]}` |
| `POST /api/machines/control {from, to, allowed, withoutAsking, code}` | To allow, or to end the questions, `code` is a new one from the phone each time. To take away, or to be asked again, none is needed |

`GET /api/machines` has `control` (the number of `hello`, 0 without one) and `controlOn` for each computer. Before a
computer is allowed, the page names those that are reached through it, and those that reach it. After one is
taken away it offers to stop what still runs for it, also what its sessions started (`running` in `GET /api/control`).
That covers only sessions on the target. What they started on yet another machine ([swarms](swarms.md)) goes on. The dialog says so, but does not
name it, though the target knows it (`swarm_away`). When only such work still runs, no dialog comes.

The website's push is `{type: "control", title, body, url: "/m/<target>/"}`. A click opens that address and never an
open page, which can be one of another machine.

## Asking

`pi-web-ctl --machine NAME` looks among the added machines first. Only when none has the name does it ask
the website for its list (`GET /line/control`), and then it knows only the commands of `WEBSITE_COMMANDS`.
One name in both lists is always the added machine: it needs nobody in between, and `--machine` meant it before.

It asks the pi-web here (`/api/ui/control`, only with the private CLI key: no page, hub or website can use
this computer as a step to another one), and that one the website, by HTTPS with this computer's key:

| | |
|---|---|
| `GET /line/control` | `{available, computers: [name]}`: the names of those that this computer may ask. Wakes no machine |
| `POST /line/control {to, method, path, body}` | The request for the computer `to`. Answered with its status and JSON |

The website's own refusals have a `code`; the texts for them are `controlProblems` in `control_ask.go`. What the other
pi-web answered has the header `X-Pi-Control-Answer: 1`, and only that: nothing in between can pass for it.

- **Work is never started twice.** When it is not clear whether a request arrived (`machine_unconfirmed`: no answer, an unreadable one, or a fault without a code we know), `pi-web-ctl` asks what became of the number, and if it is not there, sends the same number once more.
- **Which reply is ours:** the first line of a message has an id of the job. `GET /session?id=&number=` gives only what came after it, and `arrived: false` while pi does not have it.
- **The session's name** in a request comes from the pi-web here, by the process that asks, not from the request.
- **No third computer:** a session that another one started, or one below it, is refused (`fromAnotherComputer`). That stops mistakes. A program can get around it.

**Waiting without asking.** The target sends `control-news` when a request is answered, fails, or a run of such a
session ends: number, session id and state, never text. The website passes it on to the computer that asked, when that
pair is allowed. `--wait` waits for it on its own computer (`/api/ui/control/wait`). It asks the target only when
something happened, when its own line was away meanwhile, and once at the end of its time. The target keeps news for 10
minutes while it has no line.

## On the line

| Frame | From | |
|---|---|---|
| `hello` with `control: 1` and `controlOn` | Computer | The form it knows, and the switch. Without `control` the website must refuse: that pi-web is too old |
| `state` with `controlOn` | Computer | After a change |
| `ready` with `callers`, `{t:"callers", callers}` | Website | The whole list, `[{id, name, withoutAsking, grant}]`, `grant` a new random text each time the pair is allowed, after each change too |
| `{t:"control", id, from, method, path, body}` | Website | A request of the computer `from`. Answered with `res`, `end` or `fail` like a `req` |
| `{t:"control-news", to, number, session, state}` | Target | `to` is the id of the computer that asked |
| `{t:"control-news", from, number, session, state}` | Website | The same for that computer. `from` is the target's name |

`state` always has all its fields, because the website takes one that is missing for false. `fail` has
`control_off`, `control_not_allowed`, `machine_path_forbidden` or `control_busy` (8 open from one computer, 32 from all).

**It is a frame of its own, never a `req` with one more field.** A pi-web from before this drops
frames it does not know. It would have run such a `req` as if the user had sent it from his browser.

**It never reaches the handlers of pi-web's own API.** Those take whoever passes `auth.Wrap` for the
user, and several ask only whether a request came over the line. `ServeControl` has its own list:

| | |
|---|---|
| `GET /sessions` | Id, project, state and last activity of the 200 newest, without hidden projects (nothing at all when those cannot be read). The name only when somebody gave it: pi-web's own titles, and the start of the first message that stands for a missing one, are words of the session. pi-web cannot tell a name that an extension of pi wrote |
| `GET /projects` | Folders and how many sessions each has |
| `GET /models` | Provider, id, name. Not the addresses in the full list |
| `GET /usage` | CPU, memory, disk |
| `POST /start`, `POST /message`, `GET /job` | [Work](#work) |
| `GET /session`, `POST /stop` | Reads the last entries of a session that this computer started, and stops it. For any other id the answer is the same 404 |

## Work

`internal/control/jobs.go` and `internal/server/control_jobs.go`.

`POST /start {number, session, project, name, model, thinking, message}` and
`POST /message {number, id, session, message}` are kept **on this computer** as a job and answered with
its state; `GET /job?number=` has it later. Nothing runs before the user's yes, unless the website's list
says `withoutAsking` for that computer.

| State | |
|---|---|
| `waiting` | For the user. At most 5 for each computer, at most 24 hours |
| `started` | pi has it; `sessionId` |
| `refused`, `expired` | He said no; nobody answered, or the computer may not ask any more |
| `failed` | `problem` says why. What was being started when pi-web ended is never started again |

- **Sent twice is one job.** The one who asks chooses `number`. The same number with other content is refused.
- **He agrees to what he saw.** A job never changes, and one with characters that a page does not show (control, direction, invisible), or with more than 10 empty lines in a row, is refused. The folder is made only after the yes, and the card says that it is new.
- **Who answers:** `POST /api/control/jobs {id, yes}` from a page of this pi-web or through the website, not from a hub, `pi-web-ctl` or another computer. Before a yes counts, the switch, the line and the list are looked at again. Without a line nobody knows whether the pair still is allowed, so there is no yes.
- **How he hears of it:** pages get `control-jobs` with a number on `__all__`, and load the card only when one waits. A push names the computer, never the work. The website sends its own when `/start` or `/message` is answered with 202, which happens once for each job that waits; everything else is 200.
- **The card** (`ControlJobs.svelte`) shows one job at a time and the whole text. Yes works only once a long text was scrolled to its end, and not in the first moment, so that a second tap does not agree to the next job. Shown for this computer and on the website, not on another pi-web that has this one as a machine.
- **A yes covers further messages** to that session for 24 hours. A message that it covered does not make it longer. It ends when the user stops that session, which also refuses messages of that computer that still wait in its queue, and with the permission: each time he allows the pair, or switches this on here, is a new `grant`, and a yes counts only for the one it was given under.
- **The text** is in the table only while the job waits. Then it is in the session, or nowhere: the database writes over it (`secure_delete`) and empties its log. A backup or the disk itself can still have it.
- This computer writes the first line of the message, `[Sent from the computer "…", by the session "…" (ID)]`. It keeps the text from being a command (`/compact`), too.
- At most 60 requests an hour from each computer, also those without a question.
- A message waits in the session's queue while it runs.

`control_sessions` has who started what. Only the sessions themselves count, not what they start.

## The log

`internal/control`, table `control_log`. Who, what and when, never text. One line for each computer,
kind and hour, with a count: asking again and again cannot push the rest out. The newest 1,000 stay.
What cannot be logged is not answered. `GET /api/control` shows it to the user here and on the
website, not to a hub.

A caller is known by the website's id **and** the enrollment of this computer, so another website or
account cannot speak for one of before. Which computer asked is certain, as far as the website is;
which session there asked is only what it says. What is refused on the line, for the switch, the pair, the path or the
limit, is not in the log. Whoever copies the whole agent folder to another computer takes the switch along with the key.

## Tests

`TestPiWebCtlWorksOnAnotherComputerThroughTheWebsite` runs `pi-web-ctl`, two whole pi-webs and a small program in the place
of the website (`controlWebsite`), which is this contract as code.
