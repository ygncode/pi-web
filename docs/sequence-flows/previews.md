# Sequence Flow: Previews of running apps

A preview shows an app that runs on the same computer as pi-web, such as a dev
server, in the browser. The feature is off until the user turns it on in
Settings → Preview, and the server refuses while it is off.

```
Browser ──> https://mini….ts.net:31420 ──> Tailscale Serve ──> 127.0.0.1:31420 (pi-web) ──> localhost:5173 (app)
            own port, so own origin                            checks, removes credentials
```

pi-web neither starts nor supervises apps. A stopped app answers 502 until it runs again.

## Addresses

- Each app gets a port of its own, from pi-web's port + 5 to + 104 (31420 to 31519
  by default). It therefore lives at `/`, as apps expect, and is another origin than
  pi-web. It keeps that port, because the browser stores an app's data per port.
- The port listens on `127.0.0.1` only. With a token and Tailscale it is also
  published with `tailscale serve`, like pi-web itself, and taken back when the
  preview is closed or pi-web stops. A port that Tailscale already uses for another
  program is skipped. Nothing is ever public.
- After a crash the address is still published. The next start uses the same port
  again, or takes the address back if another program has the port now.
- The list and the switch are kept in `~/.pi/agent/pi-web/previews.json`. The
  development server keeps none, because it shares that folder.
- Archiving or deleting a session closes the previews it opened.

## Security

**All ports of a hostname share their cookies.** So the app would receive pi-web's
cookie, which signs in whoever holds it. `preview/proxy.go` stands between them.

| To the app | |
|---|---|
| `pi_token` cookies | Always removed, all of them, also from WebSocket requests. Other cookies stay |
| `X-Pi-Token`, `Tailscale-*` | Always removed |
| `Authorization`, query parameters | Removed when they hold pi-web's token, whatever the parameter is called. Apps use `?token=` themselves |
| `Referer` | Kept only for the app's own pages, without the token |

A page opened with pi-web's token in its address is first redirected to the same
address without it.

| From the app | |
|---|---|
| `Set-Cookie` for `pi_token`, or without a name | Dropped, so the app cannot sign the user out |
| Other cookies | Kept without `Domain`. At most 60 for the app, because browsers drop old cookies of a hostname that has too many |
| `Clear-Site-Data`, `Strict-Transport-Security` | Dropped: they apply to the whole hostname |
| Early responses (1xx) | Dropped: the rules above cannot be applied to them |
| `X-Frame-Options`, `frame-ancestors` | Replaced: only the app itself and pi-web may frame it |

**Who may open one.** Whoever is signed in to pi-web. `auth.Middleware.Wrap` decides,
but on a request that holds only the cookies: on the app's own request it would
refuse the app's `?token=` as a wrong one. Without `PI_WEB_TOKEN` a preview opens
only on this computer.

**From where.** The `Host` must be the preview's own, which stops DNS rebinding.
Requests from pages of another origin are refused, WebSockets included; opening the
page from a link is allowed. pi-web's own origin check refuses changes that come from
a preview.

**Which ports.** Only on this computer, never pi-web's own or that of a preview.

**What remains.** A script in the app's page can set hundreds of cookies, which signs
the user out of pi-web in Firefox. Only a hostname of its own would prevent that. An
app runs as the user and could read pi-web's token file anyway; this protects against
its pages, and against apps in containers.

## What does not work

- Pages that call a second server at `localhost:3000` directly.
- Sign-in services that only return to `localhost`.
- Live reload that is set to a fixed port.
- Apps on other machines: `/api/previews` belongs to the hub.
