# Gamitin ang pi sa iyong telepono

Puwede mong basahin at ituloy ang mga pi session mo mula sa telepono o tablet. Sa computer mo pa rin gumagana ang pi. Ipinapakita ng telepono ang page na sine-serve ng pi-web, gamit ang pribadong koneksyon.

[![Sa telepono, binubuksan ang isang session mula sa listahan, nagpapadala ng mensahe at ipinapakita ang mga hakbang ng sagot](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## I-set up ito

1. **I-install ang [Tailscale](https://tailscale.com/download)** sa iyong computer at telepono, at mag-sign in gamit ang iisang account sa dalawa. Pinagkokonekta nito ang sarili mong mga device, nasaan man sila.
2. **I-on ang HTTPS** para sa iyong network, isang beses lang: buksan ang [DNS page ng Tailscale admin console](https://login.tailscale.com/admin/dns), i-enable ang MagicDNS at pagkatapos ay ang HTTPS Certificates.
3. **I-restart ang pi-web** para makita nito ang Tailscale: i-type ang `/pi-web restart` sa pi.
4. **I-type ang `/remote` sa pi** at i-scan ang code gamit ang camera ng telepono mo.

Binubuksan ng code ang session na kinaroroonan mo. Nasa loob nito ang access token mo, kaya huwag magbahagi ng larawan nito. Mananatiling naka-sign in ang telepono mo nang 30 araw.

> Sa Linux, maaaring hindi payagan ng Tailscale ang pi-web na i-publish ang address nito. Patakbuhin ang `sudo tailscale set --operator=$USER` nang isang beses, pagkatapos ay i-restart ang pi-web.

May iba pang humaharang? Tingnan ang [Malayuang access](remote-access.md).

## Idagdag ito sa home screen

Bilang app, may sariling icon ang pi-web at gamit nito ang buong screen.

- **iPhone at iPad:** buksan ang pi-web sa Safari, i-tap ang **Share**, pagkatapos ay **Add to Home Screen**.
- **Android:** buksan ang pi-web sa Chrome, buksan ang menu, pagkatapos ay **Add to Home screen** o **Install app**.

## Makatanggap ng mensahe kapag tapos na ang pi

I-on ang **Mga Setting → Mga Notification → Mag-notify kapag handa na ang tugon**, at payagan ang mga notification kapag nagtanong ang telepono. Kung naka-on na ang setting dahil in-on mo ito mula sa ibang device, i-off at i-on ulit ito sa telepono.

- Kailangan nito ang HTTPS address mula sa Tailscale, o ang [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website). Hindi makakapagpadala ng notification sa telepono ang simpleng `http://` address.
- Sa iPhone o iPad, idagdag muna ang pi-web, o ang website, sa home screen at doon i-on ang setting. Pinapayagan lang ng Apple ang mga notification para sa mga web app na nasa home screen, mula iOS 16.4.
- **Kung may [maraming machine](machines.md#notifications)**, sakop nito ang mga session sa lahat ng iyon, at sinasabi kung aling machine.
- Matatanggap mo rin ito habang gumagamit ka ng pi-web, maliban kung nakatingin ka sa session na natapos.
- Kapag ilang session ang natapos, isang notification bawat machine ang nagsasabi kung ilan ang mga ito. I-tap ito para buksan ang pinakabago. May sariling notification ang mga naka-iskedyul na run.
- Hindi hihigit sa isang tunog ng notification bawat 30 segundo.

Kailangang manatiling gising ang computer. Kapag nag-sleep ang laptop, humihinto ang pi, pati ang pi-web.

## Ano ang naiiba sa maliit na screen

- Binubuksan ang sidebar ng mga proyekto at session gamit ang button sa kaliwang itaas.
- Ang mga hakbang ng isang run ay bumubukas sa isang sheet mula sa ibaba.
- Kapag nagbukas ka ng session, nakasara ang keyboard para makapagbasa ka. I-tap ang kahon ng mensahe para magsulat. Kung gusto mong nandoon agad ang cursor, i-on ang **Mga Setting → Display ng session → I-focus ang kahon ng mensahe sa mga telepono at tablet**.
- Nagsisimula ng bagong linya ang `Enter` sa keyboard ng telepono. I-tap ang arrow para magpadala. Habang gumagana ang pi, napupunta sa pila ang mensahe; i-tap ang arrow sa row nito para ipadala ito sa kasalukuyang run.
- Nasa menu ng session (**⋯**) ang [isang terminal](browser-terminal.md), ang bersyon at ang mga update.

Kapag binuksan mo ulit ang pi-web, ipinapakita nito ang session na huli mong ginamit sa device na iyon. Kung wala na ang session na iyon, ang pinakabago ang ipinapakita. Nasa kahon pa rin ang mensaheng hindi mo pa naipadala.

Sa tablet na naka-landscape, makukuha mo ang desktop layout, na may sidebar sa tabi ng chat.

![pi-web sa tablet na naka-landscape: ang sidebar sa kaliwa, at isang tanong mula sa pi na may dalawang sagot na mapagpipilian](../assets/media/ipad-dark.webp)

## Susunod

- [Makipag-chat sa pi](chat.md): mga larawan, command, at pagbabago ng direksyon habang gumagana ang pi
- [Maraming machine](machines.md): lahat ng computer mo sa iisang app
