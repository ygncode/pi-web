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

## On the line

| Frame | From | |
|---|---|---|
| `hello` with `control: 1` and `controlOn` | Computer | The form it knows, and the switch. Without `control` the website must refuse: that pi-web is too old |
| `state` with `controlOn` | Computer | After a change |
| `ready` with `callers`, `{t:"callers", callers}` | Website | The whole list, `[{id, name}]`, after each change too |
| `{t:"control", id, from, method, path, body}` | Website | A request of the computer `from`. Answered with `res`, `end` or `fail` like a `req` |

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

## The log

`internal/control`, table `control_log`. Who, what and when, never text. One line for each computer,
kind and hour, with a count: asking again and again cannot push the rest out. The newest 1,000 stay.
What cannot be logged is not answered. `GET /api/control` shows it to the user here and on the
website, not to a hub.

A caller is known by the website's id **and** the enrollment of this computer, so another website or
account cannot speak for one of before. Which computer asked is certain, as far as the website is;
which session there asked is only what it says.
