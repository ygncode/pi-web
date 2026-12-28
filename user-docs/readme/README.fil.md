<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · **Filipino** · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

Ang pi-web ay isang web interface para sa [pi](https://pi.dev), ang open-source na coding agent. Tumatakbo ito sa iyong computer, kasama ng pi. Magbasa, magpatuloy, at magsimula ng iyong mga pi session sa browser, sa iyong telepono, o sa ibang computer.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Website](https://ygncode.github.io/pi-web/)** · **[Dokumentasyon](https://ygncode.github.io/pi-web/guide)** · **[Telegram group](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> Ang pi-web ay nasa **beta**. Nagbabago ang mga bagay, at minsan ay nagkakaproblema.

## Pag-install

Kailangan mo ng [pi](https://pi.dev). Pagkatapos ay patakbuhin ang:

```bash
pi install npm:@ygncode/pi-web@beta
```

Magsisimula ang pi-web, at muling magsisimula sa bawat pag-login. **Sa npm 12,** simulan ang pi at i-type ang `/pi-web install` nang isang beses. Suriin gamit ang `npm -v`. [Bakit](../en/install.md#with-npm-12)

Buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi. Gumagana ito sa macOS, Linux at Windows. [Iba pang paraan ng pag-install](../en/install.md)

**Sa iyong telepono:** ikonekta ang parehong device sa [Tailscale](https://tailscale.com), i-type ang `/remote` sa pi at i-scan ang code. [Hakbang-hakbang](../en/phone.md)

> [!CAUTION]
> Sinumang makakapagbukas ng iyong pi-web ay makakapagpatakbo ng mga command sa iyong computer. Bilang default, ang computer lang mismo ang makakagawa nito. [Magbasa tungkol sa seguridad](../en/security.md) bago mo ito baguhin.

## Ano ang nagagawa nito

- **[Ipinapakita muna ang sagot.](../en/follow-work.md)** Ang bawat takbo ng trabaho ng agent ay isang linya lang. Buksan ito upang makita ang bawat command, pag-edit, at iniisip.
- **[Gumagana sa iyong telepono.](../en/phone.md)** Idagdag ito sa home screen at makatanggap ng notification kapag tapos na ang pi.
- **[Hinahayaan kang magbago ng direksyon.](../en/chat.md)** I-queue ang susunod na mensahe o gabayan habang nagtatrabaho ang pi. Magdagdag ng mga larawan, file, at command.
- **[Nagsusuri ng code.](../en/review-changes.md)** Magkomento sa mga linya ng diff, ipadala ang review sa pi, pagkatapos ay mag-commit at magbukas ng pull request.
- **[Nagkokonekta sa iyong mga computer.](../en/machines.md)** Ang mga session ng lahat ng iyong makina sa isang sidebar.
- **[Hinahayaan ang isang session na pamahalaan ang iba.](../en/manage-sessions.md)** Bigyan ito ng ilang trabaho. Magsisimula ito ng session para sa bawat isa, susuriin ang trabaho, at mag-uulat sa iyo.
- **[Tumatakbo ayon sa iskedyul.](../en/schedules.md)** Magpadala ng prompt tuwing umaga, o gamit ang isang cron expression.
- **[Nagbabahagi ng mga session sa terminal.](../en/terminal.md)** Magsimula sa isa, ituloy sa kabila.
- **[Tumatanggap ng utos mula sa pi.](../en/pi-web-ctl.md)** "Start a session in ~/blog", "switch to dark mode": magtanong lang.
- **[Mukhang ayon sa gusto mo.](../en/customize.md)** Sarili mong mga tema, font, at 14 na wika.

## Mga Screenshot

| Suriin ang mga pagbabago | Lahat ng makina sa isang sidebar |
|---|---|
| ![Dalawang binagong file na magkatabi, na may komento sa isang linya](../assets/media/diff-dark.webp) | ![Ang mga proyekto ng dalawang makina sa isang sidebar](../assets/media/machines-dark.webp) |
| **Mga Iskedyul** | **Mga file na ginawa ng pi** |
| ![Tatlong iskedyul kasama ang susunod nilang takbo](../assets/media/schedules-light.webp) | ![Ang preview ng isang HTML page na ginawa ng pi](../assets/media/artifacts-light.webp) |

![pi-web sa isang telepono: isang chat, ang mga hakbang ng isang takbo, at ang listahan ng mga proyekto](../assets/pi-web-mobile-screenshot.png)

## Mga Command sa pi

| Command | Ano ang ginagawa nito |
|---|---|
| `/web` | Binubuksan ang kasalukuyang session sa browser |
| `/remote` | Nagpapakita ng code upang buksan ito sa iyong telepono |
| `/pi-web` | Ipinapakita ang status. Inililista ng `/pi-web help` ang mga subcommand: start, stop, restart, install, update, uninstall, token at iba pa |
| `/refresh` | Naglo-load ng mga mensahe mula sa browser patungo sa terminal session |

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

- Sinusulat ng **pi** ang bawat session sa isang file sa `~/.pi/agent/sessions/`. Binabasa ng pi-web ang parehong mga file, kaya ipinapakita ng terminal at ng browser ang parehong mga session.
- Para sa bawat session na ka-chat mo sa browser, nagsisimula ang pi-web ng isang prosesong **`pi --mode rpc`**. Ang isang hindi aktibo ay nagtatapos pagkatapos ng 10 minuto.
- Binibigyan ng **Tailscale Serve** ang pi-web ng isang HTTPS address na tanging ang sarili mong mga device lang ang makakapagbukas.

[Arkitektura](../../docs/architecture/README.md) · [Konpigurasyon](../en/configuration.md)

## Tulong

Magsimula sa [Troubleshooting](../en/troubleshooting.md). Magtanong sa [Telegram group](https://t.me/+NJvFOTTa0wNjNTc9), o [magbukas ng issue](https://github.com/ygncode/pi-web/issues).

Kung nakakatulong sa iyo ang pi-web, makakatulong ang isang star upang mahanap ito ng iba, at makakatulong ang isang [sponsorship](https://github.com/sponsors/setkyar) o isang [kape](https://buymeacoffee.com/setkyar) upang mapanatili itong tumatakbo.

## Pag-develop

Nasa maagang yugto pa ang pi-web. Mangyaring [magbukas ng issue](../../CONTRIBUTING.md) bago ka magsulat ng code.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Patakbuhin ang sarili mong build

Upang gamitin ang pinakabagong code bago ito mailabas, patakbuhin ang build ng checkout na ito bilang iyong pangunahing pi-web:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ginagamit nito ang parehong service, port, token, at data tulad ng normal na install, kaya patuloy na gagana ang iyong Tailscale URL. Ipinapakita ang bersyon bilang isang dev build (halimbawa `v0.0.1-beta.40-3-gabc1234`), at hindi pinapakialaman ng in-app updater ang mga dev build. Pinapanatili ng unang `make dev-install` ang release binary bilang `~/.pi/agent/bin/pi-web.release`. Ibabalik ng isang susunod na `pi install npm:@ygncode/pi-web@beta` (o `/pi-web update`) ang isang release binary; patakbuhin muli ang `make dev-install` upang bumalik sa iyong build.

## Lisensya

[MIT](../../LICENSE). Ang pi-web ay isang proyekto ng komunidad at hindi kaakibat ng pi.
