# Several Machines

One pi-web (the **hub**) can use the sessions on your other machines. Each of
those runs a normal pi-web (a **remote**) and is reached over Tailscale.

```
Browser ──> hub ──> its own sessions
             └── /m/<id>/api/… ──> pi-web on that machine
```

Any pi-web becomes a hub when a machine is added to it. With none added it
behaves as if this feature did not exist.

## Rules

- **The browser only talks to the hub.** No CORS, and no remote token in the browser.
- **The hub serves its own frontend.** It never passes on a remote's HTML or JS.
- **No chaining.** A hub does not forward `/m/…`, so a remote's own machines stay out of reach.
- **Access is one-way.** Adding `pirc` to `mini` gives `pirc` nothing on `mini`.
- **Each machine owns its work:** pi, model login, repos, sessions, schedules and SQLite data stay there.
- **One machine per page.** Switching is a full page load, so caches, stores and SSE streams need no machine key.

## URLs

| URL | Served by |
|---|---|
| `/session?id=…`, `/api/…`, `/events` | The hub, for its own sessions |
| `/m/<id>/session?id=…` and other pages | The hub's SPA shell |
| `/m/<id>/api/…`, `/m/<id>/events` | The machine, through the proxy |

`<id>` is lowercase letters, digits and hyphens, and never changes once created.

## Backend

`internal/machines/` holds the registry, the status check and the proxy.

**Registry.** `~/.pi/agent/pi-web/machines.json`, mode `0600`, with `id`, `name`,
`url` and `token` per machine. The API never returns a token. A URL must be
`https://` on a `.ts.net` host. Adding or changing a machine needs `PI_WEB_TOKEN`
on the hub. `PI_WEB_MACHINES_ALLOW_LOOPBACK=1` also accepts `http://127.0.0.1`
and exists only for tests.

**API.** All of these belong to the hub except `machine-info`, which every
pi-web answers about itself.

| Endpoint | Shape |
|---|---|
| `GET /api/machines` | `{self: {name}, machines: [{id, name, url, status, version}]}` |
| `POST /api/machines` | `{id?, name?, url, token?}`. With `id` it updates; an omitted token is kept, unless the URL changes: that needs the token again (400) |
| `DELETE /api/machines?id=…` | `{ok: true}` |
| `POST /api/machines/test` | `{url, token}` → `{status, version, hostname}`. An empty token uses the saved one, only for exactly that machine's saved URL |
| `GET /api/machine-info` | `{apiVersion, version, hostname, piReady}` |

| `status` | Meaning |
|---|---|
| `ready` | Usable |
| `offline` | No answer: off, not on Tailscale, or pi-web is stopped |
| `unauthorized` | It rejected the stored token |
| `outdated` | No `/api/machine-info`, or another `apiVersion` |
| `pi_not_ready` | Connected, but pi has no usable model there. Also shown briefly until pi first answers |

Raise `machines.APIVersion` when a hub can no longer work with older remotes.

**Proxy.** It runs behind the hub's own auth and origin check, and then:

- forwards only listed paths. `/m/`, `/api/machines`, themes, sounds, push,
  version, update, restart, metrics and debug are refused. **A new machine-owned
  endpoint must be added to that list.**
- removes the browser's credentials and origin headers and any `token` query
  parameter, and adds the machine's token.
- drops `Set-Cookie`, refuses redirects, and sets `nosniff`.
- has a connect timeout but no overall one, because `/events` stays open.
- never retries a write, which could send a chat message twice.

Requests it cannot forward answer `{error, code}`:

| `code` | HTTP status |
|---|---|
| `machine_unknown` | 404 |
| `machine_path_forbidden` | 403 |
| `machine_offline` | 502 |
| `machine_unauthorized` | 502, so it isn't mistaken for an expired hub login |

## Frontend

`web/src/shared/machine.js` reads the machine from the address bar:

| Function | Use |
|---|---|
| `apiUrl(path)` | Data the machine owns: `/api/…`, `/events` |
| `pageUrl(path, machineId?)` | Links to pages |
| `routePath(pathname)` | The app route behind `/m/<id>/…` |

Hub-owned calls keep plain URLs: `/api/machines`, themes, sounds, push, version,
update and restart. `/api/settings` is split by key in `settings-store.js`:

| Hub | Selected machine |
|---|---|
| Theme, fonts, language, sounds, cat, greetings, display toggles, artifact filters | Auto-title, live terminal replies, btw chats in the sidebar |

A key belongs to the machine when its server acts on it. Machine-owned values are
also cached per machine in localStorage (`settingStorageKey()`).

A forgotten `apiUrl()` does not fail. It silently uses the hub instead of the
machine on screen. `web/src/shared/machine-urls.test.js` guards against that: it
parses the live app and reports any machine-owned URL or page link that skips the
helpers, and any hub-owned URL that uses them. An endpoint it doesn't know counts
as machine-owned.

`pi-web-ctl --machine` follows the same split; see
[skills.md](../sequence-flows/skills.md#another-machine).

**Event streams.** Browsers allow six HTTP/1.1 connections per host across all
tabs, and every event stream holds one. So a page on another machine opens only
that machine's streams, two on a session page, and none to the hub. Instead,
`app-events.js` fetches the hub's settings and theme list whenever the page
becomes visible again, and applies them like a live event. A theme or language
changed elsewhere therefore shows on returning to the tab. If the CSS of an
existing theme is edited elsewhere, the page shows it after a reload.

Over plain HTTP a third session tab still stalls, on the hub's own pages too. The
Tailscale HTTPS URL uses HTTP/2, which does not have this limit.



## Security

Whoever controls a hub can run commands on every machine added to it, because pi
runs commands. Both sides therefore need a token, access is one-way, and the
token file is `0600`.

A remote is trusted with less. It can send data, which is rendered like local
session content, but not pages, scripts, cookies or redirects.

Removing a machine only deletes it from the hub's list. To revoke access, change
the token on that machine.

## Tests

- Go: next to the code in `internal/machines/` and `internal/server/`.
- E2E: `machines.spec.ts` runs two real servers, and `one-machine.spec.ts` checks
  that nothing changes without machines. See [e2e-testing.md](../dev/e2e-testing.md#two-machines).
