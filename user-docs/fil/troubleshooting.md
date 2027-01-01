# Ayusin ang mga karaniwang problema

Magsimula sa command na ito sa pi. Ipinapakita nito kung tumatakbo ang pi-web, at ang mga address nito:

```text
/pi-web status
```

Madalas na nakasulat sa log ang sanhi:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` at `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Wala. Simulan ang `~/.pi/agent/bin/pi-web.exe` sa isang terminal para makita ang mga mensahe |

Kung may iniulat na error ang pi o isa sa mga extension nito, ang nakasulat lang sa log ay kung ano ang pumalya, hindi ang mismong mensahe, dahil puwedeng may key sa mensahe. Makikita mo ang mensahe sa session sa pi-web, o simulan ang pi sa isang terminal sa folder ng session.

## Hindi bumubukas ang page

- **Hindi tumatakbo ang pi-web:** i-type ang `/pi-web start`.
- **"sessions directory not found":** beta.59 o mas luma ito, at wala pang nase-save na session ang pi sa computer na ito. I-update ang pi-web, o simulan ang `pi`, magpadala ng mensahe, at simulan ulit ang pi-web.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** wala ang folder na nasa setting na ito. Kung tama ang setting, simulan nang isang beses ang pi gamit ito, o gawin ang folder. Kung hindi, itama ito sa `~/.config/pi-web/env`. Pagkatapos, simulan ulit ang pi-web.
- **Sabi ng installer, "is installed, but it does not answer yet":** naroon na ang program, pero hindi sumagot ang pi-web habang hinihintay ito ng installer. Buksan ulit ang page. Kung hindi pa rin ito bumukas, tingnan ang log sa itaas. Sa Windows, patakbuhin ang command na ipinapakita ng installer: makikita mo ang mga mensahe sa window na iyon.
- **Sabi ng installer, "nothing starts it on this computer":** walang tumatakbong systemd para sa user mo sa Linux na ito. Simulan ang pi-web gamit ang command na ipinapakita ng installer. Hindi ito kusang magsisimula ulit sa pag-login.
- **May ibang program na gumagamit ng port 31415:** [palitan ang port](configuration.md#change-the-port).

## Humihingi ito ng token

I-type ang `/pi-web token` sa pi at ilagay ang ipinapakita nito. Gumagawa ang installer ng token para makakonekta ang ibang mga device.

## "Tumatakbo nang walang token ang pi-web na ito"

Binuksan mo ang pi-web sa pamamagitan ng Tailscale o isang proxy, pero wala itong token. Sa pi sa computer na iyon, i-type ang `/pi-web set-token` na may kasunod na mahabang random na text na ikaw ang gumawa, at pagkatapos ay ang `/pi-web restart`.

## "Hindi kilala ng pi-web ang address na ito"

Tumatakbo ang pi-web nang walang token, at binuksan mo ito gamit ang pangalang hindi nito kilala, gaya ng `mini.lan`. Kung may `--insecure`, gamitin ang IP address ng computer. Kung wala, buksan ang `http://localhost:31415` sa mismong computer. Para magamit ang kahit anong pangalan, magtakda ng token, gaya ng inilarawan sa itaas.

## Sa likod ng proxy, hindi naipapadala ang mga mensahe

Bumubukas ang pi-web, pero tinatanggihan nito ang token na inilalagay mo, mga mensahe, mga `!` command, mga bagong session at mga binagong setting. Puwede ring pumalya ang listahan ng mga model at ang git. Kailangang ipasa ng proxy mo ang address na ginamit para tawagin ito: ang `Host` header, kasama ang port. Sa nginx, ito ay `proxy_set_header Host $http_host;`.

## May pusang nakatakip sa page

Iyan ang Cat Gatekeeper, na nagpapaalala sa iyong magpahinga at matulog. Patuloy na gumagana ang pi. I-off ito o baguhin ang mga oras sa **Mga Setting → Cat Gatekeeper**. Mga session lang ang tinatakpan ng pusa, kaya puwede mong buksan nang direkta ang `http://127.0.0.1:31415/settings?section=catGatekeeper`. O patakbuhin ito:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Hindi mabuksan ng phone ko ang address

1. Naka-on at nakakonekta ba ang Tailscale sa parehong device?
2. Patakbuhin ang `tailscale serve status` sa isang terminal sa computer. Nakalista ba ang port 31415? Kung hindi, i-type ang `/pi-web restart` sa pi at tingnan ulit. Hindi patunay na gumagana ang address dahil lang nasa `/pi-web status` ito.
3. Wala pa rin? Tiyaking naka-enable ang MagicDNS at HTTPS sa [mga setting ng Tailscale](https://login.tailscale.com/admin/dns).
4. Sa Linux, patakbuhin nang isang beses ang `sudo tailscale set --operator=$USER`, at i-restart ang pi-web.
5. Gising ba ang computer?

## Hindi dumarating ang mga notification

- Naka-on ba ang **Mga Setting → Mga Notification**, at pinayagan mo ba ang mga notification sa browser?
- Kailangan ng phone ang HTTPS address mula sa Tailscale. Sa iPhone o iPad, kailangan ding nasa home screen ang pi-web.
- Habang tinitingnan mo ang session na natapos, may tunog pero walang notification. Kahit saan pa sa pi-web, matatanggap mo ang notification.
- May notification pero walang tunog? Hanggang isang tunog lang ang maririnig sa bawat 30 segundo.
- Walang dumarating mula sa ibang machine? I-update ang pi-web doon at sa machine na ito. Kung naputol ang koneksyon, puwedeng mahuli ang notification nang hanggang 5 minuto. Lampas doon, hindi na ito ipapadala.

## "Hindi tinanggap ng pi ang huling mensahe"

Ipinapakita ng linyang ito sa itaas ng kahon ng mensahe kung ano ang sinabi ng pi tungkol sa problema, halimbawa, na may kulang na login. Lutasin iyon, saka ipadala ulit ang mensahe. Mawawala ang linya sa susunod na mensahe. Basahin muna ito nang mabuti bago mo i-post: puwedeng may key ito.

## May kulang na model

Kung gumagana ito sa pi sa terminal pero hindi sa pi-web, malamang na ang login nito ay isang variable sa `~/.zshrc` o `~/.bashrc`. Hindi binabasa ng pi-web ang mga file na iyon kapag nagsisimula ito sa pag-login. Ilagay rin ang variable sa `~/.config/pi-web/env`, halimbawa:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Pagkatapos, i-type ang `/pi-web restart` sa pi. Ititigil nito ang mga run na sinimulan ng pi-web. Kung babaguhin mo ang variable sa ibang pagkakataon, baguhin ito sa parehong lugar.

## Nababasa ko ang isang session pero hindi ako makapagsulat dito

Wala na ang folder ng session, kaya hindi makapagtrabaho roon ang pi. Gawin ulit ang folder para maipagpatuloy ang session.

## May nawawalang session

- Baka nakatago ang proyekto nito: buksan ang **Pamahalaan ang mga Proyekto** at tingnan ang filter.
- Baka nasa **Arkibo** ito sa ibaba ng sidebar.
- Kung sa ibang lugar mo iniimbak ang mga session, tingnan ang [Environment file](configuration.md#environment-file).

## Walang button ng terminal

- Baka naka-off ito sa **Mga Setting → Terminal**.
- Walang terminal ang session na nasa ibang machine. Buksan ang pi-web ng machine na iyon.
- Sa phone, at sa tablet na naka-portrait, nasa menu ng session ito (**⋯**).

## Hindi naglo-load ang ikatlong tab

Sa `http://127.0.0.1`, iilang koneksyon lang ang sabay-sabay na binubuksan ng browser, at may hawak na ilan ang bawat tab. Magsara ng isang tab, o gamitin ang HTTPS address mula sa Tailscale, na walang ganitong limitasyon.

## Wala o luma ang pi-web pagkatapos mag-install

Sabi ng pi, "Installed", pero walang pi-web, o lumang bersyon pa rin pagkatapos ng update. Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Simulan ang pi sa isang terminal at i-type ang:

```text
/pi-web install
```

Kung hindi kilala ang command na iyon, beta.48 o mas luma ang package mo. [Ang mga command na ito ang gamitin](install.md#with-npm-12)

## Pumapalya ang update at lumalabas ang "this pi-web runs from"

Ang program lang na kasama ng pi package ang kayang i-update ng pi-web. Sa ibang paraan na-install ang sa iyo, halimbawa, gamit ang script para sa pag-install nang walang pi. I-update ito sa parehong paraan: [patakbuhin ulit ang script](install.md#install-without-the-pi-package).

## Pumapalya ang pag-install dahil sa ENOTEMPTY

May mga folder na naiwan ng npm mula sa naunang pagsubok. Alisin ang mga iyon at mag-install ulit:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Iba pang problema

[Ipatingin ito sa AI](llm-debug.md), magtanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), o [magbukas ng issue](https://github.com/ygncode/pi-web/issues) kasama ang bersyon mo (`/pi-web version`), ang system mo at ang mga linya mula sa log. Ang mga log mula sa beta.49 at mas luma ay puwedeng maglaman ng mga mensahe ng error na may key, kaya basahin muna nang mabuti ang mga iyon.
