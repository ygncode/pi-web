# Gamitin ang pi sa iyong phone

Mababasa at maitutuloy mo ang iyong mga pi session mula sa phone o tablet. Patuloy na tumatakbo ang pi sa iyong computer. Ipinapakita ng phone ang page na sine-serve ng pi-web, sa isang pribadong koneksyon.

[![Sa isang phone, binubuksan ang isang session mula sa listahan, nagpapadala ng mensahe at ipinapakita ang mga hakbang ng sagot](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## I-set up ito

1. **I-install ang [Tailscale](https://tailscale.com/download)** sa iyong computer at sa iyong phone, at mag-sign in gamit ang parehong account sa dalawa. Pinagkokonekta nito ang sarili mong mga device, nasaan man ang mga ito.
2. **I-on ang HTTPS** para sa iyong network, isang beses lang: buksan ang [DNS page ng Tailscale admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at pagkatapos ay ang HTTPS Certificates.
3. **I-restart ang pi-web** para mahanap nito ang Tailscale: i-type ang `/pi-web restart` sa pi.
4. **I-type ang `/remote` sa pi** at i-scan ang code gamit ang camera ng iyong phone.

Binubuksan ng code ang session na kinaroroonan mo. Laman nito ang iyong access token, kaya huwag mag-share ng litrato nito. Mananatiling naka-sign in ang phone mo nang 30 araw.

> Sa Linux, maaaring hindi payagan ng Tailscale na i-publish ng pi-web ang address nito. Patakbuhin ang `sudo tailscale set --operator=$USER` nang isang beses, saka i-restart ang pi-web.

May iba pa bang humaharang? Tingnan ang [Malayuang access](remote-access.md).

## Idagdag ito sa home screen

Bilang app, may sariling icon ang pi-web at gamit nito ang buong screen.

- **iPhone at iPad:** buksan ang pi-web sa Safari, i-tap ang **Share**, saka **Add to Home Screen**.
- **Android:** buksan ang pi-web sa Chrome, buksan ang menu, saka **Add to Home screen** o **Install app**.

## Makatanggap ng mensahe kapag tapos na ang pi

I-on ang **Mga Setting → Mga Notification → Mag-notify kapag handa na ang tugon**, at payagan ang mga notification kapag nagtanong ang phone. Kung naka-on na ang setting dahil in-on mo ito mula sa ibang device, i-off at i-on ulit ito sa phone.

- Kailangan nito ang HTTPS address mula sa Tailscale. Hindi makakapagpadala ng mga notification sa phone ang simpleng `http://` address.
- Sa iPhone o iPad, idagdag muna ang pi-web sa home screen at doon i-on ang setting. Pinapayagan lang ng Apple ang mga notification para sa mga web app na nasa home screen, mula iOS 16.4.

Kailangang manatiling gising ang computer. Kapag nag-sleep ang laptop, humihinto ang pi, pati ang pi-web.

## Ano ang naiiba sa maliit na screen

- Bumubukas ang sidebar na may mga proyekto at session gamit ang button sa kaliwang itaas.
- Ang mga hakbang ng isang run ay bumubukas sa isang sheet mula sa ibaba.
- Nagsisimula ng bagong linya ang `Enter` sa keyboard ng phone. I-tap ang arrow para magpadala. Habang gumagana ang pi, napupunta sa pila ang mensahe; i-tap ang arrow sa row nito para ipadala ito sa kasalukuyang run.

Sa tablet na naka-landscape, desktop layout ang makukuha mo, na may sidebar sa tabi ng chat.

![pi-web sa tablet na naka-landscape: ang sidebar sa kaliwa, at isang tanong mula sa pi na may dalawang sagot na mapagpipilian](../assets/media/ipad-dark.webp)

## Susunod

- [Makipag-chat sa pi](chat.md): mga larawan, command, at pagbabago ng direksyon habang gumagana ang pi
- [Maraming machine](machines.md): lahat ng computer mo sa iisang app
