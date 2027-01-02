# I-install ang pi-web

Isang linya lang ang mag-i-install ng kulang: pi, pi-web at ang mga command nito sa pi. Nagtatanong muna ito bago i-install ang pi, at kayang dalhin ng sariling installer ng pi ang Node.js.

Sa macOS at Linux, sa isang terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Sa Windows, sa PowerShell, hindi bilang administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Pagkatapos, buksan ang `http://127.0.0.1:31415`. Kung bago ang pi sa computer na ito, kailangan nito ng model nang isang beses: magbukas ng bagong terminal, patakbuhin ang `pi`, i-type ang `/login` at pumili ng provider.

- Kung walang `curl` ang bagong Linux, i-install muna iyon, halimbawa gamit ang `sudo apt install curl`.
- Sa Windows, iniaalok din nito ang Git for Windows, na kailangan ng pi para sa mga shell command.
- Sinubukan namin ito sa mga bagong test computer na may Linux, macOS (Apple silicon), Windows Server 2025 at Windows 11 on ARM. Hindi pa namin nasubukan ang Windows 10, o ang Windows na walang karapatang administrator.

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

Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Kaya sinasabi ng pi na "Installed", pero wala pa rin ang pi-web program. Sasabihin ito sa iyo ng pi kapag nagsimula ito.

**Mga update:** mula beta.49, wala nang dagdag na kailangan ang button na pang-update at ang `/pi-web update`. Naroon pa rin ang lumang program pagkatapos ng

- update mula beta.48 o mas luma
- `pi update` o `pi install`

Kung ganoon, simulan ulit ang pi at i-type ang `/pi-web install`. Nagtatanong muna ito, dahil nire-restart nito ang pi-web at inihihinto ang mga run na sinimulan nito.

Kung hindi kilala ang `/pi-web install`, beta.48 o mas luma ang package mo. Ii-install ng mga command na ito ang program nito:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kung nag-install ka gamit ang `-l`, ang folder na `.pi/npm` ng proyekto ang gamitin.

Sa Linux pa lang namin ito nasubukan.

## Ang mga kailangan mo

- **[pi](https://pi.dev)**, bersyon 0.80.5 o mas bago, na naka-log in sa isang model provider. Kayang i-install ito ng linya para sa bagong computer.
- **macOS, Linux o Windows**, sa Intel/AMD o ARM na processor.
- **Sa Windows**, isang bash shell para sa pi, halimbawa mula sa [Git for Windows](https://git-scm.com/download/win).
- **Opsyonal:** [Tailscale](https://tailscale.com) para mabuksan ang pi-web sa ibang device, at ang GitHub CLI `gh` para makita at mabuksan ang mga pull request.

## Ang ginagawa ng command

Sa npm 12, mangyayari lang ang unang tatlong punto pagkatapos ng [`/pi-web install`](#with-npm-12).

- Dina-download nito ang pi-web program para sa computer mo sa `~/.pi/agent/bin`.
- Gumagawa ito ng access token sa `~/.config/pi-web/env`, maliban kung mayroon ka na.
- Sinisimulan nito ang pi-web, at sinisimulan ulit sa bawat login.
- Idinadagdag nito sa pi ang mga command na `/web`, `/remote`, `/refresh` at `/pi-web`. Sa pi na nakabukas na, patakbuhin ang `/reload` para makuha ang mga ito.

### Mag-install para sa isang proyekto

Gamit ang `-l`, itinatala ng pi ang package sa `.pi/settings.json` ng kasalukuyang proyekto, para makuha rin ito ng ibang gumagamit ng proyekto:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Mag-install nang walang pi package

Hanggang sa simula ng Enero 2027, program lang ang ini-install ng linya para sa bagong computer: sa `/usr/local/bin`, o sa `~/.pi/agent/bin` sa Windows. Hindi kasama ang mga command sa pi. Ngayon, inilalagay nito ang program sa `~/.pi/agent/bin` at idinadagdag ang pi package. Program lang ang makukuha mo kapag wala ang pi at hindi mo ito pinayagang i-install ang pi.

Kung nasa `/usr/local/bin` ang pi-web mo, doon ito ia-update ng [parehong linya](#install-pi-web), nang walang mga command sa pi. Para makuha ang mga iyon, maghintay hanggang wala nang tumatakbo, alisin ang program at saka patakbuhin ulit ang [linya](#install-pi-web):

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Pagkatapos nito, magsisimula ang pi-web mula sa `~/.pi/agent/bin`. Mananatili ang mga session, setting at token mo. Gawin din ito kung pinatakbo mo ang `pi install` habang naroon pa ang lumang program: kung hindi, dalawa ang magiging program, at ang luma lang ang ia-update ng linya.

## I-download mismo ang program

Bawat [release sa GitHub](https://github.com/ygncode/pi-web/releases) ay may ganitong mga file:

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

Binubuksan ng `-o` ang browser. Ang pi-web na sinimulan mo sa ganitong paraan ay hindi kusang magsisimula ulit sa login; tingnan ang [Pagsisimula sa login](#start-at-login).

## Mag-build mula sa source

Kailangan mo ang [Go](https://go.dev) 1.26 o mas bago, at ang Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gamitin ang `make build`, hindi `go build` lang: bini-build muna ang mga web page at nagiging bahagi ng program. Para patakbuhin ang build mo kapalit ng naka-install, tingnan ang [Patakbuhin ang sarili mong build](https://github.com/ygncode/pi-web#run-your-own-build).

## Pag-update

Tuwing anim na oras, naghahanap ang pi-web ng bagong bersyon. Kapag mayroon, ipinapakita ito ng **Bersyon** sa menu ng session (**⋯**), na may button para mag-update at mag-restart. Sa pi, ganoon din ang ginagawa ng `/pi-web update`, pero hindi ito nagtatanong muna.

**Sa npm 12,** naiiwan ang lumang program kapag nag-update mula beta.48 o mas luma. [Ang dapat gawin](#with-npm-12)

Gumagana ito sa pi-web na in-install mo sa pamamagitan ng pi. Kung ginamit mo ang [script nang walang pi package](#install-without-the-pi-package), patakbuhin ulit ang script. Kung ikaw mismo ang nag-download o nag-build ng program, gawin ulit iyon.

Nire-restart ng update ang pi-web. Inihihinto nito ang mga run na sinimulan ng pi-web at isinasara ang mga nakabukas na [terminal](browser-terminal.md), maliban [sa Linux](#on-linux-sessions-go-on-while-pi-web-restarts) at [sa Mac](#on-a-mac-they-go-on-too), kung saan maaari silang magpatuloy. Nananatili ang mga session mismo. Maaari ding matapos ang mga program na sinimulan ng pi sa background. Bago mo pindutin ang button, sinasabi ng window kung ilang run at terminal ang mayroon, at kung ilang background job ang alam nito. Kung may magsimulang bagong run o terminal habang iyon, hindi magre-restart ang pi-web at magtatanong ulit.

Kung mano-mano mong sinimulan ang pi-web sa macOS o Linux, maaari itong manatiling nakapatay pagkatapos ng update hanggang simulan mo ulit. Binabalaan ka ng window.

Ang pi-web na binuksan mo ang palaging ina-update ng **Bersyon**, kahit session sa ibang machine ang tinitingnan mo. Kung marami kang machine, i-update silang lahat mula sa **Mga Setting → Mga Machine**. [Paano iyon gumagana](machines.md#update-pi-web-on-your-machines) Ang mga computer na ikinonekta mo sa piremotecontrol website ay maaari ding [i-update mula roon](remote-access.md#update-pi-web-from-the-website).

### Sa Linux, tuloy ang mga session habang nagre-restart ang pi-web

Mula beta.64, tuloy ang mga tumatakbong sagot, tool call at `!` command habang nagre-restart, nag-a-update o nagka-crash ang pi-web, pati ang mga background job ng isang session. Ipinapakita ulit ang mga ito ng page pagkatapos. Kailangan nito ng pi-web na tumatakbo bilang systemd service, gaya ng pag-set up ng installer. [Ganoon din ang mga terminal](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Ang mismong update papuntang beta.64 ay naghihinto pa rin ng mga tumatakbong session, dahil ang mas lumang bersyon ang gumagawa nito. Tuloy ang mga terminal na binuksan mo sa beta.63.
- Ang matatapos lang ang binabanggit ng window bago ang update.
- Tinatapos ng `/pi-web stop` at ng pag-uninstall ang lahat. Natatapos din ang lahat kapag 10 minutong wala ang pi-web, at kapag nag-restart ang computer.
- Bago mo mano-manong i-install ang mas lumang bersyon, i-type ang `/pi-web stop`. Kung hindi, maaaring dalawang pi ang gumana sa iisang session.

Sa Windows at sa pi-web na mano-mano mong sinimulan, natatapos ang lahat kasabay ng pi-web.

### Sa Mac, tuloy rin ang mga ito

Mula beta.65, tuloy rin ang mga tumatakbong session at nakabukas na terminal habang nagre-restart, nag-a-update o nagka-crash ang pi-web sa Mac. Pareho roon ang mga punto sa itaas tungkol sa 10 minuto, `/pi-web stop`, pag-uninstall at mas lumang bersyon.

- **Ang mismong update papuntang beta.65 ay tinatapos pa rin ang mga ito nang isang beses.** Binabanggit muna ng window ang mga ito.
- **Hindi sa ilang folder:** sa Desktop, Documents, Downloads, iCloud Drive, sa mga folder ng ibang cloud at sa ibang disk, natatapos ang mga ito kasabay ng pi-web gaya ng dati. Pinoprotektahan ng macOS ang mga folder na ito, at maaaring hindi saklaw ng pahintulot mo sa pi-web ang mga nagpapatuloy nang wala ito. Binabanggit ng window bago ang update kung ano ang matatapos.
- Kung ang isang session sa ibang folder ay magbukas ng kahit ano sa ganoong folder pagkatapos ng restart, maaari itong tanggihan ng macOS o tanungin ka.
- Hindi pa namin nasubukan ang Mac na natutulog habang iyon, o ang Mac na talagang humihingi ng pahintulot na iyon.

### Awtomatikong mag-update

Ina-update ng pi-web ang sarili nito sa gabi. **Naka-on** ito hangga't hindi mo pinapatay, nang hiwalay sa bawat computer: **Mga Setting → Mga Machine → Awtomatikong mag-update**, o `pi-web-ctl server auto-update off`. Kapag pinatay mo, mananatili itong nakapatay.

**Aabisuhan ka bago ang unang update.** Isang beses itong sinasabi ng abiso sa pi-web, na may button para patayin ito. Darating ang unang update nang hindi bababa sa 24 na oras pagkatapos mong makita ang abiso. Ang computer na walang nagbubukas ng pi-web ay hindi mag-a-update nang kusa.

Mag-a-update lang ito kapag totoo ang lahat ng ito:

- Nasa pagitan ng 02:00 at 05:00 ang oras sa computer na iyon, at naka-on ang computer.
- 30 minuto nang walang tumatakbo: walang session, walang terminal, walang background job na alam ng pi-web. Wala ring [iskedyul](schedules.md) na malapit nang tumakbo.
- 12 oras nang nakalabas ang bagong bersyon. Kung lumabas na sira ito sa panahong iyon, mababawi pa namin.

Sa susunod na buksan mo ang pi-web, isang beses nitong sasabihin kung anong bersyon na ito ngayon, o kung ano ang nagkaproblema. Kung hindi magsimula ang bagong bersyon, babalik ang luma, at hindi na kusang susubukan ng pi-web ang bersyong iyon. Kung hindi ito ma-install, halimbawa dahil walang network, susubukan ito ng pi-web sa hanggang tatlong gabi lang. Ganoon din kung sa tuwina ay may nagsisimulang tumakbo sa computer.

Hindi ito gumagana sa Windows, kung mano-mano mong sinimulan ang pi-web, kung pinananatili ng mga setting ng pi ang pi-web sa iisang bersyon, o kung ibang package manager kaysa sa npm ang gamit ng pi. Sinasabi ng switch kung bakit.

## Pagsisimula sa login

Ito ang sine-set up ng installer:

| System | Paano ito nagsisimula |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | Isang entry sa Run key ng registry, na nagsisimula sa pi-web nang walang window |

Sa macOS at Linux, nagsisimula rin ito ulit pagkatapos ng crash. Sa Windows, hindi. Sa tatlo, sinisimulan ng bagong pi session ang pi-web kung hindi ito tumatakbo.

Gumagana sa tatlo ang `/pi-web start`, `/pi-web stop` at `/pi-web restart`. Pagkatapos ng stop, mananatiling nakapatay ang pi-web hanggang sa susunod na login o hanggang simulan mo ulit ang pi. Sa Linux, magagamit mo rin ang systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Nagsisimula ang Linux user service kapag nag-log in ka. Para tumakbo ang pi-web mula pa sa pag-boot, halimbawa sa isang server, payagang tumakbo ang mga service mo nang walang login:

```bash
sudo loginctl enable-linger $USER
```

## Gamitin ang iba mong machine

Kayang ipakita at ituloy ng isang pi-web ang mga pi session sa iba mong computer. May sarili itong page: [Maraming machine](machines.md).

## Pag-uninstall

I-type ito sa pi, sa isang terminal:

```text
/pi-web uninstall
```

Nagtatanong muna ito. Pagkatapos, inihihinto nito ang pi-web, ang mga run na sinimulan nito at ang mga nakabukas nitong terminal, at inaalis ang program, ang pagsisimula sa login at ang pi package. I-restart ang pi pagkatapos, para mawala rin ang mga pi-web command nito.

- Mula beta.64, magagawa mo rin ito sa terminal ng pi-web. Ang pagsasara ng terminal na iyon ang huling hakbang. Sa beta.63 sa Linux, ibang terminal ang gamitin: doon, humihinto sa kalagitnaan ang pag-uninstall.
- Iniiwang tumatakbo ng `pi remove` lang ang pi-web, dahil hindi na pinapatakbo ng npm ang sariling uninstall script ng isang package.
- Kung gumamit ka ng Tailscale, alisin din ang address: `tailscale serve --https=31415 off`.
- Kung ginamit mo ang [piremotecontrol website](remote-access.md#the-piremotecontrol-website), inaalis ng pag-uninstall ang key nito rito. Kung maaaring ginagamit ng ibang pi-web sa computer na ito ang key, mananatili ito, at sasabihin ng uninstaller kung nasaan ito at kung paano alisin. Alisin din ang computer sa website, sa **Settings → Machines**.

### Sa beta.48 o mas luma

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

Nananatili ang data mo sa lahat ng kaso: ang mga session sa `~/.pi/agent/sessions`, ang database na `~/.pi/agent/pi-web.sqlite` at ang token sa `~/.config/pi-web/env`. Burahin nang mano-mano ang mga iyon kung ayaw mo na sa mga ito.
