# Ayusin ang mga karaniwang problema

Magsimula sa command na ito sa pi. Ipinapakita nito kung tumatakbo ang pi-web, at ang mga address nito:

```text
/pi-web status
```

Madalas na makikita sa log ang dahilan:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` at `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Wala. Patakbuhin ang `~/.pi/agent/bin/pi-web.exe` sa terminal para makita ang mga mensahe |

## Hindi nagbubukas ang page

- **Hindi tumatakbo ang pi-web:** i-type ang `/pi-web start`.
- **"sessions directory not found":** wala pang nai-save na session ang pi sa computer na ito. Simulan ang `pi`, magpadala ng mensahe, tapos patakbuhin ulit ang pi-web.
- **May ibang program na gumagamit ng port 31415:** [palitan ang port](configuration.md#change-the-port).

## Humihingi ito ng token

I-type ang `/pi-web token` sa pi at ilagay ang lalabas dito. Gumagawa ang installer ng token para makakonekta ang ibang device.

## May pusang nakatakip sa page

Iyon ang Cat Gatekeeper, na nagpapaalala sa iyo na magpahinga at matulog. Tuloy pa rin sa pagtatrabaho ang pi. I-off ito o palitan ang oras sa **Mga Setting → Cat Gatekeeper**. Mga session lang ang tinatakpan ng pusa, kaya puwede mong buksan nang direkta ang `http://127.0.0.1:31415/settings?section=catGatekeeper`. O patakbuhin ito:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Hindi mabuksan ng phone ko ang address

1. Naka-on at nakakonekta ba ang Tailscale sa parehong device?
2. Patakbuhin ang `tailscale serve status` sa terminal sa computer. Nakalista ba ang port 31415? Kung hindi, i-type ang `/pi-web restart` sa pi at tingnan ulit. Hindi sapat ang address sa `/pi-web status` para matiyak na gumagana ito.
3. Wala pa rin? Tiyaking naka-enable ang MagicDNS at HTTPS sa [mga setting ng Tailscale](https://login.tailscale.com/admin/dns).
4. Sa Linux, patakbuhin nang isang beses ang `sudo tailscale set --operator=$USER`, tapos i-restart ang pi-web.
5. Gising ba ang computer?

## Walang dumarating na mga notification

- Naka-on ba ang **Mga Setting → Mga Notification**, at pinayagan mo ba ang mga notification sa browser?
- Kailangan ng phone ng HTTPS address mula sa Tailscale. Sa iPhone o iPad, kailangan ding nasa home screen ang pi-web.
- Habang nakatingin ka sa pi-web, may tunog pero walang notification.

## May nawawalang model

Kung gumagana ito sa pi sa terminal pero hindi sa pi-web, malamang na nakalagay ang kredensyal nito bilang variable sa `~/.zshrc` o `~/.bashrc`. Hindi binabasa ng pi-web na nagsisimula sa pag-login ang mga file na iyon. Ilagay rin ang variable sa `~/.config/pi-web/env`, halimbawa:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Pagkatapos, i-type ang `/pi-web restart` sa pi. Pinapahinto nito ang mga pagpapatakbo na sinimulan ng pi-web. Kung papalitan mo ang variable sa susunod, palitan ito sa parehong lugar.

## Nababasa ko ang isang session pero hindi ako makapagsulat dito

Wala na ang folder ng session, kaya hindi makapagtrabaho ang pi roon. Gawin ulit ang folder para maituloy ang session.

## May nawawalang session

- Baka nakatago ang proyekto nito: buksan ang **Pamahalaan ang mga Proyekto** at tingnan ang filter.
- Baka nasa **Arkibo** ito sa ibaba ng sidebar.
- Kung sa ibang lugar mo sine-save ang mga session, tingnan ang [Environment file](configuration.md#environment-file).

## Hindi naglo-load ang ikatlong tab

Sa `http://127.0.0.1`, kakaunting koneksyon lang ang sabay na binubuksan ng browser, at gumagamit ng ilan ang bawat tab. Magsara ng isang tab, o gamitin ang HTTPS address mula sa Tailscale, na walang ganitong limitasyon.

## Nawawala o luma pa rin ang pi-web pagkatapos i-install

Sinasabi ng pi na "Installed", pero walang pi-web, o luma pa rin ang bersyon pagkatapos mag-update. Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Simulan ang pi sa terminal at i-type:

```text
/pi-web install
```

Kung hindi kilala ang command na iyon, beta.48 o mas luma pa ang package mo. [Gamitin na lang ang mga command na ito](install.md#with-npm-12)

## Nabigo ang update na may mensaheng "this pi-web runs from"

Ang program lang na kasama sa pi package ang kayang i-update ng pi-web. Sa ibang paraan na-install ang sa iyo, halimbawa sa pamamagitan ng script para sa pag-install nang walang pi. I-update ito sa parehong paraan: [patakbuhin ulit ang script](install.md#install-without-the-pi-package).

## Nabigo ang pag-install na may ENOTEMPTY

May naiwang mga folder ang npm mula sa naunang pagsubok. Burahin ang mga ito at mag-install ulit:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Ibang problema

[Ipasuri ito sa AI](llm-debug.md), magtanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), o [magbukas ng issue](https://github.com/ygncode/pi-web/issues) na may kasamang bersyon mo (`/pi-web version`), system mo, at mga linya mula sa log.
