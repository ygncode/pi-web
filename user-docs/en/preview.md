# Preview a running app

pi builds a website, and you want to look at it on your phone. **Preview** opens an app that runs on the same computer as pi-web, such as a dev server, in your browser.

## Open an app

1. Turn on **Settings → Preview**. It is off by default.
2. Start your app, for example with `npm run dev` in the [terminal](browser-terminal.md), or ask pi to do it.
3. Enter the port the app uses, such as `5173`, and choose **Add**.
4. Choose **Open**. The app opens in a new tab.

The list shows whether each app is running. pi-web does not start or stop apps. If an app has stopped, start it again and reload its tab.

**Close** ends one preview, and **Close all** ends all of them. The app itself keeps running.

## Who can open it

- **With Tailscale and a token,** all your devices can open a preview. They have to be in your Tailscale network and signed in to pi-web.
- **Without them,** a preview opens only on the computer itself.

A preview is never public. pi-web keeps its own token and sign-in away from the app. [More about security](security.md)

## What does not work

- Apps on your [other machines](machines.md). Open the pi-web of that machine instead.
- Pages that load something from a second server at `localhost`, for example an API on another port.
- Sign-in services that only return to `localhost`.
- Live reload, if the app sets a fixed port for it. Otherwise it works.

Each app gets an address of its own, with a port between 31420 and 31519. It keeps that address, so the browser remembers what the app stored.
