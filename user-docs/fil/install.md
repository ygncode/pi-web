# I-install ang pi-web

Pinakamabilis ang pag-install gamit ang pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Pagkatapos, buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi.

### Kung npm 12 ang gamit mo

Tingnan ang bersyon mo gamit ang `npm -v`. Kung npm 12, may isa pang hakbang: paandarin ang pi sa terminal at i-type ito nang isang beses.

```text
/pi-web install
```

Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Kaya "Installed" ang sinasabi ng pi, pero wala pa rin ang program ng pi-web. Sasabihin ito sa iyo ng pi pag-start nito.

**Mga update:** mula beta.49, wala nang dagdag na kailangan ang button ng update at ang `/pi-web update`. Nandoon pa rin ang lumang program pagkatapos ng

- update mula sa beta.48 o mas luma
- `pi update` o `pi install`

Kung ganoon, paandarin ulit ang pi at i-type ang `/pi-web install`. Magtatanong muna ito, dahil ire-restart nito ang pi-web at ihihinto ang mga run na sinimulan nito.

Kung hindi kilala ang `/pi-web install`, beta.48 o mas luma ang package mo. Ini-install ng mga command na ito ang program niyon:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kung nag-install ka gamit ang `-l`, ang folder na `.pi/npm` ng proyekto ang gamitin.

Sa Linux lang namin ito nasubukan.

## Ang kailangan mo

- **[pi](https://pi.dev)**, bersyon 0.80.5 o mas bago, na naka-log in sa isang model provider.
- **macOS, Linux o Windows**, sa Intel/AMD o ARM na processor.
- **Sa Windows**, isang bash shell para sa pi, halimbawa mula sa [Git for Windows](https://git-scm.com/download/win).
- **Opsyonal:** [Tailscale](https://tailscale.com) para mabuksan ang pi-web sa ibang device, at ang GitHub CLI na `gh` para makita at mabuksan ang mga pull request.

## Ang ginagawa ng command

Kung npm 12, mangyayari lang ang unang tatlong punto pagkatapos ng [`/pi-web install`](#with-npm-12).

- Dina-download nito ang program ng pi-web para sa computer mo sa `~/.pi/agent/bin`.
- Gumagawa ito ng access token sa `~/.config/pi-web/env`, maliban kung mayroon ka na.
- Pinapaandar nito ang pi-web, at pinapaandar ulit sa bawat login.
- Idinadagdag nito sa pi ang mga command na `/web`, `/remote`, `/refresh` at `/pi-web`. Sa pi na nakabukas na, patakbuhin ang `/reload` para makuha ang mga ito.

### Pag-install para sa isang proyekto

Kapag may `-l`, itinatala ng pi ang package sa `.pi/settings.json` ng kasalukuyang proyekto, para makuha rin ito ng ibang gumagamit ng proyekto:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Pag-install nang wala ang pi package

Ang program lang ang ini-install nito at pinapaandar sa login. Hindi kasama ang mga command sa pi at ang `pi-web-ctl`.

macOS at Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, sa PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Napupunta ito sa `/usr/local/bin`, o sa `~/.pi/agent/bin` sa Windows.

## I-download mismo ang program

May ganitong mga file ang bawat [release sa GitHub](https://github.com/ygncode/pi-web/releases):

| Computer | File |
|---|---|
| Mac na may Apple silicon | `pi-web-darwin-arm64` |
| Mac na may Intel | `pi-web-darwin-amd64` |
| Linux, Intel o AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel o AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Sa macOS at Linux, gawing executable ang file at paandarin:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

Binubuksan ng `-o` ang browser. Ang pi-web na pinaandar mo sa ganitong paraan ay hindi umaandar ulit sa login; tingnan ang [Pag-start sa login](#start-at-login).

## Mag-build mula sa source

Kailangan mo ng [Go](https://go.dev) 1.26 o mas bago, at Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gamitin ang `make build`, hindi `go build` lang: binubuo muna ang mga web page at nagiging bahagi ng program. Para patakbuhin ang build mo kapalit ng naka-install, tingnan ang [Patakbuhin ang sarili mong build](https://github.com/ygncode/pi-web#run-your-own-build).

## Pag-update

Tumitingin ang pi-web kung may bagong bersyon tuwing anim na oras. Kapag mayroon, ipinapakita ito ng **Bersyon** sa menu ng session (**⋯**), na may button para mag-update at mag-restart. Ganoon din ang ginagawa ng `/pi-web update` sa pi, pero hindi ito nagtatanong muna.

**Kung npm 12,** naiiwan ang lumang program pagkatapos ng update mula sa beta.48 o mas luma. [Ang dapat gawin](#with-npm-12)

Gumagana ito sa pi-web na in-install mo gamit ang pi. Kung ginamit mo ang [script na walang pi package](#install-without-the-pi-package), patakbuhin ulit ang script. Kung ikaw mismo ang nag-download o nag-build ng program, gawin ulit iyon.

Nire-restart ng update ang pi-web. Inihihinto niyon ang mga run na sinimulan ng pi-web at tinatapos ang mga nakabukas na [terminal](browser-terminal.md), maliban [sa Linux, kung saan tuloy ang mga ito](#on-linux-sessions-go-on-while-pi-web-restarts). Nananatili ang mga session mismo. Puwede ring matapos ang mga program na pinaandar ng pi sa background. Sinasabi ng window kung ilang run at terminal ang mayroon bago mo pindutin ang button, at kung ilang background job ang alam nito. Kung may magsimulang bagong run o terminal habang naghihintay, hindi magre-restart ang pi-web at magtatanong ulit.

Kung mano-mano mong pinaandar ang pi-web sa macOS o Linux, puwedeng manatili itong nakapatay pagkatapos ng update hanggang paandarin mo ulit. Babalaan ka ng window.

Laging ina-update ng **Bersyon** ang pi-web na binuksan mo, kahit session sa ibang machine ang tinitingnan mo. Kung marami kang machine, i-update silang lahat mula sa **Mga Setting → Mga Machine**. [Paano iyon gumagana](machines.md#update-pi-web-on-your-machines) Ang mga computer na ikinonekta mo sa website na piremotecontrol ay puwede ring [i-update mula roon](remote-access.md#update-pi-web-from-the-website).

### Sa Linux, tuloy ang mga session habang nagre-restart ang pi-web

Mula beta.64, tuloy ang mga tumatakbong sagot, tool call at `!` command habang nagre-restart, nag-a-update o nagka-crash ang pi-web, at ganoon din ang mga background job ng isang session. Ipinapakita ulit ng page ang mga ito pagkatapos. Kailangan nito ng pi-web na tumatakbo bilang systemd service, gaya ng pagkaka-set up ng installer. [Ganoon din ang mga terminal](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Ang mismong update sa beta.64 ay naghihinto pa rin ng mga tumatakbong session, dahil ang lumang bersyon ang gumagawa nito. Tuloy ang mga terminal na binuksan mo sa beta.63.
- Ang matatapos lang ang binabanggit ng window bago ang update.
- Tinatapos ng `/pi-web stop` at ng pag-uninstall ang lahat. Natatapos din ang lahat kung 10 minutong wala ang pi-web, at kapag nag-restart ang computer.
- Bago ka mano-manong mag-install ng mas lumang bersyon, i-type ang `/pi-web stop`. Kung hindi, puwedeng dalawang pi ang gumana sa iisang session.

Sa macOS, sa Windows at sa pi-web na mano-mano mong pinaandar, natatapos ang lahat kasabay ng pi-web.

### Awtomatikong mag-update

Ina-update ng pi-web ang sarili nito sa gabi. **Naka-on** ito hangga't hindi mo pinapatay, nang hiwalay sa bawat computer: **Mga Setting → Mga Machine → Awtomatikong mag-update**, o `pi-web-ctl server auto-update off`. Kapag pinatay mo na, mananatili itong nakapatay.

**Sasabihan ka bago ang unang update.** May abiso sa pi-web na magsasabi nito nang isang beses, na may button para patayin ito. Darating ang unang update nang hindi bababa sa 24 oras pagkatapos mong makita ang abiso. Hindi nag-a-update nang kusa ang computer na walang nagbubukas ng pi-web nito.

Mag-a-update lang ito kapag totoo ang lahat ng ito:

- Nasa pagitan ng 02:00 at 05:00 ang oras sa computer na iyon, at nakabukas ang computer.
- 30 minuto nang walang tumatakbo: walang session, walang terminal, walang background job na alam ng pi-web. Wala ring [iskedyul](schedules.md) na malapit nang tumakbo.
- 12 oras nang nakalabas ang bagong bersyon. Kung lumabas na sira ito sa loob ng panahong iyon, mababawi pa namin ito.

Sa susunod na buksan mo ang pi-web, sasabihin nito nang isang beses kung anong bersyon na ang mayroon ito, o kung ano ang naging problema. Kung hindi umandar ang bagong bersyon, babalik ang luma, at hindi na kusang susubukan ulit ng pi-web ang bersyong iyon. Kung hindi ito ma-install, halimbawa dahil walang network, susubukan ito ng pi-web sa hanggang tatlong gabi lang. Ganoon din kung may nagsisimulang tumakbo sa computer sa bawat pagkakataon.

Hindi ito gumagana sa Windows, kung mano-mano mong pinaandar ang pi-web, kung pinapanatili ng mga setting ng pi ang pi-web sa iisang bersyon, o kung ibang package manager ang gamit ng pi at hindi npm. Sasabihin ng switch kung bakit.

## Pag-start sa login

Ito ang sine-set up ng installer:

| System | Paano ito umaandar |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | Isang entry sa Run key ng registry, na nagpapaandar sa pi-web nang walang window |

Sa macOS at Linux, umaandar din ito ulit pagkatapos ng crash. Sa Windows, hindi. Sa tatlo, pinapaandar ng bagong session ng pi ang pi-web kung hindi ito tumatakbo.

Gumagana sa tatlo ang `/pi-web start`, `/pi-web stop` at `/pi-web restart`. Pagkatapos ng stop, mananatiling nakapatay ang pi-web hanggang sa susunod na login o hanggang paandarin mo ulit ang pi. Sa Linux, puwede mo ring gamitin ang systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Umaandar ang Linux user service kapag nag-log in ka. Para tumakbo ang pi-web mula pag-boot, halimbawa sa server, payagang tumakbo ang mga service mo nang walang login:

```bash
sudo loginctl enable-linger $USER
```

## Gamitin ang iba mo pang machine

Kayang ipakita at ituloy ng iisang pi-web ang mga session ng pi sa iba mo pang computer. May sarili itong page: [Maraming machine](machines.md).

## Pag-uninstall

I-type ito sa pi, sa isang terminal:

```text
/pi-web uninstall
```

Magtatanong muna ito. Pagkatapos, ihihinto nito ang pi-web, ang mga run na sinimulan nito at ang mga nakabukas nitong terminal, at aalisin ang program, ang pag-start sa login at ang pi package. I-restart ang pi pagkatapos, para mawala rin ang mga pi-web command nito.

- Mula beta.64, puwede mo rin itong gawin sa terminal ng pi-web. Matatapos ang terminal na iyon bilang huling hakbang. Kung beta.63 sa Linux, gumamit ng ibang terminal: doon, humihinto sa kalagitnaan ang pag-uninstall.
- Kapag `pi remove` lang, tuloy pa rin ang takbo ng pi-web, dahil hindi na pinapatakbo ng npm ang sariling uninstall script ng isang package.
- Kung gumamit ka ng Tailscale, alisin din ang address: `tailscale serve --https=31415 off`.
- Kung ginamit mo ang [website na piremotecontrol](remote-access.md#the-piremotecontrol-website), inaalis ng pag-uninstall ang key nito rito. Kung maaaring gamit ng ibang pi-web sa computer na ito ang key, mananatili iyon, at sasabihin ng uninstaller kung nasaan ito at paano alisin. Alisin din ang computer sa website, sa **Mga Setting → Mga Machine**.

### Kung beta.48 o mas luma

Walang `/pi-web uninstall` ang mga bersyong ito. Ikaw mismo ang magpatakbo ng uninstall script ng mga ito, at saka alisin ang package.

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

### Kung wala ang pi package

Kung [nag-install ka nang wala ang pi package](#install-without-the-pi-package) sa macOS o Linux, patakbuhin ito:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Ang data mo

Nananatili ang data mo sa lahat ng kaso: ang mga session sa `~/.pi/agent/sessions`, ang database na `~/.pi/agent/pi-web.sqlite` at ang token sa `~/.config/pi-web/env`. Burahin nang mano-mano ang mga iyon kung ayaw mo na.
