# Magsimula sa pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

Ang pi-web ay isang web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa iyong computer, kasabay ng pi, at ipinapakita ang mga session mo sa pi sa browser. Mababasa mo ang mga ito, maitutuloy, at makakapagsimula ng bago mula sa computer na iyon o sa telepono mo.

[![Nagpadala ng mensahe sa pi-web, at isa-isang lumalabas ang mga hakbang ng sagot sa panel sa kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## I-install

Kailangan mo muna ng [pi](https://pi.dev). Pagkatapos, patakbuhin ito sa terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Ida-download nito ang pi-web, sisimulan ito, at awtomatikong sisimulan ulit tuwing magla-log in ka. **Sa npm 12,** simulan ang pi at i-type nang isang beses ang `/pi-web install`. Tingnan gamit ang `npm -v`. [Bakit](install.md#with-npm-12) Gumagana ito sa macOS, Linux, at Windows. [Iba pang paraan ng pag-install](install.md)

## Buksan ito

- **Sa parehong computer:** pumunta sa `http://127.0.0.1:31415`, o i-type ang `/web` sa pi para buksan ang session kung nasaan ka. Kung hihingi ng token ang pi-web, ipapakita ito ng `/pi-web token` sa pi.
- **Sa telepono mo:** ikonekta ang parehong device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi, at i-scan ang code. [Gamitin ang pi sa telepono](phone.md)

Wala pang session? Hihingi ang pi-web ng folder ng proyekto at sisimulan doon ang una mong session. Nakalista na ang mga session na sinimulan mo sa terminal.

## Ano ang magagawa mo sa pi-web

| Gusto mong… | Basahin |
|---|---|
| Magtrabaho mula sa sofa o sa tren | [Gamitin ang pi sa telepono](phone.md) |
| Magpadala ng mga mensahe, larawan, at command, o magbago ng direksyon habang gumagawa ang pi | [Mag-chat sa pi](chat.md) |
| Makita nang hakbang-hakbang kung ano ang ginawa ng pi | [Subaybayan ang gawa](follow-work.md) |
| Suriin ang code bago ito i-commit | [Suriin ang mga pagbabago](review-changes.md) |
| Maghanap, mag-fork, mag-arkibo, o mag-download ng session | [Pamahalaan ang mga session](sessions.md) |
| Magpatakbo ng prompt tuwing umaga | [Mga Iskedyul](schedules.md) |
| Gumamit ng pi sa ilang computer mula sa iisang page | [Ilang machine](machines.md) |
| Hayaang magsimula at mag-check ng ibang session ang isang session | [Isang session, namamahala sa iba](manage-sessions.md) |
| Magpalipat-lipat sa terminal at browser | [Terminal at browser](terminal.md) |
| Magkaroon ng assistant para sa iba pang bagay bukod sa code | [Personal na assistant](personal-assistant.md) |
| Pumili ng mga model, o bigyan ang pi ng mas maraming tool | [Mga model at MCP server](models-and-mcp.md) |
| Ibagay ang hitsura sa gusto mo | [Mga tema, font, at wika](customize.md) |
| Hayaang kontrolin ng pi ang pi-web para sa iyo | [pi-web-ctl](pi-web-ctl.md) |

## Magandang malaman

- **Nasa beta ang pi-web.** May mga nagbabago, at minsan ay may nasisira. Kung may hindi gumagana, magsimula sa [Pag-troubleshoot](troubleshooting.md).
- **Proyekto ito ng komunidad.** Hindi ito gawa ng mga gumawa ng pi.
- **Sinumang makakabukas ng iyong pi-web ay makakapagpatakbo ng mga command sa iyong computer,** dahil kaya itong gawin ng pi. Basahin muna ang [Seguridad](security.md) bago magbahagi ng address.
- **Maaaring takpan ng pusa ang page.** Hihikayatin ka nitong magpahinga pagkalipas ng 25 minuto, at matulog pagsapit ng 23:00. Maaari mong baguhin ang mga oras o i-off ito sa **Mga Setting → Cat Gatekeeper**.

## Suportahan ang proyekto

Libre at open source ang pi-web. Makakatulong ka sa pamamagitan ng [star sa GitHub](https://github.com/ygncode/pi-web), [sponsorship](https://github.com/sponsors/setkyar), o [kape](https://buymeacoffee.com/setkyar). Welcome ang mga tanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9).
