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

Patakbuhin ang iyong [pi](https://pi.dev) coding agent mula sa iyong telepono, tablet, o laptop — saanman sa iyong network, o nang malayuan gamit ang Tailscale.

Isa itong ganap na PWA, kaya maaari mo itong i-install at gamitin na parang native app sa anumang device. Ituring mo itong sarili mong personal na AI workspace — tulad ng Cowork ng Claude, pero may iba't ibang modelo — makipag-chat sa iba't ibang modelo, mag-code mula sa iyong telepono, o gawin itong [personal na assistant](../en/personal-assistant.md) na nakatira sa iyong machine.

Iangkop ito sa iyo: magpalit ng mga tema at font, at gamitin ito sa sarili mong wika — may kasama nang maraming wika ang pi-web at maaari kang magdagdag ng sarili mo. Marami pang feature ang paparating, pero hindi ito magiging mabigat: anumang hindi mo kailangan ay maaaring i-off sa settings.

</div>

> [!WARNING]
> Ang pi-web ay kasalukuyang nasa **beta**. May mga bagay na magbabago at masisira!

> [!TIP]
> Bago ka ba rito? **[Basahin ang gabay para sa user →](../en/README.md)** para sa kumpletong paglilibot sa mga feature, mga hakbang sa pag-install, at mga tip. ([Iba pang mga wika →](../README.md))

## Mga Screenshot

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## Paano Ito Nagtutulungan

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

- Ang **pi** ay nagsusulat ng JSONL ng usapan sa `~/.pi/agent/sessions/` habang gumagana ito.
- Ang **pi-web** ay isang Go server na nagbabasa ng mga file na iyon, nire-render ang mga ito sa browser, at nag-i-stream ng mga live na update sa pamamagitan ng SSE.
- Ang mga worker na **pi --mode rpc** ang humahawak ng chat na sinimulan sa browser — isa bawat session, at inaalis pagkatapos ng 10 minutong walang aktibidad.
- Binabantayan ng **fsnotify** ang directory ng mga session para mag-reload ang browser sa loob ng ilang millisecond mula sa bagong output.
- Inilalathala ng **Tailscale Serve** ang localhost server bilang HTTPS endpoint sa iyong tailnet.

## Pag-install

```bash
pi install npm:@ygncode/pi-web@beta
```

Iyon lang — dina-download nito ang katugmang binary, sine-set up ang auto‑start, at inirerehistro ang mga command na `/web`, `/pi-web`, `/remote`, at `/refresh`.

Kapag na-install na, buksan ang `http://127.0.0.1:31415` sa iyong browser. Mula sa pi, gamitin ang `/web` para agad na buksan ang kasalukuyang session sa iyong browser. Kung tumatakbo ang Tailscale sa iyong machine, awtomatikong naglalathala ang pi-web ng HTTPS endpoint sa iyong tailnet — gamitin ang `/remote` mula sa pi para makakuha ng QR code at URL para sa anumang device sa iyong tailnet.

> **Malayuang pag-access sa macOS:** I-install at buksan ang Tailscale nang interactive, aprubahan ang prompt ng administrator, at mag-sign in. Pagkatapos ay patakbuhin ang `/pi-web restart`, na susundan ng `/remote`.

Para sa mga manu-manong pag-install, pag-download ng binary, o pag-build mula sa source, tingnan ang [user-docs/install.md](../en/install.md).

## Maraming Machine

Magagamit din ng isang pi-web ang mga pi session sa iba mo pang machine sa pamamagitan ng Tailscale: idagdag ang mga ito sa **Settings → Machines**, pagkatapos ay tingnan ang mga proyekto at session ng lahat ng ito sa iisang sidebar, o pumili ng isa mula sa header. Ang **Settings** sa pi-web na iyon ang namamahala sa lahat ng ito. Tingnan [kung paano ito i-set up](../en/install.md#use-your-other-machines).

> [!WARNING]
> Sinumang nakakagamit ng isang pi-web ay maaaring magpatakbo ng mga command sa bawat machine na idinagdag dito.

## Integrasyon sa Pi

Pagkatapos ng `pi install npm:@ygncode/pi-web@beta`, makukuha mo ang:

| Command | Ano ang ginagawa nito |
|---------|--------------|
| `/web` | Buksan ang kasalukuyang session sa iyong browser (nakakakilala ng SSH: nilalaktawan ang browser at URL lang ang ipinapakita) |
| `/pi-web` | Ipakita ang status, bersyon, o path ng binary; simulan/ihinto/i-restart ang server; ipakita o itakda ang access token; mag-update (inililista ng `/pi-web help` ang mga subcommand) |
| `/remote` | Magpakita ng QR code at URL para sa malayuang pag-access gamit ang Tailscale |
| `/refresh` | Kunin pabalik sa terminal session ang mga bagong mensaheng isinulat mula sa mga malayuang browser |

Ang **awtomatikong pagpapamagat** ng session ay nakapaloob na mismo sa pi-web at kino-configure sa page na `/settings`. **Naka-on ito bilang default** at awtomatikong pinapangalanan ang mga session. Maaari kang pumili ng:

- **Kailan magpapamagat** — isang beses bawat session, o sa bawat bagong mensahe (ang default).
- **Modelo para sa pamagat** — isang libre at agarang **built-in na word heuristic (walang AI)** bilang default, o pumili ng modelo (hal. maliit/mabilis) para sa mas matatalinong pamagat na isinulat ng modelo.

Ini-install din ng package ang pi-web binary sa `~/.pi/agent/bin/pi-web` at sine-set up ang auto-start sa pag-login.

## Auto-Start sa Pag-login

Awtomatiko itong sine-set up ng command na `pi install npm:@ygncode/pi-web@beta`:

| OS | Mekanismo |
|----|-----------|
| macOS | launchd plist sa `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service sa `~/.config/systemd/user/pi-web.service` |
| Windows | Run-key entry sa `HKCU` na naglulunsad ng nakatagong starter sa `~/.config/pi-web/` |

Para magtakda ng token para sa malayuang pag-access, gawin ang `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Para sa higit pang detalye (manu-manong setup, mga custom na port, mga non-loopback bind), tingnan ang [user-docs/install.md](../en/install.md).

## Development

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Patakbuhin ang sarili mong build

Para magamit ang pinakabagong code bago ito i-release, patakbuhin ang build ng checkout na ito bilang pangunahin mong pi-web:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ginagamit nito ang parehong service, port, token, at data gaya ng normal na install, kaya patuloy na gagana ang iyong Tailscale URL. Lumalabas ang bersyon bilang dev build (halimbawa `v0.0.1-beta.40-3-gabc1234`), at hindi ginagalaw ng in-app updater ang mga dev build. Itinatabi ng unang `make dev-install` ang release binary bilang `~/.pi/agent/bin/pi-web.release`. Ang susunod na `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) ay magbabalik ng release binary; patakbuhin muli ang `make dev-install` para bumalik sa iyong build.
