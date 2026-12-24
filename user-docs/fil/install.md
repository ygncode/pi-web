# Pag-install at Paggamit

## Mga Tampok

### Malayuang kontrol

- Ipagpatuloy ang anumang session mula sa browser gamit ang teksto o mga kalakip na larawan
- Gabayan ang isang tumatakbong tugon gamit ang follow-up, o i-queue ang mga mensahe na ipapadala kapag natapos na ito
- `/` palette para sa mga prompt template at skill, `@` autocomplete para sa mga file at folder sa loob ng proyekto
- Magsimula ng ganap na bagong session para sa anumang path ng proyekto, mula mismo sa web UI
- Pagpapalit ng model sa loob ng browser at selector ng thinking level, bawat session
- Katayuan ng worker bawat session (idle / running / error) na may awtomatikong pag-recover kapag nag-crash
- Maraming session ang tumatakbo nang sabay-sabay — simulan ang trabaho sa isa, panoorin ang stream ng isa pa
- Mga schedule na nagpapatakbo ng prompt sa isang timer (`/schedules`), bawat pagtakbo sa bagong session
- Mga lumulutang na btw side chat para sa mabilis na tanong sa tabi ng isang session
- Suriin ang hindi pa naka-commit na git diff, magkomento sa mga linya, at ipadala ang review kay pi
- `PI_WEB_TOKEN` para sa ligtas na paglalantad sa LAN — kinakailangan bilang default para sa anumang tahasang non-loopback bind

### Pagbabasa ng mga session

- Mag-browse ng mga session ayon sa proyekto, maghanap ayon sa pangalan, at mag-navigate sa buong tree ng mensahe
- Palitan ang pangalan ng mga session, at i-archive o tanggalin ang mga session o buong proyekto, mula sa sidebar
- Awtomatikong pamagat ng session
- Artifacts tab para sa mga file na isinulat ng agent at mas malalaking code block; mga tala at anotasyon sa parehong sidebar
- Mga live na incremental na update habang tumatakbo pa ang pi (sa pamamagitan ng fsnotify; ~ms latency)
- Follow mode para sa pagsubaybay sa mga active na session
- Mga deep link sa mga indibidwal na mensahe
- Token, gastos, at paggamit ng model bawat session
- Mga notification sa tunog, browser, at (sa HTTPS) push kapag handa na ang isang tugon
- I-download ang isang session bilang JSONL
- Ibahagi ang mga static na snapshot bilang secret na GitHub Gist
- Mga command ng pi na `/web`, `/remote`, `/refresh`, at `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para sa pagbubukas ng mga session, remote QR, pag-sync ng session, at pamamahala sa server at token nito
- `/skill:pi-web` (`pi-web-ctl`) upang makontrol ng isang session ang pi-web sa natural na wika: gumawa, magpalit ng pangalan at magpadala ng mensahe sa mga session, magdagdag ng mga proyekto, at pamahalaan ang mga schedule, ang scratchpad ng proyekto at mga setting

## Mga Kinakailangan

- [Go](https://go.dev) 1.25+ (para lamang sa pag-build mula sa source)
- `pi` sa iyong `PATH` para sa browser chat/pagpapalit ng model
- Opsyonal: `gh` para sa pagbabahagi
- Sa Windows: kailangan ng pi ng isang bash shell para sa shell tool nito — sapat na ang [Git for Windows](https://git-scm.com/download/win) (tingnan ang dokumentasyon ng pi para sa Windows)

## Pag-install

### Pi package (inirerekomenda)

```bash
pi install npm:@ygncode/pi-web@beta
```

Ang nag-iisang command na ito:
- Nag-i-install ng npm pi package sa ilalim ng package directory ng pi
- Nagpapatakbo ng `postinstall` script ng package (`install.sh`, o `install.ps1` sa Windows)
- Nagda-download ng katugmang pi-web binary para sa bersyon ng iyong package at platform mula sa GitHub Releases
- Nag-i-install nito sa `~/.pi/agent/bin/pi-web` (`pi-web.exe` sa Windows)
- Nagse-set up ng auto-start sa pag-login (launchd sa macOS, systemd sa Linux, isang Run-key launcher sa Windows)
- Nagrerehistro ng mga command ng pi na `/web`, `/remote`, `/refresh`, at `/pi-web` (patakbuhin ang `/pi-web help` para sa mga subcommand nito, kasama ang `token` at `set-token`)

Ang auto-titling ng session ay built-in sa pi-web (hindi sa extension) at kino-configure sa `/settings` page. Naka-on ito bilang default: awtomatikong pinapangalanan ng pi-web ang mga session gamit ang isang libre at built-in na heuristic sa mga salita (walang AI), at muling binibigyan ng pamagat sa bawat bagong mensahe. Maaari kang lumipat sa pagbibigay ng pamagat nang isang beses bawat session, at/o pumili ng model na magsusulat ng mas matalinong pamagat sa halip na gamitin ang heuristic.

Sa Linux, ang auto-start ay kino-configure bilang isang user systemd service sa `~/.config/systemd/user/pi-web.service`. Isinusulat muli ng installer ang `ExecStart` nito upang tumugma sa aktwal na path ng naka-install na binary. Kung available ang Tailscale sa runtime, inilalathala ng pi-web ang localhost server gamit ang Tailscale Serve HTTPS. Kung hindi available ang user systemd, patakbuhin ito nang manwal gamit ang `~/.pi/agent/bin/pi-web -o`.

Upang mag-install lamang para sa isang partikular na proyekto (ibinabahagi sa iyong team sa pamamagitan ng `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Pagkatapos, i-restart ang pi (o patakbuhin ang `/reload`), at gamitin ang `/web`, `/pi-web`, `/remote`, `/refresh`. Pamahalaan ang iyong access token gamit ang `/pi-web token` at `/pi-web set-token`.

Kung mag-abort ang npm na may `ENOTEMPTY` habang pinapalitan ang pangalan ng `@ygncode/pi-web`, alisin ang mga stale na hidden backup directory ng npm at i-install muli ang beta channel:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Mabilis na pag-install (hindi kailangan ng build tools)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Nagda-download ito ng pinakabagong pi-web binary, nag-i-install nito sa `/usr/local/bin` (`~/.pi/agent/bin` sa Windows), at nagse-set up ng auto-start sa pag-login. Hindi kailangan ang Go, Node, o pi.

### I-download ang binary

May mga pre-built binary na nakalakip sa bawat [GitHub Release](https://github.com/ygncode/pi-web/releases).

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Pagkatapos, ilipat ito sa iyong PATH:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### I-build mula sa source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Ang frontend bundle ay naka-embed sa pamamagitan ng `web/assets_embed.go`, kaya kailangang umiral muna ang
`web/dist` bago ang `go build`. Ginagawa ng `make build` ang dalawang hakbang nang sunud-sunod; kung mag-build ka nang manwal,
patakbuhin ang `npm --prefix web install && npm --prefix web run build` bago ang
`go build ./cmd/pi-web`.

### Mag-develop kasabay ng isang naka-install na instance

Iwang tumatakbo ang naka-install na instance sa port `31415`, pagkatapos ay simulan ang source checkout sa development mode:

```bash
make dev
```

Buksan ang `http://127.0.0.1:31416`. Nagse-set ang `make dev` ng internal na development environment na `PI_WEB_DEV=1`,
kaya ibinabahagi ng source checkout ang mga session, setting, at SQLite data sa naka-install na instance
habang pinapanatili ang hiwalay na development runtime lock at state file. Ang mga regular na naka-install at manwal na inilunsad na instance
ay hindi nagbabago at pinapanatili ang orihinal na single-instance behavior.

Upang maiwasan ang dobleng autonomous na trabaho, hindi pinapatakbo ng development mode ang
schedule loop, chat-queue drainer, auto-titling, o push notification. Gumagana pa rin ang mga direktang
request na ginawa sa pamamagitan ng development UI. Huwag kontrolin ang parehong
chat session mula sa dalawang instance nang sabay; bawat proseso ay may sariling RPC worker
manager.

Ang `make dev` ay nangangailangan ng [Air](https://github.com/air-verse/air) para sa Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

Ang `PI_WEB_DEV` ay pansuportang imprastruktura ng development harness, hindi isang sinusuportahang production
multi-instance mode.

## Pag-uninstall

```bash
pi remove npm:@ygncode/pi-web@beta
```

Pinapatakbo nito ang `preuninstall` script ng package (`uninstall.sh`, o `uninstall.ps1`
sa Windows), na itinitigil ang tumatakbong instance at nag-aalis ng:

- ang pi-web binary (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa standalone na install)
- ang version file (`~/.pi/agent/pi-web-version`)
- ang runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- ang auto-start config (launchd plist sa macOS, systemd user service sa Linux, Run-key entry + launcher scripts sa Windows)

Pinapanatili ang iyong data upang sa susunod na pag-install ay magpatuloy mula sa kung saan ka tumigil:
`~/.pi/agent/pi-web.sqlite`, ang iyong mga session file sa ilalim ng `~/.pi/agent/sessions/`,
at `~/.config/pi-web/env` (kasama ang `PI_WEB_TOKEN`). Alisin ang mga ito nang manwal kung gusto mo ng malinis na simula.

## Paggamit

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

Bilang default, naka-bind ang pi-web sa `127.0.0.1`. Kung tumatakbo ang Tailscale na may MagicDNS **at naka-set ang `PI_WEB_TOKEN`**, pinapatakbo rin ng pi-web ang `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` at inilalabas ang HTTPS tailnet URL. Kung walang token, nananatiling loopback-only ang pi-web at nilalaktawan ang Tailscale Serve, kaya hindi maaabot ng mga tailnet peer ang agent nang hindi naka-authenticate. Ang anumang tahasang non-loopback bind ay nangangailangan din na naka-set ang `PI_WEB_TOKEN`; ipasa ang `--insecure` upang i-override para sa lokal na pagsubok.

## Malayuang Pag-access

Iwang nakikinig nang lokal ang pi-web, pagkatapos ay gamitin ang inilalabas na Tailscale HTTPS URL mula sa iyong telepono o laptop sa tailnet.

Sa macOS, i-install at buksan ang Tailscale nang interaktibo, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos, patakbuhin ang `/pi-web restart`, na sinusundan ng `/remote`.

Sa Linux, payagan ang iyong user na pamahalaan ang Tailscale bago mag-install/magpatakbo ng pi-web, kung hindi ay maaaring mangailangan ng sudo ang `tailscale serve` at maaaring mabigo ang auto-start:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Bilang default, tumatanggi ang pi-web na mag-bind sa isang non-loopback address maliban kung naka-set ang `PI_WEB_TOKEN` — kung hindi, maaaring makita ng sinumang makakaabot sa naka-bind na address ang mga session at makapagpadala ng mga tagubilin sa pi. Upang i-override ang proteksyong ito para sa pagsubok sa lokal na network, ipasa ang `--insecure`. **Huwag gamitin ang `--insecure` sa Tailscale o sa anumang address na maaabot mula sa labas ng iyong makina.**
>
> Maaaring ipasa ng mga client ang token sa pamamagitan ng `Authorization: Bearer <token>` header, ang `X-Pi-Token` header, o nang isang beses sa pamamagitan ng `?token=<token>` (o ang login prompt). Kapag dumating ang token sa pamamagitan ng query string, nagse-set ang pi-web ng `pi_token` cookie at nag-redirect sa parehong URL na tinanggal ang token, para hindi ito manatili sa address bar o browser history. Mas mainam gamitin ang header form para sa mga script at automation.

## Chat sa Browser

Buksan ang isang session page at gamitin ang composer sa ibaba upang ipagpatuloy ang eksaktong session na iyon.

- Ang `Enter` ay nagpapadala, ang `Shift+Enter` ay naglalagay ng bagong linya
- I-paste ang mga larawan nang direkta sa composer, o piliin ang mga ito gamit ang attach button
- Ang model picker at thinking-level selector ay nasa composer toolbar — agad na nalalapat ang mga pagbabago sa nasasakupang pi worker
- Habang nagtatrabaho ang pi, ginagabayan ng `Enter` ang kasalukuyang tugon; pinipigil ng Queue button ang isang mensahe hanggang matapos ang run
- I-type ang `/` sa simula ng isang mensahe para sa mga prompt template at skill, o ang `@` kahit saan para sa isang file o folder path
- Bawat active na session ay may sariling nakalaang `pi --mode rpc` worker, kaya hindi hinaharangan ng iba't ibang session ang isa't isa

## Pagbabahagi ng mga Session

Buksan ang menu ng mga aksyon ng session sa isang session page at piliin ang **Share** upang gumawa ng isang secret na GitHub Gist.

Mga kinakailangan:
- Naka-install ang `gh`
- Tapos na ang `gh auth login`

Ibinabalik ng pagbabahagi:
- ang secret gist URL
- isang preview URL sa `https://pi.dev/session/#<gistId>`

Ang mga ibinahaging gist ay mga snapshot at hindi nagla-live update.

## Auto-Start sa Pag-login

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> Upang magsimula ang service sa boot (bago mag-login), gumamit ng system service sa halip:
> kopyahin ang `init/pi-web.service` sa `/etc/systemd/system/` at gamitin ang `sudo systemctl`.

### Windows

Awtomatikong kino-configure ito ng installer, nang hindi kailangan ang mga karapatang admin: isang
entry ng `pi-web` sa ilalim ng `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ang naglulunsad ng `~/.config/pi-web/pi-web-start.vbs` sa pag-login, na siyang nagpapatakbo ng binary
nang nakatago (walang console window) pagkatapos i-load ang `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Upang pamahalaan ito nang manwal:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Walang service supervision sa Windows: kung mag-crash ang pi-web, mananatili itong down
hanggang sa susunod na pag-login (awtomatiko itong ini-restart ng launchd/systemd sa iba pang
mga platform).
