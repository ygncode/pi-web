# Magsimula sa pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

Ang pi-web ay web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa computer mo, katabi ng pi, at ipinapakita sa browser ang mga session mo sa pi. Puwede mong basahin ang mga ito, ituloy, at magsimula ng mga bago, mula sa computer na iyon o mula sa phone mo.

[![May ipinapadalang mensahe sa pi-web, at isa-isang lumalabas sa panel sa kanan ang mga hakbang ng sagot](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Pag-install

Kailangan mo muna ng [pi](https://pi.dev). Pagkatapos, patakbuhin ito sa terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Dina-download nito ang pi-web, sinisimulan, at sinisimulan ulit tuwing magla-log in ka. **Kung npm 12 ang gamit mo,** buksan ang pi at i-type nang isang beses ang `/pi-web install`. Tingnan ang bersyon gamit ang `npm -v`. [Bakit](install.md#with-npm-12) Gumagana ito sa macOS, Linux at Windows. [Iba pang paraan ng pag-install](install.md)

## Buksan ito

- **Sa parehong computer:** pumunta sa `http://127.0.0.1:31415`, o i-type ang `/web` sa pi para buksan ang session na kinaroroonan mo. Kung humingi ng Token ang pi-web, ipapakita ito ng `/pi-web token` sa pi.
- **Sa phone mo:** ikonekta ang dalawang device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi at i-scan ang code. [Gamitin ang pi sa phone](phone.md)

Wala ka pang session? Hihingi ang pi-web ng folder ng proyekto at doon sisimulan ang una mong session. Nakalista na ang mga session na sinimulan mo sa terminal.

## Ano ang magagawa mo sa pi-web

| Gusto mong… | Basahin |
|---|---|
| Magtrabaho mula sa sofa o sa tren | [Gamitin ang pi sa phone](phone.md) |
| Magpadala ng mga mensahe, larawan at command, o magbago ng direksyon habang nagtatrabaho ang pi | [Makipag-chat sa pi](chat.md) |
| Makita ang ginawa ng pi, hakbang-hakbang | [Subaybayan ang trabaho](follow-work.md) |
| Suriin ang code bago ito i-commit, o ipapaliwanag ito | [Suriin ang mga pagbabago](review-changes.md) |
| Basahin at i-edit ang mga file ng proyekto | [Ang tab na Mga File](follow-work.md#look-through-the-files-of-a-project) |
| Tingnan ang app na binubuo ng pi | [I-preview ang tumatakbong app](preview.md) |
| Ikaw mismo ang mag-type ng mga command | [Gumamit ng terminal](browser-terminal.md) |
| Maghanap, mag-fork, mag-arkibo o mag-download ng session | [Pamahalaan ang mga session](sessions.md) |
| Magpatakbo ng prompt tuwing umaga | [Mga Iskedyul](schedules.md) |
| Gamitin ang pi sa ilang computer mula sa iisang page | [Maraming machine](machines.md) |
| Hayaan ang isang session na magsimula at mag-check ng iba | [Session na namamahala ng iba](manage-sessions.md) |
| Magpabalik-balik sa terminal at browser | [Terminal at browser](terminal.md) |
| Magkaroon ng assistant na hindi lang pang-code | [Personal na assistant](personal-assistant.md) |
| Pumili ng mga model, o bigyan ang pi ng mas maraming tool | [Mga model at MCP server](models-and-mcp.md) |
| Iayon ang itsura sa gusto mo | [Mga tema, font at wika](customize.md) |
| Hayaan ang pi na kontrolin ang pi-web para sa iyo | [pi-web-ctl](pi-web-ctl.md) |

## Mabuting malaman

- **Nasa beta pa ang pi-web.** May mga nagbabago, at minsan may nasisira. Kung may hindi gumagana, magsimula sa [Pag-troubleshoot](troubleshooting.md).
- **Proyekto ito ng komunidad.** Hindi ito gawa ng mga gumawa ng pi.
- **Sinumang makakapagbukas ng pi-web mo ay makakapagpatakbo ng mga command sa computer mo,** dahil kaya iyon ng pi. Basahin ang [Seguridad](security.md) bago ka magbahagi ng address.
- **Maaaring may pusang tumakip sa page.** Pinagpapahinga ka nito pagkalipas ng 25 minuto, at pinatutulog ka pagsapit ng 23:00. Puwede mong baguhin ang mga oras o i-off ito sa **Mga Setting → Cat Gatekeeper**.

## Suportahan ang proyekto

Libre at open source ang pi-web. Makakatulong ka sa pamamagitan ng [star sa GitHub](https://github.com/ygncode/pi-web), [sponsorship](https://github.com/sponsors/setkyar) o [kape](https://buymeacoffee.com/setkyar). Bukas ang [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9) para sa mga tanong.
