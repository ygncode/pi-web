# Preview a running app

pi builds a website, and you want to look at it on your phone. **Preview** opens an app that runs on the same computer as pi-web, such as a dev server, in your browser.

## Open an app

1. Turn on **Settings → Preview**. It is off by default.
2. Start your app, for example with `npm run dev` in the [terminal](browser-terminal.md), or ask pi to do it.
3. Enter the port the app uses, such as `5173`, and choose **Add**.
4. Choose **Open**. The app opens in a new tab.

The list shows whether each app is running. pi-web does not start or stop apps. If an app has stopped, start it again and reload its tab.

**Close** ends one preview, and **Close all** ends all of them. The app itself keeps running.

## See it beside the chat

While Preview is on, every session on this computer has it too:

- **On a computer or a tablet in landscape,** it is the **Preview** tab on the right. Drag the edge to change the width. If there is little room, the project list hides while the tab is open.
- **On a phone or a tablet in portrait,** choose **Preview** in the session menu (**⋯**). It fills the screen.
- **Click a link** such as `http://localhost:5173` in the chat to see that app in Preview. If the app is not in the list yet, this adds it.

When the app stops, Preview says so, and shows it again as soon as it runs. **Ask pi to start it** writes a message for you, but does not send it.

**pi can show you an app itself** while Preview is on. A button with the name of the app is then under its answer. On a computer or a tablet in landscape, Preview also opens by itself if you are looking at that session. On a phone, tap the button.

If pi-web stopped showing an app because it kept taking the keyboard, pi cannot bring it back; you can, with **Show again** or the button.

If you or pi add an app in a session, its preview closes when you archive or delete that session.

## Who can open it

- **With Tailscale and a token,** all your devices can open a preview. They have to be in your Tailscale network and signed in to pi-web.
- **Without them,** a preview opens only on the computer itself.

**Preview only apps you trust.** If an app beside the chat keeps taking the keyboard while you type elsewhere, pi-web stops showing it and says so. **Show again** brings it back, but what you had typed in the app is gone. A letter or two can reach the app before that, and an app that does it slowly is not noticed.

A preview is never public. pi-web keeps its own token and sign-in away from the app. [More about security](security.md)

## What does not work

- Apps on your [other machines](machines.md), and sessions there. Open the pi-web of that machine instead.
- Pages that load something from a second server at `localhost`, for example an API on another port.
- Sign-in services that only return to `localhost`.
- Live reload, if the app sets a fixed port for it. Otherwise it works.

Each app gets an address of its own, with a port between 31420 and 31519. It keeps that address, so the browser remembers what the app stored.
