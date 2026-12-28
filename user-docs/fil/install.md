# I-install ang pi-web

Ang pinakamabilis na paraan ay sa pamamagitan ng pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Pagkatapos ay buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi.

### Gamit ang npm 12

Tingnan ang iyong bersyon gamit ang `npm -v`. Sa npm 12, may isa pang hakbang na kailangan: simulan ang pi sa terminal at i-type ito nang isang beses.

```text
/pi-web install
```

Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito pinapayagan. Kaya sinasabi ng pi na "Installed", pero kulang pa rin ang program na pi-web. Sinasabi ito sa iyo ng pi kapag nagsimula ito.

**Mga update:** mula sa beta.49 pataas, walang karagdagang kailangan ang button ng update at ang `/pi-web update`. Naroon pa rin ang lumang program pagkatapos ng

- isang update mula sa beta.48 o mas luma
- `pi update` o `pi install`

Pagkatapos ay simulan muli ang pi at i-type ang `/pi-web install`. Magtatanong muna ito, dahil nire-restart nito ang pi-web at pinapahinto ang mga pagpapatakbo na sinimulan nito.

Kung hindi kilala ang `/pi-web install`, ang iyong package ay beta.48 o mas luma. Ini-install ng mga command na ito ang program nito:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kung nag-install ka gamit ang `-l`, gamitin sa halip ang `.pi/npm` folder ng proyekto.

Nasubukan lang namin ito sa Linux.

## Ang kailangan mo

- **[pi](https://pi.dev)**, bersyon 0.80.5 o mas bago, na naka-log in sa isang model provider.
- **macOS, Linux o Windows**, na may Intel/AMD o ARM processor.
- **Sa Windows**, isang bash shell para sa pi, halimbawa mula sa [Git for Windows](https://git-scm.com/download/win).
- **Opsyonal:** [Tailscale](https://tailscale.com) para mabuksan ang pi-web sa iba pang device, at ang GitHub CLI `gh` para makita at makapagbukas ng mga pull request.

## Ang ginagawa ng command

Sa npm 12, mangyayari lang ang unang tatlong punto pagkatapos ng [`/pi-web install`](#with-npm-12).

- Dina-download nito ang program na pi-web para sa iyong computer papunta sa `~/.pi/agent/bin`.
- Gumagawa ito ng access token sa `~/.config/pi-web/env`, maliban kung mayroon ka na.
- Sinisimulan nito ang pi-web, at sinisimulan itong muli sa bawat pag-login.
- Idinadagdag nito ang mga command na `/web`, `/remote`, `/refresh` at `/pi-web` sa pi. Sa isang pi na nakabukas na, patakbuhin ang `/reload` para makuha ang mga ito.

### Mag-install para sa isang proyekto

Gamit ang `-l`, itinatala ng pi ang package sa `.pi/settings.json` ng kasalukuyang proyekto, para makuha rin ito ng iba pang gumagamit ng proyekto:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Mag-install nang walang pi package

Ini-install lang nito ang program at sinisimulan ito sa pag-login. Hindi kasama ang mga command sa pi at ang `pi-web-ctl`.

macOS at Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, sa PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Napupunta ito sa `/usr/local/bin`, o sa `~/.pi/agent/bin` sa Windows.

> Binabasa ng pi-web ang mga session na isinusulat ng pi. Kung hindi ka pa nakagamit ng pi sa computer na ito, simulan ito nang isang beses at magpadala ng mensahe. Hanggang hindi mo ito ginagawa, hihinto ang pi-web na may `sessions directory not found`.

## I-download ang program nang mag-isa

Bawat [release sa GitHub](https://github.com/ygncode/pi-web/releases) ay may mga file na ito:

| Computer | File |
|---|---|
| Mac na may Apple silicon | `pi-web-darwin-arm64` |
| Mac na may Intel | `pi-web-darwin-amd64` |
| Linux, Intel o AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel o AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Sa macOS at Linux, gawing executable ang file at simulan ito:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

Binubuksan ng `-o` ang browser. Ang pi-web na sinimulan sa ganitong paraan ay hindi muling magsisimula sa pag-login; tingnan ang [Magsimula sa pag-login](#start-at-login).

## Mag-build mula sa source

Kailangan mo ng [Go](https://go.dev) 1.25 o mas bago, at Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gamitin ang `make build`, hindi lang `go build`: binubuo muna ang mga web page at nagiging bahagi ng program. Para patakbuhin ang iyong build kapalit ng naka-install, tingnan ang [Patakbuhin ang sarili mong build](https://github.com/ygncode/pi-web#run-your-own-build).

## Mag-update

Naghahanap ang pi-web ng bagong bersyon tuwing anim na oras. Kapag mayroon, ipinapakita ito ng **Bersyon** sa menu ng session (**⋯**), na may button para mag-update at mag-restart. Sa telepono, gamitin ang **Mga Setting → Mga Machine**. Sa pi, ganoon din ang ginagawa ng `/pi-web update`.

**Sa npm 12,** ang pag-update mula sa beta.48 o mas luma ay nag-iiwan ng lumang program sa lugar nito. [Ang dapat gawin](#with-npm-12)

Gumagana ito para sa pi-web na in-install mo sa pamamagitan ng pi. Kung ginamit mo ang [script nang walang pi package](#install-without-the-pi-package), patakbuhin muli ang script. Kung ikaw mismo ang nag-download o nag-build ng program, gawin muli iyon.

Nire-restart ng pag-update ang pi-web. Pinapahinto nito ang mga pagpapatakbo na sinimulan ng pi-web; pinapanatili naman ang mismong mga session.

Kung may ilang machine, i-update ang lahat ng ito mula sa **Mga Setting → Mga Machine**. [Paano ito gumagana](machines.md#update-pi-web-on-your-machines)

## Magsimula sa pag-login

Ini-install at kino-configure ito ng installer:

| System | Paano ito nagsisimula |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | Isang entry sa Run key ng registry, na nagsisimula ng pi-web nang walang window |

Sa macOS at Linux, nagsisimula rin itong muli pagkatapos mag-crash. Sa Windows ay hindi. Sa lahat ng tatlo, sinisimulan ng isang bagong session ng pi ang pi-web kung hindi ito tumatakbo.

Gumagana ang `/pi-web start`, `/pi-web stop` at `/pi-web restart` sa lahat ng tatlo. Pagkatapos ihinto, mananatiling naka-off ang pi-web hanggang sa susunod na pag-login o hanggang sa simulan mo muli ang pi. Sa Linux, maaari mo ring gamitin ang systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Nagsisimula ang isang Linux user service kapag nag-log in ka. Para tumakbo ang pi-web mula sa pag-boot, halimbawa sa isang server, payagan ang iyong mga serbisyo na tumakbo nang walang pag-login:

```bash
sudo loginctl enable-linger $USER
```

## Gamitin ang iba mo pang machine

Maaaring ipakita at ipagpatuloy ng isang pi-web ang mga session ng pi sa iba mo pang computer. May sarili itong pahina: [Ilang machine](machines.md).

## I-uninstall

I-type ito sa pi, sa isang terminal:

```text
/pi-web uninstall
```

Magtatanong muna ito. Pagkatapos ay ihihinto nito ang pi-web at ang mga pagpapatakbo na sinimulan nito, at aalisin ang program, ang pagsisimula sa pag-login at ang pi package. I-restart ang pi pagkatapos, para mawala rin ang mga command nito para sa pi-web.

- Ang `pi remove` lang ay nag-iiwan sa pi-web na tumatakbo, dahil hindi na pinapatakbo ng npm ang sariling uninstall script ng isang package.
- Kung gumamit ka ng Tailscale, alisin din ang address: `tailscale serve --https=31415 off`.

### Sa beta.48 o mas luma

Walang `/pi-web uninstall` ang mga bersyong ito. Ikaw mismo ang magpatakbo ng kanilang uninstall script, at pagkatapos ay alisin ang package.

macOS at Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, sa PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Nang walang pi package

Kung [nag-install ka nang walang pi package](#install-without-the-pi-package) sa macOS o Linux, patakbuhin ito:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Ang iyong data

Nananatili ang iyong data sa lahat ng pagkakataon: ang mga session sa `~/.pi/agent/sessions`, ang database na `~/.pi/agent/pi-web.sqlite` at ang token sa `~/.config/pi-web/env`. Mano-mano mong tanggalin ang mga iyon kung hindi mo na kailangan.
