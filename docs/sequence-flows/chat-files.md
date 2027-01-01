# Sequence Flow: Files in the Chat

Pictures, videos, sounds and documents that a session names or makes show in the chat.
A document opens in the [Artifacts tab](./artifacts.md) as a preview.

**Any file of the computer can show,** not only one in the session's folder: pi writes
screenshots to `/tmp` and works in other folders, and has access to all of it anyway.
Files with sign-in data stay closed, as in the Files tab.

## Which files

`web/src/session/files/chat-files.js` (pure) looks through one turn after the other: from a
message of the user to the next.

| Source | Where it shows |
|---|---|
| `![](file)` in Markdown | In its place (`embed-files.js`, `EmbeddedFile.svelte`) |
| A link, a name in backticks or a name in the text | Below the message (`ChatFiles.svelte`) |
| Written with `write` or `edit` | At the end of the turn |
| Named by another command or its output | At the end of the turn, if the file was changed while the command ran. So a listing does not fill the chat. `read`, `grep`, `find` and `ls` are left out |
| A picture in the result of a tool | At the end of the turn, from the session itself. With the activity view off, at its call |

- A file named by a message does not show again at the end of its turn.
- A relative name is looked for in the folders the turn went to with `cd` (the last three), then in the session's folder. When the turn wrote a file of that name elsewhere, that one is meant.
- When a file is gone but pi had read it, the copy in the session shows.
- What a finished turn shows is kept: in a session with 6000 entries, looking again took 300 ms for each new one.

Files are asked for when they come near the screen, many in one request. A file of a link or
`![]()` that cannot show has a line that says why: gone, too large, sign-in data. For a name
in the text that leads nowhere, nothing shows.

**The chat stays at its end while files arrive.** A picture or video has its place before its
bytes are there (`FileMedia.svelte`): the server tells the size of PNG, JPEG, GIF and WebP, the others get a
fixed place until they are loaded. Call `keepAtBottom()` before anything here makes the chat longer.
"Near the screen" is measured at the part that scrolls, `#content`: at the window, an observer's
margin does not reach what that part hides.

**Pictures from the web never load.** `![](https://…)` becomes a link that names the host:
loading it would tell that server when, and from where, the user reads the answer.

**No text in `![]()`.** Notes on a message count the characters of its text, so
`EmbeddedFile` draws its words from an attribute. The other files are outside the message.

## The enlarged picture

`ImageModal.svelte` shows any picture of the chat, the steps or the composer. The pictures of a
turn (`data-gallery`), or of one container, belong together: buttons, arrow keys and a swipe
go to the next one, around the ends. The focus stays inside, and goes back to the picture seen last.

## Server

`internal/files/shown.go`, `internal/server/shown_files.go`. All of it goes through sign-in and the origin check.

| Path | Answers |
|---|---|
| `GET /api/shown-files?id=&path=…` | Up to 60 files: `{files: [{path, state, fullPath, kind, size, modified, width, height}]}`. `state` is `ok`, `missing`, `large` or `sensitive` |
| `GET /api/shown-file?id=&path=` | The file. Only the kinds in `shownTypes`, by name: pictures up to 50 MB, text up to 5 MB, video and sound of any size |
| `GET /api/page-file?id=&page=&file=` | An HTML page, or a file from its folder. For the page's address, see below |

- **Nothing runs in pi-web's origin.** Pictures, video and sound have their own type, HTML, SVG and Markdown are `text/plain`, all with `nosniff` and a `sandbox` policy. An SVG becomes a `data:` picture in the page, which cannot run scripts.
- Only regular files open, checked before and after. On Windows only `C:\folder\file` does: there are many ways to write a path to another computer, and looking at one signs in there.
- One `Range` at a time, with at most 8 MB in each answer. The browser asks for the next part, so a paused video keeps no connection.

## HTML pages

A page works as if opened from its folder: scripts run, and css, scripts, pictures, fonts, modules
and `fetch()` of files beside it load. It can also load from the web.

```
Artifacts tab ── POST /api/page-preview {machine, id, path} ──> {url: /page/<key>/report.html}
<iframe sandbox="allow-scripts …" src=url> ── GET /page/<key>/assets/app.js ──> its folder
```

- **It has an origin of its own**, by the frame's `sandbox` and by the policy of `/page/`, also in a tab. No `allow-same-origin` and no `allow-top-navigation`: it cannot reach pi-web's page, cookies, storage or API.
- Its requests therefore carry no cookie. The key in the address stands for the user who opened it: 128 random bits, only in memory, the newest 200. It ends after 15 minutes; the Artifacts tab renews it while the page is open. When it ended all the same, as after a sleep, the tab says so and offers to load the page again.
- **No other website can show it** (`frame-ancestors 'self'`). `Access-Control-Allow-Origin: null` also keeps the scripts of an ordinary website from reading it, but not those in a sandboxed frame, whose origin is `null` too. So a website, or a program, that has the key can read the page's folder until the key ends. Only the page itself can give the key away, and it could send the files as well. To the browser a page in its own origin is another website too, and Chrome does not tell the server which it was. So a page with an `<iframe>` of a file beside it shows that frame empty.
- **The key reaches the folder of the page and what is below**, not what is above (`internal/files/page.go`). Scripts choose the names, and the page may send what it reads to the web. So no link leads out, only the types in `PageTypes` open, and names that start with a dot, keys and files with sign-in data stay closed.
- **Among the data of other programs a page gets its parts, but no data**: css, scripts, pictures, video, sound and fonts load; json, text, csv and other pages do not. That holds in a home folder and above, below a name that starts with a dot, and in `Library`, `AppData` and `snap` of the home folder, but not in the folder for temporary files, which Windows has in `AppData`. Browsers and other tools keep keys there under names no list can hold.
- Addresses such as `/assets/app.js`, which built sites have, are made relative to the folder. Only those in the HTML; a script that builds one gets nothing.
- `localStorage` and cookies do not exist in such an origin. Pages that need them show an error.
- When the page is gone, or the server is older, its text runs in the [locked frame](./artifacts.md#preview-source--preview-and-its-security-model) of code blocks, without the files beside it.

## Other machines and the website

The three `GET` paths are forwarded to the machine of the session. Only for the two that send
files, the proxy passes `Range`, `Accept-Ranges`, `Content-Range` and the media types
(`machines.SendsFiles`). HTML never has its type on the way: `/api/page-file` answers
`application/octet-stream`, and `/page/` of the hub names it. An older machine does not
know these paths; the chat then stays as it was.

The piremotecontrol website applies the same rules from `contract.json` (`filePaths`,
`fileResponseHeaders`, `fileResponseTypes`, `pagePolicy`, `pageTypes`) and has its own
`/api/page-preview` and `/page/`. Its key is sealed and lasts an hour at most. It works only
while the browser that opened the page has the website open at that machine.

---

**E2E coverage:** `e2e/tests/chat-files.spec.ts`.
