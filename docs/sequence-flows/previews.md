# Sequence Flow: Previews of running apps

A preview shows an app that runs on the same computer as pi-web, such as a dev
server, in the browser. The feature is off until the user turns it on in
Settings → Preview, and the server refuses while it is off.

```
Browser ──> https://mini….ts.net:31420 ──> Tailscale Serve ──> 127.0.0.1:31420 (pi-web) ──> localhost:5173 (app)
            own port, so own origin                            checks, removes credentials
```

Archiving or deleting a session closes the previews it opened.
pi-web neither starts nor supervises apps. A stopped app answers 502 until it runs again.

## Addresses

- Each app gets a port of its own, from pi-web's port + 5 to + 104 (31420 to 31519
  by default). It therefore lives at `/`, as apps expect, and is another origin than
  pi-web. It keeps that port, because the browser stores an app's data per port.
- The port listens on `127.0.0.1` only. With a token and Tailscale it is also
  published with `tailscale serve`, like pi-web itself, and taken back when the
  preview is closed or pi-web stops. Nothing is ever public.
- **pi-web only takes back what it published.** The port is saved in the list
  `published` before it is published, and leaves it only once Tailscale has taken the
  address back. A port with a rule that is not in that list is skipped, also when the
  rule has the same target.
- The list, the switch and the published ports are kept in
  `~/.pi/agent/pi-web/previews.json`; the development server has `previews-dev.json`.

## Tailscale may be slow or fail

`preview/manager.go` keeps two things apart. Opening and closing on this computer
happens at once, under `mu`. A single worker then brings the tailnet in line and never
holds `mu` while it talks to Tailscale. So:

- Off and Close save first and end the pass-through at once, WebSockets included. The
  address leads nowhere until it is taken back.
- The list, archiving a session and the start of pi-web do not wait for Tailscale. Only
  Open waits, because it returns the address.
- What could not be taken back is tried again every 30 seconds, and by the next start,
  also when previews are off, the token is gone or pi-web is headless.
- pi-web takes addresses back for at most 5 seconds when it stops.
- Without a token, no preview uses a port that an earlier run published until that is
  taken back. Tailscale passes the `Host` header on, so others in the tailnet could
  claim to be on this computer.

## Beside the chat

Settings → Preview turns the feature on and lists every preview. In a session the app
shows in the **Preview** tab of the right sidebar, and on the mobile layout in a
full-screen sheet, opened from the ⋯ menu. A plain click on a link such as
`http://localhost:5173/trails` in the chat shows it there too, and opens a preview if
the app has none. Sessions of other machines have no Preview.

| File (`web/src`) | Role |
|---|---|
| `session/preview/preview-panel.svelte.js` | The list and which app is on screen |
| `session/preview/local-links.js` | Links to this computer |
| `session/preview/keep-keyboard.js` | Keeps the app from taking the keyboard |
| `components/session/PreviewPanel.svelte` | The app, or why there is none |
| `components/session/PreviewBar.svelte` | Choose, reload, new tab, close. In the sheet it is part of the header and has no close, which would be mistaken for the sheet's own |

- `/preview-frame?port=…&path=…` is a page of pi-web that holds the frame with the app.
  pi-web's pages may frame only pi-web, which keeps artifacts from sending their content
  away. This page has a policy of its own, which allows only that preview. It takes no
  address: only the port of an open preview, and a path.
- The frame's sandbox keeps the app from moving the user to another page.
- The panel asks for the list every 3 seconds while it shows, because apps start and stop
  without telling pi-web. An app counts as stopped only
  after two answers in a row, because one that comes back is loaded again. A `previews` event on
  the `__all__` stream tells other pages that the list changed. A page also asks each
  time that stream opens, because it hears nothing before that.
- "Ask pi to start it" only fills the message box.

**The keyboard stays with the user.** An app can call `focus()` at any time, for example
after a hot reload, and the browser then sends it what was typed for the chat or the
terminal. `session/preview/keep-keyboard.js` gives the focus back unless the user went
into the app: the app is hovered and was not at the last key press, or that is more than
a second ago, or the last key was Tab. A hidden app never keeps the focus. The browser
moves the focus first and pi-web moves it back, so a letter typed in between can still
be lost or reach the app. The open sheet has no such guard, because it covers everything else; it
has one while it slides away.

An app that takes the focus 5 times in 2.5 seconds while the user is elsewhere in pi-web
is taken off the page, with a line that says so. The app itself keeps running. Only the
user brings it back, with "Show again", Reload or a link in the chat, and then the same
rule applies. Login pages, dialogs of common libraries and hot reload stayed at or below
4 times in 5 seconds. An app that asks less often than the limit is not noticed.

**Back.** Pages opened inside the app add steps to the browser's history. The sheet
closes with the Navigation API, which counts only pi-web's own.

**pi shows an app.** `.pi/extensions/lib/preview-tool.ts` gives pi the tool
`pi_web_show_preview`. Only pi-web's own `pi --mode rpc` workers have it, and only while
previews are on; that is asked again before each run. It sends `open` with `show: true`
to `/api/previews`, and the server tells the pages with a `show-preview` event. A page
brings the app up only if it shows that session and has room beside the chat. On the
mobile layout there is only the button. An app that was taken away for grabbing the
keyboard stays away until the user brings it back, also with this button.

The button comes after pi's answer, one per app since the user's last message
(`activity-rows.js`). With the activity view off, it is below the tool call. It shows
only while previews are on.

**Wide tabs.** `WIDE_TABS` in `RightSidebar.svelte` lists the tabs that share one wide
size: at first the chat and the tab share the room equally, but the tab gets at least
480 px, and the chat always keeps at least 320 px. The other tabs keep their own width.
When there is no room for both beside the project list, the list hides while the tab is
open and comes back afterwards; that is not saved. With the default width of the list that
is below 1092 px.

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
| Early responses (1xx) and trailers | Dropped: the rules above cannot be applied to them |
| `X-Frame-Options`, `frame-ancestors` | Replaced: only the app itself and pi-web may frame it |

**Who may open one.** Whoever is signed in to pi-web. `auth.Middleware.Wrap` decides,
but on a request that holds only the cookies: on the app's own request it would
refuse the app's `?token=` as a wrong one. Without `PI_WEB_TOKEN` a preview opens
only on this computer: the middleware also gets the forwarding headers and refuses a
request that a proxy such as Tailscale Serve passed on.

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
