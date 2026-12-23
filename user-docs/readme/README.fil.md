<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · **Filipino** · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

I-drive ang iyong [pi](https://pi.dev) coding agent mula sa iyong telepono, tablet, o laptop — kahit saan sa iyong network, o malayuan sa pamamagitan ng Tailscale.

Isang buong PWA ito, kaya maaari mo itong i-install at gamitin na parang native app sa kahit anong device. Isipin ito bilang sarili mong personal na AI workspace — tulad ng Cowork ng Claude, pero may iba't ibang modelo — makipag-chat sa iba't ibang modelo, mag-code mula sa iyong telepono, o gawin itong [personal na katulong](user-docs/en/personal-assistant.md) na naninirahan sa iyong makina.

Gawin itong sa iyo: palitan ang mga tema at font, at gamitin ito sa sarili mong wika — may kasamang maraming wika ang pi-web at maaari kang magdagdag ng sarili mo. Marami pang feature ang paparating, pero hindi ito magiging bloated: kahit anong hindi mo kailangan ay maaaring i-off sa mga setting.

</div>

> [!WARNING]
> Ang pi-web ay kasalukuyang nasa **beta**. Magbabago at masisira ang mga bagay!

> [!TIP]
> Bago ka lang dito? **[Basahin ang user guide →](user-docs/en/README.md)** para sa buong paglilibot sa mga feature, mga hakbang sa pag-install, at mga tip. ([Iba pang wika →](../README.md))

## Mga Screenshot

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## Paano Ito Magkakaugnay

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

- **pi** ay nagsusulat ng conversation JSONL sa `~/.pi/agent/sessions/` habang ito ay gumagana.
- **pi-web** ay isang Go server na nagbabasa ng mga file na iyon, nagre-render ng mga ito sa browser, at nag-i-stream ng live na mga update sa pamamagitan ng SSE.
- **pi --mode rpc** workers ang humahawak ng chat na pinasimulan ng browser — isa bawat session, inaalis pagkatapos ng 10 minutong idle.
- **fsnotify** ang nagbabantay sa sessions directory upang ang browser ay mag-reload sa loob ng mga millisecond pagkatapos ng bagong output.
- **Tailscale Serve** ang naglalathala ng localhost server bilang isang HTTPS endpoint sa iyong tailnet.

## Pag-install

```bash
pi install npm:@ygncode/pi-web@beta
```

Yun na — dina-download nito ang katugmang binary, nagse-set up ng auto-start, at nagrerehistro ng `/web`, `/pi-web`, `/remote`, at `/refresh` na mga command.

Kapag naka-install na, buksan ang `http://127.0.0.1:31415` sa iyong browser. Mula sa pi, gamitin ang `/web` upang agad na buksan ang kasalukuyang session sa iyong browser. Kung tumatakbo ang Tailscale sa iyong makina, awtomatikong naglalathala ng HTTPS endpoint ang pi-web sa iyong tailnet — gamitin ang `/remote` mula sa pi upang makakuha ng QR code at URL para sa kahit anong device sa iyong tailnet.

> **macOS remote access:** I-install at buksan ang Tailscale nang interactive, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos ay patakbuhin ang `/pi-web restart`, na sinusundan ng `/remote`.

Para sa manu-manong pag-install, binary downloads, o pag-build mula sa source, tingnan ang [user-docs/install.md](user-docs/en/install.md).

## Integrasyon ng Pi

Pagkatapos ng `pi install npm:@ygncode/pi-web@beta`, makukuha mo ang:

| Utos | Ano ang ginagawa nito |
|---------|--------------|
| `/web` | Buksan ang kasalukuyang session sa iyong browser (SSH-aware: nilalaktawan ang browser at URL lang ang ipinapakita) |
| `/pi-web` | Ipakita ang status, version, simulan/ihinto/i-restart ang server, o i-update |
| `/remote` | Ipakita ang QR code at URL para sa remote access sa pamamagitan ng Tailscale |
| `/refresh` | Kunin ang mga bagong mensaheng isinulat mula sa mga remote browser pabalik sa terminal session |

Ang **awtomatikong pagpapamagat** ng session ay nakapaloob sa pi-web mismo at kino-configure sa `/settings` page. Ito ay **naka-on bilang default** at awtomatikong pinapangalanan ang mga session. Maaari kang pumili:

- **Kailan magpapamagat** — isang beses bawat session, o sa bawat bagong mensahe (ang default).
- **Modelo ng pamagat** — isang libre, agarang **built-in word heuristic (walang AI)** bilang default, o pumili ng modelo (hal. isang maliit/mabilis) para sa mas matalinong mga pamagat na isinulat ng modelo.

Ang package ay nag-i-install din ng pi-web binary sa `~/.pi/agent/bin/pi-web` at nagse-set up ng auto-start sa pag-login.

## Auto-Start sa Pag-login

Ang `pi install npm:@ygncode/pi-web@beta` command ay awtomatikong nagse-set up nito:

| OS | Mekanismo |
|----|-----------|
| macOS | launchd plist sa `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service sa `~/.config/systemd/user/pi-web.service` |
| Windows | `HKCU` Run-key entry na naglulunsad ng nakatagong starter sa `~/.config/pi-web/` |

Upang magtakda ng token para sa remote access, lumikha ng `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Para sa higit pang mga detalye (manual setup, custom ports, non-loopback binds), tingnan ang [user-docs/install.md](user-docs/en/install.md).

## Pag-develop

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Patakbuhin ang sarili mong build

Upang magamit ang pinakabagong code bago ito i-release, patakbuhin ang build ng checkout na ito bilang iyong pangunahing pi-web:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ginagamit nito ang parehong service, port, token at data tulad ng normal na pag-install, kaya patuloy na gagana ang iyong Tailscale URL. Ang version ay ipinapakita bilang dev build (halimbawa `v0.0.1-beta.40-3-gabc1234`), at hinahayaan ng in-app updater ang mga dev build. Ang unang `make dev-install` ay iniingatan ang release binary bilang `~/.pi/agent/bin/pi-web.release`. Ang susunod na `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) ay nagbabalik ng release binary; patakbuhin muli ang `make dev-install` upang bumalik sa iyong build.
