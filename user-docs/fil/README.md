# Magsimula sa pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

Ang pi-web ay web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa computer mo, katabi ng pi, at ipinapakita sa browser ang mga session mo sa pi. Puwede mong basahin at ituloy ang mga ito, at magsimula ng mga bago, mula sa computer na iyon o mula sa phone mo.

[![Nagpapadala ng mensahe sa pi-web, at isa-isang lumalabas sa panel sa kanan ang mga hakbang ng sagot](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Pag-install

**Wala ka pang pi?** [Isang linya lang ang mag-i-install ng pi at pi-web](install.md). Kung mayroon ka nang [pi](https://pi.dev), patakbuhin ito sa terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Dina-download nito ang pi-web, pinapatakbo ito, at pinapatakbo ulit tuwing magla-log in ka. **Kung npm 12 ang gamit mo,** buksan ang pi at i-type nang isang beses ang `/pi-web install`. Tingnan ang bersyon gamit ang `npm -v`. [Bakit](install.md#with-npm-12) Gumagana ito sa macOS, Linux at Windows. [Iba pang paraan ng pag-install](install.md)

## Buksan ito

- **Sa parehong computer:** pumunta sa `http://127.0.0.1:31415`, o i-type ang `/web` sa pi para buksan ang session na kinaroroonan mo. Kung humingi ng token ang pi-web, ipapakita ito ng `/pi-web token` sa pi.
- **Sa phone mo:** ikonekta ang dalawang device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi at i-scan ang code. [Gamitin ang pi sa phone](phone.md)

Wala ka pang session? Hihingi ang pi-web ng folder ng proyekto at doon sisimulan ang una mong session. Nakalista na ang mga session na sinimulan mo sa terminal.

## Ano ang magagawa mo sa pi-web

| Gusto mong… | Basahin |
|---|---|
| Magtrabaho mula sa sofa o sa tren | [Gamitin ang pi sa phone](phone.md) |
| Magpadala ng mga mensahe, larawan at command, o mag-iba ng direksyon habang nagtatrabaho ang pi | [Makipag-chat sa pi](chat.md) |
| Makita kung ano ang ginawa ng pi, hakbang-hakbang | [Subaybayan ang trabaho](follow-work.md) |
| Suriin ang code bago ito i-commit, o ipapaliwanag ito | [Suriin ang mga pagbabago](review-changes.md) |
| Basahin at i-edit ang mga file ng proyekto | [Ang tab na Mga File](follow-work.md#look-through-the-files-of-a-project) |
| Tingnan ang app na binubuo ng pi | [I-preview ang tumatakbong app](preview.md) |
| Mag-type ng mga command nang ikaw mismo | [Gumamit ng terminal](browser-terminal.md) |
| Hanapin, i-fork, i-archive o i-download ang session | [Pamahalaan ang mga session](sessions.md) |
| Magpatakbo ng prompt tuwing umaga | [Mga Iskedyul](schedules.md) |
| Gamitin ang pi sa ilang computer mula sa iisang page | [Maraming machine](machines.md) |
| Hayaan ang isang session na magsimula at tumingin ng iba pa | [Session na namamahala ng iba](manage-sessions.md) |
| Magpalipat-lipat sa terminal at browser | [Terminal at browser](terminal.md) |
| Magkaroon ng assistant para sa higit pa sa code | [Personal na assistant](personal-assistant.md) |
| Pumili ng mga model, o bigyan ang pi ng dagdag na tool | [Mga model at MCP](models-and-mcp.md) |
| Iayon ang itsura sa gusto mo | [Mga tema, font at wika](customize.md) |
| Hayaan ang pi na kontrolin ang pi-web para sa iyo | [pi-web-ctl](pi-web-ctl.md) |

## Mabuting malaman

- **Nasa beta pa ang pi-web.** May mga nagbabago, at kung minsan ay nasisira. Kung may hindi gumagana, magsimula sa [Pag-troubleshoot](troubleshooting.md).
- **Proyekto ito ng komunidad.** Hindi ito gawa ng mga gumawa ng pi.
- **Sinumang makakapagbukas ng pi-web mo ay makakapagpatakbo ng mga command sa computer mo,** dahil kaya iyon ng pi. Basahin ang [Seguridad](security.md) bago ka mag-share ng address.
- **Maaaring may pusang tumakip sa page.** Pinagpapahinga ka nito pagkalipas ng 25 minuto, at pinatutulog ka pagsapit ng 23:00. Puwede mong baguhin ang mga oras o i-off ito sa **Mga Setting → Cat Gatekeeper**.

## Suportahan ang proyekto

Libre at open source ang pi-web. Makakatulong ka sa pamamagitan ng [star sa GitHub](https://github.com/ygncode/pi-web), [sponsorship](https://github.com/sponsors/setkyar) o [kape](https://buymeacoffee.com/setkyar). Welcome ang mga tanong sa [grupo sa Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
