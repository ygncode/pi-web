<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · **Filipino** · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Patakbuhin ang iyong [pi](https://pi.dev) coding agent mula sa iyong telepono, tablet, o laptop — kahit saan sa iyong network, o remote sa pamamagitan ng Tailscale.

Isa itong buong PWA, kaya maaari mo itong i-install at gamitin na parang native app sa kahit anong device. Isipin mo na lang ito bilang sarili mong personal na AI workspace — parang Cowork ng Claude, pero may iba't ibang modelo — makipag-chat sa iba't ibang modelo, mag-code mula sa iyong telepono, o gawin itong [personal na assistant](user-docs/en/personal-assistant.md) na nasa iyong makina.

Gawin itong sarili mo: palitan ang mga theme at font, at gamitin ito sa sarili mong wika — may kasamang maraming wika ang pi-web at maaari kang magdagdag ng sarili mo. Marami pang feature ang paparating, pero hindi ito magiging bloated: kahit anong hindi mo kailangan ay maaaring i-off sa settings.

</div>

> [!WARNING]
> Kasalukuyang nasa **beta** ang pi-web. Magbabago at masisira ang mga bagay!

> [!TIP]
> Bago ka ba rito? **[Basahin ang user guide →](user-docs/en/README.md)** para sa buong tour ng mga feature, mga hakbang sa pag-install, at mga tip. ([Iba pang wika →](../README.md))

## Mga Screenshot

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## Paano Ito Nagsasama-sama

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **Nagsusulat ang pi** ng conversation JSONL sa `~/.pi/agent/sessions/` habang gumagana.
- **Ang pi-web** ay isang Go server na nagbabasa ng mga file na iyon, nagre-render ng mga ito sa browser, at nag-stream ng live updates via SSE.
- Ang mga **pi --mode rpc** worker ang humahawak sa chat na sinimulan mula sa browser — isa bawat session, tinatapos pagkatapos ng 10 min na idle.
- Binabantayan ng **fsnotify** ang sessions directory para mag-reload ang browser sa loob ng ilang millisecond pagkatapos ng bagong output.
- Inilalathala ng **Tailscale Serve** ang localhost server bilang HTTPS endpoint sa iyong tailnet.

## Pag-install

```bash
pi install npm:@ygncode/pi-web@beta
```

Iyon na — ida-download nito ang katugmang binary, magse-set up ng auto‑start, at magrerehistro ng mga command na `/web`, `/pi-web`, `/remote`, at `/refresh`.

Pagkatapos ma-install, buksan ang `http://127.0.0.1:31415` sa iyong browser. Mula sa pi, gamitin ang `/web` para agad na mabuksan ang kasalukuyang session sa browser. Kung tumatakbo ang Tailscale sa iyong makina, awtomatikong naglalathala ang pi-web ng HTTPS endpoint sa iyong tailnet — gamitin ang `/remote` mula sa pi para makakuha ng QR code at URL para sa kahit anong device sa iyong tailnet.

> **macOS remote access:** I-install at buksan ang Tailscale nang interactive, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos, patakbuhin ang `/pi-web restart`, na sinusundan ng `/remote`.

Para sa manual na pag-install, pag-download ng binary, o pag-build mula sa source, tingnan ang [user-docs/install.md](user-docs/en/install.md).

## Integrasyon sa Pi

Pagkatapos ng `pi install npm:@ygncode/pi-web@beta`, makukuha mo ang:

| Command | Ginagawa nito |
|---------|--------------|
| `/web` | Buksan ang kasalukuyang session sa iyong browser (SSH-aware: nilalaktawan ang browser at ipinapakita lang ang URL) |
| `/pi-web` | Ipakita ang status, version, o binary path; i-start/itigil/i-restart ang server; ipakita o itakda ang access token; mag-update (nakalista ng `/pi-web help` ang mga subcommand) |
| `/remote` | Magpakita ng QR code at URL para sa remote access sa pamamagitan ng Tailscale |
| `/refresh` | Kunin ang mga bagong mensaheng isinulat mula sa remote browser pabalik sa terminal session |

Ang **auto-titling** ng session ay built in na sa pi-web mismo at naka-configure sa page na `/settings`. **Naka-on ito bilang default** at awtomatikong binibigyan ng pangalan ang mga session. Maaari kang pumili:

- **Kailan magbibigay ng title** — isang beses bawat session, o sa bawat bagong mensahe (ang default).
- **Modelo para sa title** — libre at instant na **built-in word heuristic (walang AI)** bilang default, o pumili ng modelo (hal. maliit/mabilis) para sa mas matalino at model-written na mga title.

Ini-install din ng package ang pi-web binary sa `~/.pi/agent/bin/pi-web` at nagse-set up ng auto-start sa pag-login.

## Auto-Start sa Pag-login

Awtomatikong isine-set up ito ng command na `pi install npm:@ygncode/pi-web@beta`:

| OS | Mekanismo |
|----|-----------|
| macOS | launchd plist sa `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service sa `~/.config/systemd/user/pi-web.service` |
| Windows | `HKCU` Run-key entry na naglulunsad ng hidden starter sa `~/.config/pi-web/` |

Para magtakda ng token para sa remote access, gumawa ng `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Para sa mas detalyadong info (manual setup, custom ports, non-loopback binds), tingnan ang [user-docs/install.md](user-docs/en/install.md).

## Pag-develop

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Patakbuhin ang sarili mong build

Para magamit ang pinakabagong code bago pa ito i-release, patakbuhin ang build ng checkout na ito bilang iyong pangunahing pi-web:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ginagamit nito ang parehong service, port, token at data tulad ng normal na pag-install, kaya patuloy na gumagana ang iyong Tailscale URL. Nagpapakita ang version bilang dev build (halimbawa `v0.0.1-beta.40-3-gabc1234`), at hindi ginagalaw ng in-app updater ang mga dev build. Itinatabi ng unang `make dev-install` ang release binary bilang `~/.pi/agent/bin/pi-web.release`. Ang susunod na `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) ay nagbabalik ng release binary; patakbuhin ulit ang `make dev-install` para bumalik sa sarili mong build.
