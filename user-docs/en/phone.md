# Use pi on your phone

You can read and continue your pi sessions from a phone or tablet. pi keeps running on your computer. The phone shows the page that pi-web serves, over a private connection.

[![On a phone, a session is opened from the list, a message is sent and the steps of the answer are shown](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Set it up

1. **Install [Tailscale](https://tailscale.com/download)** on your computer and on your phone, and sign in with the same account on both. It connects your own devices to each other, wherever they are.
2. **Turn on HTTPS** for your network, once: open the [DNS page of the Tailscale admin console](https://login.tailscale.com/admin/dns), enable MagicDNS and then HTTPS Certificates.
3. **Restart pi-web** so that it finds Tailscale: type `/pi-web restart` in pi.
4. **Type `/remote` in pi** and scan the code with your phone's camera.

The code opens the session you are in. It contains your access token, so do not share a picture of it. Your phone stays signed in for 30 days.

> On Linux, Tailscale may refuse to let pi-web publish its address. Run `sudo tailscale set --operator=$USER` once, then restart pi-web.

Something else in the way? See [Remote access](remote-access.md).

## Add it to the home screen

As an app, pi-web has its own icon and uses the whole screen.

- **iPhone and iPad:** open pi-web in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open pi-web in Chrome, open the menu, then **Add to Home screen** or **Install app**.

## Get a message when pi is done

Turn on **Settings → Notifications → Notify when a response is ready**, and allow notifications when the phone asks. If the setting is already on, because you turned it on from another device, turn it off and on again on the phone.

- This needs the HTTPS address from Tailscale. A plain `http://` address cannot send notifications to a phone.
- On an iPhone or iPad, add pi-web to the home screen first and turn the setting on there. Apple allows notifications only for web apps on the home screen, from iOS 16.4.

The computer has to stay awake. A laptop that sleeps pauses pi, and pi-web with it.

## What is different on a small screen

- The sidebar with projects and sessions opens with the button at the top left.
- The steps of a run open in a sheet from the bottom.
- `Enter` on the phone's keyboard starts a new line. Tap the arrow to send. While pi works, a message is queued; tap the arrow on its row to send it into the current run.

On a tablet in landscape you get the desktop layout, with the sidebar beside the chat.

![pi-web on a tablet in landscape: the sidebar on the left, and a question from pi with two answers to choose from](../assets/media/ipad-dark.webp)

## Next

- [Chat with pi](chat.md): images, commands, and changing course while pi works
- [Several machines](machines.md): all your computers in one app
