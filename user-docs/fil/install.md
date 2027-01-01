# I-install ang pi-web

Isang linya lang ang mag-i-install ng mga kulang: pi, pi-web at ang mga command nito sa pi. Nagtatanong muna ito bago i-install ang pi, at puwedeng isama ng sariling installer ng pi ang Node.js.

Sa macOS at Linux, sa isang terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Sa Windows, sa PowerShell, hindi bilang administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Pagkatapos, buksan ang `http://127.0.0.1:31415`. Kung bago ang pi sa computer na ito, kailangan muna nito ng model, isang beses lang: magbukas ng bagong terminal, patakbuhin ang `pi`, i-type ang `/login` at pumili ng provider.

- Kung walang `curl` ang isang bagong Linux, i-install muna iyon, halimbawa gamit ang `sudo apt install curl`.
- Sa Windows, iniaalok din nito ang Git for Windows, na kailangan ng pi para sa mga shell command.
- **Sa Windows, gamit ang beta.64,** puwedeng magtapos ang installer sa "is installed, but it does not answer yet" kahit tumatakbo ang pi-web. Buksan ang address sa itaas para makita. Itatama ito sa susunod na release.
- Sinubukan namin ito sa mga bagong test computer na may Linux, macOS (Apple silicon), Windows Server 2025 at Windows 11 sa ARM. Hindi pa namin nasusubukan ang Windows 10, o ang Windows na walang karapatang administrator.

### Gamit ang pi

Kung may pi ka na, pareho ito sa lahat ng system:

```bash
pi install npm:@ygncode/pi-web@beta
```

Pagkatapos, buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi.

### Gamit ang npm 12

Tingnan ang bersyon mo gamit ang `npm -v`. Sa npm 12, may isa pang hakbang ang `pi install`: simulan ang pi sa isang terminal at i-type ito nang isang beses.

```text
/pi-web install
```

Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Kaya sinasabi ng pi na "Installed", pero wala pa rin ang program na pi-web. Sinasabi ito sa iyo ng pi kapag nagsimula ito.

**Mga update:** mula beta.49, wala nang ibang kailangan ang update button at ang `/pi-web update`. Nananatili ang lumang program pagkatapos ng

- update mula beta.48 o mas luma
- `pi update` o `pi install`

Kung ganoon, simulan ulit ang pi at i-type ang `/pi-web install`. Nagtatanong muna ito, dahil nire-restart nito ang pi-web at inihihinto ang mga run na sinimulan nito.

Kung hindi kilala ang `/pi-web install`, beta.48 o mas luma ang package mo. Ini-install ng mga command na ito ang program nito:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kung nag-install ka gamit ang `-l`, ang folder na `.pi/npm` ng proyekto ang gamitin.

Sa Linux pa lang namin ito nasubukan.

## Ang kailangan mo

- **[pi](https://pi.dev)**, bersyon 0.80.5 o mas bago, na naka-log in sa isang model provider. Kaya itong i-install ng linya para sa bagong computer.
- **macOS, Linux o Windows**, sa Intel/AMD o ARM na processor.
- **Sa Windows**, isang bash shell para sa pi, halimbawa mula sa [Git for Windows](https://git-scm.com/download/win).
- **Opsyonal:** [Tailscale](https://tailscale.com) para mabuksan ang pi-web sa ibang device, at ang GitHub CLI na `gh` para makita at mabuksan ang mga pull request.

## Ang ginagawa ng command

Sa npm 12, mangyayari lang ang unang tatlong punto pagkatapos ng [`/pi-web install`](#with-npm-12).

- Dina-download nito ang program na pi-web para sa computer mo sa `~/.pi/agent/bin`.
- Gumagawa ito ng token para sa access sa `~/.config/pi-web/env`, maliban kung mayroon ka na.
- Sinisimulan nito ang pi-web, at sinisimulan ulit sa bawat pag-login.
- Idinadagdag nito sa pi ang mga command na `/web`, `/remote`, `/refresh` at `/pi-web`. Sa pi na nakabukas na, patakbuhin ang `/reload` para makuha ang mga ito.

### I-install para sa isang proyekto

Gamit ang `-l`, itinatala ng pi ang package sa `.pi/settings.json` ng kasalukuyang proyekto, para makuha rin ito ng ibang gagamit ng proyekto:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Mag-install nang walang pi package

Hanggang sa simula ng Enero 2027, ang program lang ang ini-install ng linya para sa bagong computer: sa `/usr/local/bin`, o sa `~/.pi/agent/bin` sa Windows. Hindi kasama ang mga command sa pi. Ngayon, inilalagay nito ang program sa `~/.pi/agent/bin` at idinadagdag ang pi package. Ang program lang ang makukuha mo kung wala pang pi at hindi mo ito pinayagang i-install ang pi.

Kung nasa `/usr/local/bin` ang pi-web mo, ina-update ito roon ng [parehong linya](#install-pi-web), nang wala ang mga command sa pi. Para makuha ang mga iyon, maghintay hanggang walang tumatakbo, alisin ang program at patakbuhin ulit [ang linya](#install-pi-web):

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Mula noon, sa `~/.pi/agent/bin` na magsisimula ang pi-web. Mananatili ang mga session, setting at token mo. Gawin din ito kung pinatakbo mo ang `pi install` kasabay ng lumang program: kung hindi, dalawa ang magiging program, at ang luma lang ang ina-update ng linya.

## Ikaw mismo ang mag-download ng program

May ganitong mga file ang bawat [release sa GitHub](https://github.com/ygncode/pi-web/releases):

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

Binubuksan ng `-o` ang browser. Ang pi-web na sinimulan mo nang ganito ay hindi kusang magsisimula ulit sa pag-login; tingnan ang [Magsimula sa pag-login](#start-at-login).

## Mag-build mula sa source

Kailangan mo ng [Go](https://go.dev) 1.26 o mas bago, at Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gamitin ang `make build`, hindi `go build` lang: bini-build muna ang mga web page at nagiging bahagi ng program. Para patakbuhin ang build mo kapalit ng naka-install, tingnan ang [Patakbuhin ang sarili mong build](https://github.com/ygncode/pi-web#run-your-own-build).

## Update

Tuwing anim na oras, naghahanap ang pi-web ng bagong bersyon. Kapag mayroon, ipinapakita ito ng **Bersyon** sa session menu (**⋯**), na may button para mag-update at mag-restart. Sa pi, ganoon din ang ginagawa ng `/pi-web update`, pero hindi ito nagtatanong muna.

**Sa npm 12,** naiiwan ang lumang program pagkatapos ng update mula beta.48 o mas luma. [Ang dapat gawin](#with-npm-12)

Gumagana ito sa pi-web na in-install mo sa pamamagitan ng pi. Kung ginamit mo ang [script na walang pi package](#install-without-the-pi-package), patakbuhin ulit ang script. Kung ikaw mismo ang nag-download o nag-build ng program, gawin ulit iyon.

Nire-restart ng update ang pi-web. Inihihinto nito ang mga run na sinimulan ng pi-web at tinatapos ang mga bukas na [terminal](browser-terminal.md), maliban [sa Linux, kung saan tuloy ang mga ito](#on-linux-sessions-go-on-while-pi-web-restarts). Nananatili ang mismong mga session. Puwede ring matapos ang mga program na sinimulan ng pi sa background. Bago mo pindutin ang button, sinasabi ng window kung ilang run at terminal ang mayroon, at kung ilang background job ang alam nito. Kung may magsimulang bagong run o terminal habang hindi pa tapos, hindi magre-restart ang pi-web at magtatanong ulit.

Kung ikaw mismo ang nagsimula ng pi-web sa macOS o Linux, puwedeng manatili itong naka-off pagkatapos ng update hanggang simulan mo ulit. Binabalaan ka ng window.

Palaging ina-update ng **Bersyon** ang pi-web na binuksan mo, kahit tumitingin ka ng session sa ibang machine. Kung marami kang machine, i-update silang lahat mula sa **Mga Setting → Mga Machine**. [Paano iyon gumagana](machines.md#update-pi-web-on-your-machines) Ang mga computer na ikinonekta mo sa website ng piremotecontrol ay puwede ring [i-update mula roon](remote-access.md#update-pi-web-from-the-website).

### Sa Linux, tuloy ang mga session habang nagre-restart ang pi-web

Mula beta.64, tuloy ang mga tumatakbong sagot, tool call at `!` command habang ang pi-web ay nagre-restart, nag-a-update o nagka-crash, at ganoon din ang mga background job ng session. Ipinapakita ulit ng page ang mga ito pagkatapos. Kailangan nito ng pi-web na tumatakbo bilang systemd service, gaya ng pagkaka-set up ng installer. [Ganoon din ang mga terminal](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Inihihinto pa rin ng mismong update papuntang beta.64 ang mga tumatakbong session, dahil ang lumang bersyon ang gumagawa nito. Tuloy ang mga terminal na binuksan mo sa beta.63.
- Ang matatapos lang ang binabanggit ng window bago ang update.
- Tinatapos ng `/pi-web stop` at ng pag-uninstall ang lahat. Natatapos din ang lahat kung 10 minutong wala ang pi-web, at kapag nag-restart ang computer.
- Bago ka mag-install ng mas lumang bersyon nang mano-mano, i-type ang `/pi-web stop`. Kung hindi, puwedeng dalawang pi ang gumana sa iisang session.

Sa macOS, sa Windows at sa pi-web na ikaw mismo ang nagsimula, natatapos ang lahat kasabay ng pi-web.

### Awtomatikong mag-update

Kusang ina-update ng pi-web ang sarili nito sa gabi. **Naka-on** ito maliban kung i-off mo, nang hiwalay sa bawat computer: **Mga Setting → Mga Machine → Awtomatikong mag-update**, o `pi-web-ctl server auto-update off`. Kapag in-off mo, mananatili itong naka-off.

**Sasabihan ka bago ang unang update.** Isang beses itong sinasabi ng isang abiso sa pi-web, na may button para i-off ito. Mangyayari ang unang update nang hindi bababa sa 24 oras pagkatapos mo itong makita. Hindi mag-a-update ang computer na walang nagbubukas ng pi-web.

Mag-a-update lang ito kapag totoo ang lahat ng ito:

- Nasa pagitan ng 02:00 at 05:00 ang oras sa computer na iyon, at naka-on ang computer.
- 30 minuto nang walang tumatakbo: walang session, walang terminal, walang background job na alam ng pi-web. Wala ring [iskedyul](schedules.md) na malapit nang tumakbo.
- 12 oras nang nakalabas ang bagong bersyon. Kung lumabas na sira ito sa loob ng panahong iyon, mababawi pa namin ito.

Sa susunod na buksan mo ang pi-web, isang beses nitong sasabihin kung anong bersyon na ito, o kung ano ang nagkaproblema. Kung hindi magsimula ang bagong bersyon, babalik ang luma, at hindi na kusang susubukan ulit ng pi-web ang bersyong iyon. Kung hindi ito ma-install, halimbawa dahil walang network, susubukan ito ng pi-web nang hanggang tatlong gabi lang. Ganoon din kung may nagsisimulang tumakbo sa computer sa bawat pagkakataon.

Hindi ito gumagana sa Windows, kung ikaw mismo ang nagsimula ng pi-web, kung pinapanatili ng mga setting ng pi ang pi-web sa isang bersyon, o kung ibang package manager ang gamit ng pi at hindi npm. Sinasabi ng switch kung bakit.

## Magsimula sa pag-login

Sine-set up ito ng installer:

| System | Paano ito nagsisimula |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | Isang entry sa Run key ng registry, na nagsisimula ng pi-web nang walang window |

Sa macOS at Linux, nagsisimula rin ito ulit pagkatapos mag-crash. Sa Windows, hindi. Sa tatlong ito, sinisimulan ng bagong pi session ang pi-web kung hindi ito tumatakbo.

Gumagana ang `/pi-web start`, `/pi-web stop` at `/pi-web restart` sa tatlong ito. Pagkatapos ng stop, mananatiling naka-off ang pi-web hanggang sa susunod na pag-login o hanggang simulan mo ulit ang pi. Sa Linux, puwede mo ring gamitin ang systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Nagsisimula ang isang Linux user service kapag nag-log in ka. Para tumakbo ang pi-web mula pag-boot, halimbawa sa server, payagang tumakbo ang mga service mo nang walang login:

```bash
sudo loginctl enable-linger $USER
```

## Gamitin ang iba mong machine

Kayang ipakita at ituloy ng isang pi-web ang mga pi session sa iba mong computer. May sarili itong page: [Maraming machine](machines.md).

## I-uninstall

I-type ito sa pi, sa isang terminal:

```text
/pi-web uninstall
```

Nagtatanong muna ito. Pagkatapos, inihihinto nito ang pi-web, ang mga run na sinimulan nito at ang mga bukas nitong terminal, at inaalis ang program, ang pagsisimula sa pag-login at ang pi package. I-restart ang pi pagkatapos, para mawala rin ang mga pi-web command nito.

- Mula beta.64, puwede mo rin itong gawin sa terminal ng pi-web. Matatapos ang terminal na iyon bilang huling hakbang. Sa beta.63 sa Linux, ibang terminal ang gamitin: doon, humihinto sa kalagitnaan ang pag-uninstall.
- Kapag `pi remove` lang, maiiwang tumatakbo ang pi-web, dahil hindi na pinapatakbo ng npm ang sariling uninstall script ng isang package.
- Kung gumamit ka ng Tailscale, alisin din ang address: `tailscale serve --https=31415 off`.
- Kung ginamit mo ang [website ng piremotecontrol](remote-access.md#the-piremotecontrol-website), inaalis ng pag-uninstall ang key nito rito. Kung posibleng ginagamit ng ibang pi-web sa computer na ito ang key, mananatili ito, at sasabihin ng uninstaller kung nasaan ito at kung paano ito alisin. Alisin din ang computer sa website, sa **Mga Setting → Mga Machine**.

### Gamit ang beta.48 o mas luma

Walang `/pi-web uninstall` ang mga bersyong ito. Ikaw mismo ang magpatakbo ng uninstall script nila, at saka alisin ang package.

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

Sa lahat ng kaso, nananatili ang data mo: ang mga session sa `~/.pi/agent/sessions`, ang database na `~/.pi/agent/pi-web.sqlite` at ang token sa `~/.config/pi-web/env`. Burahin ang mga iyon nang mano-mano kung ayaw mo na sa mga ito.
