# Gamitin ang pi sa iyong telepono

Mababasa at maitutuloy mo ang iyong mga session ng pi mula sa telepono o tablet. Sa iyong computer pa rin tumatakbo ang pi. Ipinapakita ng telepono ang page na inihahain ng pi-web, sa pamamagitan ng pribadong koneksyon.

[![Sa telepono, binubuksan ang isang session mula sa listahan, may ipinapadalang mensahe at ipinapakita ang mga hakbang ng sagot](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## I-set up ito

1. **I-install ang [Tailscale](https://tailscale.com/download)** sa iyong computer at telepono, at mag-sign in gamit ang iisang account sa dalawa. Pinagkokonekta nito ang sarili mong mga device, nasaan man sila.
2. **I-on ang HTTPS** para sa iyong network, isang beses lang: buksan ang [DNS page ng Tailscale admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at pagkatapos ay ang HTTPS Certificates.
3. **I-restart ang pi-web** para mahanap nito ang Tailscale: i-type ang `/pi-web restart` sa pi.
4. **I-type ang `/remote` sa pi** at i-scan ang code gamit ang camera ng iyong telepono.

Binubuksan ng code ang session na kinaroroonan mo. Laman nito ang iyong access token, kaya huwag ibahagi ang litrato nito. Mananatiling naka-sign in ang iyong telepono nang 30 araw.

> Sa Linux, maaaring hindi payagan ng Tailscale na i-publish ng pi-web ang address nito. Patakbuhin nang isang beses ang `sudo tailscale set --operator=$USER`, pagkatapos ay i-restart ang pi-web.

May iba pang humaharang? Tingnan ang [Remote na access](remote-access.md).

## Idagdag ito sa home screen

Bilang app, may sariling icon ang pi-web at ginagamit nito ang buong screen.

- **iPhone at iPad:** buksan ang pi-web sa Safari, i-tap ang **Share**, pagkatapos ay **Add to Home Screen**.
- **Android:** buksan ang pi-web sa Chrome, buksan ang menu, pagkatapos ay **Add to Home screen** o **Install app**.

## Makatanggap ng mensahe kapag tapos na ang pi

I-on ang **Mga Setting → Mga Notification → Mag-notify kapag handa na ang tugon**, at payagan ang mga notification kapag nagtanong ang telepono. Kung naka-on na ang setting dahil in-on mo ito mula sa ibang device, i-off ito at i-on ulit sa telepono.

- Kailangan nito ang HTTPS address mula sa Tailscale. Hindi makakapagpadala ng notification sa telepono ang isang simpleng `http://` address.
- Sa iPhone o iPad, idagdag muna ang pi-web sa home screen at doon i-on ang setting. Pinapayagan lang ng Apple ang mga notification para sa mga web app na nasa home screen, mula iOS 16.4.

Kailangang manatiling gising ang computer. Kapag nag-sleep ang laptop, humihinto ang pi, pati ang pi-web.

## Ano ang naiiba sa maliit na screen

- Bumubukas ang sidebar ng mga proyekto at session gamit ang button sa kaliwang itaas.
- Bumubukas ang mga hakbang ng isang run sa isang sheet mula sa ibaba.
- Nagsisimula ng bagong linya ang `Enter` sa keyboard ng telepono. I-tap ang arrow para magpadala. Habang gumagana ang pi, pumipila ang mensahe; i-tap ang arrow sa row nito para ipadala ito sa kasalukuyang run.

Sa tablet na naka-landscape, desktop layout ang makukuha mo, na nasa tabi ng chat ang sidebar.

![pi-web sa tablet na naka-landscape: ang sidebar sa kaliwa, at isang tanong mula sa pi na may dalawang sagot na mapagpipilian](../assets/media/ipad-dark.webp)

## Susunod

- [Mag-chat sa pi](chat.md): mga larawan, command, at pag-iiba ng direksyon habang gumagana ang pi
- [Ilang machine](machines.md): lahat ng iyong computer sa iisang app
