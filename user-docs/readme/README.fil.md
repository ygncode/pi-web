<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · **Filipino** · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web ay isang web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa computer mo, katabi ng pi. Basahin, ituloy at simulan ang mga pi session mo sa browser, sa phone, o sa ibang computer.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Website](https://ygncode.github.io/pi-web/)** · **[Dokumentasyon](https://ygncode.github.io/pi-web/guide)** · **[Telegram group](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> Ang pi-web ay nasa **beta**. May mga nagbabago, at minsan ay may nasisira.

## Pag-install

Sa macOS at Linux, sa isang terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Sa Windows, sa PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Magtatanong ito kung i-install ang [pi](https://pi.dev) kapag wala pa ito. Magsisimula ang pi-web, at magsisimula ulit sa bawat pag-login.

Kung mayroon ka nang pi, ganito rin ang ginagawa ng `pi install npm:@ygncode/pi-web@beta`. **Sa npm 12,** simulan ang pi pagkatapos at i-type ang `/pi-web install` nang isang beses. Tingnan gamit ang `npm -v`. [Bakit](../en/install.md#with-npm-12)

Buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi. Gumagana ito sa macOS, Linux at Windows. [Iba pang paraan ng pag-install](../en/install.md)

**Sa phone mo:** ikonekta ang dalawang device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi at i-scan ang code. [Hakbang-hakbang](../en/phone.md)

> [!CAUTION]
> Sinumang makapagbukas ng pi-web mo ay makapagpapatakbo ng mga command sa computer mo. Bilang default, ang computer lang mismo ang makakagawa nito. [Basahin ang tungkol sa seguridad](../en/security.md) bago mo baguhin iyon.

## Ano ang nagagawa nito

- **[Inuuna ang sagot.](../en/follow-work.md)** Bawat run ng trabaho ng agent ay isang linya. Buksan ito para makita ang bawat command, edit at pag-iisip.
- **[Gumagana sa phone mo.](../en/phone.md)** Idagdag ito sa home screen at makatanggap ng notification kapag tapos na ang pi, sa alinman sa mga machine mo.
- **[Puwede mong ibahin ang direksyon.](../en/chat.md)** I-queue ang susunod na message o mag-steer habang nagtatrabaho ang pi. Magdagdag ng mga larawan at file, o magpatakbo ng command gamit ang `!`.
- **[Nagre-review ng code.](../en/review-changes.md)** Basahin ang diff nang file-by-file at ipaliwanag ito sa isang model. Mag-comment sa mga linya, ipadala ang review sa pi, tapos mag-commit at magbukas ng pull request. Basahin ang iba pang file ng project [sa tabi ng chat](../en/follow-work.md#look-through-the-files-of-a-project).
- **[May terminal.](../en/browser-terminal.md)** Magbukas ng shell sa folder ng isang session, pati sa phone mo.
- **[Ipinapakita ang app mo.](../en/preview.md)** Buksan ang dev server sa computer mo mula sa alinman sa mga device mo.
- **[Pinagkokonekta ang mga computer mo.](../en/machines.md)** Ang mga session ng lahat ng machine mo sa iisang sidebar.
- **[Hinahayaan ang isang session na pamahalaan ang iba.](../en/manage-sessions.md)** Bigyan ito ng ilang trabaho. Magsisimula ito ng session para sa bawat isa, titingnan ang gawa at mag-uulat sa iyo.
- **[Tumatakbo ayon sa schedule.](../en/schedules.md)** Magpadala ng prompt tuwing umaga, o gamit ang cron expression.
- **[Nakikibahagi ng mga session sa terminal.](../en/terminal.md)** Magsimula sa isa, ituloy sa isa pa.
- **[Tumatanggap ng utos mula sa pi.](../en/pi-web-ctl.md)** "Magsimula ng session sa ~/blog", "lumipat sa dark mode": sabihin mo lang.
- **[Ang itsura ay ayon sa gusto mo.](../en/customize.md)** Sarili mong mga theme, mga font, at 14 na wika.

## Mga Screenshot

| Lahat ng machine sa iisang sidebar | Mga file na ginawa ng pi |
|---|---|
| ![Ang mga project ng dalawang machine sa iisang sidebar](../assets/media/machines-dark.webp) | ![Ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-light.webp) |

![Tatlong schedule kasama ang susunod nilang run](../assets/media/schedules-light.webp)

![pi-web sa isang phone: isang chat, ang mga hakbang ng isang run, at ang listahan ng mga project](../assets/pi-web-mobile-screenshot.png)

## Mga command sa pi

| Command | Ano ang ginagawa nito |
|---|---|
| `/web` | Binubuksan ang kasalukuyang session sa browser |
| `/remote` | Nagpapakita ng code para buksan ito sa phone mo |
| `/pi-web` | Ipinapakita ang status. Inililista ng `/pi-web help` ang mga subcommand: start, stop, restart, install, update, uninstall, token at iba pa |
| `/refresh` | Nilo-load ang mga message mula sa browser papunta sa terminal session |

## Paano ito gumagana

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

- Isinusulat ng **pi** ang bawat session sa isang file sa `~/.pi/agent/sessions/`. Binabasa ng pi-web ang parehong mga file, kaya pareho ang mga session na ipinapakita ng terminal at ng browser.
- Para sa bawat session na ka-chat mo sa browser, nagsisimula ang pi-web ng isang **`pi --mode rpc`** process. Natatapos ang isang idle na process pagkalipas ng 10 minuto.
- Binibigyan ng **Tailscale Serve** ang pi-web ng HTTPS address na mga sarili mong device lang ang makakapagbukas.

[Arkitektura](../../docs/architecture/README.md) · [Configuration](../en/configuration.md)

## Tulong

Magsimula sa [Troubleshooting](../en/troubleshooting.md). Magtanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), o [magbukas ng issue](https://github.com/ygncode/pi-web/issues).

Kung nakakatulong sa iyo ang pi-web, ang isang star ay tumutulong sa iba na mahanap ito, at ang isang [sponsorship](https://github.com/sponsors/setkyar) o isang [kape](https://buymeacoffee.com/setkyar) ay tumutulong para magpatuloy ito.

## Development

Nasa maagang yugto pa ang pi-web. Mangyaring [magbukas ng issue](../../CONTRIBUTING.md) bago ka magsulat ng code.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Patakbuhin ang sarili mong build

Para magamit ang pinakabagong code bago ito i-release, patakbuhin ang build ng checkout na ito bilang pangunahing pi-web mo:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ginagamit nito ang parehong service, port, token at data gaya ng normal na install, kaya patuloy na gagana ang Tailscale URL mo. Lumalabas ang version bilang dev build (halimbawa `v0.0.1-beta.40-3-gabc1234`), at hindi ginagalaw ng in-app updater ang mga dev build. Itinatabi ng unang `make dev-install` ang release binary bilang `~/.pi/agent/bin/pi-web.release`. Ibinabalik ng susunod na `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) ang isang release binary; patakbuhin ulit ang `make dev-install` para bumalik sa build mo.

## Lisensya

[MIT](../../LICENSE). Ang pi-web ay isang community project at hindi kaanib ng pi.
