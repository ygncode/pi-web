# Magsimula sa pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · **Filipino** · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

Ang pi-web ay web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa iyong computer, katabi ng pi, at ipinapakita nito ang iyong mga session sa pi sa browser. Puwede mong basahin at ipagpatuloy ang mga ito, at puwede ka ring magsimula ng bago, mula sa computer na iyon o sa iyong phone.

[![Nagpapadala ng mensahe sa pi-web, at isa-isang lumalabas ang mga hakbang ng sagot sa isang panel sa kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Pag-install

Kailangan mo muna ang [pi](https://pi.dev). Pagkatapos, patakbuhin ito sa terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Dina-download nito ang pi-web, sinisimulan ito, at sinisimulan ulit tuwing magla-log in ka. **Kung npm 12 ang gamit mo,** buksan ang pi at i-type ang `/pi-web install` nang isang beses. Tingnan ang bersyon gamit ang `npm -v`. [Bakit](install.md#with-npm-12) Gumagana ito sa macOS, Linux at Windows. [Iba pang paraan ng pag-install](install.md)

## Buksan ito

- **Sa parehong computer:** pumunta sa `http://127.0.0.1:31415`, o i-type ang `/web` sa pi para buksan ang session na ginagamit mo. Kung humingi ng token ang pi-web, ipapakita ito ng `/pi-web token` sa pi.
- **Sa iyong phone:** ikonekta ang parehong device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi at i-scan ang code. [Gamitin ang pi sa phone](phone.md)

Wala ka pang session? Hihingi ang pi-web ng folder ng proyekto at doon nito sisimulan ang una mong session. Nakalista na ang mga session na sinimulan mo sa terminal.

## Ano ang magagawa mo sa pi-web

| Gusto mong… | Basahin |
|---|---|
| Magtrabaho mula sa sofa o sa tren | [Gamitin ang pi sa phone](phone.md) |
| Magpadala ng mga mensahe, larawan at command, o magbago ng direksyon habang nagtatrabaho ang pi | [Makipag-chat sa pi](chat.md) |
| Makita ang ginawa ng pi, hakbang-hakbang | [Subaybayan ang trabaho](follow-work.md) |
| Suriin ang code bago ito i-commit, o ipaliwanag ito sa iyo | [Suriin ang mga pagbabago](review-changes.md) |
| Basahin at i-edit ang mga file ng isang proyekto | [Ang tab na Mga File](follow-work.md#look-through-the-files-of-a-project) |
| Tingnan ang app na ginagawa ng pi | [I-preview ang tumatakbong app](preview.md) |
| Ikaw mismo ang mag-type ng mga command | [Gumamit ng terminal](browser-terminal.md) |
| Maghanap, mag-fork, mag-archive o mag-download ng session | [Pamahalaan ang mga session](sessions.md) |
| Magpatakbo ng prompt tuwing umaga | [Mga Iskedyul](schedules.md) |
| Gamitin ang pi sa ilang computer mula sa iisang page | [Maraming machine](machines.md) |
| Hayaan ang isang session na magsimula at mag-check ng iba | [Session na namamahala ng iba](manage-sessions.md) |
| Magpalipat-lipat sa terminal at browser | [Terminal at browser](terminal.md) |
| Magkaroon ng assistant na hindi lang para sa code | [Personal na assistant](personal-assistant.md) |
| Pumili ng mga model, o bigyan ang pi ng dagdag na tool | [Mga model at MCP server](models-and-mcp.md) |
| Iayon ang hitsura nito sa gusto mo | [Mga tema, font at wika](customize.md) |
| Hayaan ang pi na kontrolin ang pi-web para sa iyo | [pi-web-ctl](pi-web-ctl.md) |

## Magandang malaman

- **Mula sa mas lumang bersyon ang ilang larawan sa mga gabay na ito.** Makikita pa sa mga ito ang **Mga Iskedyul** sa itaas ng page. Nasa menu ng session (**⋯**) na ito ngayon, at may bagong button para sa [terminal](browser-terminal.md).
- **Nasa beta ang pi-web.** May mga nagbabago, at minsan ay may nasisira. Kung may hindi gumagana, magsimula sa [Pag-troubleshoot](troubleshooting.md).
- **Proyekto ito ng komunidad.** Hindi ito gawa ng mga gumawa ng pi.
- **Ang sinumang makakapagbukas ng iyong pi-web ay makakapagpatakbo ng mga command sa iyong computer,** dahil kaya iyon ng pi. Basahin ang [Seguridad](security.md) bago ka magbahagi ng address.
- **Maaaring may pusang tumakip sa page.** Pinapaalalahanan ka nitong magpahinga pagkalipas ng 25 minuto, at matulog pagsapit ng 23:00. Puwede mong baguhin ang mga oras o i-off ito sa **Mga Setting → Cat Gatekeeper**.

## Suportahan ang proyekto

Libre at open source ang pi-web. Makakatulong ka sa pamamagitan ng [star sa GitHub](https://github.com/ygncode/pi-web), [sponsorship](https://github.com/sponsors/setkyar) o [kape](https://buymeacoffee.com/setkyar). Malugod na tinatanggap ang mga tanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9).
