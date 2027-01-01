<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · **Filipino** · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web ay isang web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa computer mo, katabi ng pi. Basahin, ituloy at simulan ang iyong mga pi session sa browser, sa telepono mo, o sa ibang computer.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Website](https://ygncode.github.io/pi-web/)** · **[Dokumentasyon](https://ygncode.github.io/pi-web/guide)** · **[Telegram group](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> Nasa **beta** pa ang pi-web. May mga nagbabago, at minsan ay may nasisira.

## Pag-install

Sa macOS at Linux, sa terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Sa Windows, sa PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Magtatanong ito kung i-install ang [pi](https://pi.dev) kapag wala pa ito. Magsisimula ang pi-web, at magsisimula ulit sa bawat pag-login.

Kung may pi ka na, ganoon din ang ginagawa ng `pi install npm:@ygncode/pi-web@beta`. **Sa npm 12,** buksan pagkatapos ang pi at i-type nang isang beses ang `/pi-web install`. Tingnan ang bersyon gamit ang `npm -v`. [Bakit](../en/install.md#with-npm-12)

Buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi. Gumagana ito sa macOS, Linux at Windows. [Iba pang paraan ng pag-install](../en/install.md)

**Sa telepono mo:** ikonekta ang dalawang device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi at i-scan ang code. [Hakbang-hakbang](../en/phone.md)

> [!CAUTION]
> Sinumang makapagbubukas ng pi-web mo ay makapagpapatakbo ng mga command sa computer mo. Bilang default, ang computer lang mismo ang may kakayahang ito. [Basahin ang tungkol sa seguridad](../en/security.md) bago mo iyon baguhin.

## Ano ang nagagawa nito

- **[Inuuna ang sagot.](../en/follow-work.md)** Isang linya ang bawat takbo ng trabaho ng agent. Buksan ito para makita ang bawat command, edit at pag-iisip.
- **[Gumagana sa telepono mo.](../en/phone.md)** Idagdag ito sa home screen at makatanggap ng notification kapag tapos na ang pi, sa alinman sa iyong mga machine.
- **[Puwede mong ibahin ang direksyon.](../en/chat.md)** Ipila ang susunod na mensahe o gabayan ang pi habang nagtatrabaho ito. Magdagdag ng mga larawan at file, o magpatakbo ng command gamit ang `!`.
- **[Nagre-review ng code.](../en/review-changes.md)** Basahin ang diff nang paisa-isang file at ipaliwanag ito sa isang model. Magkomento sa mga linya, ipadala ang review sa pi, pagkatapos ay mag-commit at magbukas ng pull request. Basahin ang iba pang file ng proyekto [sa tabi ng chat](../en/follow-work.md#look-through-the-files-of-a-project).
- **[May terminal.](../en/browser-terminal.md)** Magbukas ng shell sa folder ng isang session, pati sa telepono mo.
- **[Ipinapakita ang app mo.](../en/preview.md)** Buksan ang isang dev server sa computer mo mula sa alinman sa iyong mga device.
- **[Pinagdurugtong ang mga computer mo.](../en/machines.md)** Nasa iisang sidebar ang mga session ng lahat ng machine mo.
- **[Pinapapamahalaan sa isang session ang iba.](../en/manage-sessions.md)** Bigyan ito ng ilang gawain. Magsisimula ito ng session para sa bawat isa, titingnan ang gawa at mag-uulat sa iyo.
- **[Tumatakbo ayon sa iskedyul.](../en/schedules.md)** Magpadala ng prompt tuwing umaga, o ayon sa isang cron expression.
- **[Iisa ang mga session nito at ng terminal.](../en/terminal.md)** Magsimula sa isa, ituloy sa isa pa.
- **[Sumusunod sa utos mula sa pi.](../en/pi-web-ctl.md)** "Magsimula ng session sa ~/blog", "lumipat sa dark mode": sabihin mo lang.
- **[Naaayon sa gusto mo ang itsura.](../en/customize.md)** Sarili mong mga theme, mga font, at 14 na wika.

## Mga screenshot

Ang ilang larawan ay mula sa mas lumang bersyon at nagpapakita pa ng **Schedules** sa itaas ng page. Nasa session menu (**⋯**) na ito ngayon.

| Lahat ng machine sa iisang sidebar | Mga file na ginawa ng pi |
|---|---|
| ![Ang mga proyekto ng dalawang machine sa iisang sidebar](../assets/media/machines-dark.webp) | ![Ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-light.webp) |

![Tatlong iskedyul at ang susunod nilang takbo](../assets/media/schedules-light.webp)

![pi-web sa telepono: isang chat, ang mga hakbang ng isang takbo, at ang listahan ng mga proyekto](../assets/pi-web-mobile-screenshot.png)

## Mga command sa pi

| Command | Ano ang ginagawa |
|---|---|
| `/web` | Binubuksan ang kasalukuyang session sa browser |
| `/remote` | Nagpapakita ng code para mabuksan ito sa telepono mo |
| `/pi-web` | Ipinapakita ang status. Inililista ng `/pi-web help` ang mga subcommand: start, stop, restart, install, update, uninstall, token at iba pa |
| `/refresh` | Nilo-load sa terminal session ang mga mensahe mula sa browser |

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

- Isinusulat ng **pi** ang bawat session sa isang file sa `~/.pi/agent/sessions/`. Binabasa ng pi-web ang mga file ding iyon, kaya pareho ang mga session na ipinapakita ng terminal at ng browser.
- Para sa bawat session na ka-chat mo sa browser, nagsisimula ang pi-web ng isang **`pi --mode rpc`** na process. Nagtatapos ang process na walang ginagawa pagkalipas ng 10 minuto.
- Binibigyan ng **Tailscale Serve** ang pi-web ng HTTPS address na mga sarili mong device lang ang makapagbubukas.

[Arkitektura](../../docs/architecture/README.md) · [Configuration](../en/configuration.md)

## Tulong

Magsimula sa [Pag-troubleshoot](../en/troubleshooting.md). Magtanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), o [magbukas ng issue](https://github.com/ygncode/pi-web/issues).

Kung nakakatulong sa iyo ang pi-web, ang isang star ay tumutulong para mahanap ito ng iba, at ang isang [sponsorship](https://github.com/sponsors/setkyar) o isang [kape](https://buymeacoffee.com/setkyar) ay tumutulong para magpatuloy ito.

## Development

Nasa maagang yugto pa ang pi-web. Mangyaring [magbukas ng issue](../../CONTRIBUTING.md) bago ka magsulat ng code.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Patakbuhin ang sarili mong build

Para magamit ang pinakabagong code bago pa ito i-release, patakbuhin ang build ng checkout na ito bilang pangunahin mong pi-web:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ginagamit nito ang parehong service, port, token at data gaya ng normal na install, kaya patuloy na gagana ang iyong Tailscale URL. Lumalabas ang bersyon bilang dev build (halimbawa `v0.0.1-beta.40-3-gabc1234`), at hindi ginagalaw ng in-app updater ang mga dev build. Sa unang `make dev-install`, itinatabi ang release binary bilang `~/.pi/agent/bin/pi-web.release`. Ibinabalik ng kasunod na `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) ang isang release binary; patakbuhin ulit ang `make dev-install` para bumalik sa build mo.

## Lisensya

[MIT](../../LICENSE). Ang pi-web ay proyekto ng komunidad at walang kaugnayan sa pi.
