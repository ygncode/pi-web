# Ayusin ang mga karaniwang problema

Magsimula sa command na ito sa pi. Ipinapakita nito kung tumatakbo ang pi-web, pati ang mga address nito:

```text
/pi-web status
```

Madalas na nakasulat sa log ang sanhi:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` at `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Wala. Paandarin ang `~/.pi/agent/bin/pi-web.exe` sa terminal para makita ang mga mensahe |

Kapag nag-ulat ng error ang pi o isa sa mga extension nito, ang nakalagay lang sa log ay kung ano ang pumalya, hindi ang mismong mensahe, dahil puwedeng may key sa mensahe. Makikita mo ang mensahe sa session sa pi-web. Puwede mo ring paandarin ang pi sa terminal sa folder ng session.

## Hindi bumubukas ang page

- **Hindi tumatakbo ang pi-web:** i-type ang `/pi-web start`.
- **"sessions directory not found":** beta.59 o mas luma ito, at wala pang nase-save na session ang pi sa computer na ito. I-update ang pi-web, o paandarin ang `pi`, magpadala ng mensahe, at paandarin ulit ang pi-web.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** wala ang folder na nakalagay sa setting na ito. Kung tama ang setting, paandarin ang pi nang isang beses gamit ito, o gawin ang folder. Kung hindi, itama ito sa `~/.config/pi-web/env`. Pagkatapos, paandarin ulit ang pi-web.
- **Sinasabi ng installer na "is installed, but it does not answer yet":** nandiyan na ang program, pero hindi sumagot ang pi-web habang hinihintay ito ng installer. Buksan ulit ang page. Kung ayaw pa ring bumukas, tingnan ang log sa itaas. Sa Windows, patakbuhin ang command na ipinapakita ng installer: makikita mo na ang mga mensahe sa window na iyon.
- **Sinasabi ng installer na "nothing starts it on this computer":** walang systemd na tumatakbo para sa user mo sa Linux na ito. Paandarin ang pi-web gamit ang command na ipinapakita ng installer. Hindi ito kusang aandar ulit pag-login.
- **May ibang program na gumagamit ng port 31415:** [palitan ang port](configuration.md#change-the-port).

## Humihingi ito ng token

I-type ang `/pi-web token` sa pi at ilagay ang ipapakita nito. Gumagawa ng token ang installer para makakonekta ang ibang device.

## "Tumatakbo ang pi-web na ito nang walang token"

Binuksan mo ang pi-web sa pamamagitan ng Tailscale o proxy, pero wala itong token. Sa pi sa computer na iyon, i-type ang `/pi-web set-token` na may sarili mong mahaba at random na text, at pagkatapos ay `/pi-web restart`.

## "Hindi kilala ng pi-web ang address na ito"

Tumatakbo ang pi-web nang walang token, at binuksan mo ito gamit ang pangalang hindi nito kilala, gaya ng `mini.lan`. Kung may `--insecure`, gamitin ang IP address ng computer. Kung wala, buksan ang `http://localhost:31415` sa mismong computer. Para magamit ang kahit anong pangalan, magtakda ng token gaya ng nakasulat sa itaas.

## Sa likod ng proxy, hindi naipapadala ang mga mensahe

Bumubukas ang pi-web, pero tinatanggihan nito ang token na inilalagay mo, mga mensahe, mga `!` command, mga bagong session at mga binagong setting. Puwede ring pumalya ang listahan ng model at ang git. Kailangang ipasa ng proxy mo ang address na ginamit sa pagtawag dito: ang `Host` header, kasama ang port. Sa nginx, iyon ay `proxy_set_header Host $http_host;`.

## May pusang tumatakip sa page

Iyon ang Cat Gatekeeper, na nagpapaalala sa iyong magpahinga at matulog. Tuloy pa rin ang trabaho ng pi. I-off ito o palitan ang mga oras sa **Mga Setting → Cat Gatekeeper**. Mga session lang ang tinatakpan ng pusa, kaya puwede mong buksan nang direkta ang `http://127.0.0.1:31415/settings?section=catGatekeeper`. O patakbuhin ito:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Hindi mabuksan ng phone ko ang address

1. Naka-on at nakakonekta ba ang Tailscale sa dalawang device?
2. Patakbuhin ang `tailscale serve status` sa terminal sa computer. Nakalista ba ang port 31415? Kung hindi, i-type ang `/pi-web restart` sa pi at tingnan ulit. Hindi sapat na patunay na gumagana ito dahil lang nakalagay ang address sa `/pi-web status`.
3. Wala pa rin? Tiyaking naka-enable ang MagicDNS at HTTPS sa [mga setting ng Tailscale](https://login.tailscale.com/admin/dns).
4. Sa Linux, patakbuhin nang isang beses ang `sudo tailscale set --operator=$USER`, at i-restart ang pi-web.
5. Gising ba ang computer (hindi naka-sleep)?

## Hindi dumarating ang mga notification

- Naka-on ba ang **Mga Setting → Mga Notification**, at pinayagan mo ba ang mga notification sa browser?
- Kailangan ng phone ang HTTPS address mula sa Tailscale. Sa iPhone o iPad, kailangan ding nasa home screen ang pi-web.
- Habang tinitingnan mo ang session na natapos, may tunog pero walang notification. Kapag nasa ibang bahagi ka ng pi-web, makakatanggap ka ng notification.
- May notification pero walang tunog? Hanggang isang tunog lang kada 30 segundo.
- Walang dumarating mula sa ibang machine? I-update ang pi-web doon at dito. Kung naputol ang koneksyon, puwedeng mahuli nang hanggang 5 minuto ang notification. Kapag lampas na roon, hindi na ito ipapakita.

## "Hindi tinanggap ng pi ang huling mensahe"

Ipinapakita ng linyang ito sa itaas ng message box kung ano ang sinabi ng pi tungkol sa problema, halimbawa, na may kulang na login. Ayusin iyon, saka ipadala ulit ang mensahe. Mawawala ang linya sa susunod na mensahe. Suriin muna ito bago mo i-post: puwedeng may key ito.

## May nawawalang model

Kung gumagana ito sa pi sa terminal pero hindi sa pi-web, malamang na variable sa `~/.zshrc` o `~/.bashrc` ang login nito. Hindi binabasa ng pi-web na umaandar pag-login ang mga file na iyon. Ilagay rin ang variable sa `~/.config/pi-web/env`, halimbawa:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Pagkatapos, i-type ang `/pi-web restart` sa pi. Ihihinto nito ang mga run na sinimulan ng pi-web. Kapag binago mo ang variable sa susunod, baguhin ito sa dalawang lugar.

**Kung extension ng pi ang nagdadagdag ng model,** puwedeng may kailangan itong program, gaya ng `claude`. Kailangang mahanap ng pi-web ang program na iyon:

- Mula beta.64, hinahanap din ng pi-web sa `~/.local/bin`, at sa Windows sa `%APPDATA%\npm`. Sa mas lumang bersyon sa Windows, puwedeng ito ang dahilan kung bakit hindi makita ang `claude`. I-update ang pi-web.
- Kung nasa ibang folder ang program, idagdag ang folder na iyon sa `PATH` sa `~/.config/pi-web/env`, at i-type ang `/pi-web restart` sa pi.
- Tiyaking naka-log in ka sa program. Pagkatapos, i-reload ang listahan gamit ang button sa itaas ng menu ng model.

## Nababasa ko ang session pero hindi ako makapagsulat dito

Wala na ang folder ng session, kaya hindi makapagtrabaho roon ang pi. Gawin ulit ang folder para maituloy ang session.

## May nawawalang session

- Baka nakatago ang proyekto nito: buksan ang **Pamahalaan ang mga Proyekto** at tingnan ang filter.
- Baka nasa **Arkibo** ito sa ibaba ng sidebar.
- Kung sa ibang lugar mo iniimbak ang mga session, tingnan ang [Environment file](configuration.md#environment-file).

## Walang button ng terminal

- Baka naka-off ito sa **Mga Setting → Terminal**.
- Walang terminal ang session na nasa ibang machine. Buksan ang pi-web ng machine na iyon.
- Sa phone, at sa tablet na naka-portrait, nasa menu ng session ito (**⋯**).

## Hindi naglo-load ang ikatlong tab

Sa `http://127.0.0.1`, kaunting koneksyon lang ang sabay-sabay na binubuksan ng browser, at may hawak na ilan ang bawat tab. Magsara ng isang tab, o gamitin ang HTTPS address mula sa Tailscale, na walang ganitong limitasyon.

## Nawawala o luma pa ang pi-web pagkatapos mag-install

"Installed" ang sabi ng pi, pero walang pi-web, o lumang bersyon pa rin pagkatapos mag-update. Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Paandarin ang pi sa terminal at i-type:

```text
/pi-web install
```

Kung hindi kilala ang command na iyon, beta.48 o mas luma ang package mo. [Ito na lang ang gamitin mong mga command](install.md#with-npm-12)

## Pumapalya ang update at lumalabas ang "this pi-web runs from"

Ang program lang na kasama ng pi package ang kayang i-update ng pi-web. Sa ibang paraan na-install ang sa iyo, halimbawa gamit ang script para sa pag-install nang walang pi. I-update ito sa ganoon ding paraan: [patakbuhin ulit ang script](install.md#install-without-the-pi-package).

## Pumapalya ang pag-install at lumalabas ang ENOTEMPTY

May mga folder na naiwan ang npm mula sa naunang pagsubok. Burahin ang mga ito at mag-install ulit:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Iba pang problema

[Ipasuri ito sa AI](llm-debug.md), magtanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), o [magbukas ng issue](https://github.com/ygncode/pi-web/issues) kasama ang bersyon mo (`/pi-web version`), ang system mo at ang mga linya mula sa log. Ang mga log mula sa beta.49 at mas luma ay puwedeng may mga error message na may key, kaya suriin muna ang mga iyon.
