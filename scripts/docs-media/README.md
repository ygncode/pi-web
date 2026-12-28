# Pictures and videos of the docs

`capture.mjs` takes every picture and video in `user-docs/assets/media`, in the themes of the website. Run it again when the app looks different:

```bash
make build
node scripts/docs-media/capture.mjs --binary ./pi-web
node scripts/docs-media/capture.mjs --binary ./pi-web --themes dark --only session,run
```

It needs Docker, ffmpeg, openssl and Playwright (`make e2e-setup`), and takes about 12 minutes for everything.

| File | What is in it |
|---|---|
| `pictures.mjs` | Each picture: the screen, how to get there, which part to keep |
| `videos.mjs` | Each video: what the person in it does |
| `demo/projects.mjs`, `demo/runs.mjs` | The invented projects, sessions and answers |
| `demo/pi` | A stand-in for `pi --mode rpc`. No model, no network. Steps marked `really` run their command, for example the real `pi-web-ctl` |
| `demo-computers.mjs` | Starts the computers "studio" and "homelab" |
| `browser.mjs` | Playwright and ffmpeg |

**Nothing real can get into a picture.** pi-web runs in containers with their own home folder, host name and sessions. The one exception is the CPU and memory reading, which is that of your computer. Still look at every picture before you commit it.

The English pages name the Dark picture (`session-dark.webp`), so that they work on GitHub. The website shows the one for the reader's theme. GitHub does not play an mp4 from the repository in a README, so `run-readme-*.webp` is an animated picture.
