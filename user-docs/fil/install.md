# I-install ang pi-web

Ang pinakamabilis na paraan ay sa pamamagitan ng pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Pagkatapos, buksan ang `http://127.0.0.1:31415`, o i-type ang `/web` sa pi.

### Kung npm 12 ang gamit mo

Tingnan ang iyong bersyon gamit ang `npm -v`. Sa npm 12, may isa pang kailangang hakbang: simulan ang pi sa isang terminal at i-type ito nang isang beses.

```text
/pi-web install
```

Hindi pinapatakbo ng npm 12 ang installer ng isang package hangga't hindi mo ito inaaprubahan. Kaya sinasabi ng pi na "Installed", pero wala pa ang mismong program ng pi-web. Ipinapaalam ito sa iyo ng pi kapag nagsimula ito.

**Mga update:** mula beta.49, wala nang dagdag na kailangan ang button sa pag-update at ang `/pi-web update`. Nandoon pa rin ang lumang program pagkatapos ng

- pag-update mula sa beta.48 o mas luma
- `pi update` o `pi install`

Sa ganitong kaso, simulan ulit ang pi at i-type ang `/pi-web install`. Nagtatanong muna ito, dahil nire-restart nito ang pi-web at inihihinto ang mga run na sinimulan ng pi-web.

Kung hindi kilala ang `/pi-web install`, beta.48 o mas luma ang iyong package. Ini-install ng mga command na ito ang program nito:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kung nag-install ka gamit ang `-l`, ang folder na `.pi/npm` ng proyekto ang gamitin.

Sa Linux pa lang namin ito nasubukan.

## Ang mga kailangan mo

- **[pi](https://pi.dev)**, bersyon 0.80.5 o mas bago, na naka-log in sa isang provider ng model.
- **macOS, Linux o Windows**, sa Intel/AMD o ARM na processor.
- **Sa Windows**, isang bash shell para sa pi, halimbawa mula sa [Git for Windows](https://git-scm.com/download/win).
- **Opsyonal:** [Tailscale](https://tailscale.com) para mabuksan ang pi-web sa ibang device, at ang GitHub CLI na `gh` para makita at makapagbukas ng mga pull request.

## Ano ang ginagawa ng command

Sa npm 12, nangyayari lang ang unang tatlong punto pagkatapos ng [`/pi-web install`](#with-npm-12).

- Dina-download nito ang program ng pi-web para sa iyong computer papunta sa `~/.pi/agent/bin`.
- Gumagawa ito ng access token sa `~/.config/pi-web/env`, maliban kung mayroon ka na.
- Sinisimulan nito ang pi-web, at sinisimulan ulit sa bawat pag-log in.
- Idinadagdag nito sa pi ang mga command na `/web`, `/remote`, `/refresh` at `/pi-web`. Sa pi na nakabukas na, patakbuhin ang `/reload` para makuha ang mga ito.

### Mag-install para sa isang proyekto

Sa `-l`, itinatala ng pi ang package sa `.pi/settings.json` ng kasalukuyang proyekto, para makuha rin ito ng iba pang gumagamit ng proyekto:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Mag-install nang wala ang pi package

Ang program lang ang ini-install nito, at sinisimulan ito sa pag-log in. Hindi kasama ang mga command sa pi at ang `pi-web-ctl`.

macOS at Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, sa PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Napupunta ito sa `/usr/local/bin`, o sa `~/.pi/agent/bin` sa Windows.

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

Binubuksan ng `-o` ang browser. Hindi nagsisimula ulit sa pag-log in ang pi-web na sinimulan mo sa ganitong paraan; tingnan ang [Pagsisimula sa pag-log in](#start-at-login).

## Mag-build mula sa source

Kailangan mo ng [Go](https://go.dev) 1.26 o mas bago, at ng Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gamitin ang `make build`, hindi ang `go build` lang: bini-build muna ang mga web page at nagiging bahagi ng program. Para patakbuhin ang sarili mong build kapalit ng naka-install, tingnan ang [Patakbuhin ang sarili mong build](https://github.com/ygncode/pi-web#run-your-own-build).

## Mag-update

Tumitingin ang pi-web kung may bagong bersyon tuwing anim na oras. Kapag mayroon, ipinapakita ito ng **Bersyon** sa menu ng session (**⋯**), na may button para mag-update at mag-restart. Sa pi, ganoon din ang ginagawa ng `/pi-web update`, pero hindi ito nagtatanong muna.

**Sa npm 12,** naiiwan ang lumang program kapag nag-update mula sa beta.48 o mas luma. [Ano ang gagawin](#with-npm-12)

Gumagana ito sa pi-web na in-install mo sa pamamagitan ng pi. Kung ginamit mo ang [script na walang pi package](#install-without-the-pi-package), patakbuhin ulit ang script. Kung ikaw mismo ang nag-download o nag-build ng program, gawin ulit iyon.

Nire-restart ng update ang pi-web. Inihihinto nito ang mga run na sinimulan ng pi-web at isinasara ang mga bukas na [terminal](browser-terminal.md). Hindi nawawala ang mga session mismo. Maaari ding matigil ang mga program na sinimulan ng pi sa background. Bago mo pindutin ang button, sinasabi ng window kung ilan ang run at terminal, at kung ilang background job ang alam nito. Kung may bagong run o terminal na magsimula habang ginagawa ito, hindi magre-restart ang pi-web at magtatanong ulit.

Kung mano-mano mong sinimulan ang pi-web sa macOS o Linux, maaari itong manatiling nakahinto pagkatapos ng update hanggang sa simulan mo ulit. Binabalaan ka ng window.

Palaging ang pi-web na binuksan mo ang ina-update ng **Bersyon**, kahit session sa ibang machine ang tinitingnan mo. Kung marami kang machine, i-update ang lahat mula sa **Mga Setting → Mga Machine**. [Paano ito gumagana](machines.md#update-pi-web-on-your-machines) Ang mga computer na ikinonekta mo sa website na piremotecontrol ay maaari ding [i-update mula roon](remote-access.md#update-pi-web-from-the-website).

### Awtomatikong mag-update

Kaya ring i-update ng pi-web ang sarili nito sa gabi. **Naka-off** ito hangga't hindi mo ino-on, nang hiwalay para sa bawat computer: **Mga Setting → Mga Machine → Awtomatikong mag-update**, o `pi-web-ctl server auto-update on`.

Nag-a-update lang ito kapag totoo ang lahat ng ito:

- Nasa pagitan ng 02:00 at 05:00 ang oras sa computer na iyon, at naka-on ang computer.
- Walang tumakbo sa loob ng 30 minuto: walang session, walang terminal, walang background job na alam ng pi-web. Wala ring [iskedyul](schedules.md) na malapit nang magsimula.
- 12 oras nang nailabas ang bagong bersyon. Kung lumabas na sira ito sa loob ng panahong iyon, mababawi pa namin ito.

Sa susunod na buksan mo ang pi-web, sasabihin nito nang isang beses kung anong bersyon na ang mayroon ito, o kung ano ang naging problema. Kung hindi magsimula ang bagong bersyon, ibabalik ang luma, at hindi na kusang susubukan ulit ng pi-web ang bersyong iyon. Kung hindi ito ma-install, halimbawa dahil walang network, hanggang tatlong gabi lang itong susubukan ng pi-web. Ganoon din kung sa bawat pagkakataon ay may nagsisimulang tumakbo sa computer.

Hindi ito gumagana sa Windows, kung mano-mano mong sinimulan ang pi-web, kung pinapanatili ng mga setting ng pi ang pi-web sa iisang bersyon, o kung ibang package manager at hindi npm ang ginagamit ng pi. Sinasabi naman ng page kung bakit.

## Pagsisimula sa pag-log in

Ang installer ang nagse-set up nito:

| System | Paano ito nagsisimula |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | user service ng systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Isang entry sa Run key ng registry, na nagsisimula sa pi-web nang walang window |

Sa macOS at Linux, nagsisimula rin ito ulit pagkatapos mag-crash. Sa Windows, hindi. Sa tatlong ito, sinisimulan ng bagong session ng pi ang pi-web kung hindi ito tumatakbo.

Gumagana sa tatlong ito ang `/pi-web start`, `/pi-web stop` at `/pi-web restart`. Kapag inihinto, mananatiling nakahinto ang pi-web hanggang sa susunod na pag-log in o hanggang sa simulan mo ulit ang pi. Sa Linux, maaari mo ring gamitin ang systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Nagsisimula ang user service ng Linux kapag nag-log in ka. Para tumakbo ang pi-web mula sa pag-boot, halimbawa sa isang server, payagang tumakbo ang iyong mga service nang walang naka-log in:

```bash
sudo loginctl enable-linger $USER
```

## Gamitin ang iba mo pang machine

Kayang ipakita at ipagpatuloy ng iisang pi-web ang mga session ng pi sa iba mo pang computer. May sarili itong page: [Maraming machine](machines.md).

## I-uninstall

I-type ito sa pi, sa isang terminal:

```text
/pi-web uninstall
```

Nagtatanong muna ito. Pagkatapos, inihihinto nito ang pi-web at ang mga run na sinimulan nito, at inaalis ang program, ang pagsisimula sa pag-log in at ang pi package. I-restart ang pi pagkatapos, para mawala rin ang mga command nito para sa pi-web.

- Kung `pi remove` lang ang gagamitin, patuloy na tatakbo ang pi-web, dahil hindi na pinapatakbo ng npm ang sariling uninstall script ng isang package.
- Kung gumamit ka ng Tailscale, alisin din ang address: `tailscale serve --https=31415 off`.
- Kung ginamit mo ang [website na piremotecontrol](remote-access.md#the-piremotecontrol-website), inaalis ng pag-uninstall ang key nito rito. Kung may ibang pi-web sa computer na ito na maaaring gumagamit ng key, mananatili ito, at sasabihin ng uninstaller kung nasaan ito at kung paano ito alisin. Alisin din ang computer sa website, sa **Mga Setting → Mga Machine**.

### Kung beta.48 o mas luma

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

### Kung wala ang pi package

Kung [nag-install ka nang wala ang pi package](#install-without-the-pi-package) sa macOS o Linux, patakbuhin ito:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Ang iyong data

Nananatili ang iyong data sa lahat ng kaso: ang mga session sa `~/.pi/agent/sessions`, ang database na `~/.pi/agent/pi-web.sqlite` at ang token sa `~/.config/pi-web/env`. Mano-manong i-delete ang mga iyon kung ayaw mo na sa mga ito.
